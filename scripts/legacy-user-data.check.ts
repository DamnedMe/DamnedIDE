// Self-check for the DamnedIDE → Ideal settings folder move (electron/services/storage/legacy-user-data.ts).
// Run: node --experimental-strip-types scripts/legacy-user-data.check.ts
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { migrateLegacyUserData } from '../electron/services/storage/legacy-user-data.ts'

const appData = mkdtempSync(join(tmpdir(), 'ideal-userdata-'))
try {
  const legacy = join(appData, 'DamnedIDE')
  mkdirSync(legacy)
  writeFileSync(join(legacy, 'ado-settings.json'), '{"ok":true}')
  const userData = join(appData, 'Ideal')

  assert.equal(migrateLegacyUserData(appData, userData), legacy, 'the old folder is taken over')
  assert.equal(readFileSync(join(userData, 'ado-settings.json'), 'utf8'), '{"ok":true}')
  assert.equal(existsSync(legacy), false, 'moved, not copied')

  mkdirSync(legacy)
  assert.equal(migrateLegacyUserData(appData, userData), null, 'an existing Ideal folder is never overwritten')

  rmSync(userData, { recursive: true })
  rmSync(legacy, { recursive: true })
  assert.equal(migrateLegacyUserData(appData, userData), null, 'fresh install: nothing to move')
  assert.equal(existsSync(userData), false)
} finally {
  rmSync(appData, { recursive: true, force: true })
}
console.log('ok — legacy user data')
