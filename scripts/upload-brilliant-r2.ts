#!/usr/bin/env tsx
/**
 * Brilliant 74-kurslik lokal arxivni (`docs/brilliant-api/all-courses/`)
 * gzip bilan siqib Cloudflare R2 (`brilliant-v1/`) ga yuklaydi.
 *
 * Qoidalar:
 *  - Kalitlarni env yoki `--env-file` (default: `.env.r2`) dan o'qiydi, hech qayerga log qilmaydi.
 *  - Default: resume rejimi (`listObjects` bilan R2'da mavjud kalitlarni o'tkazib yuboradi).
 *  - Publish marker last: `brilliant-v1/catalog-index.json.gz` faqat barcha fayllar
 *    xatosiz yuklangandan keyin eng oxirida yuklanadi.
 *
 * Misollar:
 *   npx tsx scripts/upload-brilliant-r2.ts --dry-run
 *   npx tsx scripts/upload-brilliant-r2.ts --concurrency 12
 *   npx tsx scripts/upload-brilliant-r2.ts --env-file .env.r2 --force
 */
import fs from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import { gzip, gzipSync } from 'node:zlib'

const gzipAsync = promisify(gzip)
import { R2StorageProvider } from '../server/modules/storage/r2-client'
import {
  BRILLIANT_R2_PREFIX,
  buildLocalCatalogIndex,
} from '../server/modules/brilliant/brilliant-catalog'

interface CliArgs {
  dryRun: boolean
  force: boolean
  concurrency: number
  envFile: string | null
  prefix: string
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    dryRun: false,
    force: false,
    concurrency: 12,
    envFile: null,
    prefix: BRILLIANT_R2_PREFIX,
  }
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i]
    if (a === '--dry-run') args.dryRun = true
    else if (a === '--force') args.force = true
    else if (a === '--concurrency' && argv[i + 1]) {
      args.concurrency = Math.max(1, Math.min(48, Number(argv[++i]) || 24))
    } else if (a === '--env-file' && argv[i + 1]) {
      args.envFile = argv[++i]
    } else if (a === '--prefix' && argv[i + 1]) {
      args.prefix = argv[++i].replace(/^\/+|\/+$/g, '')
    }
  }
  return args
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

interface UploadTask {
  r2Key: string
  localPath: string
}

function collectTasks(archiveRoot: string, prefix: string): UploadTask[] {
  const allCoursesDir = path.join(archiveRoot, 'all-courses')
  const index = buildLocalCatalogIndex(archiveRoot)
  if (!index) throw new Error('docs/brilliant-api/data/catalog.json yoki all-courses/ topilmadi')

  const tasks: UploadTask[] = []
  for (const course of index.courses) {
    for (const ch of course.chapters) {
      for (const lesson of ch.lessons) {
        if (!lesson.available) continue
        const lessonPath = path.join(allCoursesDir, course.slug, 'lessons', `${lesson.slug}.json`)
        const regularBundle = path.join(allCoursesDir, course.slug, 'widget-bundles', `${lesson.slug}.json`)
        const practiceBundle = path.join(allCoursesDir, course.slug, 'widget-bundles', `${lesson.slug}.practice.json`)
        const bundlePath = fs.existsSync(regularBundle) ? regularBundle : practiceBundle

        if (fs.existsSync(lessonPath)) {
          tasks.push({
            r2Key: `${prefix}/courses/${course.slug}/lessons/${lesson.slug}.json.gz`,
            localPath: lessonPath,
          })
        }
        if (fs.existsSync(bundlePath)) {
          tasks.push({
            r2Key: `${prefix}/courses/${course.slug}/bundles/${lesson.slug}.json.gz`,
            localPath: bundlePath,
          })
        }
      }
    }
  }
  return tasks
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const archiveRoot = path.resolve(process.cwd(), 'docs', 'brilliant-api')
  const index = buildLocalCatalogIndex(archiveRoot)
  if (!index) {
    throw new Error('Catalog index qurib bo‘lmadi — docs/brilliant-api/all-courses/ mavjudligini tekshiring')
  }

  const tasks = collectTasks(archiveRoot, args.prefix)
  const indexGz = gzipSync(Buffer.from(JSON.stringify(index), 'utf8'), { level: 6 })

  if (args.dryRun) {
    let rawBytes = 0
    let gzBytes = indexGz.byteLength
    for (let i = 0; i < tasks.length; i += 1) {
      const raw = fs.readFileSync(tasks[i].localPath)
      rawBytes += raw.byteLength
      gzBytes += gzipSync(raw, { level: 6 }).byteLength
      if ((i + 1) % 1000 === 0 || i + 1 === tasks.length) {
        console.log(`[dry-run] ${i + 1}/${tasks.length} tekshirildi...`)
      }
    }
    const rawMb = (rawBytes / 1024 / 1024).toFixed(1)
    const gzMb = (gzBytes / 1024 / 1024).toFixed(1)
    const ratio = rawBytes > 0 ? ((gzBytes / rawBytes) * 100).toFixed(1) : '0'
    console.log(
      `[dry-run] Kurslar: ${index.totalCourses}, mavjud darslar: ${index.totalAvailableLessons}, fayllar: ${tasks.length} + 1 index`,
    )
    console.log(
      `[dry-run] Xom hajm: ${rawMb} MB -> Gzip hajm: ${gzMb} MB (${ratio}%), catalog-index.json.gz: ${(indexGz.byteLength / 1024).toFixed(1)} KB`,
    )
    return
  }

  const envFromFile = loadEnvFile(
    args.envFile ? path.resolve(process.cwd(), args.envFile) : path.resolve(process.cwd(), '.env'),
  )
  const merged = { ...envFromFile, ...process.env }
  const accountId = merged.CLOUDFLARE_ACCOUNT_ID || merged.R2_ACCOUNT_ID
  const accessKeyId = merged.CLOUDFLARE_R2_ACCESS_KEY_ID || merged.R2_ACCESS_KEY_ID
  const secretAccessKey = merged.CLOUDFLARE_R2_SECRET_ACCESS_KEY || merged.R2_SECRET_ACCESS_KEY
  const bucket = merged.CLOUDFLARE_R2_BUCKET || merged.R2_BUCKET

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error(
      'R2 konfiguratsiyasi to‘liq emas: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_R2_ACCESS_KEY_ID, CLOUDFLARE_R2_SECRET_ACCESS_KEY, CLOUDFLARE_R2_BUCKET kerak',
    )
  }

  const r2 = new R2StorageProvider({ accountId, accessKeyId, secretAccessKey, bucket })

  let existing = new Set<string>()
  if (!args.force) {
    console.log(`[upload] R2'dagi mavjud fayllar tekshirilmoqda (${args.prefix}/)...`)
    const keys = await r2.listObjects(`${args.prefix}/`, 50_000)
    existing = new Set(keys)
    console.log(`[upload] R2'da allaqachon bor: ${existing.size} ta fayl`)
  }

  const pending = tasks.filter((t) => !existing.has(t.r2Key))
  console.log(`[upload] Jami: ${tasks.length}, yuklanadi: ${pending.length}, concurrency=${args.concurrency}`)

  let cursor = 0
  let uploaded = 0
  let gzTotalBytes = 0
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
          const raw = await readFile(task.localPath)
          const gz = await gzipAsync(raw, { level: 3 })
          await r2.uploadObject(task.r2Key, gz, 'application/gzip', 'public, max-age=31536000, immutable')
          uploaded += 1
          gzTotalBytes += gz.byteLength
          if (uploaded % 50 === 0 || uploaded === pending.length) {
            console.log(
              `[upload] ${uploaded}/${pending.length} (${(gzTotalBytes / 1024 / 1024).toFixed(1)} MB gz, xatolar=${errors.length})`,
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

  await Promise.all(Array.from({ length: args.concurrency }, () => worker()))

  if (errors.length > 0) {
    console.error(`[upload] ${errors.length} ta xato yuz berdi (catalog-index.json.gz yuklanmadi):`)
    for (const e of errors.slice(0, 10)) console.error(`  - ${e.key}: ${e.message}`)
    process.exitCode = 1
    return
  }

  // Publish marker last: barcha dars va bundle'lar tayyor bo'lgach indeksni yuklaymiz
  await r2.uploadObject(
    `${args.prefix}/catalog-index.json.gz`,
    indexGz,
    'application/gzip',
    'public, max-age=300',
  )
  console.log(
    `[upload] TAYYOR! ${uploaded} ta yangi fayl + catalog-index.json.gz (${(indexGz.byteLength / 1024).toFixed(1)} KB) R2'ga yuklandi.`,
  )
}

main().catch((err) => {
  console.error('[upload-brilliant-r2] Xato:', err instanceof Error ? err.message : err)
  process.exit(1)
})
