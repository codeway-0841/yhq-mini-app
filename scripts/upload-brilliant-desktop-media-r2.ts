#!/usr/bin/env tsx
/**
 * Desktop'dagi Brilliant media papkalarini (Brilliant_Videos, brilliant_videos,
 * Brilliant_All_Images, Brilliant_Audio/sounds/nux-narration) Cloudflare R2
 * (`brilliant-v1/media/...`) ga yuklaydi va oxirida `brilliant-v1/media-manifest.json.gz`
 * indeksini publish qiladi.
 */
import fs from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { R2StorageProvider } from '../server/modules/storage/r2-client'
import { BRILLIANT_R2_PREFIX } from '../server/modules/brilliant/brilliant-catalog'

const SOURCES = {
  videos: 'C:\\Users\\PC\\Desktop\\Brilliant_Videos\\_next\\static\\media',
  showcase: 'D:\\Desktop\\brilliant_videos',
  images: 'C:\\Users\\PC\\Desktop\\Brilliant_All_Images',
  narration: 'C:\\Users\\PC\\Desktop\\Brilliant_Audio\\sounds\\nux-narration',
} as const

const MIME_BY_EXT: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.riv': 'application/octet-stream',
}

interface MediaTask {
  category: keyof typeof SOURCES
  relPath: string
  r2Key: string
  localPath: string
  contentType: string
  bytes: number
}

function loadEnvFile(filePath: string): Record<string, string> {
  const out: Record<string, string> = {}
  if (!fs.existsSync(filePath)) return out
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const k = line.slice(0, eq).trim()
    let v = line.slice(eq + 1).trim()
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1)
    }
    out[k] = v
  }
  return out
}

function walkFiles(rootDir: string): string[] {
  if (!fs.existsSync(rootDir)) return []
  const out: string[] = []
  const stack = [rootDir]
  while (stack.length > 0) {
    const cur = stack.pop()!
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name)
      if (entry.isDirectory()) stack.push(full)
      else if (entry.isFile()) out.push(full)
    }
  }
  return out.sort()
}

function collectMediaTasks(prefix: string): MediaTask[] {
  const tasks: MediaTask[] = []
  for (const [cat, dir] of Object.entries(SOURCES) as Array<[keyof typeof SOURCES, string]>) {
    for (const full of walkFiles(dir)) {
      const ext = path.extname(full).toLowerCase()
      const mime = MIME_BY_EXT[ext]
      if (!mime) continue
      const stat = fs.statSync(full)
      if (stat.size === 0) continue
      const rel = path.relative(dir, full).split(path.sep).join('/')
      tasks.push({
        category: cat,
        relPath: rel,
        r2Key: `${prefix}/media/${cat}/${rel}`,
        localPath: full,
        contentType: mime,
        bytes: stat.size,
      })
    }
  }
  return tasks
}

async function main() {
  const concurrency = 24
  const prefix = BRILLIANT_R2_PREFIX
  const tasks = collectMediaTasks(prefix)
  if (tasks.length === 0) {
    throw new Error('Desktop media papkalari topilmadi')
  }

  const envFromFile = loadEnvFile(path.resolve(process.cwd(), '.env'))
  const merged = { ...envFromFile, ...process.env }
  const accountId = merged.CLOUDFLARE_ACCOUNT_ID || merged.R2_ACCOUNT_ID
  const accessKeyId = merged.CLOUDFLARE_R2_ACCESS_KEY_ID || merged.R2_ACCESS_KEY_ID
  const secretAccessKey = merged.CLOUDFLARE_R2_SECRET_ACCESS_KEY || merged.R2_SECRET_ACCESS_KEY
  const bucket = merged.CLOUDFLARE_R2_BRILLIANT_BUCKET || merged.CLOUDFLARE_R2_BUCKET || 'kivvi-library'

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error('R2 konfiguratsiyasi topilmadi (.env)')
  }

  const r2 = new R2StorageProvider({ accountId, accessKeyId, secretAccessKey, bucket })
  console.log(`[media-upload] R2 mavjud fayllar tekshirilmoqda (${prefix}/media/)...`)
  const existing = new Set(await r2.listObjects(`${prefix}/media/`, 20_000))
  const pending = tasks.filter((t) => !existing.has(t.r2Key))
  const totalMb = (tasks.reduce((s, t) => s + t.bytes, 0) / 1024 / 1024).toFixed(1)
  console.log(
    `[media-upload] Jami: ${tasks.length} fayl (${totalMb} MB), R2'da bor: ${existing.size}, yuklanadi: ${pending.length}`,
  )

  let cursor = 0
  let uploaded = 0
  let uploadedBytes = 0
  const errors: Array<{ key: string; message: string }> = []

  const worker = async () => {
    while (true) {
      const idx = cursor
      cursor += 1
      if (idx >= pending.length) return
      const task = pending[idx]
      let lastErr: unknown = null
      for (let attempt = 1; attempt <= 3; attempt += 1) {
        try {
          const buf = await readFile(task.localPath)
          await r2.uploadObject(
            task.r2Key,
            buf,
            task.contentType,
            'public, max-age=31536000, immutable',
          )
          uploaded += 1
          uploadedBytes += buf.byteLength
          if (uploaded % 100 === 0 || uploaded === pending.length) {
            console.log(
              `[media-upload] ${uploaded}/${pending.length} (${(uploadedBytes / 1024 / 1024).toFixed(1)} MB, xatolar=${errors.length})`,
            )
          }
          lastErr = null
          break
        } catch (err) {
          lastErr = err
          if (attempt < 3) await new Promise((r) => setTimeout(r, 500 * attempt))
        }
      }
      if (lastErr) {
        errors.push({ key: task.r2Key, message: lastErr instanceof Error ? lastErr.message : String(lastErr) })
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()))

  if (errors.length > 0) {
    console.error(`[media-upload] ${errors.length} ta xato (manifest publish qilinmadi):`)
    for (const e of errors.slice(0, 10)) console.error(`  - ${e.key}: ${e.message}`)
    process.exitCode = 1
    return
  }

  const pubBrilDir = path.resolve(process.cwd(), 'public', 'brilliant')
  const riveFiles = fs.existsSync(pubBrilDir)
    ? fs.readdirSync(pubBrilDir).filter((f) => f.endsWith('.riv')).sort()
    : []
  const soundFiles = fs.existsSync(path.join(pubBrilDir, 'sounds'))
    ? fs.readdirSync(path.join(pubBrilDir, 'sounds')).filter((f) => f.endsWith('.mp3')).sort()
    : []

  const manifest = {
    generatedAt: new Date().toISOString(),
    videos: tasks.filter((t) => t.category === 'videos').map((t) => ({ file: t.relPath, bytes: t.bytes })),
    showcase: tasks.filter((t) => t.category === 'showcase').map((t) => ({ file: t.relPath, bytes: t.bytes })),
    images: tasks.filter((t) => t.category === 'images').map((t) => ({ file: t.relPath, bytes: t.bytes })),
    narration: tasks.filter((t) => t.category === 'narration').map((t) => ({ file: t.relPath, bytes: t.bytes })),
    rive: riveFiles,
    sounds: soundFiles,
  }

  const manifestGz = gzipSync(Buffer.from(JSON.stringify(manifest), 'utf8'), { level: 6 })
  await r2.uploadObject(
    `${prefix}/media-manifest.json.gz`,
    manifestGz,
    'application/gzip',
    'public, max-age=3600',
  )

  // Lokal yengil nusxa ham qoldiramiz (offline/dev uchun)
  fs.writeFileSync(
    path.join(pubBrilDir, 'media-manifest.json'),
    JSON.stringify(manifest),
    'utf8',
  )
  console.log(
    `[media-upload] TAYYOR! ${uploaded} fayl + media-manifest.json.gz (${(manifestGz.byteLength / 1024).toFixed(1)} KB) yuklandi.`,
  )
}

main().catch((err) => {
  console.error('[media-upload] Xato:', err instanceof Error ? err.message : err)
  process.exit(1)
})
