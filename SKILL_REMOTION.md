# SKILL_REMOTION.md — Panduan Prompt untuk Remotion Studio

> **Tujuan**: Memungkinkan kamu (user) meminta pembuatan video explainer baru lewat chat tanpa menulis kode. Cukup berikan prompt terstruktur, dan LLM akan menghasilkan JSON `Storyboard` yang siap dirender.

---

## 📋 Format Prompt Standar

```
Buat video [Shorts|Long] tentang "[Topik]"
- Niche: [niche channel, mis. "Teknologi AI", "Finance", "Edu"]
- Durasi target: [45-58s untuk Shorts | 8-12min untuk Long]
- Karakter: [deskripsi maskot: warna kulit, rambut, aksesoris, kepribadian]
- Poin kunci: 
  1. [Poin wajib 1]
  2. [Poin wajib 2]
  3. [Poin wajib 3]
  ...
- Gaya visual: [minimalis | colorful | corporate | hand-doodle | tech]
- Audio: [sudah ada file / generate Edge-TTS dari naskah berikut: "..."]
- Format output: [JSON Storyboard untuk Remotion]
```

---

## 🎬 Contoh Prompt Lengkap

```
Buat video Shorts tentang "Mengapa AI Tidak Akan Menggantikan Manusia"
- Niche: Teknologi AI & Masa Depan Kerja
- Durasi target: 55 detik
- Karakter: Robot lucu berwarna biru muda, mata besar, pakai kacamata, kepribadian: humoris, sedikit gugup tapi cerdas
- Poin kunci:
  1. AI hanya alat, bukan pengganti kreativitas
  2. Manusia punya empati & intuisi yang AI tak punya
  3. Kolaborasi Human+AI = hasil terbaik
  4. Sejarah: kalkulator tak buat matematikus hilang
  5. Skill baru: "Prompt Engineering" & "AI Oversight"
- Gaya visual: tech-colorful (biru, ungu, cyan, gradient gelap)
- Audio: generate Edge-TTS dari naskah yang dihasilkan LLM
- Format output: JSON Storyboard lengkap untuk Remotion Studio
```

---

## 📤 Output yang Diharapkan dari LLM

LLM harus menghasilkan **JSON valid** sesuai schema `Storyboard` (lihat `src/types/storyboard.ts`):

```json
{
  "metadata": {
    "title": "Mengapa AI Tidak Akan Menggantikan Manusia #shorts",
    "format": "shorts",
    "aspectRatio": "9:16",
    "totalDuration": 55,
    "audioFile": "voiceover.mp3",
    "fps": 30,
    "width": 1080,
    "height": 1920,
    "brandColors": {
      "primary": "#06B6D4",
      "secondary": "#7C3AED",
      "accent": "#22D3EE",
      "background": "#082F49",
      "text": "#F0FDFA"
    }
  },
  "scenes": [
    {
      "id": "scene-1",
      "narration": "AI tak akan ganti kamu. Tapi manusia yang pakai AI akan.",
      "audioFile": "voiceover.mp3",
      "audioStart": 0,
      "audioEnd": 8,
      "duration": 8,
      "character": {
        "expression": "surprised",
        "position": "center",
        "scale": 1.1,
        "action": "talk"
      },
      "visuals": [
        { "type": "icon", "content": "🤖❌👤", "animation": "pop" },
        { "type": "text-card", "content": "AI ≠ Replacement", "animation": "slide-up" }
      ],
      "background": { "type": "gradient", "colors": ["#082F49", "#06B6D4"] },
      "transition": { "type": "crossfade", "duration": 0.5 }
    },
    {
      "id": "scene-2",
      "narration": "AI cuma alat. Empati, intuisi, kreativitas? Itu domain manusia.",
      "audioStart": 8,
      "audioEnd": 18,
      "duration": 10,
      "character": { "expression": "thinking", "position": "left", "action": "think" },
      "visuals": [
        { "type": "icon", "content": "💡", "animation": "fade" },
        { "type": "icon", "content": "❤️", "animation": "pop" },
        { "type": "icon", "content": "🎨", "animation": "pop" }
      ],
      "background": { "type": "gradient", "colors": ["#06B6D4", "#7C3AED"] },
      "transition": { "type": "slide", "duration": 0.5 }
    }
  ]
}
```

---

## 🔧 Alur Kerja Otomatis (End-to-End)

```
1. User kirim prompt ke LLM (chat)
2. LLM generate JSON Storyboard + (opsional) naskah narasi
3. VPS (youtube-autopilot/n8n):
   a. Generate audio via Edge-TTS → voiceover.mp3
   b. Upload audio ke Supabase Storage / presigned URL
   c. Trigger GitHub Actions: repository_dispatch → render_video
      Payload: { storyboard: {...}, audio_url: "..." }
4. GitHub Actions (remotion-studio):
   a. Download audio
   b. Write storyboard.json
   c. npx remotion render → final.mp4
   d. Upload final.mp4 ke Supabase Storage
   e. Notify n8n/Telegram: "Video siap review"
5. User review di Dashboard/Telegram → Approve → Upload YouTube
```

---

## 📁 File Penting di Remotion Studio

| File | Fungsi |
|------|--------|
| `src/types/storyboard.ts` | **Kontrak JSON** — Zod schema + TS types (single source of truth) |
| `src/components/Character.tsx` | Maskot SVG modular + lip-sync + 5 ekspresi + spring physics |
| `src/components/SceneElements.tsx` | Kinetic typography, Counter, IconCard, ProgressRing, Transisi |
| `src/compositions/ShortsExplainer.tsx` | Komposisi 1080×1920 @ 30fps |
| `src/compositions/LongExplainer.tsx` | Komposisi 1920×1080 @ 30fps |
| `src/lib/spring.ts` | Preset spring physics (breathe, float, pop, dll.) |
| `src/lib/audio.ts` | Audio duration, WebVTT parsing, subtitle sync |
| `scripts/render-local.sh` | Render lokal: `./render-local.sh shorts storyboard.json` |
| `.github/workflows/render-video.yml` | CI/CD gratis via GitHub Actions |
| `scripts/upload-to-supabase.ts` | Upload hasil render ke Supabase Storage |


---

## 🎨 Kustomisasi Brand & Karakter

### Ganti Warna Brand
Edit `src/lib/colors.ts` → `brandPresets` atau override di `storyboard.metadata.brandColors`.

### Tambah Ekspresi Karakter
1. Tambah enum di `src/types/storyboard.ts` → `FaceExpressionSchema`
2. Tambah SVG path di `src/components/Character.tsx` → `EYE_SHAPES` & `MOUTH_SHAPES`
3. Update `MOUTH_SHAPES` untuk lip-sync shape baru

### Tambah Animasi Visual Baru
1. Tambah enum di `src/types/storyboard.ts` → `VisualAnimationSchema`
2. Tambah case di `VisualElementRenderer.getAnimationStyle()`

---

## 🚀 Quick Start (Render Lokal)

```bash
# 1. Masuk ke folder
cd remotion-studio

# 2. Install deps (sekali saja)
npm ci

# 3. Siapkan storyboard.json + voiceover.mp3 di public/audio/
#    (contoh ada di storyboard.sample.json)

# 4. Render Shorts
./scripts/render-local.sh shorts storyboard.json

# 5. Render Long
./scripts/render-local.sh long storyboard.json

# 6. Hasil di out/shorts_YYYYMMDD_HHMMSS.mp4
```

---

## 🔗 Integrasi dengan youtube-autopilot (VPS)

### content.py / n8n harus menghasilkan:
```python
# Output JSON yang dikirim ke GitHub Actions
payload = {
    "event_type": "render_video",
    "client_payload": {
        "storyboard": storyboard_dict,  # Sesuai src/types/storyboard.ts
        "audio_url": "https://supabase.co/storage/v1/object/public/.../voiceover.mp3"
    }
}
requests.post(
    f"https://api.github.com/repos/{OWNER}/remotion-studio/dispatches",
    headers={"Authorization": f"token {GITHUB_TOKEN}"},
    json=payload
)
```

### Supabase Schema Tambahan (migrasi)
```sql
-- Di youtube-autopilot/supabase/schema.sql
CREATE TABLE public.video_renders (
    id BIGSERIAL PRIMARY KEY,
    channel_id UUID REFERENCES public.channels(id),
    user_id UUID REFERENCES auth.users(id),
    format VARCHAR(10) CHECK (format IN ('shorts', 'long')),
    title VARCHAR(500),
    storyboard JSONB NOT NULL,
    audio_url TEXT,
    video_url TEXT,
    status VARCHAR(30) DEFAULT 'queued',
    github_run_id BIGINT,
    github_run_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## ✅ Checklist Sebelum Render

- [ ] `storyboard.json` valid (jalankan `npm run typecheck`)
- [ ] `voiceover.mp3` ada di `public/audio/` (atau URL aksesible)
- [ ] Durasi total scene ≈ durasi audio
- [ ] `audioStart`/`audioEnd` per scene konsisten
- [ ] Brand colors kontras (text readable on background)
- [ ] Karakter ekspresi sesuai narasi (thinking saat explain, happy saat hook, dll.)

---

## 🆘 Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Render timeout | Kurangi `concurrency` di workflow, atau potong durasi video |
| Audio tidak sinkron | Pastikan `audioStart`/`audioEnd` akurat; gunakan Whisper forced-alignment di VPS |
| Karakter tidak muncul | Cek `position` (left/center/right) dan `scale` |
| Warna brand tidak apply | Pastikan `--brand-*` CSS variables di `src/index.css` |
| GitHub Actions gagal install Chrome | Tambah step install dependencies (sudah ada di workflow) |

---

**Selamat membuat video! 🎬**  
Dengan arsitektur ini, VPS kamu tetap ringan (hanya generate JSON + audio), sementara rendering berat dihandle GitHub Actions gratis atau laptop lokal.
