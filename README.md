# 🪟 Vitrin — AI Tasarım Ajansı

Küçük işletmeler için mobil-öncelikli AI tasarım ajansı. İşletme markasını bir kez tanımlar,
sonra brief yazarak (ör. "yeni sezon indirimi") hazır sosyal medya görselleri üretir.

## Mimari

```
📱 Mobile (React Native / Expo)   ← cepteki ön yüz (sonra)
        │  Cloudflare tunnel
🚪 Backend (Node.js, bu repo)     ← orkestra: marka hafızası, prompt kurma, geçmiş
        │
🎨 fal.ai (Flux modeli)           ← görseli ASIL üreten dış servis (GPU)
```

**Önemli:** Görselleri Raspberry Pi üretmez. Pi sadece orkestra + barındırma + erişim
katmanıdır. Ağır üretim fal.ai'da olur (~$0.03/görsel, kullandıkça öde, peşin ücret yok).

## Ekonomi

| | |
|---|---|
| 1 görsel maliyeti | ~$0.03 (fal.ai, Flux dev) |
| Geliştirme/test | fal.ai kayıt bonusu ile **$0** |
| Satış modeli | abonelik/kredi → arbitraj marjı (~%80) |

## Klasör yapısı

```
vitrin/
├── backend/          # Node.js orkestra katmanı (Pi'da çalışacak)
│   ├── src/
│   │   ├── index.js          # Express sunucu
│   │   ├── config.js         # ayarlar (.env)
│   │   ├── db.js             # SQLite (MVP) — sonra MariaDB'ye geçeriz
│   │   ├── routes/generate.js
│   │   └── services/
│   │       ├── prompt.js     # marka + brief → görsel prompt'u
│   │       └── falai.js      # fal.ai çağrısı
│   ├── .env.example
│   └── Dockerfile
└── docker-compose.yml        # Pi'da deploy için
```

## Çalıştırma (yerel — Mac)

```bash
cd backend
cp .env.example .env          # FAL_KEY'i içine yaz (fal.ai → bedava kredi)
npm install
npm run dev
```

Test:
```bash
# Marka oluştur
curl -s localhost:4000/api/brands -H 'content-type: application/json' \
  -d '{"name":"Kahve Durağı","business_type":"cafe","primary_color":"#6F4E37","tone":"sıcak, samimi"}'

# Görsel üret (brandId yukarıdan gelen id)
curl -s localhost:4000/api/generate -H 'content-type: application/json' \
  -d '{"brandId":1,"brief":"hafta sonu filtre kahve %20 indirim"}'
```

## Yol haritası

- [x] Backend iskeleti + fal.ai entegrasyonu
- [ ] Marka kiti (logo + renk + ton) → prompt enjeksiyonu
- [ ] React Native (Expo) ön yüz: marka kurulumu, üret, galeri
- [ ] Pi'ya deploy + Cloudflare tunnel
- [ ] Gece zamanlayıcı: "yarının postunu önceden üret" + bildirim
- [ ] Kredi / faturalama
