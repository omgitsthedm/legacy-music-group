import { execFileSync } from 'node:child_process'
import { accessSync, constants } from 'node:fs'
import { delimiter, join } from 'node:path'

/** Locate one matching server toolchain; never connect these fixtures to a remote DB. */
export function postgresBinaries(env: NodeJS.ProcessEnv = process.env) {
  const candidates: string[] = []
  if (env.PG_BINDIR) candidates.push(env.PG_BINDIR)
  else {
    try {
      candidates.push(execFileSync('pg_config', ['--bindir'], { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim())
    } catch { /* A PATH-only installation is also supported. */ }
    candidates.push(...(env.PATH || '').split(delimiter).filter(Boolean))
  }
  for (const directory of candidates) {
    const binaries = { initdb: join(directory, 'initdb'), postgres: join(directory, 'postgres') }
    try {
      for (const binary of Object.values(binaries)) accessSync(binary, constants.X_OK)
      return binaries
    } catch { /* Require both executables from the same installation. */ }
  }
  throw new Error('Local PostgreSQL server tools are required for synthetic tests. Install PostgreSQL and set PG_BINDIR to the directory containing initdb and postgres, or expose pg_config on PATH.')
}
