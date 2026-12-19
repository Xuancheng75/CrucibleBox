import semver from 'semver'
import { readTauriVersion } from './tauri-version.mjs'
import { validateManifest } from '../packages/cruciblebox-next2-api/src/index.mjs'
import { createHash, verify } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import AdmZip from 'adm-zip'

const base = 'https://github.com/Xuancheng75/CrucibleBox/releases/download/official-plugins/'
const [action, dir, output, filename] = process.argv.slice(2)
const index = join(dir, 'plugins.json')
const raw = readFileSync(index)
const catalog = JSON.parse(raw)
const ids = new Set()
if (catalog.schemaVersion !== 3 || !Array.isArray(catalog.plugins)) throw Error('需要 v3 市场目录')
for (const item of catalog.plugins) {
  if (!/^[a-z0-9-]{1,64}$/.test(item.id) || ids.has(item.id)) throw Error('无效或重复插件 ID')
  ids.add(item.id)
}
function metadata(bytes) {
  const zip = new AdmZip(bytes)
  const raw = zip.readFile('plugin.json')
  const manifest = validateManifest(raw.toString('utf8'))
  const key = JSON.parse(process.env.CRUCIBLEBOX_OFFICIAL_PLUGIN_KEY || 'null')
  if (!key) throw Error('缺少官方插件发布公钥')
  const signature = JSON.parse(zip.readAsText('signature.json'))
  if (
    key.publisherId !== manifest.publisher.id ||
    signature.signatureVersion !== 1 ||
    signature.publisherId !== key.publisherId ||
    signature.keyId !== key.keyId ||
    !verify(
      null,
      raw,
      {
        key: { kty: 'OKP', crv: 'Ed25519', x: Buffer.from(key.publicKey).toString('base64url') },
        format: 'jwk'
      },
      Buffer.from(signature.signature, 'base64')
    )
  )
    throw Error('官方插件签名无效')
  const { id, version, minHostVersion, displayName, description } = manifest
  for (const file of manifest.files) {
    const payload = zip.readFile(file.path)
    if (
      payload?.length !== file.bytes ||
      createHash('sha256').update(payload).digest('hex') !== file.sha256
    )
      throw Error('插件文件与签名清单不符 ' + file.path)
  }
  const artifact = id + '-' + version + '.zip'
  return {
    id,
    version,
    minHostVersion,
    displayName,
    publisher: manifest.publisher.displayName,
    description,
    artifact,
    url: base + artifact,
    size: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex')
  }
}
async function download(item) {
  if (
    item.url !== base + item.artifact ||
    item.artifact !== item.id + '-' + item.version + '.zip' ||
    !/^[\w.-]+$/.test(item.artifact)
  )
    throw Error('无效的独立分发地址')
  const response = await fetch(item.url)
  if (!response.ok) throw Error(item.artifact + ' HTTP ' + response.status)
  const bytes = Buffer.from(await response.arrayBuffer())
  check(bytes, item)
  return bytes
}
function check(bytes, item) {
  const info = metadata(bytes)
  for (const k of ['id', 'version', 'minHostVersion', 'artifact', 'url', 'size', 'sha256']) {
    if (info[k] !== item[k]) throw Error(item.id + ' ' + k + ' 不匹配')
  }
}
if (action === 'update') {
  const next = metadata(readFileSync(filename))
  const previous = catalog.plugins.find((p) => p.id === next.id)
  if (previous && !semver.gt(next.version, previous.version)) throw Error('独立更新必须递增版本')
  await download(next)
  if (previous) Object.assign(previous, next)
  else catalog.plugins.push(next)
  writeFileSync(output, JSON.stringify(catalog, null, 2) + '\n', { flag: 'wx' })
} else if (action === 'fetch' || action === 'pack') {
  if (!ids.size) throw Error('合集为空')
  const hostVersion = readTauriVersion(join(import.meta.dirname, '..'))
  for (const item of catalog.plugins) {
    if (semver.gt(item.minHostVersion, hostVersion))
      throw Error(`${item.id} 需要宿主 ${item.minHostVersion}，无法随 ${hostVersion} 分发`)
  }
  const zip = new AdmZip()
  for (const item of catalog.plugins) {
    if (action === 'fetch')
      writeFileSync(join(dir, item.artifact), await download(item), { flag: 'wx' })
    else {
      if (!/^[\w.-]+\.zip$/.test(item.artifact)) throw Error('无效文件名')
      const bytes = readFileSync(join(dir, item.artifact))
      check(bytes, item)
      zip.addFile(item.artifact, bytes)
    }
  }
  if (action === 'pack') {
    zip.addFile('plugins.json', raw)
    zip.addFile('plugins.json.sig', readFileSync(index + '.sig'))
    zip.addFile(
      'README.txt',
      Buffer.from('在插件导入窗口选择官方合集，勾选需要安装的插件。可选运行资源请另行下载。')
    )
    writeFileSync(output, zip.toBuffer(), { flag: 'wx' })
  }
} else throw Error('使用 update、fetch 或 pack')
