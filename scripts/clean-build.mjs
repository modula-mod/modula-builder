/**
 * Remove build output before every build, so stale files from an older
 * layout can never masquerade as the declared package entry.
 * `dist/` is the shipped package (source only); `.build/` is the
 * intermediate frontend compile the build scripts import.
 */
import {rmSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
for (const dir of ['dist', '.build']) rmSync(join(ROOT, dir), {recursive: true, force: true})
