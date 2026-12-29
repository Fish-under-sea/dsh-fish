/**
 * 兼容性回归：每个包都必须带顶层 `engines.dsh`，且该范围在 DSH 自己的判定方式
 * （semver.satisfies + includePrerelease）下接受当前 0.4.0 线，
 * 拒绝更旧的 0.3.x / 0.2.x 与下一条主线 0.5.0。
 */
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'

const require = createRequire(import.meta.url)
const semver = require('semver')

const dirs = readdirSync('packages', { withFileTypes: true }).filter(entry => entry.isDirectory())
const manifests = [
  'package.json',
  ...dirs.map(entry => `packages/${entry.name}/package.json`),
].map(path => ({ path, json: JSON.parse(readFileSync(path, 'utf8')) }))

const satisfies = (runtime, range) => semver.satisfies(runtime, range, { includePrerelease: true })

test('every package declares a top-level engines.dsh range', () => {
  for (const { path, json } of manifests) {
    assert.equal(typeof json.engines?.dsh, 'string', `${path} engines.dsh`)
    assert.notEqual(json.engines.dsh.trim(), '', `${path} engines.dsh`)
  }
})

test('engines.dsh accepts the 0.4.0 release-candidate and stable line', () => {
  for (const { path, json } of manifests) {
    for (const runtime of ['0.4.0-rc.1', '0.4.0-rc.2', '0.4.0', '0.4.1-alpha.1', '0.4.1']) {
      assert.ok(satisfies(runtime, json.engines.dsh), `${path} should accept dsh ${runtime}`)
    }
  }
})

test('engines.dsh rejects legacy 0.2.x / 0.3.x and next-major 0.5.0 runtimes', () => {
  for (const { path, json } of manifests) {
    for (const runtime of ['0.2.2-rc.5', '0.3.0-rc.2', '0.3.0-rc.5', '0.4.0-alpha.3', '0.5.0-alpha.1', '0.5.0', '1.0.0']) {
      assert.ok(!satisfies(runtime, json.engines.dsh), `${path} should reject dsh ${runtime}`)
    }
  }
})

test('dsh.engines.dsh mirrors the top-level range', () => {
  for (const { path, json } of manifests) {
    if (json.dsh?.engines?.dsh === undefined) continue
    assert.equal(json.dsh.engines.dsh, json.engines.dsh, `${path} dsh.engines.dsh`)
  }
})

test('compatibility.json lists 0.4.0-rc.1 as recommended and retains 0.3.0-rc.2 / 0.2.2-rc.5 / 0.2.1-rc.3', () => {
  const compatibility = JSON.parse(readFileSync('packages/dsh-agent-teams-fish/compatibility.json', 'utf8'))
  const hosts = compatibility.supportedHosts.map(host => host.version)
  assert.ok(hosts.includes('0.4.0-rc.1'), `supported hosts: ${hosts.join(', ')}`)
  assert.ok(hosts.includes('0.3.0-rc.2'), `supported hosts: ${hosts.join(', ')}`)
  assert.ok(hosts.includes('0.2.2-rc.5'), `supported hosts: ${hosts.join(', ')}`)
  assert.ok(hosts.includes('0.2.1-rc.3'), `supported hosts: ${hosts.join(', ')}`)
  assert.equal(compatibility.recommendedHost, '0.4.0-rc.1')
  assert.ok(satisfies(compatibility.recommendedHost, '>=0.4.0-rc.1 <0.5.0-0'))
})
