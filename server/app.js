import express from 'express'
import session from 'express-session'
import MongoStore from 'connect-mongo'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'
import { ZodError } from 'zod'
import { User, Job, credentials, registration, profile, listing, samples } from './models.js'

const derive = (password, salt) => promisify(scrypt)(password, salt, 64,
  { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 })
const fail = (status, message) => { throw Object.assign(new Error(message), { status, public: true }) }

export async function createApp({ secret, origin, ml, secure = false }) {
  if (!secret || secret.length < 32 || !origin || !ml) throw Error('Check environment configuration')
  await User.init()
  const app = express()
  if (secure) app.set('trust proxy', 1)
  app.use(helmet({ strictTransportSecurity: secure, contentSecurityPolicy: {
    directives: { upgradeInsecureRequests: secure ? [] : null }
  }}))
  const api = express.Router()
  app.use('/api', api)
  api.get('/health', (req, res) => res.json({ ok: mongoose.connection.readyState === 1 }))
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (req.method !== 'GET' && req.get('origin') !== origin) fail(403, 'Invalid request origin.')
    next()
  })
  api.use(rateLimit({ windowMs: 60000, limit: 120 }))
  api.use(express.json({ limit: '64kb' }))
  api.use(session({
    name: 'skill.sid', secret, resave: false, saveUninitialized: false,
    store: MongoStore.create({ client: mongoose.connection.getClient(), dbName: mongoose.connection.name }),
    cookie: { httpOnly: true, secure, sameSite: 'lax', maxAge: 86400000 }
  }))
  const authLimit = rateLimit({ windowMs: 900000, limit: 15, message: {error:'Too many attempts. Try again later.'} })
  async function signIn(req, res, user) {
    await promisify(req.session.regenerate.bind(req.session))()
    req.session.uid = user.id
    res.json(await User.findById(user.id))
  }
  api.post('/register', authLimit, async (req, res) => {
    const { password, ...data } = registration.parse(req.body)
    const salt = randomBytes(16).toString('hex')
    const hash = salt + ':' + (await derive(password, salt)).toString('hex')
    await signIn(req, res, await User.create({ ...data, hash }))
  })
  api.post('/login', authLimit, async (req, res) => {
    const { email, password } = credentials.parse(req.body)
    const user = await User.findOne({ email }).select('+hash')
    const [salt, digest] = user ? user.hash.split(':') : ['absent']
    const actual = await derive(password, salt)
    if (!user || !timingSafeEqual(actual, Buffer.from(digest, 'hex'))) fail(401, 'Invalid email or password.')
    await signIn(req, res, user)
  })
  api.post('/logout', async (req, res) => {
    await promisify(req.session.destroy.bind(req.session))()
    res.clearCookie('skill.sid').json({ ok: true })
  })
  api.use(async (req, res, next) => {
    req.user = req.session.uid && await User.findById(req.session.uid)
    if (!req.user) fail(401, 'Sign in to continue.')
    next()
  })
  api.get('/me', (req, res) => res.json(req.user))
  api.put('/me', async (req, res) => {
    req.user.set(profile.parse(req.body))
    res.json(await req.user.save())
  })

  async function analyze(path, body, type = 'application/json') {
    try {
      const response = await fetch(ml + path, { method: 'POST', body,
        headers: { 'Content-Type': type }, signal: AbortSignal.timeout(8000) })
      if (response.ok) return await response.json()
      if (response.status === 422 && path === '/extract') fail(422, 'Use UTF-8 text or an unencrypted PDF up to five pages.')
    } catch (error) {
      if (error.public) throw error
    }
    fail(503, 'Matching service unavailable. Check FastAPI and retry.')
  }
  api.post('/resume', rateLimit({windowMs:60000, limit:6}),
    express.raw({type:['application/pdf','text/plain'],limit:1000000}), async (req, res) => {
      if (!Buffer.isBuffer(req.body)) fail(415, 'Choose PDF or TXT.')
      res.json(await analyze('/extract', req.body, req.is('application/pdf') ? 'application/pdf' : 'text/plain'))
    })
  api.get('/jobs', async (req, res) => {
    const saved = await Job.find({ owner: req.user.id }).lean()
    const jobs = [...saved.map(job => ({ ...job, id: String(job._id) })), ...samples]
    const ranked = await analyze('/match', JSON.stringify({
      skills: req.user.skills, jobs: jobs.map(({id, skills}) => ({id, skills}))
    }))
    const byId = new Map(jobs.map(job => [job.id, job]))
    res.json(ranked.map(row => ({ ...byId.get(row.id), ...row })))
  })
  api.post('/jobs', async (req, res) => {
    if (await Job.countDocuments({owner:req.user.id}) >= 200) fail(409, 'Job limit reached.')
    res.status(201).json(await Job.create({ ...listing.parse(req.body), owner: req.user.id }))
  })
  for (const method of ['put', 'delete']) {
    api[method]('/jobs/:id', async (req, res) => {
      const job = mongoose.isObjectIdOrHexString(req.params.id) &&
        await Job.findOne({ _id: req.params.id, owner: req.user.id })
      if (!job) fail(404, 'Job not found.')
      if (method === 'put') await job.set(listing.parse(req.body)).save()
      else await job.deleteOne()
      res.json({ ok: true })
    })
  }
  api.use((req, res) => res.status(404).json({error:'Unknown endpoint.'}))
  const dist = fileURLToPath(new URL('../client/dist/', import.meta.url))
  app.use(express.static(dist))
  app.get('/{*path}', (req, res) => res.sendFile('index.html', {root:dist}))
  // Express identifies error middleware by its four parameters.
  app.use((err, req, res, next) => {
    if (err instanceof ZodError) return res.status(400).json({error:'Check input lengths, email and required fields.'})
    if (err.code === 11000) return res.status(409).json({error:'Account already registered.'})
    if (err.public) return res.status(err.status).json({error:err.message})
    if (err.status === 413) return res.status(413).json({error:'File or request too large.'})
    if (err.status === 400) return res.status(400).json({error:'Invalid request.'})
    console.error(err.name)
    res.status(500).json({error:'Request failed. Please retry.'})
  })
  return app
}
