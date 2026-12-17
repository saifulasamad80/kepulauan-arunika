# Progres Bank Soal Kanonik Kepulauan Arunika

## Status saat ini

- S5-02 Bagian 2 selesai: modal Toko Penjelajah, saldo/persistensi koin dan gear, efek gear 3D, stan Hub interaktif E/ketuk, dan 4 unit test ekonomi telah diimplementasikan. Validasi terakhir: `validate:bank`, `typecheck`, `npm test` (`25/25`), dan `build` lulus; warning ukuran vendor Three.js tetap non-fatal.

- Kelompok usia: `7–8 tahun`
- Progres kerja yang dikonfirmasi pengguna: `80/80` soal
- Bahasa konten: Bahasa Indonesia (`id-ID`)
- Workspace: `/home/saifulsamad/Development/Game`
- Status repository: bukan repository Git
- Status rilis: belum final; seluruh item memerlukan tinjauan Guru/SME

- S7-01 implementasi companion/avatar unlock dan alur direct-to-3D selesai secara kode. Validasi akhir: `validate:bank` lulus, `typecheck` lulus, `npm test` lulus (`44/44`), dan `build` lulus; warning ukuran vendor Three.js tetap non-fatal. Test awal yang mengharapkan default avatar lama sudah diperbarui sesuai kontrak S7-01 (`kupu`).

## Artefak lokal yang tersedia

| Artefak | Pulau | Rentang ID | Jumlah | Status audit struktural |
|---|---|---|---:|---|
| `bank-soal-kanonik-arunika-07-08-lembah-warna-001-008.json` | Lembah Warna (`LW`) | `ARU-07-08-LW-001–008` | 8 | Lulus audit struktural dan jawaban sadar tipe |
| `bank-soal-kanonik-arunika-07-08-teluk-pola-001-008.json` | Teluk Pola (`TP`) | `ARU-07-08-TP-001–008` | 8 | Diekstrak dari histori pesan indeks 45; lulus audit lintas-batch |
| `bank-soal-kanonik-arunika-07-08-teluk-pola-009-016.json` | Teluk Pola (`TP`) | `ARU-07-08-TP-009–016` | 8 | Lulus audit struktural dan jawaban sadar tipe |
| `bank-soal-kanonik-arunika-07-08-rimba-air-001-008.json` | Rimba Air (`RA`) | `ARU-07-08-RA-001–008` | 8 | Diekstrak dari histori pesan indeks 52; lulus audit lintas-batch |
| `bank-soal-kanonik-arunika-07-08-rimba-air-009-016.json` | Rimba Air (`RA`) | `ARU-07-08-RA-009–016` | 8 | Lulus audit struktural dan jawaban sadar tipe |
| `bank-soal-kanonik-arunika-07-08-pulau-embun-001-016.json` | Pulau Embun (`PE`) | `ARU-07-08-PE-001–016` | 16 | Pulih dari histori; lulus audit lintas-batch struktural |
| `bank-soal-kanonik-arunika-07-08-hutan-bunyi-001-016.json` | Hutan Bunyi (`HB`) | `ARU-07-08-HB-001–016` | 16 | Pulih dari histori; lulus audit lintas-batch struktural |
| `bank-soal-kanonik-arunika-07-08-kampung-jembatan-001-008.json` | Kampung Jembatan (`KJ`) | `ARU-07-08-KJ-001–008` | 8 | Pulih dari histori; lulus audit lintas-batch struktural |

## Sumber histori dan ekstraksi

- Sumber: `/home/saifulsamad/.cline/data/sessions/1797093251088_jpyds/1797093251088_jpyds.messages.json`.
- Pesan indeks `45` memuat array lengkap `TP-001–008`; timestamp histori: `1797096428276`.
- Pesan indeks `52` memuat array lengkap `RA-001–008`; timestamp histori: `1797096777605`.
- Kedua array diekstrak tanpa rekonstruksi dan dicocokkan kembali secara identik dengan payload histori.
- Envelope kedua artefak baru mengikuti kontrak artefak lokal: `schema_version`, `batch_metadata`, `previous_batch_audit`, `batch_quality_check`, `topic_distribution`, dan `questions`.

## Hasil audit lintas-batch 80 soal

- Delapan artefak JSON dapat diparse; total `80` soal dan `80` ID unik.
- Seluruh rentang ID pulau lengkap, berurutan, sesuai kode pulau, `age_group: "7-8"`, dan `batch_size` masing-masing.
- Semua soal memiliki tepat `19` key flat sesuai kontrak resmi `arunika-question-v1`; angka `18` pada metadata lama adalah rujukan historis, bukan jumlah key fisik.
- Pemeriksaan `correct_answer` sadar tipe soal lulus untuk 80 soal; validator tidak boleh memaksa semua jawaban menjadi scalar.
- Semua field teks wajib yang diperiksa dan `media_or_audio_cue` terisi.
- Tidak ada pertanyaan dengan teks identik atau teks ternormalisasi identik.
- Dua pasangan near-duplicate telah ditindaklanjuti sesuai keputusan tertulis: PE-006 dan HB-005 dipertahankan; RA-006 dan KJ-005 direvisi in-place tanpa menghapus ID.
- Distribusi artefak: Pulau Embun `16`, Hutan Bunyi `16`, Teluk Pola `16`, Rimba Air `16`, Kampung Jembatan `8`, Lembah Warna `8`.
- Komposisi subjek dan format telah dihitung ulang; nama subjek/format tetap mempertahankan variasi kontrak yang ada dan belum dinormalisasi.
- Manifest aset prototipe terpisah telah dibuat untuk `80/80` soal; seluruh entri masih berstatus `Placeholder Prototipe`, sehingga aset final belum terverifikasi.

## Temuan yang memerlukan tinjauan Guru/SME

- Semua 80 item tetap memerlukan tinjauan Guru/SME; bank belum final atau siap rilis.
- Item observasi visual memerlukan verifikasi aset, angka/ciri yang terlihat, dan kecocokan jawaban dengan aset aktual.
- Instruksi yang menyentuh keselamatan atau kegiatan luar ruang memerlukan persetujuan batas tindakan aman untuk anak.
- Konsep faktual, kecocokan usia, kualitas pedagogis, dan alignment kurikulum belum diverifikasi secara formal.
- Status SME telah dinormalisasi menjadi `Perlu Tinjauan Guru/SME` pada seluruh `80/80` soal; ini bukan persetujuan Guru/SME.
- `topic_distribution` dipertahankan sebagai distribusi berdasarkan `subject` sesuai Keputusan 2; tidak ada rename pada v1.

## Keterbatasan dan validasi

- Audit ini memverifikasi struktur, kontinuitas ID, payload histori, kunci jawaban berbasis opsi, field wajib, dan duplikasi heuristik; bukan persetujuan editorial, faktual, pedagogis, aset, atau rilis.
- Artefak `TP-001–008` dan `RA-001–008` bersumber dari histori lokal Cline, bukan dari file awal workspace.
- Workspace tidak memiliki `package.json`; lint, typecheck, test, dan build project tidak tersedia.
- Normalisasi terbatas diterapkan pada seluruh delapan artefak JSON agar kontrak v1 dan status SME konsisten.

## Validasi terakhir

- Ekstraksi histori TP dan RA: lulus; masing-masing 8 soal, ID lengkap, dan 19 key per soal.
- Audit lintas-batch: lulus tanpa error struktural; `80` soal, `80` ID unik.
- Exact-match terhadap payload histori: lulus untuk pesan indeks `45` dan `52`.
- Pemeriksaan duplikasi pascarevisi: dua target near-duplicate direvisi sesuai keputusan tertulis; tidak ada ID yang dihapus.
- Status rilis publik: tetap tertahan sampai tinjauan Guru/SME nyata dan aset final berstatus `Terverifikasi Cocok` tersedia.

## Implementasi keputusan tertulis 2026-12-13

- `DECISIONS.md` dibaca sebagai keputusan resmi Pemilik Produk & Skema; gate pengembangan/prototipe terbuka, tetapi gate rilis publik tetap tertutup.
- Kontrak `arunika-question-v1` dinormalisasi terbatas: seluruh `80/80` soal memiliki tepat `19` key flat, dan `batch_quality_check.required_fields` menyebut kontrak 19 key.
- `topic_distribution` dipertahankan sebagai distribusi berdasarkan `subject`; tidak ada rename pada v1.
- `ARU-07-08-RA-006` direvisi in-place menjadi pola `5, 10, 15, 20 -> 25` dengan field terkait diperbarui konsisten.
- `ARU-07-08-KJ-005` direvisi in-place menjadi skenario musyawarah pemilihan warna jembatan dan menerima hasil kesepakatan bersama.
- Kapitalisasi `sme_review_status` diseragamkan menjadi `Perlu Tinjauan Guru/SME` untuk seluruh `80/80` soal; status tinjauan tidak dinaikkan menjadi lulus.
- Manifest `/home/saifulsamad/Development/Game/asset-manifest-arunika-07-08-v1.json` dibuat dengan pemetaan `80/80` `question_id`, field manifest wajib, path placeholder relatif atau `runtime_tts`, dan status `Placeholder Prototipe`.

## Validasi setelah implementasi

- Audit lintas-batch: lulus; `8` artefak, `80` soal, `80` ID unik, dan `19` key per soal.
- `topic_distribution` lulus terhadap agregasi `subject` pada setiap artefak.
- Kunci jawaban lulus untuk scalar maupun list/urutan; `ARU-07-08-RA-006` dan `ARU-07-08-KJ-005` sesuai keputusan revisi.
- Manifest lulus pemetaan satu-ke-satu dengan `80/80` soal, `80` asset ID unik, dan `80` status `Placeholder Prototipe`.
- Status rilis publik tetap tertahan sampai tinjauan Guru/SME nyata dan aset final berstatus `Terverifikasi Cocok` tersedia.

## S3-01 — Implementasi Dunia 3D Lembah Warna dan QA browser (2026-12-14)

- Modul baru `/home/saifulsamad/Development/Game/src/world/islandScene.ts` menyediakan scene Three.js prosedural untuk Lembah Warna: laut, pulau hijau bertingkat, jalan, jembatan, pohon, bunga, karakter blok berbasis avatar, gerak keyboard/sentuh, lompat, kamera third-person, resize responsif, fallback WebGL, dan `dispose()` untuk resource/runtime cleanup.
- `/home/saifulsamad/Development/Game/src/main.ts` memasang HUD Mode Jelajah 3D di atas layar soal Lembah Warna, menyediakan tombol `Buka Soal Sekarang`, `Kembali ke Peta`, D-pad sentuh, dan tombol lompat. Re-render dan navigasi membersihkan world aktif; transisi melakukan auto-scroll ke atas.
- QA browser diperbaiki: label audio HB-001/HB-006 tidak membocorkan angka jawaban, nama onboarding dipulihkan saat avatar diganti, grup aksi soal memiliki gap 12px dengan tinggi tombol minimal 44px, dan aksi TTS tidak lagi melakukan re-render penuh.
- Validasi terminal sesi ini gagal menghasilkan output yang dapat diamati; perintah tidak diulang sesuai instruksi runner. Scrum Master diminta menjalankan `npm run validate:bank`, `npm run typecheck`, dan `npm run build`.

## S3-03 — Ekspansi Dunia 3D ke 6 Pulau dan Kustomisasi Topi (2026-12-15)

- Tema 3D baru diterapkan untuk `LW`, `TP`, `RA`, `PE`, `HB`, dan `KJ` melalui `/home/saifulsamad/Development/Game/src/world/islandThemes.ts`, termasuk warna langit/laut/daratan, batas jelajah, dekorasi, dan warna Guardian.
- `/home/saifulsamad/Development/Game/src/world/islandInteractables.ts` digeneralisasi: `LW` mempertahankan 8 landmark presisi; lima pulau lain memetakan seluruh pertanyaan pulau menjadi 8/16 titik interaksi, dengan pertanyaan terakhir sebagai Guardian di ujung utara. Total titik question-linked adalah `80/80` dan setiap pulau memiliki satu Guardian.
- `/home/saifulsamad/Development/Game/src/game/storage.ts` menambahkan `hatId` backward-compatible dengan default `none`, empat pilihan topi, sanitasi/normalisasi payload, dan penyimpanan lokal.
- `/home/saifulsamad/Development/Game/src/world/islandScene.ts`, `/home/saifulsamad/Development/Game/src/ui/islandExplorer.ts`, dan `/home/saifulsamad/Development/Game/src/main.ts` sekarang meneruskan pulau aktif, tema, soal, progres, Guardian, dan topi ke dunia 3D. HUD, hitungan progres, nama Guardian, dan lencana bersifat dinamis untuk semua pulau.
- Validasi lokal: `npm run validate:bank` **LULUS** (`80/80`); `npm run typecheck` **LULUS**; `npm run build` **LULUS** (`vite build`, warning ukuran chunk Three.js >500 kB).
- Playtest browser localhost: onboarding → peta → Teluk Pola dan Lembah Warna berhasil membuka canvas WebGL, judul HUD dinamis, jumlah titik `16`/`8`, pemilihan topi `crown` tersimpan di `localStorage`, dan kembali ke peta berhasil. Console hanya melaporkan favicon `404` serta warning driver WebGL headless; tidak ada error aplikasi.
- **Status tiket:** menunggu Scrum Master melakukan full browser 3D playtest untuk keenam pulau, 80 titik, modal soal, Guardian, serta preservasi posisi karakter.

## Langkah berikutnya

1. Serahkan seluruh `80/80` soal untuk tinjauan Guru/SME.
2. Implementasikan atau produksi placeholder SVG/HTML5 Canvas dan runtime TTS sesuai manifest untuk prototipe.
3. Ganti placeholder dengan aset final dan verifikasi item visual/audio sebelum rilis publik.
4. Jalankan audit ulang setelah hasil tinjauan dan perubahan aset tersedia.

## S3-01 — Implementasi Dunia 3D Lembah Warna dan QA browser (2026-12-15)

- Modul `/home/saifulsamad/Development/Game/src/world/islandScene.ts` menyediakan dunia Three.js prosedural dengan laut, pulau bertingkat, jalan, jembatan, pohon, bunga, karakter blok berbasis avatar, kontrol WASD/panah, D-pad sentuh, lompat, kamera third-person, batas gerak, resize, fallback WebGL, dan `dispose()` untuk membersihkan RAF, listener, geometry, material, renderer, serta canvas.
- `/home/saifulsamad/Development/Game/src/main.ts` memasang HUD Mode Jelajah 3D untuk Lembah Warna, kontrol sentuh, tombol buka soal/kembali peta, preservasi input nama saat ganti avatar, label audio HB-001/HB-006 tanpa spoiler angka, dan auto-scroll saat render layar.
- `/home/saifulsamad/Development/Game/src/style.css` mempertahankan tinggi tombol minimal 44px, gap gameplay 12px, dan menambahkan ukuran/touch-action kontrol dunia.
- Validasi terminal tidak dapat dikonfirmasi: runner menahan proses dan tidak mengembalikan output yang dapat diamati meskipun dipanggil dengan timeout. `npm install` tidak dijalankan.

## S2-04 — Implementasi Guardian pulau dan paket review SME (2026-12-13)

- Modul `/home/saifulsamad/Development/Game/src/game/guardians.ts` dibuat dengan enam Guardian fiktif orisinal yang ramah anak dan non-kekerasan untuk `LW`, `TP`, `RA`, `PE`, `HB`, dan `KJ`.
- Integrasi render Guardian, styling kartu, script ekspor SME, dan script `export:sme` sedang diselesaikan. Soal JSON, manifest, `DECISIONS.md`, dan `SPRINT_BACKLOG.md` tidak diubah.
- Runner terminal VS Code tidak mengembalikan output observabel saat inspeksi sesi ini. Sesuai instruksi, command tidak diulang; Scrum Master diminta menjalankan `npm run validate:bank`, `npm run export:sme`, `npm run typecheck`, dan `npm run build`.

## S1-01 — Selesai dan terverifikasi Scrum Master (2026-12-13)

- Fondasi proyek dan file implementasi baru S1-01 dibuat oleh Cline: `package.json`, `tsconfig.json`, `index.html`, `scripts/validate-bank.mjs`, `src/data/types.ts`, `src/data/loader.ts`, `src/main.ts`, dan `src/style.css`.
- Blocker terminal runner Cline telah ditindaklanjuti dan diverifikasi langsung oleh Scrum Master:
  - `npm install`: lulus (`14` paket terpasang, `0` vulnerabilities).
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun tanpa error).
  - Seluruh 13 variasi `question_format` lintas 8 artefak terverifikasi tercakup oleh `normalizeQuestionFormat`.
- **Status tiket:** `S1-01` dinyatakan `DONE`; tiket aktif berikutnya adalah `S1-02`.
- **Status rilis:** tetap tertahan; tidak ada perubahan terhadap bank soal, manifest, status SME, atau gate rilis publik.

## S1-02 — Implementasi media prototipe (2026-12-13)

- Modul baru `src/media/tts.ts` membungkus Web Speech API dengan bahasa `id-ID`, kecepatan `0.92`, pembatalan ucapan sebelumnya, status `idle`/`speaking`/`unsupported`, callback status, dan fallback aman.
- Modul baru `src/media/visualRenderer.ts` menghasilkan SVG khusus dan berlabel aksesibilitas untuk `ARU-07-08-LW-001` sampai `ARU-07-08-LW-008`; soal pulau lain memakai kartu fallback berbasis manifest.
- `src/main.ts` menampilkan galeri 8 kartu Lembah Warna dengan badge `Placeholder Prototipe`, tombol `Bacakan (TTS)`, tombol `Hentikan`, dan status suara.
- `src/style.css` diperbarui untuk galeri responsif, kontrol fokus keyboard, kontras tinggi, dan kartu media.
- **Validasi (terverifikasi Scrum Master 2026-12-13):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun tanpa error).
- **Status tiket:** `S1-02` dinyatakan `DONE`; tiket aktif berikutnya adalah `S1-03`.

## S1-03 — Review Scrum Master: perlu perbaikan kecil (2026-12-13)

- Implementasi vertical slice Lembah Warna dibuat oleh Cline pada `src/game/engine.ts`, `src/main.ts`, dan `src/style.css`.
- Hasil validasi Scrum Master:
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: gagal 1 error (`src/main.ts:48` — `'app' is possibly 'null'`).
- Status tiket: `CHANGES_REQUESTED` — menunggu perbaikan TS18047 di `src/main.ts`, guard jawaban kosong pada `checkAnswer()`, dan penyempurnaan kontrol TTS saat pindah soal/klik `speak`.

## S1-03 — Perbaikan review diterapkan (2026-12-13)

- Mempersempit `#app` menjadi `HTMLElement` non-null setelah guard runtime sehingga `render()` aman untuk strict TypeScript.
- Menambahkan guard engine dan atribut `disabled` pada `Periksa Jawaban` untuk jawaban kosong pada soal non-`sequencing`.
- Menghentikan TTS saat `Lanjut Petualangan` atau `Main Lagi`; aksi `Bacakan Soal` dan `Hentikan` tidak lagi melakukan render penuh sehingga fokus keyboard dipertahankan.
- **Validasi ulang (terverifikasi Scrum Master 2026-12-13):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `1.12s`).
- **Status tiket:** `S1-03` dinyatakan `DONE`; tiket aktif terakhir Sprint 1 adalah `S1-04`.

## S1-04 — Implementasi ekspansi 6 pulau dan progres lokal (2026-12-13)

- Engine diperluas untuk seluruh `6` pulau dan `80/80` soal; peta menampilkan semua pulau sebagai siap dimainkan dengan jumlah soal dan progres tersimpan.
- Mode susun langkah hanya digunakan jika `question_format` adalah sequencing dan `Array.isArray(question.item.correct_answer)` bernilai benar. Sequencing dengan jawaban string memakai pilihan opsi biasa.
- Modul `/home/saifulsamad/Development/Game/src/game/storage.ts` menambahkan penyimpanan `localStorage` versi `arunika_mvp_progress_v1`, validasi payload, sanitasi nama panggilan, fallback in-memory, ringkasan per subject, dan reset progres.
- Panel Guru & Orang Tua baru berada di balik parental gate `7 × 6 = 42`, menampilkan progres `X/80`, pulau selesai, ringkasan subject, pemakaian hint, reward, dan catatan status prototipe. Reset menggunakan konfirmasi dua langkah.
- Integrasi visual placeholder dan TTS diterapkan ke pertanyaan dari semua pulau. Bank JSON, manifest, `DECISIONS.md`, dan `SPRINT_BACKLOG.md` tidak diubah.
- **Validasi (terverifikasi Scrum Master 2026-12-13):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `1.33s`).
- **Status tiket & sprint:** `S1-04` dinyatakan `DONE`; **Sprint 1 selesai (4/4 tiket `DONE`)**. Menunggu prioritas Sprint 2 dari Product Owner. Status rilis publik tetap tertahan sampai tinjauan Guru/SME dan aset final selesai.

## S2-01 — Implementasi reward replay, avatar penjelajah, dan wellness break (2026-12-13)

- `replayIsland()` di `/home/saifulsamad/Development/Game/src/game/engine.ts` kini hanya mengulang soal pulau aktif dan mempertahankan `earnedRewards` lintas pulau.
- `/home/saifulsamad/Development/Game/src/game/storage.ts` menambahkan empat avatar orisinal, `avatarId`, default aman, validasi ID, dan kompatibilitas mundur untuk payload `arunika_mvp_progress_v1` lama yang belum memiliki field avatar.
- `/home/saifulsamad/Development/Game/src/main.ts` menambahkan pilihan avatar di onboarding dan peta, serta menampilkan avatar pada header peta, permainan, dan layar selesai. Penyimpanan tetap lokal tanpa data pribadi.
- Engine melacak `sessionCompletedCount` dan menampilkan wellness break setiap kelipatan 5 soal selesai. Pengingat menyediakan `Lanjut Bermain` dan `Istirahat & Kembali ke Peta`; pilihan kedua menghentikan TTS dan mempertahankan progres.
- Validasi terminal belum dijalankan pada sesi ini. Sesuai instruksi runner, jika terminal VS Code hang command tidak diulang; Scrum Master diminta menjalankan `npm run validate:bank`, `npm run typecheck`, dan `npm run build`.

## S2-01 — Perbaikan regresi review di `src/main.ts` (2026-12-13)

- Tombol `Minta Petunjuk` dikembalikan pada `renderPlay()` ketika petunjuk belum terlihat.
- Tombol `Periksa Jawaban` sekarang tetap tersedia selama soal belum dapat dilanjutkan (`!canContinue`), termasuk setelah jawaban salah; tombol `Coba Lagi` tanpa handler dihapus.
- **Validasi ulang (terverifikasi Scrum Master 2026-12-13):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `853ms`).
- **Status tiket:** `S2-01` dinyatakan `DONE`; tiket aktif berikutnya adalah `S2-02`.

## S2-02 — Implementasi generator audio Web Audio API (2026-12-13)

- Modul baru `/home/saifulsamad/Development/Game/src/media/audioSynth.ts` menyediakan `isAudioSynthSupported()`, `playAudioCue()`, dan `stopAudioCue()` dengan inisialisasi lazy saat klik, fallback aman, penghentian cue aktif, envelope tanpa clipping, dan master gain maksimal `0.4`.
- Cue nyata tersedia untuk HB-001 (`bell_three`), HB-007 (`tempo_fast`/`tempo_slow`), HB-011 (`bell_soft`/`bell_loud`), HB-002 (`pattern_clap_rest`), dan HB-006 (`knock_two`).
- `/home/saifulsamad/Development/Game/src/main.ts` menambahkan helper kontrol audio, panel aksesibel dengan keterangan teks, integrasi stop saat next/replay/back-map/take-break, tombol `Kembali ke Peta` di layar bermain, dan menghapus wrapper visual ganda karena renderer sudah menyediakan `.visual-frame`.
- `/home/saifulsamad/Development/Game/src/style.css` menambahkan gaya panel dan kontrol audio.
- **Validasi (terverifikasi Scrum Master 2026-12-13):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `809ms`).
- **Status tiket:** `S2-02` dinyatakan `DONE`; tiket aktif berikutnya adalah `S2-03`.

## S2-03 — Renderer observasi visual 11 soal (2026-12-13)

- Modul baru `/home/saifulsamad/Development/Game/src/media/visualObservationRenderers.ts` menyediakan 11 renderer SVG terpisah dengan `viewBox="0 0 560 250"`, label teks, pola/garis pembatas, dan penanda bentuk yang tidak bergantung pada warna saja.
- Fakta visual yang dirender mencakup gitar dan getaran senar (`HB-003`), papan 6/4 satuan (`KJ-002`), pola simetri (`PE-007`), air cair menjadi balok es (`PE-011`), bagian tumbuhan (`RA-003`), tekstur kulit kayu/kelopak/air (`RA-007`), papan 6/4/5 balok (`RA-010`), tepi daun A/B bergerigi dan C rata (`RA-016`), segitiga/persegi/lingkaran (`TP-002`), papan 2+2 bintang seimbang (`TP-007`), serta tali A/B/C dengan panjang berbeda (`TP-016`).
- `/home/saifulsamad/Development/Game/src/media/visualRenderer.ts` kini memilih renderer khusus berdasarkan `question_id`; penggantian `aria-label` dari manifest, badge `Placeholder Prototipe`, renderer LW, dan fallback tetap dipertahankan.
- Bank JSON, manifest aset, `DECISIONS.md`, `SPRINT_BACKLOG.md`, dan `src/game/*` tidak diubah. `npm install` tidak dijalankan.
- **Validasi (terverifikasi Scrum Master 2026-12-13):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `1.00s`).
- **Status tiket:** `S2-03` dinyatakan `DONE`; tiket aktif terakhir Sprint 2 adalah `S2-04`.

## S2-04 — Guardian non-kekerasan dan paket ekspor tinjauan Guru/SME (2026-12-13)

- Modul baru `/home/saifulsamad/Development/Game/src/game/guardians.ts` menyediakan 6 Guardian fiktif orisinal non-kekerasan (`LW`, `TP`, `RA`, `PE`, `HB`, `KJ`) beserta sapaan penutup, lencana Penjaga Pulau, dan apresiasi akhir.
- `/home/saifulsamad/Development/Game/src/main.ts` menampilkan kartu Tantangan Guardian Pulau pada soal terakhir tiap pulau serta Lencana Penjaga Pulau dan apresiasi Guardian pada layar selesai.
- `/home/saifulsamad/Development/Game/scripts/export-sme-review.mjs` dan script `npm run export:sme` di `package.json` menghasilkan `/home/saifulsamad/Development/Game/SME_REVIEW_PACKET_07_08.md` (`80/80` soal dan `80/80` aset) untuk bahan tinjauan Guru/SME.
- **Validasi (terverifikasi Scrum Master 2026-12-13):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run export:sme`: lulus (`80/80` soal dan `80/80` aset -> `SME_REVIEW_PACKET_07_08.md`).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `1.78s`).
- **Status tiket & sprint:** `S2-04` dinyatakan `DONE`; **Sprint 2 selesai (4/4 tiket `DONE`)**. Status rilis publik tetap tertahan sampai tinjauan Guru/SME nyata dan aset final selesai.

## S3-01 — Perbaikan review kecil (2026-12-15)

- `src/main.ts` menambahkan flag `worldVisible` agar memilih jawaban, hint, atau aksi soal tidak memasang ulang panggung 3D; `Buka Soal Sekarang` menyembunyikan world dengan render terkontrol, dan tombol `Kembali ke Jelajah 3D` tersedia kembali pada layar soal Lembah Warna.
- `src/style.css` menaikkan `.button-small` untuk kontrol `Naik`/`Turun` dari `36px` menjadi `44px`.
- Delapan nilai `sme_review_status` di `bank-soal-kanonik-arunika-07-08-lembah-warna-001-008.json` dikapitalisasi menjadi `Perlu Tinjauan Guru/SME`; field lain tidak diubah.
- `npm install` tidak dijalankan dan `src/world/islandScene.ts` tidak diubah.
- **Validasi ulang (terverifikasi Scrum Master 2026-12-15):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `5.60s`).
- **Status tiket `S3-02` (terverifikasi Scrum Master 2026-12-15):** `S3-02` dinyatakan **`DONE`** — `src/world/islandInteractables.ts`, `src/world/islandScene.ts`, `src/ui/islandExplorer.ts`, dan `src/main.ts` diaudit bersih; `npm run validate:bank` (`80/80`), `npm run typecheck`, dan `npm run build` (`9.64s`) semuanya **LULUS**. Tiket aktif terakhir Sprint 3 adalah **`S3-03`** (ekspansi Dunia 3D ke seluruh 6 pulau & kustomisasi topi karakter 3D); playtest browser 3D penuh akan dijalankan Scrum Master pada penutupan Sprint 3.

## S3-03 — Ekspansi Dunia 3D ke 6 Pulau & Kustomisasi Topi 3D (2026-12-15)

- `src/world/islandThemes.ts` menyediakan tema 3D khas untuk 6 pulau (`LW`, `TP`, `RA`, `PE`, `HB`, `KJ`), termasuk warna lingkungan, dekorasi, batas pulau, dan warna Guardian.
- `src/world/islandInteractables.ts` memetakan seluruh `80/80` soal ke titik interaksi 3D dengan `6/6` Guardian 3D di ujung utara tiap pulau.
- `src/game/storage.ts`, `src/world/islandScene.ts`, `src/ui/islandExplorer.ts`, dan `src/main.ts` menambahkan kustomisasi topi 3D (`none`, `explorer`, `crown`, `flower` — backward-compatible) serta Mode Jelajah 3D dinamis untuk seluruh 6 pulau.
- **Validasi & Playtest Browser 3D Penuh (terverifikasi Scrum Master 2026-12-15):**
  - `npm run validate:bank`: lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm run build`: lulus (`vite build`, `dist/` terbangun dalam `12.04s`).
  - Playtest Browser 3D end-to-end di `http://127.0.0.1:5174/`: **LULUS (0 JS console error)** — Onboarding (nama tidak ter-reset saat ganti avatar), topi 3D `"Mahkota bintang"`, Lembah Warna 3D (gerak + `Lentera Warna` + modal soal + progres `1/8` tanpa reset canvas), Hutan Bunyi 3D + Mode Soal Cepat (`HB-001` audio synth), serta 4 pulau lainnya (`TP`, `RA`, `PE`, `KJ`) semuanya aktif dan lancar.
- **Status tiket & sprint:** `S3-03` dinyatakan `DONE`; **Sprint 3 selesai (3/3 tiket `DONE`)**. Status rilis publik tetap tertahan sampai tinjauan Guru/SME nyata dan aset final selesai.

## S4-01 — Polish Visual/Audio, Code-Splitting Three.js & Favicon (2026-12-15)

- Kartu fallback `audio_sfx` di `/home/saifulsamad/Development/Game/src/media/visualRenderer.ts` sekarang menampilkan pesan netral `Dengarkan bunyi melalui tombol audio di bawah.`, tetap mempertahankan ikon `🔔`, `asset_id`, dan `aria-label` tanpa spoiler.
- SVG `ARU-07-08-LW-003` dirapikan menjadi urutan tiga kartu `MERAH + KUNING = ?` dengan jarak simbol yang tidak tumpang tindih.
- `/home/saifulsamad/Development/Game/src/ui/islandExplorer.ts` memuat `islandScene` secara lazy, menampilkan indikator `Memuat dunia 3D...`, dan mengabaikan hasil import bila explorer sudah di-dispose. `/home/saifulsamad/Development/Game/vite.config.ts` memisahkan `three` ke vendor chunk.
- `/home/saifulsamad/Development/Game/public/favicon.svg` dibuat dan ditautkan dari `/home/saifulsamad/Development/Game/index.html`.
- **Validasi final:** `npm run validate:bank` lulus (`8` artefak, `80` soal, `80` ID unik, `80` manifest); `npm run typecheck` lulus; `npm run build` lulus. Output build memisahkan entry aplikasi `206.50 kB`, `islandScene` `11.83 kB`, dan vendor `three` `554.40 kB` (warning ukuran vendor Three.js tetap ada, tidak memblokir build).
- **Status tiket `S4-01` (terverifikasi Scrum Master 2026-12-15):** `S4-01` dinyatakan **`DONE`** (`validate:bank`, `typecheck`, `build` lulus dalam `4.28s`; entry turun ke `206.66 kB`). Catatan audit minor: 1 baris listener tombol sentuh Lompat di `src/ui/islandExplorer.ts:77` (`() => world.triggerJump()`) digabungkan ke awal tiket **`S4-02`** (Automated Unit Tests `npm test`). Status rilis publik tetap tertahan sampai tinjauan Guru/SME dan verifikasi aset final selesai.

## S4-02 — Automated Unit Tests Engine, Storage & Loader (2026-12-15)

- Listener tombol sentuh Lompat di `/home/saifulsamad/Development/Game/src/ui/islandExplorer.ts` sekarang memakai callback `() => world.triggerJump()`, sehingga referensi world terbaru dipakai setelah dynamic import selesai.
- Script `test` di `/home/saifulsamad/Development/Game/package.json` menjalankan suite built-in Node `node:test` dengan `--experimental-strip-types`; tidak ada dependency baru dan `npm install` tidak dijalankan.
- `/home/saifulsamad/Development/Game/tests/s4-02.test.ts` mencakup 17 test case untuk perpindahan soal, jawaban kosong, dua bentuk sequencing, reward replay lintas pulau, wellness break, kompatibilitas/sanitasi/fallback storage, ringkasan progres, 80 soal/6 pulau/13 format loader, dan format tak dikenal.
- Atribut import JSON ditambahkan pada `/home/saifulsamad/Development/Game/src/data/loader.ts` agar loader dapat dieksekusi langsung oleh Node test tanpa mengubah isi bank soal atau manifest.
- **Validasi final:** `npm run validate:bank` lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest); `npm run typecheck` lulus; `npm test` lulus (`17/17` test); `npm run build` lulus. Build tetap menghasilkan warning vendor Three.js >500 kB yang sudah ada dan tidak memblokir build.
- **Status tiket `S4-02` (terverifikasi Scrum Master 2026-12-15):** `S4-02` dinyatakan **`DONE`** (`validate:bank`, `typecheck`, `npm test` `17/17` lulus dalam `434ms`, `build` lulus dalam `7.60s`). Tiket aktif terakhir Sprint 4 adalah **`S4-03`** (PWA Offline-Installable: `manifest.webmanifest` + Service Worker).

## S5-04 — Perbaikan UI/Visual Review Playtest (2026-12-16)

- `/home/saifulsamad/Development/Game/src/style.css` menjadikan `.world-explorer` fixed full-screen (`100vw × 100vh`), `.world-canvas` absolute penuh viewport, serta HUD, minimap, banner Peti Emas, prompt interaksi, dan D-pad sebagai overlay gelap semi-transparan dengan blur.
- `/home/saifulsamad/Development/Game/src/ui/dailyQuestModal.ts` menambahkan tema modal gelap yang selaras dengan Toko melalui kelas modal, progress bar aksesibel per misi, dan keterangan `Misi berganti besok`; style terkait ditambahkan di `src/style.css`.
- `/home/saifulsamad/Development/Game/src/ui/islandExplorer.ts` menambahkan `<circle data-minimap-chest>` pada SVG minimap, memposisikannya saat Peti Emas muncul, dan menyembunyikannya setelah peti dibuka.
- Scope terjaga: `src/main.ts`, `src/world/openWorldScene.ts`, dan seluruh `src/game/*` tidak diubah; `npm install` tidak dijalankan.
- **Validasi lokal:** `npm run validate:bank` lulus (`80/80`); `npm run typecheck` lulus; `npm test` lulus (`33/33`); `npm run build` lulus (`vite build` dalam `10.60s`). Warning chunk vendor Three.js `555.03 kB` tetap non-fatal.
- **Status:** perbaikan kode selesai; menunggu Scrum Master melakukan live browser playtest ulang 1280×768 sebelum S5-04 ditandai `DONE`.
- **S4-03 — PWA Offline-Installable (2026-12-15):** `public/manifest.webmanifest` memakai metadata instalasi standar dan ikon SVG orisinal; `public/sw.js` memakai cache `arunika-pwa-v1`, pre-cache shell, network-first navigasi, serta stale-while-revalidate untuk aset statis termasuk chunk lazy 3D; `src/media/pwa.ts` mendaftarkan SW hanya pada production build dengan fallback error aman; manifest ditautkan dari `index.html`; test manifest/SW menambah suite menjadi `19/19`.
- **Validasi S4-03 (terverifikasi Scrum Master 2026-12-15):** `npm run validate:bank` lulus (`80/80`), `npm run typecheck` lulus, `npm test` lulus (`19/19` dalam `449ms`), `npm run build` lulus (`9.80s`), dan `dist/manifest.webmanifest` (`449` B), `dist/sw.js` (`1949` B), serta `dist/favicon.svg` (`891` B) terverifikasi tersedia.
- **Status tiket & sprint:** `S4-03` dinyatakan **`DONE`**; **Sprint 4 selesai (`3/3` tiket `DONE`; total Sprint 0–4: `16/16` tiket `DONE`)**. Status rilis publik tetap tertahan sampai tinjauan Guru/SME nyata (`SME_REVIEW_PACKET_07_08.md`) dan penggantian aset final selesai.

## S5-01 — Mega Open-World 3D Hub dan 6 Habitat (2026-12-16)

- `/home/saifulsamad/Development/Game/src/world/openWorldLayout.ts` menetapkan bounds `±68` (`136 × 136` unit), Hub `(0, 0)`, enam habitat, spawn, deteksi zona, dan pemetaan posisi seluruh `80/80` soal.
- `/home/saifulsamad/Development/Game/src/world/openWorldScene.ts` menambahkan satu scene Three.js lazy-loaded dengan lautan luas, tujuh daratan, jembatan hub/antar-zona, stan Toko Penjelajah, dekorasi, seluruh titik interaksi/Guardian, kamera `FOV 54`, gerak `11`, lari `15`, lompat, teleport, minimap callback throttled `~10 Hz`, touch input, fallback WebGL, dan cleanup.
- `/home/saifulsamad/Development/Game/src/ui/islandExplorer.ts`, `/home/saifulsamad/Development/Game/src/main.ts`, dan `/home/saifulsamad/Development/Game/src/style.css` mengubah Mode Jelajah menjadi viewport `100vw × 100vh` dengan HUD melayang, minimap SVG realtime, fast travel, banner interaksi `E`, kontrol sentuh, modal soal lintas zona, dan preservasi posisi.
- `/home/saifulsamad/Development/Game/tests/s4-02.test.ts` menambahkan test deteksi/spawn zona dan validasi koordinat `80/80` dalam bounds.
- **Validasi lokal:** `npm run validate:bank` lulus; `npm run typecheck` lulus; `npm test` lulus (`21/21`); `npm run build` lulus. Warning ukuran vendor Three.js >500 kB tetap ada dan tidak memblokir build. `npm install` tidak dijalankan.
- **Status tiket `S5-01` (terverifikasi Scrum Master 2026-12-16):** `S5-01` dinyatakan **`DONE`** (`validate:bank`, `typecheck`, `npm test` `21/21` lulus dalam `265ms`, `build` lulus dalam `4.58s`). Tiket aktif berikutnya adalah **`S5-02`** (Sistem Koin Bintang & Toko Penjelajah 3D — Gear Fungsional). Status rilis publik tetap tertahan sampai tinjauan Guru/SME dan aset final selesai.

## S5-02 — Sistem Koin Bintang & Toko Penjelajah 3D (2026-12-16)

- `src/game/shop.ts`, `src/game/storage.ts`, `src/game/engine.ts`, `src/ui/shopModal.ts`, `src/ui/islandExplorer.ts`, `src/main.ts`, dan `src/world/openWorldScene.ts` mengimplementasikan sistem Koin Bintang, modal `<dialog>` Toko Penjelajah (5 gear fungsional: `speed_boots`, `spring_boots`, `quest_beacon`, `rainbow_cape`, `explorer_pack`), efek 3D langsung tanpa reset posisi karakter, dan persistensi lokal backward-compatible.
- **Validasi (terverifikasi Scrum Master 2026-12-16):** `npm run validate:bank` lulus (`80/80`), `npm run typecheck` lulus, `npm test` lulus (`25/25` dalam `275ms`), `npm run build` lulus (`5.19s`), serta smoke test UI Toko & persistence lulus tanpa console error.
- **Status tiket:** `S5-02` dinyatakan **`DONE`**; tiket aktif berikutnya adalah **`S5-03`** (3D Pet Companion + Satwa Hidup di Tiap Habitat).

## S5-03 — 3D Pet Companion dan Satwa Hidup di Tiap Habitat (2026-12-16)

- `/home/saifulsamad/Development/Game/src/world/openWorldWildlife.ts` menambahkan wildlife prosedural Three.js pada enam habitat: kupu-kupu `LW`, kura-kura `TP`, cendrawasih `HB`, kucing hutan `RA`, kunang-kunang `PE`, dan burung kecil `KJ`, masing-masing dengan animasi berbasis waktu.
- Modul yang sama menyediakan `createPetCompanion()` untuk `pet_butterfly`, `pet_turtle`, dan `pet_cendrawasih`; pet mengikuti karakter menggunakan target belakang-samping, `lerp`, ayunan, dan kepakan ringan.
- `/home/saifulsamad/Development/Game/src/game/shop.ts` menambah tiga item pet dengan harga `65/80/110` Koin Bintang, helper `getActivePetId`, dan aturan eksklusif satu pet tanpa melepas gear lain. Persistensi existing tetap memakai `ShopItemId` yang sudah diperluas dan backward-compatible.
- `/home/saifulsamad/Development/Game/src/ui/shopModal.ts` mengelompokkan etalase menjadi **Perlengkapan & Kosmetik** dan **Pet Pendamping 3D**.
- `/home/saifulsamad/Development/Game/src/world/openWorldScene.ts` memasukkan wildlife dan pet ke scene, memanggil animasi setiap frame, menyinkronkan equip pet, dan membersihkan resource lewat cleanup scene yang sudah ada tanpa mereset posisi karakter.
- `/home/saifulsamad/Development/Game/tests/s4-02.test.ts` menambahkan 3 test pet: pembelian/auto-equip, eksklusivitas pet sambil mempertahankan gear, dan `getActivePetId`.
- **Validasi final lokal:** `npm run validate:bank` lulus (`8` artefak, `80` soal, `80` `question_id` unik, `80` entri manifest); `npm run typecheck` lulus; `npm test` lulus (`28/28`); `npm run build` lulus (`3.98s`). Warning chunk vendor Three.js `554.40 kB` tetap non-fatal.
- **Status tiket `S5-03` (terverifikasi Scrum Master 2026-12-16):** `S5-03` dinyatakan **`DONE`** (`validate:bank`, `typecheck`, `npm test` `28/28` lulus dalam `341ms`, `build` lulus dalam `4.97s`). Tiket aktif terakhir Sprint 5 adalah **`S5-04`** (*Positive FOMO* Ramah Anak: Misi Harian + Peti Emas Misteri Berkala).

## S5-04 — Positive FOMO: Misi Harian, Peti Emas Misteri & Full-Screen Overlay 3D (2026-12-16)

- `src/game/dailyQuests.ts`, `src/game/storage.ts`, `src/ui/dailyQuestModal.ts`, `src/world/openWorldScene.ts`, `src/ui/islandExplorer.ts`, `src/main.ts`, dan `src/style.css` mengimplementasikan 3 Misi Harian deterministik per tanggal lokal, Peti Emas Misteri 3D berkala (spawn ~8s, respawn ~45s, pilar cahaya, banner pengumuman, marker emas di minimap, bonus `+30` Koin anti-klaim ganda), serta layout full-screen 3D (`100vw × 100vh`) dengan HUD overlay semi-transparan.
- **Validasi & Re-Playtest Browser 3D (terverifikasi Scrum Master 2026-12-16):**
  - `npm run validate:bank`: lulus (`80/80`).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm test`: lulus (`33/33` unit test).
  - `npm run build`: lulus (`vite build`, `dist/` siap produksi).
  - Re-Playtest Browser 3D pada `http://127.0.0.1:4173/`: **LULUS (0 console error)** — kanvas 3D mengisi 100% viewport, Modal Misi Harian bertema gelap dengan 3 progress bar & teks `"Misi berganti besok"`, banner + marker titik emas `<circle data-minimap-chest>` aktif di SVG minimap, serta satwa hidup (Kura-kura Laut, Burung Cendrawasih) terlihat jelas.
- **Status tiket & sprint:** `S5-04` dinyatakan **`DONE`**; **Sprint 5 selesai (`4/4` tiket `DONE`; total Sprint 0–5: `20/20` tiket `DONE`)**. Status rilis publik tetap tertahan sampai tinjauan Guru/SME nyata (`SME_REVIEW_PACKET_07_08.md`) dan aset final selesai.

## S6-01 — Kontrol Roblox Mobile & Kamera Orbit 360° (2026-12-16)

- `/home/saifulsamad/Development/Game/src/world/openWorldLayout.ts` menambahkan helper murni `computeCameraRelativeMove`; dua test baru memverifikasi yaw `0` dan `Math.PI / 2`.
- `/home/saifulsamad/Development/Game/src/world/openWorldScene.ts` menambahkan kamera orbit berbasis `cameraYaw`, drag pointer pada canvas, tombol keyboard `Q`, tombol reset/rotasi melalui handle publik, gerak relatif kamera, dan cleanup listener saat dispose/paused.
- `/home/saifulsamad/Development/Game/src/ui/islandExplorer.ts` dan `/home/saifulsamad/Development/Game/src/style.css` menata D-pad di kiri-bawah, action pad di kanan-bawah, tombol rotasi kamera, interaksi di atas kontrol, `touch-action: none`, serta HUD/minimap kompak pada layar sempit.
- **Validasi lokal:** `npm run validate:bank`, `npm run typecheck`, `npm test` (`35/35`), dan `npm run build` lulus. Warning chunk vendor Three.js tetap non-fatal. `npm install` tidak dijalankan.
- **Status tiket `S6-01` (terverifikasi Scrum Master 2026-12-16):** `S6-01` dinyatakan **`DONE`** (`validate:bank`, `typecheck`, `npm test` `35/35` lulus dalam `688ms`, `build` lulus dalam `7.17s`, plus smoke test 3 viewport `1280×768`, `773×697`, `390×844`). Tiket aktif berikutnya adalah **`S6-02`** (Efek Suara Game 3D SFX + Mute/Unmute & Partikel Bintang 3D).

## S6-02 — Efek Suara Game 3D (SFX + Mute/Unmute) & Partikel Bintang 3D (2026-12-16)

- `src/media/gameSfx.ts`, `src/world/openWorldParticles.ts`, `src/game/storage.ts` (`soundMuted` backward-compatible), `src/world/openWorldScene.ts`, `src/ui/islandExplorer.ts`, dan `src/main.ts` mengimplementasikan 5 SFX ramah anak (`jump`, `correct`, `shop_buy`, `quest_claim`, `chest_open`), tombol Mute/Unmute di HUD, dan efek ledakan partikel bintang 3D (`triggerCelebration`).
- Duplikasi import/inisialisasi akibat patch timeout di `src/main.ts` dan tipe `triggerCelebration` di `IslandExplorer` dibereskan saat audit Scrum Master.
- **Validasi (terverifikasi Scrum Master 2026-12-16):** `npm run validate:bank` lulus (`80/80`), `npm run typecheck` lulus, `npm test` lulus (`38/38`), dan `npm run build` lulus.
- **Status tiket:** `S6-02` dinyatakan **`DONE`**; tiket aktif terakhir Sprint 6 adalah **`S6-03`** (📖 Buku Koleksi Satwa & Lencana Nusantara).

## S6-03 — Buku Koleksi Satwa & Lencana Nusantara (2026-12-16)

- `/home/saifulsamad/Development/Game/src/game/collection.ts` menambahkan enam stiker satwa Habitat Nusantara, enam lencana Guardian yang bersumber dari `ISLAND_GUARDIANS`, fungsi murni untuk kunjungan zona tanpa duplikasi, serta ringkasan progres `X/12`.
- `/home/saifulsamad/Development/Game/src/game/storage.ts` menambahkan `visitedZones` dengan default kosong dan parsing backward-compatible; `/home/saifulsamad/Development/Game/src/ui/collectionModal.ts` menampilkan modal gelap Buku Koleksi dengan kartu terbuka dan siluet terkunci.
- `/home/saifulsamad/Development/Game/src/ui/islandExplorer.ts`, `/home/saifulsamad/Development/Game/src/main.ts`, dan `/home/saifulsamad/Development/Game/src/style.css` menambahkan tombol HUD, pencatatan otomatis saat memasuki habitat termasuk teleport, dan tampilan responsif.
- `/home/saifulsamad/Development/Game/tests/s4-02.test.ts` menambahkan tiga test untuk anti-duplikasi/HUB, pembukaan satwa-lencana, dan payload lama tanpa `visitedZones`.
- **Validasi & Live Playtest Browser Desktop + Mobile (terverifikasi Scrum Master 2026-12-16):**
  - `npm run validate:bank`: lulus (`80/80`).
  - `npm run typecheck`: lulus (`tsc -b`, exit code `0`).
  - `npm test`: lulus (`41/41` unit test dalam `557ms`).
  - `npm run build`: lulus (`vite build`, `3.66s`).
  - Live Browser Playtest di `http://127.0.0.1:4173/` pada Desktop (`1280×768`) dan Mobile (`390×844`): **LULUS (0 console error)** — kamera orbit 360°, toggle Mute/Unmute SFX (`🔊`/`🔇`), modal `<dialog>` `📖 Buku Koleksi` (HUB dikecualikan, kunjungan ke `LW`/`TP`/`HB` otomatis membuka `3/12` kartu satwa beserta fakta singkat tanpa mereset kanvas 3D), serta kontrol 2-jempol mobile (`0` overlap, `0` horizontal overflow).
- **Status tiket & sprint:** `S6-03` dinyatakan **`DONE`**; **Sprint 6 selesai (`3/3` tiket `DONE`; total Sprint 0–6: `23/23` tiket `DONE`)**. Status rilis publik tetap tertahan sampai tinjauan Guru/SME nyata (`SME_REVIEW_PACKET_07_08.md`) dan aset final selesai.
