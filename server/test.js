import test from 'node:test'
import assert from 'node:assert/strict'
import { local } from './local.js'
import { User } from './models.js'

test('accounts, session lifecycle, matching and job isolation', async t => {
  const {origin, close} = await local(3021)
  t.after(close)
  let cookie = ''
  async function request(method, path, body, status = 200, source = origin) {
    const response = await fetch(origin + '/api/' + path, {
      method, headers: {origin:source, cookie, 'Content-Type':'application/json'},
      body: JSON.stringify(body)
    })
    const data = await response.json()
    assert.equal(response.status, status, JSON.stringify(data))
    if (response.headers.has('set-cookie')) {
      const header = response.headers.get('set-cookie')
      if (path !== 'logout') assert.match(header, /HttpOnly.*SameSite=Lax/)
      cookie = header.split(';')[0]
    }
    return data
  }
  const account = {name:'Test',email:'one@example.org',password:'example-test-1234'}
  await request('GET','me',undefined,401)
  await request('POST','register',account,403,'https://example.org')
  await request('POST','register',{...account,password:'short'},400)
  const user = await request('POST','register',account)
  assert.ok(!user.hash)
  assert.ok(!(await User.findById(user._id).select('+hash')).hash.includes(account.password))
  await request('POST','register',account,409)
  await request('PUT','me',{name:'Test',skills:['Python','SQL','Git'],education:'',experience:'',preferences:'',interests:''})
  const job = { title:'Engineer',company:'Test',location:'Remote',skills:['Python','SQL','Docker','Git'] }
  const { _id } = await request('POST','jobs',job,201)
  const path = 'jobs/' + _id
  await request('PUT',path,{...job,title:'Developer'})
  const row = (await request('GET','jobs')).find(r => r.id === _id)
  assert.equal(row.title,'Developer')
  assert.equal(row.score,75)
  const old = cookie
  await request('POST','logout')
  cookie = old
  await request('GET','me',undefined,401)
  await request('POST','login',{...account,password:'incorrect-password'},401)
  await request('POST','register',{...account,email:'two@example.org'})
  await request('DELETE',path,undefined,404)
  await request('PUT',path,job,404)
  assert.ok((await request('GET','jobs')).every(job => job.sample))
  await request('POST','login',account)
  await request('DELETE',path)
})
