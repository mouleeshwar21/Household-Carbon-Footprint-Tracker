import crypto from 'crypto';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, '.data');
const RECOVERY_FILE = path.join(DATA_DIR, 'recovery-store.json');
const BACKUP_DIR = path.join(ROOT_DIR, 'backups');

function sha256(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function validateStorePayload(raw, label) {
  const parsed = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error(`${label}: expected JSON object at root`);
  }
  const entries = Object.entries(parsed);
  for (const [key, rec] of entries) {
    if (!rec || typeof rec !== 'object') {
      throw new Error(`${label}: invalid record for key "${key}"`);
    }
    for (const field of ['uid', 'emailLower', 'question', 'salt', 'answerHash']) {
      if (typeof rec[field] !== 'string' || rec[field].length === 0) {
        throw new Error(`${label}: record "${key}" missing valid "${field}"`);
      }
    }
  }
  return entries.length;
}

async function verifyRestore(backupFilePath, expectedChecksum) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ecotrack-restore-test-'));
  try {
    const restoredFile = path.join(tempDir, 'recovery-store.json');
    await fs.copyFile(backupFilePath, restoredFile);
    const restoredRaw = await fs.readFile(restoredFile, 'utf8');
    const actualChecksum = sha256(restoredRaw);

    if (expectedChecksum && actualChecksum !== expectedChecksum) {
      throw new Error(
        `Checksum mismatch! Expected ${expectedChecksum}, got ${actualChecksum}`
      );
    }

    const recordCount = validateStorePayload(restoredRaw, 'Restored backup');
    console.log(
      JSON.stringify({
        ok: true,
        action: 'restore_verified',
        backupFile: backupFilePath,
        recordCount,
        sha256: actualChecksum,
        verifiedAt: new Date().toISOString(),
      })
    );
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === '--verify-only') {
    const target = args[1];
    if (!target) {
      throw new Error('Usage: node scripts/backup-and-verify.mjs --verify-only <backup-file>');
    }
    const resolved = path.resolve(target);
    let expectedChecksum;
    try {
      expectedChecksum = (await fs.readFile(`${resolved}.sha256`, 'utf8')).trim().split(/\s+/)[0];
    } catch {
      console.warn('No .sha256 sidecar found; validating JSON schema only.');
    }
    await verifyRestore(resolved, expectedChecksum);
    return;
  }

  let sourceRaw;
  try {
    sourceRaw = await fs.readFile(RECOVERY_FILE, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      console.log(
        JSON.stringify({
          ok: true,
          action: 'backup_skipped',
          reason: `No local store found at ${RECOVERY_FILE}; testing empty backup cycle instead.`,
        })
      );
      sourceRaw = '{}';
    } else {
      throw err;
    }
  }

  validateStorePayload(sourceRaw, 'Source store');

  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(BACKUP_DIR, `recovery-store-${stamp}.json`);
  const checksum = sha256(sourceRaw);

  await fs.writeFile(backupFile, sourceRaw, 'utf8');
  await fs.writeFile(`${backupFile}.sha256`, `${checksum}  ${path.basename(backupFile)}\n`, 'utf8');

  console.log(
    JSON.stringify({
      ok: true,
      action: 'backup_created',
      backupFile,
      checksumFile: `${backupFile}.sha256`,
      sha256: checksum,
    })
  );

  // Immediately verify that the backup can be restored cleanly
  await verifyRestore(backupFile, checksum);
}

main().catch((err) => {
  console.error(
    JSON.stringify({
      ok: false,
      action: 'backup_verify_failed',
      error: err instanceof Error ? err.message : String(err),
    })
  );
  process.exit(1);
});
