import { cpSync, mkdirSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const www = join(root, 'ios', 'RepKit', 'www')

rmSync(www, { recursive: true, force: true })
mkdirSync(www, { recursive: true })
cpSync(dist, www, { recursive: true })
console.log('synced dist -> ios/RepKit/www')
