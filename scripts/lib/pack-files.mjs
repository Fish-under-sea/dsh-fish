/**
 * `files` 字段展开：把 package.json 的 `files` 条目解析成仓库内相对路径。
 *
 * 抽成独立模块是为了让打包脚本与发布契约测试共用同一份实现——契约测试要断言
 * 「`main` 与 `exports` 指向的文件一定被打进 tarball」，而打包脚本本身在 import 时
 * 就会解析命令行参数并退出，无法被测试直接引入。
 *
 * @module scripts/lib/pack-files
 */
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** 单段模式：`*` 匹配段内任意字符（不跨 `/`），其余字符按字面比较。 */
const segmentPattern = segment =>
  new RegExp(`^${segment.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')}$`)

/** 逐段匹配：`**` 匹配零或多段，其余段按 {@link segmentPattern} 比较。 */
function matches(pattern, path, patternIndex = 0, pathIndex = 0) {
  if (patternIndex === pattern.length) return pathIndex === path.length
  const segment = pattern[patternIndex]
  if (segment === '**') {
    for (let next = pathIndex; next <= path.length; next += 1) {
      if (matches(pattern, path, patternIndex + 1, next)) return true
    }
    return false
  }
  if (pathIndex === path.length) return false
  if (!segmentPattern(segment).test(path[pathIndex])) return false
  return matches(pattern, path, patternIndex + 1, pathIndex + 1)
}

/** Expand one `files` entry into repo-relative source paths. */
export function expand(root, entry) {
  // `lib/` 与 `lib` 必须收集到同一批键：尾斜杠会让拼接出的键变成 `lib//index.js`。
  const normalized = entry.replace(/\/{2,}/g, '/').replace(/\/+$/, '')
  if (normalized === '') return []

  const literal = join(root, normalized)
  if (existsSync(literal)) {
    const stat = statSync(literal)
    if (stat.isFile()) return [normalized]
    const found = []
    const walk = (relative) => {
      for (const child of readdirSync(join(root, relative), { withFileTypes: true })) {
        const next = `${relative}/${child.name}`
        if (child.isDirectory()) walk(next)
        else if (child.isFile()) found.push(next)
      }
    }
    walk(normalized)
    return found
  }

  if (!normalized.includes('*')) return []

  // 多段通配（如 `lib/**/*.js`）：从最长的字面前缀开始遍历，再逐段匹配整条相对路径。
  // 旧实现只支持单段通配，`lib/**/*.js` 会因 `dirname` 得到不存在的 `lib/**` 而静默返回空。
  const segments = normalized.split('/')
  const base = []
  for (const segment of segments) {
    if (segment.includes('*')) break
    base.push(segment)
  }
  const baseRelative = base.join('/')
  if (!existsSync(join(root, baseRelative))) return []

  const found = []
  const walk = (relative) => {
    for (const child of readdirSync(join(root, relative), { withFileTypes: true })) {
      const next = relative === '' ? child.name : `${relative}/${child.name}`
      if (child.isDirectory()) {
        if (child.name === 'node_modules' || child.name.startsWith('.')) continue
        walk(next)
      } else if (child.isFile() && matches(segments, next.split('/'))) {
        found.push(next)
      }
    }
  }
  walk(baseRelative)
  return found
}

/** Every path a package's `files` field stages, plus the manifest itself. */
export function collectPackFiles(root, manifest) {
  const files = new Set(['package.json'])
  for (const entry of manifest.files ?? []) {
    for (const file of expand(root, entry)) files.add(file)
  }
  return files
}
