import fs from 'node:fs';
import { dataDir } from './db';

// آیا پوشه‌ی data روی یک دیسک (volume) جداگانه سوار شده؟ اگر نه، روی لیارا با هر استقرار/ری‌استارت پاک می‌شود.
export function storageInfo(dir = dataDir()) {
  let writable = false, separate = false;
  try { fs.accessSync(dir, fs.constants.W_OK); writable = true; } catch {}
  try { separate = fs.statSync(dir).dev !== fs.statSync('/').dev; } catch {}
  const forced = process.env.STORAGE_PERSISTENT === '1';
  const persistent = separate || forced;
  return { dir, writable, persistent, risky: process.env.NODE_ENV === 'production' && !persistent };
}
