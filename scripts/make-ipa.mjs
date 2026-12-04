import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { Readable } from 'node:stream'
import { createRequire } from 'node:module'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const outDir = join(root, 'out')
const work = join(outDir, 'work')
const shellZip = join(outDir, 'shell-device.zip')
const appName = 'rep shit'
const bundleId = 'com.repshit.app'
const version = '1.0.1'

async function download(url, dest) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`download failed ${res.status}`)
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest))
}

function patchPlist(plistPath) {
  let xml = readFileSync(plistPath, 'utf8')
  xml = xml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replaceAll('__NITRON_APP_NAME__', appName)
    .replaceAll('__NITRON_BUNDLE_ID__', bundleId)
    .replaceAll('__NITRON_VERSION__', version)
    .replaceAll('__NITRON_ORIENTATION__', 'UIInterfaceOrientationPortrait')
  writeFileSync(plistPath, xml)
}

async function main() {
  if (!existsSync(dist)) {
    throw new Error('dist missing. run npm run build first')
  }

  rmSync(outDir, { recursive: true, force: true })
  mkdirSync(outDir, { recursive: true })

  const shellUrl =
    'https://raw.githubusercontent.com/ALightbolt4G/nitron/main/template/shell/shell-device.zip'
  console.log('fetching ios shell...')
  await download(shellUrl, shellZip)

  mkdirSync(work, { recursive: true })
  const require = createRequire(import.meta.url)
  let AdmZip
  try {
    AdmZip = require('adm-zip')
  } catch {
    execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['install', 'adm-zip', '--no-save'], {
      cwd: root,
      stdio: 'inherit',
    })
    AdmZip = require('adm-zip')
  }

  const zip = new AdmZip(shellZip)
  zip.extractAllTo(work, true)

  const appPath = join(work, 'NitronShell.app')
  if (!existsSync(appPath)) throw new Error('NitronShell.app missing from shell zip')

  const www = join(appPath, 'www')
  rmSync(www, { recursive: true, force: true })
  mkdirSync(www, { recursive: true })
  cpSync(dist, www, { recursive: true })
  patchPlist(join(appPath, 'Info.plist'))

  // rename app folder for nicer sideload display
  const renamed = join(work, 'repshit.app')
  rmSync(renamed, { recursive: true, force: true })
  cpSync(appPath, renamed, { recursive: true })
  rmSync(appPath, { recursive: true, force: true })

  const payload = join(work, 'Payload')
  mkdirSync(payload, { recursive: true })
  cpSync(renamed, join(payload, 'repshit.app'), { recursive: true })

  const ipaPath = join(root, 'repshit.ipa')
  rmSync(ipaPath, { force: true })
  const ipa = new AdmZip()
  ipa.addLocalFolder(payload, 'Payload')
  ipa.writeZip(ipaPath)

  console.log(`wrote ${ipaPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
