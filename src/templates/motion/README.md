# Gerak untuk maskot channel

Renderer memakai waktu adegan, waktu kata dan ID pilihan untuk menggerakkan maskot dan diagram. Warna, tipografi, narasi dan aset channel tetap berasal dari storyboard. Pilihan kosong mempertahankan animasi bawaan.

Profil di profiles.ts mengatur arah, jarak, durasi dan frekuensi gerakan. Nama model yang sama pada paket berbeda mengikuti kurva paket masing-masing. Nama baru di katalog perlu ditambahkan ke profil sebelum publikasi.

## Sumber gerak

- [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar/blob/439b98af08b04400f8fd8a8dd19cd773c0c96532/core/lib.js) menyediakan interpolasi monotone untuk lemo.ts.
- [Claude Animation Skills](https://github.com/artemnovitckii/claude-animation-skills/blob/e225238a715e5533c0c8f1579eb159a2b849760a/skills/stick-figure/engine/template/web/lib.js) menyediakan keyframe dan easing di claude.ts.
- [Animation Styles](https://github.com/deenukhan/animation-styles/blob/7f7afbd4c5a216135e51be354cb245dcfabedb3a/src/story.ts) menyediakan storyAt. Posisi, kemiringan dan tingkat pengisian mengatur kemunculan diagram, lengan dan badan maskot.
- [Animate Skills](https://github.com/jxngrx/animate-skills/blob/7e5eb56feb2dd573f890e1b7b34748af43d58263/plugins/animate/skills/animate/kit/core.js) menyediakan fungsi EZ di animate.ts.
- [Animation Skills Madhav Somani](https://github.com/madhavsomani/animation-skills/blob/d2b562dd4a0aa1a8cf7d6a35b6719318cf372c51/skills/canvas-explainer/template-remotion/src/kit/camera.tsx) menyediakan camAt, shake dan handheld.
- [Motion Graphics Skills](https://github.com/charlie947/motion-graphics-skills/blob/d99fc1b353532f2384d93a1441337d4d41384a3b/skills/animated-chart/SKILL.md) mendeskripsikan pola empat fase yang diimplementasikan di index.ts.

Lisensi tersedia di ../licenses. File JS sumber yang dikutip telah diberi tipe TypeScript. Kode demo, karakter pihak ketiga, musik dan teks contoh tidak ditampilkan dalam video.

## Pemeriksaan

Dari root remotion-studio dengan youtube-autopilot di direktori sejajar, jalankan `node --import tsx scripts/test-motion.cjs` dan `node scripts/build-preview.cjs` setelah mengubah profil. Perbarui versi URL aset di dashboard/index.html setelah penerbitan.
