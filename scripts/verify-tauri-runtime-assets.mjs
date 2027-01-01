import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { resolve, join } from 'node:path'

const args = process.argv.slice(2)
const staged = args.includes('--staged')
const profile = args.find((arg) => arg.startsWith('--profile='))?.slice(10) ?? 'full'
if (!['base', 'full'].includes(profile))
  throw new Error('Unknown Tauri resource profile: ' + profile)
const targetArg = args.find((arg) => !arg.startsWith('--'))
const target = resolve(targetArg ?? '.')
let hostTriple
if (staged) {
  try {
    hostTriple = execFileSync('rustc', ['-vV'], { encoding: 'utf8' }).match(/^host: (\S+)$/m)?.[1]
  } catch {
    // Fall through to the known Windows candidate names below.
  }
}

function firstFile(candidates) {
  return candidates.find((candidate) => {
    try {
      return existsSync(candidate) && statSync(candidate).isFile()
    } catch {
      return false
    }
  })
}

const pluginHostCandidates = staged
  ? [
      ...(hostTriple
        ? [join(target, 'src-tauri', 'binaries', `cruciblebox-plugin-host-${hostTriple}.exe`)]
        : []),
      join(target, 'src-tauri', 'binaries', 'cruciblebox-plugin-host-x86_64-pc-windows-msvc.exe'),
      join(target, 'src-tauri', 'binaries', 'cruciblebox-plugin-host-x86_64-pc-windows-gnu.exe')
    ]
  : [
      join(target, 'App', 'cruciblebox-plugin-host.exe'),
      join(target, 'cruciblebox-plugin-host.exe'),
      join(target, 'resources', 'cruciblebox-plugin-host.exe')
    ]
const pluginHost = firstFile(pluginHostCandidates)
if (!pluginHost)
  throw new Error(`Tauri runtime asset missing: cruciblebox-plugin-host.exe (${target})`)
if (args.includes('--portable')) {
  const app = join(target, 'App')
  if (
    pluginHost !== join(app, 'cruciblebox-plugin-host.exe') ||
    !firstFile([join(app, 'WebView2Loader.dll')]) ||
    !firstFile([join(target, '使用手册.md')])
  )
    throw Error('Portable 目录缺少运行文件或使用手册')
  const exe = readFileSync(join(target, 'CrucibleBox.exe'))
  if (!exe.includes('__TAURI_BUNDLE_TYPE_VAR_UNK')) throw Error('Portable 程序缺少未安装标识')
  const raw = process.env.CRUCIBLEBOX_OFFICIAL_PLUGIN_KEY
  if (!raw) throw Error('校验便携版需要与构建时相同的 CRUCIBLEBOX_OFFICIAL_PLUGIN_KEY')
  const key = JSON.parse(raw)
  if (
    !key.publisherId ||
    !key.keyId ||
    !Array.isArray(key.publicKey) ||
    key.publicKey.length !== 32 ||
    !key.publicKey.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
  )
    throw Error('官方插件公钥格式错误')
  if (!exe.includes(raw)) throw Error('便携版未嵌入指定的官方插件公钥，请设置构建变量后重新编译')
}
// Installed host binaries are fixed; plugin executables belong in installed plugin directories.
if (!staged) {
  const binaries = new Set([
    'cruciblebox.exe',
    'cruciblebox-plugin-host.exe',
    'webview2loader.dll',
    'uninstall.exe',
    'uninstall cruciblebox.exe'
  ])
  for (const root of [target, join(target, 'App'), join(target, 'resources')]) {
    if (!existsSync(root)) continue
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (
        entry.isFile() &&
        /\.(exe|dll)$/i.test(entry.name) &&
        !binaries.has(entry.name.toLowerCase())
      )
        throw new Error(`Host package contains unexpected runtime: ${entry.name}`)
    }
  }
}
console.log(`[tauri-assets] Plugin host: ${pluginHost}`)
const releasePluginHost = join(
  target,
  'src-tauri',
  'cruciblebox-plugin-host',
  'target',
  'release',
  'cruciblebox-plugin-host.exe'
)
if (staged && existsSync(releasePluginHost)) {
  const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
  if (hash(pluginHost) !== hash(releasePluginHost)) {
    throw new Error(`Staged plugin host is stale; rebuild and stage the sidecar (${pluginHost})`)
  }
}
console.log('[tauri-assets] Plugin business resources are independently managed')
