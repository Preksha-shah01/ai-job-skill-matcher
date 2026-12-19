import { local } from './local.js'
const service = await local(3000, true)
console.log('SkillMatcher running at', service.origin)
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => {
  await service.close()
  process.exit()
})
