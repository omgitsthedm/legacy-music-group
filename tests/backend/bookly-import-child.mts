import { readFile } from 'node:fs/promises'

const [databaseUrl, payloadPath] = process.argv.slice(2)
if (!databaseUrl || !payloadPath) throw new Error('Usage: tsx tests/backend/bookly-import-child.mts <database-url> <payload-path>')
process.env.NETLIFY_DB_URL = databaseUrl
process.env.BOOKLY_IMPORT_TOKEN = 'local-import-test-token'
Object.assign(globalThis, { Netlify: { env: { get: (name: string) => process.env[name] } } })
const payload = await readFile(payloadPath, 'utf8')
const { default: importBookly } = await import('../../netlify/functions/bookly-import.mts')
const request = () => new Request('http://localhost/api/internal/bookly-import', {
  method: 'POST',
  headers: { authorization: 'Bearer local-import-test-token', 'content-type': 'application/json' },
  body: payload,
})
const first = await importBookly(request(), {} as never)
const second = await importBookly(request(), {} as never)
if (first.status !== 200 || second.status !== 200) process.exitCode = 1
// Netlify's production driver owns its pool; this process is deliberately short-lived.
process.exit(process.exitCode ?? 0)
