// Ideal used to be called DamnedIDE: its settings folder (connections, PATs,
// repositories, SQL workspace, paired phones…) lived in <appData>/DamnedIDE
// (packaged) or <appData>/damned-ide (dev). On the first start after the rename
// the old folder is moved to the new place, so nothing has to be set up again.
import { cpSync, existsSync, renameSync } from 'fs'
import { join } from 'path'

export const LEGACY_USER_DATA_NAMES = ['DamnedIDE', 'damned-ide']

/**
 * Moves the first legacy folder found under `appData` to `userData`, only when
 * `userData` does not exist yet. Returns the folder it took over, or null.
 */
export function migrateLegacyUserData(appData: string, userData: string, legacyNames = LEGACY_USER_DATA_NAMES): string | null {
  if (existsSync(userData)) return null
  for (const name of legacyNames) {
    const legacy = join(appData, name)
    if (legacy.toLowerCase() === userData.toLowerCase() || !existsSync(legacy)) continue
    try {
      renameSync(legacy, userData)
    } catch {
      // another volume, or a file still open: copy instead (the old folder stays as a backup)
      try { cpSync(legacy, userData, { recursive: true }) } catch { return null }
    }
    return legacy
  }
  return null
}
