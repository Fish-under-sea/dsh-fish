import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { collectPackFiles } from './lib/pack-files.mjs'

const root = new URL('../', import.meta.url)
const json = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'))
const require = createRequire(new URL('package.json', root))
const { parse } = require('yaml')

// 4.0.0 起五个成员全部在本仓库内，聚合包与成员统一版本。
const MEMBER_VERSION = '4.0.0'
const workspaceMembers = [
  'dsh-approval-guide', 'dsh-session-archive-fish', 'dsh-settings-nav-order',
  'dsh-usage-fish', 'dsh-agent-teams-fish',
].map(name => `@fish-under-sea/${name}`)
const members = workspaceMembers

const parsePatch = path => parse(readFileSync(new URL(path, root), 'utf8'), {
  customTags: [{ tag: 'tag:yaml.org,2002:js', resolve: value => value }],
})

test('aggregate pins exactly five scoped members at their published version', () => {
  const pkg = json('package.json')
  assert.equal(pkg.version, '4.0.0')
  assert.equal(pkg.publishConfig.access, 'public')
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), [...members].sort())
  for (const [name, version] of Object.entries(pkg.dependencies)) {
    assert.equal(version, MEMBER_VERSION, name)
  }
})

test('all in-repository packages use scoped member identities', () => {
  const directories = readdirSync(new URL('packages/', root), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
  assert.equal(directories.length, 5)
  for (const entry of directories) {
    const pkg = json(`packages/${entry.name}/package.json`)
    assert.ok(workspaceMembers.includes(pkg.name), pkg.name)
    assert.equal(pkg.version, MEMBER_VERSION, pkg.name)
    assert.equal(pkg.publishConfig.access, 'public', pkg.name)
    for (const name of ['README.md', 'README.en.md']) {
      const body = readFileSync(new URL(`packages/${entry.name}/${name}`, root), 'utf8')
      assert.ok(body.includes(MEMBER_VERSION), `${entry.name}/${name}`)
    }
  }
})

test('release workspace has no local AgentTeams override', () => {
  const workspace = parse(readFileSync(new URL('pnpm-workspace.yaml', root), 'utf8'))
  assert.equal(workspace.overrides?.['@fish-under-sea/dsh-agent-teams-fish'], undefined)
})

// 子入口（如 .../redteam、.../redteam/store、.../redteam/ui）共用同一包名。
const packageRoot = name => name.split('/').slice(0, 2).join('/')

test('bundle rows mount every member under unique row ids', () => {
  const patch = parsePatch('cordis.patch.yml')
  const rows = patch.flatMap(layer => layer.insert ?? [])
  assert.equal(rows.length, members.length)
  const ids = rows.map(row => row.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.deepEqual([...new Set(rows.map(row => packageRoot(row.name)))].sort(), [...members].sort())
})

test('bundle no longer rewrites the host system prompt', () => {
  const patch = parsePatch('cordis.patch.yml')
  const topLevel = patch.filter(layer => typeof layer.id === 'string')
  // The only top-level overrides are the two official team rows Fish takes over:
  // they are disabled so the official team tools/UI cannot compete with Fish
  // AgentTeams. Everything else stays an insert-only bundle.
  assert.deepEqual(topLevel.map(layer => layer.id).sort(), ['tool-agent-team', 'ui-agent-team'])
  for (const layer of topLevel) {
    assert.equal(layer.disabled, true, layer.id)
    assert.deepEqual(Object.keys(layer).sort(), ['disabled', 'id'], layer.id)
  }
})

test('in-repository members keep their own patch row id and name', () => {
  const patch = parsePatch('cordis.patch.yml')
  const rows = patch.flatMap(layer => layer.insert ?? [])
  for (const row of rows) {
    const directory = row.name.split('/')[1]
    const pkg = json(`packages/${directory}/package.json`)
    const own = parsePatch(`packages/${directory}/${pkg.dsh.bundle.patch}`)
    assert.ok(
      own.flatMap(layer => layer.insert ?? [])
        .some(candidate => candidate.name === row.name && candidate.id === row.id),
      row.name,
    )
  }
})

test('GitHub workflow only publishes tags without lifecycle checks', () => {
  const directory = new URL('.github/workflows/', root)
  assert.deepEqual(readdirSync(directory), ['release.yml'])
  const text = readFileSync(new URL('release.yml', directory), 'utf8')
  const workflow = parse(text)
  assert.deepEqual(Object.keys(workflow.on), ['push'])
  assert.deepEqual(Object.keys(workflow.on.push), ['tags'])
  assert.ok(text.includes('npm pack --ignore-scripts'))
})

/** Every concrete file an `exports` map resolves to, as repo-relative paths. */
const exportTargets = value => {
  if (typeof value === 'string') return value.includes('*') ? [] : [value.replace(/^\.\//, '')]
  if (value === null || typeof value !== 'object') return []
  return Object.values(value).flatMap(exportTargets)
}

test('every member stages the files its main and exports resolve to', () => {
  for (const name of workspaceMembers) {
    const directory = name.split('/')[1]
    const pkg = json(`packages/${directory}/package.json`)
    const staged = collectPackFiles(fileURLToPath(new URL(`packages/${directory}/`, root)), pkg)
    const targets = new Set([
      ...(typeof pkg.main === 'string' ? [pkg.main.replace(/^\.\//, '')] : []),
      ...exportTargets(pkg.exports),
    ])
    assert.ok(targets.size > 0, `${directory} 未声明任何入口文件`)
    for (const target of targets) {
      assert.ok(staged.has(target), `${directory} 的 files 未包含入口文件 ${target}`)
    }
  }
})

test('shared copies in packages match shared/', () => {
  execFileSync(process.execPath, ['scripts/sync-shared.mjs', '--check'], {
    cwd: fileURLToPath(root),
    encoding: 'utf8',
  })
})
