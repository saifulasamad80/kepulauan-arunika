# Keputusan Tertulis Pemilik Produk & Skema — Kepulauan Arunika (`07–08`)

- **Proyek:** Bank Soal Kanonik & Prototipe Game Edukasi Kepulauan Arunika
- **Kelompok Usia:** `7–8 tahun` (`80/80` soal)
- **Pengesah:** Pemilik Produk & Pemilik Skema (User)
- **Tanggal Pengesahan:** 2026-12-13
- **Ruang Lingkup:** Acuan tertulis resmi bagi asisten AI (Cline) untuk melanjutkan normalisasi terbatas, revisi item near-duplicate, pembuatan manifest aset, dan pengembangan prototipe/MVP.
- **Batas Rilis:** Keputusan ini **membuka gate pengembangan/prototipe**, tetapi **bukan** persetujuan rilis publik dan **bukan** pengganti tinjauan Guru/SME.

---

## Keputusan 1 — Kontrak Skema `19` Key (`arunika-question-v1`)

1. **Kontrak Resmi:** Setiap objek soal pada `schema_version: "arunika-question-v1"` wajib memiliki tepat **19 key JSON datar (*flat keys*)**:
   1. `question_id`
   2. `age_group`
   3. `subject`
   4. `topic`
   5. `learning_objective`
   6. `question_format`
   7. `difficulty_level`
   8. `gameplay_trigger`
   9. `media_or_audio_cue`
   10. `question_text`
   11. `answer_options`
   12. `correct_answer`
   13. `answer_validation_note`
   14. `explanation`
   15. `hint`
   16. `feedback_correct`
   17. `feedback_incorrect`
   18. `reward_or_outcome`
   19. `sme_review_status`
2. **Klarifikasi Angka `18`:** Penyebutan `18 field kanonik` pada metadata artefak lama adalah rujukan historis (18 butir spesifikasi di mana `feedback_correct` dan `feedback_incorrect` ditulis dalam satu nomor), bukan jumlah key JSON fisik.
3. **Tindakan yang Diizinkan:**
   - Pertahankan struktur 19 key fisik pada seluruh 80 soal (jangan menggabung atau menghapus key).
   - Perbarui catatan `batch_quality_check.required_fields` dan validator agar memeriksa tepat `19` key wajib.

---

## Keputusan 2 — Makna `topic_distribution` (`arunika-question-v1`)

1. **Definisi Resmi `v1`:** Key envelope `topic_distribution` pada `arunika-question-v1` secara resmi bermakna **jumlah distribusi soal berdasarkan `subject`** (bukan `topic` granular), selaras dengan 8 artefak lokal yang sudah ada.
2. **Kebijakan Rename:** Key `topic_distribution` **tidak diubah namanya** pada `v1` untuk menghindari *breaking change*. Jika nanti dibutuhkan, rename menjadi `subject_distribution` (dan pemisahan distribusi `topic` granular) dijadwalkan pada `arunika-question-v2`.
3. **Aturan Validasi:** Validator lintas-batch `v1` wajib memeriksa kesesuaian nilai pada `topic_distribution` terhadap agregasi field `subject` di array `questions`.

---

## Keputusan 3 — Disposisi Empat Item Near-Duplicate

**Aturan Umum:** Jangan menghapus ID apa pun agar kontinuitas rentang ID dan total `80/80` soal tetap terjaga. Revisi dilakukan secara *in-place* pada ID target.

### Pasangan 1 — Logika (`ARU-07-08-RA-006` vs `ARU-07-08-PE-006`)
- **`ARU-07-08-PE-006` (Pulau Embun):** **PERTAHANKAN** (pola bilangan tambah tetap `+2`: `2, 4, 6, 8 -> 10`).
- **`ARU-07-08-RA-006` (Rimba Air):** **REVISI IN-PLACE** agar menguji pola bilangan berbeda yang tetap sesuai usia `7–8 tahun` (pilih salah satu: pola tambah tetap `+5` seperti `5, 10, 15, 20 -> 25`, atau pola berkurang tetap `-2` seperti `12, 10, 8, 6 -> 4`).
- Pastikan seluruh field terkait (`topic`, `learning_objective`, `media_or_audio_cue`, `question_text`, `answer_options`, `correct_answer`, `answer_validation_note`, `explanation`, `hint`, `feedback_correct`, `feedback_incorrect`) diperbarui konsisten.

### Pasangan 2 — Pendidikan Pancasila (`ARU-07-08-HB-005` vs `ARU-07-08-KJ-005`)
- **`ARU-07-08-HB-005` (Hutan Bunyi):** **PERTAHANKAN** (kompetensi menyimak / mendengarkan sampai selesai saat teman menyampaikan ide).
- **`ARU-07-08-KJ-005` (Kampung Jembatan):** **REVISI IN-PLACE** agar menguji kompetensi Pendidikan Pancasila yang berbeda dalam konteks penentuan warna jembatan, yaitu **musyawarah dan menerima hasil kesepakatan bersama dengan lapang dada** meskipun usulan pribadi tidak terpilih.
- Pastikan seluruh field terkait diperbarui konsisten dan ramah anak.

### Status Tinjauan SME
- Setelah revisi selesai, seluruh `80/80` soal **wajib tetap berstatus** `"Perlu Tinjauan Guru/SME"` (kapitalisasi boleh diseragamkan saat normalisasi) sampai tinjauan nyata oleh guru/pendidik dilakukan sebelum rilis publik.

---

## Keputusan 4 — Manifest & Aset Visual/Audio (Opsi A: Prototipe/MVP)

1. **Manifest Terpisah (Tanpa Mengubah Skema 19 Key):**
   - Buat file manifest terpisah: `asset-manifest-arunika-07-08-v1.json` yang memetakan seluruh `80/80` soal berdasarkan `question_id`.
   - Field `media_or_audio_cue` pada JSON soal tetap dipertahankan sebagai deskripsi/spesifikasi cue.
2. **Struktur Field Wajib Manifest Aset:**
   - `asset_id` (unik, mis. `AST-07-08-PE-007-IMG-01`)
   - `question_id` (cocok 1-ke-1 dengan ID bank soal)
   - `asset_type` (`image`, `animation`, `audio_sfx`, `audio_tts`)
   - `file_path` (path relatif di `assets/07-08/<island_code>/...`, atau `"runtime_tts"` untuk audio TTS runtime)
   - `source_cue_text` (salinan `media_or_audio_cue` yang dipenuhi)
   - `visual_or_audio_facts_to_verify` (angka, jumlah benda, warna, bentuk, atau isi audio yang wajib cocok dengan `correct_answer`)
   - `accessibility_alt` (teks alternatif ramah anak/disleksia)
   - `verification_status` (`Placeholder Prototipe` | `Belum Diverifikasi` | `Terverifikasi Cocok` | `Perlu Revisi Aset`)
3. **Strategi Tahap Prototipe/MVP (Opsi A):**
   - Untuk pengembangan dan uji coba prototipe, aset visual diperbolehkan menggunakan **placeholder SVG / HTML5 Canvas** yang secara akurat menampilkan angka/bentuk/warna sesuai `visual_or_audio_facts_to_verify`.
   - Untuk audio pembacaan soal, diperbolehkan menggunakan **TTS bawaan perangkat/browser** (mis. Web Speech API / Android TTS) dengan `file_path: "runtime_tts"`.
   - Seluruh entri tahap ini wajib ditandai `verification_status: "Placeholder Prototipe"`.
4. **Gate Rilis Publik (Tetap Berlaku):**
   - Sebelum rilis publik ke anak-anak/sekolah, seluruh soal bertipe observasi visual (`visual_observation` / `observasi_visual`) dan observasi audio (`audio_observation`) wajib memiliki aset final dan berstatus `"Terverifikasi Cocok"`.

---

## Ringkasan Tindakan Selanjutnya untuk Cline

Dengan disahkannya dokumen ini, Cline **diizinkan** untuk:
1. Merevisi `ARU-07-08-RA-006` dan `ARU-07-08-KJ-005` sesuai Keputusan 3 tanpa menghapus ID.
2. Menjalankan normalisasi terbatas lintas 8 artefak sesuai Keputusan 1 & 2 (termasuk menyeragamkan kapitalisasi `sme_review_status` menjadi `"Perlu Tinjauan Guru/SME"` dan memperbarui catatan `batch_quality_check`).
3. Membuat `asset-manifest-arunika-07-08-v1.json` (Opsi A) untuk seluruh `80/80` soal.
4. Menjalankan ulang audit lintas-batch dan memperbarui `PROGRESS.md`.

**Larangan yang tetap berlaku:** Jangan menyatakan bank soal sebagai "final", "siap rilis publik", atau "telah diverifikasi Guru/SME" sebelum tinjauan pendidik nyata dan verifikasi aset final selesai.
