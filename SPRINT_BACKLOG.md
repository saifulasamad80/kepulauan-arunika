# Sprint Backlog — Kepulauan Arunika (MVP Usia 7–8 Tahun)

- **Product Owner (PO):** User
- **Scrum Master (SM):** Antigravity
- **Developer (Dev):** Cline (VS Code)
- **Acuan Kontrak:** `DECISIONS.md` & `PROGRESS.md`
- **Status Rilis Publik:** **DITAHAN** (Seluruh `80/80` soal masih `Perlu Tinjauan Guru/SME` dan seluruh aset masih `Placeholder Prototipe`)

---

## Protokol Kerja Tim (File-Based Handoff)

1. **Product Owner** menyetujui prioritas sprint dan keputusan produk.
2. **Scrum Master** mengatur status tiket di `SPRINT_BACKLOG.md`, menulis instruksi tiket aktif di `TASK_FOR_CLINE.md`, berkomunikasi lewat `TEAM_COMMS.md`, dan mengaudit hasil kerja Developer.
3. **Developer (Cline)** membaca `TEAM_COMMS.md` & `TASK_FOR_CLINE.md`, hanya mengerjakan tiket berstatus `READY`, lalu mencatat hasil di `PROGRESS.md` dan membalas di `TEAM_COMMS.md` (termasuk jika ada pertanyaan atau *blocker*).
4. Setelah Cline selesai, **Scrum Master** melakukan verifikasi sebelum memindahkan status tiket ke `DONE` dan membuka tiket berikutnya.

---

## Sprint 0 — Fondasi Data, Kontrak & Gate (SELESAI)

| ID | Tiket | Status | Verifikasi SM |
|---|---|---|---|
| `S0-01` | Pengesahan keputusan tertulis (`19` key, `topic_distribution`, near-duplicate, manifest aset Opsi A) di `DECISIONS.md` | `DONE` | Terverifikasi (`DECISIONS.md`) |
| `S0-02` | Revisi `RA-006` & `KJ-005`, normalisasi terbatas `80/80` soal, pembuatan `asset-manifest-arunika-07-08-v1.json`, dan audit lintas-batch | `DONE` | Terverifikasi (`PROGRESS.md`, `RA-006`, `KJ-005`, dan manifest `80/80` dicek) |

---

## Sprint 1 — Prototipe Web MVP Kepulauan Arunika (SELESAI · 4/4 DONE)

**Tujuan Sprint 1:** Menghasilkan prototipe web interaktif yang bisa dijalankan lokal (offline-ready) untuk memainkan bank soal Kepulauan Arunika usia `7–8 tahun` menggunakan aset placeholder SVG + runtime TTS (`id-ID`), dimulai dari *vertical slice* Pulau Lembah Warna lalu diskalakan ke 6 pulau.

| ID | Tiket | Status | Dependensi | Ringkasan Deliverable |
|---|---|---|---|---|
| `S1-01` | Setup Proyek Web Prototipe, Data Loader `80/80` Soal & Script Validator Otomatis | `DONE` | `S0-02` | `package.json` (Vite + TypeScript), loader 8 JSON + manifest, adapter normalisasi format di runtime, dan script `npm run validate:bank` (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S1-02` | Renderer Placeholder Visual (SVG) & Modul TTS Runtime (`id-ID`) | `DONE` | `S1-01` | Komponen visual placeholder berbasis manifest + pembacaan suara Web Speech API (`id-ID`) dengan fallback aman (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S1-03` | Playable Vertical Slice — Onboarding, Peta Kepulauan & Pulau Lembah Warna (8 Soal) | `DONE` | `S1-02` | Alur main lengkap 1 pulau (pilihan ganda, benar/salah, mengurutkan, skenario, observasi), hint bertahap, feedback positif, dan reward (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S1-04` | Ekspansi ke 6 Pulau (`80/80` Soal), Penyimpanan Progres Lokal & Panel Pantau Guru/Orang Tua | `DONE` | `S1-03` | Seluruh 6 pulau (`80/80` soal) dapat dimainkan, progres tersimpan lokal (`arunika_mvp_progress_v1`) tanpa data pribadi, dan Panel Guru/Orang Tua di balik *parental gate* `7 × 6 = 42` (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |

---

## Sprint 2 — Pengalaman Bermain Utuh, Media Observasi Nyata & Kesiapan Review SME (SELESAI · 4/4 DONE)

**Tujuan Sprint 2:** Menghidupkan seluruh 6 pulau dengan media observasi audio & visual nyata (*offline-ready*), memperkuat nuansa petualangan ramah anak (avatar, wellness break, Guardian non-kekerasan), dan menyediakan ekspor lembar tinjauan Guru/SME untuk 80 soal.

| ID | Tiket | Status | Dependensi | Ringkasan Deliverable |
|---|---|---|---|---|
| `S2-01` | Perbaikan Reward `replayIsland` + Avatar Penjelajah & Pengingat Istirahat (*Wellness Break*) | `DONE` | `S1-04` | Fix reward lintas pulau, 4 avatar penjelajah tersimpan lokal (`avatarId` backward-compatible), dan pengingat istirahat lembut tiap 5 soal (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S2-02` | Generator Audio Nyata (Web Audio API) untuk Soal `audio_observation` Hutan Bunyi | `DONE` | `S2-01` | Synth audio ringan Web Audio API (`HB-001`, `HB-007`, `HB-011`, `HB-002`, `HB-006`) + panel kontrol audio aksesibel (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S2-03` | Ilustrasi SVG Presisi untuk Soal `visual_observation` di 5 Pulau Lain (`TP`, `RA`, `PE`, `HB`, `KJ`) | `DONE` | `S2-02` | SVG khusus akurat sesuai fakta soal untuk seluruh 11 item observasi visual di luar Lembah Warna (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S2-04` | Momen Guardian Pulau Non-Kekerasan & Skrip Ekspor Lembar Review Guru/SME (`npm run export:sme`) | `DONE` | `S2-03` | 6 Guardian fiktif orisinal non-kekerasan pada soal terakhir & layar selesai + `SME_REVIEW_PACKET_07_08.md` (`80/80` soal) via `npm run export:sme` (terverifikasi SM: `validate:bank`, `export:sme`, `typecheck`, `build` lulus) |

---

## Sprint 3 — Transformasi ke Dunia 3D Sandbox Orisinal (`Three.js`) (SELESAI · 3/3 DONE)

**Tujuan Sprint 3:** Mengubah tampilan bermain dari kartu web menjadi **dunia petualangan 3D sandbox orisinal ala Roblox** menggunakan `Three.js` (karakter blok 3D berjalan & melompat, pulau 3D, objek interaktif & Guardian 3D), sambil memakai ulang seluruh mesin soal, media, dan penyimpanan Sprint 1–2 serta memperbaiki temuan QA browser.

| ID | Tiket | Status | Dependensi | Ringkasan Deliverable |
|---|---|---|---|---|
| `S3-01` | Dunia 3D Pulau Lembah Warna (`Three.js`), Karakter Blok 3D Jalan/Lompat & Perbaikan Bug QA Browser | `DONE` | `S2-04` | Scene 3D Lembah Warna + karakter blok 3D (`WASD`/panah/sentuh + lompat `Spasi`, kamera *third-person*) + 4 fix QA browser + `worldVisible` state (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S3-02` | 8 Objek Interaktif 3D Lembah Warna + Modal Tantangan Soal & Guardian Nara 3D | `DONE` | `S3-01` | 8 landmark/peti/jembatan/Guardian 3D interaktif (`Tekan E / Ketuk`) terhubung ke Modal `<dialog>` Soal tanpa reset posisi karakter + perubahan visual selesai (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S3-03` | Ekspansi Dunia 3D ke Seluruh 6 Pulau (`80/80` Titik Interaksi) & Kustomisasi Karakter 3D | `DONE` | `S3-02` | Tema 3D khas untuk `LW`, `TP`, `RA`, `PE`, `HB`, `KJ` + `80/80` titik interaksi & 6 Guardian 3D + kustomisasi topi karakter 3D (`hatId`) (terverifikasi SM: `validate:bank`, `typecheck`, `build`, & **Playtest Browser 3D Penuh 6 Pulau LULUS**) |

---

## Sprint 4 — Polish Kualitas, Performa, Automated Testing & PWA Offline-Installable (SELESAI · 3/3 DONE)

**Tujuan Sprint 4:** Menyempurnakan detail visual/audio dari temuan playtest 3D, mempercepat waktu muat lewat *code-splitting* `Three.js`, mengamankan kualitas kode dengan *automated unit tests* (`npm test`), dan menjadikan prototipe siap di-install secara *offline* sebagai PWA di HP/tablet/PC.

| ID | Tiket | Status | Dependensi | Ringkasan Deliverable |
|---|---|---|---|---|
| `S4-01` | Polish QA Visual/Audio (`HB-001` & `LW-003`), Code-Splitting `Three.js` & Favicon Orisinal | `DONE` | `S3-03` | Bebas spoiler pada kartu SVG `audio_sfx`, fix overlap `+`/`=` di `LW-003`, chunking `Three.js` (`index.js` turun ke `206 kB`), dan `public/favicon.svg` (terverifikasi SM: `validate:bank`, `typecheck`, `build` lulus) |
| `S4-02` | Automated Unit Tests (`npm test`) untuk Engine, Storage & Loader (+ fix 1 baris tombol Lompat) | `DONE` | `S4-01` | `17/17` unit test built-in `node:test` lulus + fix `() => world.triggerJump()` (terverifikasi SM: `validate:bank`, `typecheck`, `test`, `build` lulus) |
| `S4-03` | PWA Offline-Installable (`manifest.webmanifest` + Service Worker) | `DONE` | `S4-02` | `public/manifest.webmanifest`, `public/sw.js` (`arunika-pwa-v1` offline-first), registrasi aman `src/media/pwa.ts`, dan `19/19` unit test lulus (terverifikasi SM: `validate:bank`, `typecheck`, `test`, `build`, & artefak `dist/` lulus) |

---

## Sprint 5 — Arunika Open-World 3D (Roblox-Style Upgrade) (SELESAI · 4/4 DONE)

**Tujuan Sprint 5:** Meningkatkan prototipe menjadi game petualangan 3D *open-world* layar penuh ala Roblox dengan **1 mega map luas berzona habitat satwa Nusantara**, **ekonomi Koin Bintang & Toko barang fungsional**, **3D Pet Companion yang mengikuti karakter**, serta ***Positive FOMO* ramah anak** (Misi Harian & Peti Emas Misteri — tanpa uang asli/dark pattern).

| ID | Tiket | Status | Dependensi | Ringkasan Deliverable |
|---|---|---|---|---|
| `S5-01` | Full-Screen 3D Viewport + Mega Open-World Map (`140×140`, Hub Utama + 6 Zona Habitat Satwa, Minimap & Fast Travel) | `DONE` | `S4-03` | Kanvas 3D full-screen + HUD melayang, 1 peta luas `±68` terhubung jembatan dengan `80/80` titik interaksi & 6 Guardian, minimap SVG real-time, teleport 7 zona, `21/21` unit test lulus (terverifikasi SM: `validate:bank`, `typecheck`, `test`, `build` lulus) |
| `S5-02` | Sistem Koin Bintang & Toko Penjelajah 3D (*Speed Boots*, *Spring Boots*, *Quest Beacon* & Kosmetik Fungsional) | `DONE` | `S5-01` | Reward koin per jawaban/Guardian, Toko 3D di Hub & modal `<dialog>`, 5 gear fungsional 3D, `25/25` unit test lulus & smoke test UI/persistence lulus (terverifikasi SM: `validate:bank`, `typecheck`, `test`, `build` lulus) |
| `S5-03` | 3D Pet Companion (Mini Cendrawasih, Kura-kura, Kupu-kupu) + Satwa Hidup di Tiap Habitat | `DONE` | `S5-02` | Satwa 3D animasi di 6 habitat + 3 Pet Companion 3D eksklusif di Toko mengikuti karakter secara halus + `28/28` unit test lulus (terverifikasi SM: `validate:bank`, `typecheck`, `test`, `build` lulus) |
| `S5-04` | *Positive FOMO* Ramah Anak: Misi Harian (*Daily Quest*) + Peti Emas Misteri Berkala (*Golden Chest*) | `DONE` | `S5-03` | 3 misi harian deterministik + Peti Emas 3D berkala (banner + marker emas minimap + bonus `+30` koin) + kanvas 3D full-screen overlay + `33/33` unit test lulus & **Re-Playtest Browser 3D LULUS (0 console error)** |

---

## Sprint 6 — *Game Feel* ala Roblox Mobile, Efek Suara/Partikel 3D & Buku Koleksi (SELESAI)

**Tujuan Sprint 6:** Menyempurnakan kenyamanan bermain di **HP, tablet, dan desktop** dengan tata letak kontrol ala Roblox Mobile (D-pad kiri-bawah, Lompat & Aksi kanan-bawah, putar kamera 360°), menghidupkan dunia 3D dengan efek suara (*SFX*) & partikel bintang 3D, serta menambah **📖 Buku Koleksi Satwa & Lencana Nusantara**.

| ID | Tiket | Status | Dependensi | Ringkasan Deliverable |
|---|---|---|---|---|
| `S6-01` | Tata Letak Kontrol Roblox Mobile (Anti-Overlap) + Putar Kamera 360° (Drag Sentuh/Mouse & Tombol) | `DONE` | `S5-04` | D-pad kiri-bawah, Lompat/Rotasi/Aksi kanan-bawah, `touch-action: none`, kamera 360° & gerak relatif kamera, `35/35` unit test + smoke test 3 viewport (`1280×768`, `773×697`, `390×844`) lulus (terverifikasi SM: `validate:bank`, `typecheck`, `test`, `build` lulus) |
| `S6-02` | Efek Suara Game 3D (*SFX* + Mute/Unmute) & Partikel Bintang 3D | `DONE` | `S6-01` | 5 SFX Web Audio ramah anak (`gameSfx.ts`) + tombol Mute/Unmute tersimpan lokal + ledakan partikel bintang 3D (`openWorldParticles.ts`) + `38/38` unit test lulus (terverifikasi SM: `validate:bank`, `typecheck`, `test`, `build` lulus) |
| `S6-03` | 📖 Buku Koleksi Satwa & Lencana Nusantara (*Sticker/Encyclopedia Album*) | `DONE` | `S6-02` | Modal album koleksi 6 satwa habitat & 6 Lencana Guardian (`collection.ts`, `collectionModal.ts`), persistensi `visitedZones`, `41/41` unit test + **Live Playtest Desktop (`1280×768`) & Mobile (`390×844`) LULUS (0 console error)** |

---

## Sprint 7 — Alur Petualangan Organik (*Direct-to-3D* & *Running by Doing*) (SELESAI)

**Tujuan Sprint 7:** Membuat pengalaman masuk game terasa seperti petualangan *open-world* sesungguhnya — klik **Mulai Bertualang** langsung terjun ke Dunia 3D (Alun-Alun Utama / Hub), lalu **Teman Penjelajah** terbuka secara progresif saat pemain berjalan mengunjungi tiap habitat di dalam map (*running by doing*), bukan dipilih semua di layar awal.

| ID | Tiket | Status | Dependensi | Ringkasan Deliverable |
|---|---|---|---|---|
| `S7-01` | *Direct-to-3D* Onboarding + Unlock Teman Penjelajah Progresif (*Running by Doing*) | `DONE` | `S6-03` | Onboarding tanpa pilih teman langsung masuk 3D `HUB`, `src/game/companions.ts` membuka teman saat masuk habitat (`TP`/`HB`/`RA`) dengan selebrasi + ganti teman aktif live di `📖 Buku Koleksi` (termasuk starter `kupu`) tanpa reset 3D, `44/44` unit test & live playtest lulus |

---

## Catatan & Risiko Aktif (Dipantau Scrum Master)

- **Variasi nama `question_format` & `subject` lintas artefak:** Artefak lama (mis. Lembah Warna) memakai `pilihan_ganda`, `benar_salah`, `mengurutkan`, `skenario`, `observasi_visual`, sedangkan artefak lain memakai `multiple_choice`, `sequencing`, `scenario_based`, `visual_observation`, `audio_observation`, `calculation`, `logic`, `matching`. Di Sprint 1, tangani lewat **runtime adapter** agar file JSON kanonik tidak berubah sepihak.
- **Gate Rilis Publik:** Prototipe harus menampilkan penanda jelas bahwa ini adalah **Mode Prototipe (Menunggu Tinjauan Guru/SME & Aset Final)**.
