import { readdir } from 'node:fs/promises'
import path from 'node:path'

const entries = await readdir('dist', { recursive: true, withFileTypes: true })

export const publicRoutes = entries
  .filter(entry => entry.isFile() && entry.name === 'index.html')
  .map(entry => '/' + path.relative('dist', entry.parentPath).split(path.sep).join('/'))
  .sort()
