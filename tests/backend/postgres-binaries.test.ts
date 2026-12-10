import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { postgresBinaries } from '../support/postgres-binaries.ts'

test('synthetic database fixtures resolve an explicit or PATH-only PostgreSQL installation', () => {
  const directory = mkdtempSync(join(tmpdir(), 'legacy-pg-tools-'))
  try {
    for (const name of ['initdb', 'postgres']) writeFileSync(join(directory, name), '#!/bin/sh\nexit 0\n', { mode: 0o700 })
    const expected = { initdb: join(directory, 'initdb'), postgres: join(directory, 'postgres') }
    assert.deepEqual(postgresBinaries({ PG_BINDIR: directory, PATH: '' }), expected)
    assert.deepEqual(postgresBinaries({ PATH: directory }), expected)
    rmSync(join(directory, 'postgres'))
    assert.throws(() => postgresBinaries({ PG_BINDIR: directory, PATH: process.env.PATH }), /Local PostgreSQL server tools are required/)
  } finally { rmSync(directory, { recursive: true, force: true }) }
})
