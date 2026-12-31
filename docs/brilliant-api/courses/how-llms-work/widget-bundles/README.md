# Asl interaktiv widget bundle'ları

Brilliant saytidan (foydalanuvchining o'z sessiyasi bilan olingan imzolangan CDN havolalari orqali) **to'g'ridan-to'g'ri yuklab olingan xom widget JSON'lari**.

- **35 ta fayl**: 31 ta dars bundle'i + 4 ta `*.practice.json` (mashq to'plami)
- **28.2 MB**, **336 ta widget moduli**, ~28.6M belgi `compiledJs` (Elm -> JS)
- `manifest.json` — barcha bundle'lar ro'yxati, `urlBase` (imzo/query olib tashlangan), `universeCommit`, `universeState`, `packageUniverseHash`, `manifestKeys`, `compiledJsChars`

## Har bir bundle JSON tuzilmasi

```json
{
  "interactivesManifest": {
    "<AssetName>": {
      "toolkit": "ElmConfigElmToolkit",
      "data": { "moduleName": "<ElmModuleName>" }
    }
  },
  "compiledJs": "...",            // barcha widgetlarning kompilyatsiya qilingan Elm/JS kodi
  "universeCommit": "...",        // repo commit hash
  "universeState": "RepoState.ELMER_OWNED_REPO",
  "packageUniverseHash": "..."
}
```

`full-with-widgets.json` dagi savol `widget.assetName` / `widget.moduleName` maydonlari aynan shu `interactivesManifest` kalitlariga mos keladi.

## Eslatmalar

- Imzolangan CloudFront URL'lar vaqtinchalik; `manifest.json` da faqat query'siz `urlBase` saqlangan, cookie/token yo'q.
- Widgetlarni ishga tushirish uchun `compiledJs` ni izolyatsiya qilingan `jsdom` muhitida eval qilish va `extractWidgetBehavior` (rae yaratgan `api_client.ts`) orqali variant/to'g'ri javobni o'qish mumkin.
- Brilliant Terms of Use kontentni ko'paytirish/avtomatik yig'ishni ruxsatsiz taqiqlaydi — faqat ruxsat etilgan foydalanish uchun.
