import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { createApp } from './app.js'

export async function local(port, persistent = false) {
  const dbPath = resolve('.mongo')
  if (persistent) mkdirSync(dbPath, { recursive: true })
  const mongo = await MongoMemoryServer.create({
    binary: { version: '8.0.17', ...(process.platform === 'win32' ? { arch: 'x64' } : {}) },
    instance: persistent ? { dbPath, storageEngine: 'wiredTiger' } : {}
  })
  const origin = 'http://127.0.0.1:' + port
  try {
    await mongoose.connect(mongo.getUri('skillmatcher'))
    const app = await createApp({
      origin: persistent ? process.env.APP_ORIGIN || origin : origin,
      secret: randomBytes(32).toString('hex'),
      ml: persistent ? process.env.ML_URL || 'http://127.0.0.1:8000' : 'http://127.0.0.1:8019'
    })
    const server = await new Promise((resolve, reject) => {
      const s = app.listen(port, '127.0.0.1', err => err ? reject(err) : resolve(s))
    })
    return { origin, async close() {
      await new Promise(done => server.close(done))
      await mongoose.disconnect()
      await mongo.stop({ doCleanup: !persistent })
    }}
  } catch (error) {
    await mongoose.disconnect()
    await mongo.stop({ doCleanup: !persistent })
    throw error
  }
}
