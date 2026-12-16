import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { privatePages } from '../../scripts/private-pages.mjs'

const entries = await readdir('dist', { recursive: true, withFileTypes: true })

const documents = entries
  .filter(entry => entry.isFile() && entry.name === 'index.html')
  .map(entry => '/' + path.relative('dist', entry.parentPath).split(path.sep).join('/'))
  .sort()

export const publicRoutes = documents.filter(route => !privatePages.has(route.slice(1)))
export const privateRoutes = documents.filter(route => privatePages.has(route.slice(1)))
