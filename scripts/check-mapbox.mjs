import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'

const root = process.cwd()
if (!existsSync(resolve(root, 'package.json')) || !existsSync(resolve(root, 'vite.config.js'))) {
  console.log('Run this command from the Hello-World project root.')
  process.exit(1)
}
console.log('Project:', root)
console.log('.env.local:', existsSync(resolve(root, '.env.local')) ? 'FOUND' : 'MISSING')
if (!existsSync(resolve(root, '.env.local')) && existsSync(resolve(root, '..', '.env.local'))) {
  console.log('A .env.local exists in the parent folder. Vite does not read that file by default.')
}
const token = (loadEnv('development', root, 'VITE_').VITE_MAPBOX_TOKEN || '').trim()
if (!/^pk\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) {
  console.log('VITE_MAPBOX_TOKEN: MISSING or invalid public-token format. No API request sent.')
  process.exit(1)
}
console.log('VITE_MAPBOX_TOKEN: public token format OK (value hidden)')
try {
  const url = new URL('https://api.mapbox.com/styles/v1/mapbox/streets-v12')
  url.searchParams.set('access_token', token)
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
  console.log('Mapbox Styles API: HTTP', response.status)
  if (response.ok) console.log('Style endpoint is accessible. If the browser map is blank, inspect tile/font requests in F12 > Network.')
  else if (response.status === 401) console.log('Check the public token in Mapbox Console.')
  else if (response.status === 403) console.log('Check account access, demo usage and token permissions. URL-restricted tokens can reject terminal requests.')
  else if (response.status === 429) console.log('Rate limit or quota reached. Check Mapbox Console; avoid repeated retries.')
  else console.log('Check Mapbox Console and browser Network for details.')
  await response.body?.cancel()
  if (!response.ok) process.exitCode = 1
} catch {
  console.log('Styles API: no HTTP response. Check Internet, DNS, proxy or firewall. No token is printed.')
  process.exitCode = 1
}
