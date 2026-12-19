import mongoose from 'mongoose'
import { createApp } from './app.js'

const { MONGO_URI, SESSION_SECRET, APP_ORIGIN, ML_URL, PORT } = process.env
if (!APP_ORIGIN?.startsWith('https://')) throw Error('APP_ORIGIN must use HTTPS')
await mongoose.connect(MONGO_URI)
const app = await createApp({ secret: SESSION_SECRET, origin: APP_ORIGIN, ml: ML_URL, secure: true })
app.listen(Number(PORT || 3000))
