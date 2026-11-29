import { execFile } from "node:child_process";
import { constants } from "node:fs";
import { access, chmod, mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { promisify } from "node:util";

const runFile = promisify(execFile);

/**
 * Checks whether a macOS `.app` bundle can be replaced in place by the current user
 * (not mounted inside a read-only DMG `/Volumes/` or App Translocation).
 */
export async function canReplaceMacBundle(bundlePath: string): Promise<boolean> {
  const resolved = resolve(bundlePath);
  if (!resolved.endsWith(".app")) return false;
  if (
    resolved.startsWith("/Volumes/") ||
    resolved.startsWith("/System/") ||
    resolved.includes("/AppTranslocation/")
  ) {
    return false;
  }
  try {
    await access(resolved, constants.W_OK);
    await access(dirname(resolved), constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

async function findExtractedApp(dir: string): Promise<string> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory() && entry.name.endsWith(".app")) {
      const candidate = join(dir, entry.name);
      const plist = join(candidate, "Contents", "Info.plist");
      const info = await stat(plist).catch(() => null);
      if (info?.isFile()) return candidate;
    }
  }
  throw new Error("更新压缩包中未找到有效的 macOS 应用包 (.app)");
}

export interface StagedMacUpdate {
  scriptPath: string;
  extractedAppPath: string;
  targetBundlePath: string;
  stageRoot: string;
}

/**
 * Extracts a verified `NeoRead-*-mac-*.zip` archive using `/usr/bin/ditto` (preserving
 * framework symlinks and signatures), clears quarantine attributes, and prepares a
 * detached post-quit atomic replacement script.
 */
export async function prepareMacSelfUpdate(
  archiveZipPath: string,
  targetBundlePath: string,
  stageRoot: string,
): Promise<StagedMacUpdate> {
  const resolvedBundle = resolve(targetBundlePath);
  const extractedDir = join(stageRoot, "extracted");
  await mkdir(extractedDir, { recursive: true, mode: 0o700 });

  await runFile("/usr/bin/ditto", ["-x", "-k", archiveZipPath, extractedDir]);
  const extractedAppPath = await findExtractedApp(extractedDir);

  await runFile("/usr/bin/xattr", ["-cr", extractedAppPath]).catch(() => {});

  const scriptPath = join(stageRoot, "apply-mac-update.sh");
  const scriptBody = [
    "#!/bin/sh",
    'OLD_PID="$1"',
    'NEW_APP="$2"',
    'TARGET_APP="$3"',
    'STAGE_DIR="$4"',
    'BACKUP_APP="${TARGET_APP}.neoread-backup-$$"',
    "i=0",
    'while kill -0 "$OLD_PID" 2>/dev/null && [ "$i" -lt 150 ]; do',
    "  sleep 0.2",
    "  i=$((i + 1))",
    "done",
    'if [ ! -d "$NEW_APP" ]; then',
    "  exit 1",
    "fi",
    'if [ -d "$TARGET_APP" ]; then',
    '  mv "$TARGET_APP" "$BACKUP_APP" || exit 1',
    "fi",
    'if mv "$NEW_APP" "$TARGET_APP"; then',
    '  rm -rf "$BACKUP_APP" "$STAGE_DIR"',
    '  /usr/bin/xattr -cr "$TARGET_APP" 2>/dev/null || true',
    '  /usr/bin/open "$TARGET_APP"',
    "  exit 0",
    "else",
    '  if [ -d "$BACKUP_APP" ] && [ ! -d "$TARGET_APP" ]; then',
    '    mv "$BACKUP_APP" "$TARGET_APP"',
    "  fi",
    "  exit 1",
    "fi",
    "",
  ].join("\n");

  await writeFile(scriptPath, scriptBody, { mode: 0o700 });
  await chmod(scriptPath, 0o700);

  return {
    scriptPath,
    extractedAppPath,
    targetBundlePath: resolvedBundle,
    stageRoot: resolve(stageRoot),
  };
}
