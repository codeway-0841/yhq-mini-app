#!/usr/bin/env python3
"""Brilliant darslarining asl widget bundle'larini va engine chunk'larini yuklab oladi.

Faqat foydalanuvchining o'z sessiyasi bilan, lokal tadqiqot uchun.
Cookie/token hech qayerga yozilmaydi va ekranga chiqarilmaydi.

Misollar:
  # Bitta dars
  python scripts/download-brilliant-widgets.py --url \
    "https://brilliant.org/courses/geometry-fundamentals/introduction-73/polygons-angles-3/"

  # Katalogdagi bitta kursning BARCHA darslari
  python scripts/download-brilliant-widgets.py --slug geometry-fundamentals

  # Kursning bitta bobi
  python scripts/download-brilliant-widgets.py --slug geometry-fundamentals --chapter introduction-73

  # Engine (runtime + manager chunk'lari) ni ham yangilash
  python scripts/download-brilliant-widgets.py --slug geometry-fundamentals --engine

Sessiya: BRILLIANT_SESSION_COOKIE, BRILLIANT_CSRF_TOKEN, BRILLIANT_CF_CLEARANCE
(env yoki --env-file /path/to/.env).
"""

import argparse
import json
import os
import re
import sys
import time
import urllib.request

BASE = "https://brilliant.org"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36"
CATALOG = "docs/brilliant-api/data/catalog.json"


def load_credentials(env_file):
    values = dict(os.environ)
    if env_file:
        for line in open(env_file, encoding="utf-8"):
            if "=" in line:
                k, v = line.strip().split("=", 1)
                values.setdefault(k.strip(), v.strip())
    cookie = "; ".join(
        f"{name}={values[key]}"
        for name, key in [
            ("sessionid", "BRILLIANT_SESSION_COOKIE"),
            ("csrftoken", "BRILLIANT_CSRF_TOKEN"),
            ("cf_clearance", "BRILLIANT_CF_CLEARANCE"),
        ]
        if values.get(key)
    )
    if "sessionid=" not in cookie:
        raise SystemExit("Sessiya topilmadi: BRILLIANT_SESSION_COOKIE va BRILLIANT_CSRF_TOKEN ni bering")
    return cookie


def get(url, cookie=None, delay=0.3):
    headers = {"User-Agent": UA, "Accept": "text/html,application/json,*/*;q=0.8"}
    if cookie and url.startswith(BASE):
        headers["Cookie"] = cookie
    req = urllib.request.Request(url, headers=headers)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                return res.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < 2:
                time.sleep(2 * (attempt + 1))
                continue
            raise
    raise RuntimeError(f"Failed: {url}")


def next_data(html):
    m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        return None
    return json.loads(m.group(1))


def lesson_props(nd):
    outer = (nd or {}).get("props", {}).get("pageProps", {})
    inner = outer.get("pageProps", {}).get("pageProps", {})
    for pp in (outer, inner, outer.get("pageProps", {})):
        if isinstance(pp, dict) and pp.get("lesson") and pp.get("lessonContent"):
            return pp
        # /practice/ assessment sahifalari: lesson o'rniga practiceSet bor
        if isinstance(pp, dict) and isinstance(pp.get("practiceSet"), dict) and pp["practiceSet"].get("cdnUrl"):
            return pp
    return None


def download_bundle(url, out_path):
    data = json.loads(get(url).decode("utf-8"))
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    return {
        "urlBase": url.split("?")[0],  # imzo/query olib tashlanadi
        "bytes": os.path.getsize(out_path),
        "universeCommit": data.get("universeCommit"),
        "packageUniverseHash": data.get("packageUniverseHash"),
        "manifestKeys": list((data.get("interactivesManifest") or {}).keys()),
        "compiledJsChars": len(data.get("compiledJs") or ""),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", help="Bitta dars URLi")
    ap.add_argument("--slug", help="catalog.json dagi course slug")
    ap.add_argument("--all", action="store_true", help="Katalogdagi BARCHA 74 kurs / 3 241 dars")
    ap.add_argument("--chapter", help="Faqat shu chapter slug (--slug bilan)")
    ap.add_argument("--out", default="docs/brilliant-api/courses/custom")
    ap.add_argument("--env-file", help="Cookie'lar joylashgan lokal .env fayl")
    ap.add_argument("--engine", action="store_true", help="JS chunk'larini ham yuklash")
    ap.add_argument("--delay", type=float, default=0.4)
    args = ap.parse_args()
    if not args.url and not args.slug and not args.all:
        ap.error("--url, --slug yoki --all kerak")

    cookie = load_credentials(args.env_file)
    os.makedirs(args.out, exist_ok=True)

    tasks = []  # (course_slug, lesson_slug, url)
    if args.url:
        tasks.append(("custom", args.url.rstrip("/").split("/")[-1], args.url.rstrip("/") + "/"))
    else:
        catalog = json.load(open(CATALOG, encoding="utf-8"))
        courses = catalog["courses"] if args.all else [
            next((c for c in catalog["courses"] if c["slug"] == args.slug), None)
        ]
        if None in courses:
            raise SystemExit(f"Kurs topilmadi: {args.slug}")
        for course in courses:
            chapters = [ch for ch in course["chapters"] if not args.chapter or ch["slug"] == args.chapter]
            for ch in chapters:
                for node in ch["lessons"]:
                    if node.get("contentUrl"):
                        tasks.append((course["slug"], node.get("slug") or node["contentUrl"].strip("/").split("/")[-1], BASE + node["contentUrl"]))

    engine_chunks = set()
    full_crawl = bool(args.all)
    report_path = "docs/brilliant-api/site-snapshot/full-crawl-report.json" if full_crawl else None
    done = {}
    if report_path and os.path.exists(report_path):
        done = {r["url"]: r for r in json.load(open(report_path, encoding="utf-8")).get("lessons", [])}
    manifest = list(done.values()) if full_crawl else []

    for idx, (course_slug, lesson_slug, url) in enumerate(tasks, 1):
        if full_crawl and done.get(url) and not done[url].get("error") and (
            os.path.exists(os.path.join(args.out, course_slug, "widget-bundles", lesson_slug + ".json"))
            or os.path.exists(os.path.join(args.out, course_slug, "widget-bundles", lesson_slug + ".practice.json"))
        ):
            continue
        course_out = os.path.join(args.out, course_slug) if full_crawl else args.out
        lessons_dir = os.path.join(course_out, "lessons")
        bundles_dir = os.path.join(course_out, "widget-bundles")
        os.makedirs(lessons_dir, exist_ok=True)
        os.makedirs(bundles_dir, exist_ok=True)
        try:
            html = get(url, cookie, args.delay).decode("utf-8", "ignore")
            pp = lesson_props(next_data(html))
            if not pp:
                raise RuntimeError("lesson payload yo'q (login/paywall?)")
            if "lesson" in pp:
                lesson = pp["lesson"]
                slug = lesson.get("slug") or lesson_slug
                content = {"slug": slug, "url": url, "lesson": lesson,
                           "lessonContent": pp["lessonContent"],
                           "checkPracticeSet": pp.get("checkPracticeSet")}
                targets = [("lesson", lesson.get("assetBundleUrl")),
                           ("practice", (pp.get("checkPracticeSet") or {}).get("cdnUrl"))]
            else:
                ps = pp["practiceSet"]
                slug = ps.get("slug") or lesson_slug
                content = {"slug": slug, "url": url, "practiceSet": ps,
                           "assessmentTitle": pp.get("assessmentTitle")}
                targets = [("practice", ps.get("cdnUrl"))]
            with open(os.path.join(lessons_dir, slug + ".json"), "w", encoding="utf-8") as f:
                json.dump(content, f, ensure_ascii=False, indent=2)
            bundles = []
            for kind, burl in targets:
                if not burl:
                    continue
                fn = f"{slug}{'.practice' if kind == 'practice' else ''}.json"
                out_file = os.path.join(bundles_dir, fn)
                info = download_bundle(burl, out_file) if not os.path.exists(out_file) else {"file": fn, "cached": True}
                bundles.append({"kind": kind, "file": fn, **info})
                time.sleep(args.delay)
            if args.engine:
                for chunk in re.findall(r'src="(/_next/static/chunks/[^"]+\.js)"', html):
                    engine_chunks.add(chunk.split("/")[-1])
            entry = {"course": course_slug, "slug": slug, "url": url, "bundles": bundles}
            manifest = [m for m in manifest if m.get("url") != url] + [entry]
            mods = sum(len(b.get("manifestKeys", [])) for b in bundles)
            print(f"[{idx}/{len(tasks)}] {course_slug}/{slug}: {len(bundles)} bundle, {mods} modul", flush=True)
        except Exception as e:
            entry = {"course": course_slug, "slug": lesson_slug, "url": url, "error": str(e)}
            manifest = [m for m in manifest if m.get("url") != url] + [entry]
            print(f"[{idx}/{len(tasks)}] XATO {course_slug}/{lesson_slug}: {e}", file=sys.stderr, flush=True)
        if report_path and idx % 5 == 0:
            with open(report_path, "w", encoding="utf-8") as f:
                json.dump({"totalTasks": len(tasks), "processed": idx,
                           "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
                           "lessons": manifest}, f, ensure_ascii=False)
        time.sleep(args.delay)

    out_manifest = report_path or os.path.join(args.out, "manifest.json")
    with open(out_manifest, "w", encoding="utf-8") as f:
        json.dump({"totalTasks": len(tasks), "processed": len(manifest),
                   "updatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
                   "lessons": manifest}, f, ensure_ascii=False)

    if args.engine and engine_chunks:
        chunks_dir = "public/_next/static/chunks"
        os.makedirs(chunks_dir, exist_ok=True)
        for name in sorted(engine_chunks):
            path = os.path.join(chunks_dir, name)
            if not os.path.exists(path):
                open(path, "wb").write(get(BASE + "/_next/static/chunks/" + name))
        print(f"Engine: {len(engine_chunks)} chunk -> {chunks_dir}")
    print("Tayyor:", args.out)


if __name__ == "__main__":
    main()
