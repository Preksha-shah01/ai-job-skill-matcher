import mongoose from 'mongoose'
import { z } from 'zod'

const text = z.string().trim().min(1).max(100)
const skills = z.array(text).max(100).transform(list =>
  [...new Map(list.map(s => [s.toLowerCase(), s])).values()])
export const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(12).max(128)
})
export const registration = credentials.extend({ name: text })
export const profile = z.object({
  name: text, skills,
  education: z.string().trim().max(500),
  experience: z.string().trim().max(500),
  interests: z.string().trim().max(500),
  preferences: z.string().trim().max(500)
})
export const listing = z.object({
  status: z.enum(['Saved', 'Applied', 'Interview', 'Offer', 'Closed']).default('Saved'),
  title: text, company: text, location: text,
  skills: skills.refine(list => list.length > 0)
})

export const User = mongoose.model('User', new mongoose.Schema({
  email: { type: String, unique: true }, hash: { type: String, select: false },
  name: String, skills: [String], education: String, experience: String,
  interests: String, preferences: String
}))
export const Job = mongoose.model('Job', new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, index: true },
  status: String, title: String, company: String, location: String, skills: [String]
}))
export const samples = [
  ['Frontend Developer', 'Orbit', 'Remote', ['React', 'JavaScript', 'CSS', 'Git']],
  ['Data Analyst', 'Northstar', 'Mumbai', ['SQL', 'Python', 'Excel', 'Tableau']],
  ['Backend Engineer', 'Lumen', 'Bengaluru', ['Python', 'SQL', 'Docker', 'Git']],
  ['Full Stack Developer', 'Studio 24', 'Remote', ['MongoDB', 'Express', 'React', 'Node.js']],
  ['ML Intern', 'Cirrus', 'Pune', ['Python', 'Pandas', 'Statistics', 'Machine Learning']]
].map(([title, company, location, skills], i) => ({
  id: 'sample-' + i, sample: true, title, company, location, skills
}))
