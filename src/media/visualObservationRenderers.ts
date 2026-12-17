const svg = (content: string): string => `<svg class="question-svg" viewBox="0 0 560 250" role="img" aria-label="Ilustrasi observasi visual" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
const label = (x: number, y: number, value: string, size = 16): string => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="#17322d">${value}</text>`;
const box = (x: number, y: number, width: number, height: number): string => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="12" fill="#fff" stroke="#17322d" stroke-width="3"/>`;

function renderHb003(): string {
  const strings = [0, 1, 2, 3, 4, 5].map((offset) => `<path d="M205 ${91 + offset * 13} Q300 ${84 + offset * 13} 395 ${91 + offset * 13}" fill="none" stroke="#17322d" stroke-width="3"/>`).join('');
  const waves = [0, 1, 2].map((offset) => `<path d="M270 ${62 + offset * 12} q10 -8 20 0t20 0" fill="none" stroke="#b34d35" stroke-width="3"/>`).join('');
  return svg(`${label(280, 27, 'Senar gitar bergetar', 21)}<ellipse cx="300" cy="137" rx="85" ry="60" fill="#d58b4f" stroke="#17322d" stroke-width="5"/><circle cx="300" cy="137" r="25" fill="#fff8dc" stroke="#17322d" stroke-width="4"/><path d="M202 137h196M210 110h180M210 164h180" stroke="#70452f" stroke-width="8" stroke-linecap="round"/>${strings}${waves}${label(300, 223, 'getaran terlihat pada senar', 15)}`);
}

function measuredBoard(x: number, y: number, units: number, name: string): string {
  const width = units * 48;
  const marks = Array.from({ length: units + 1 }, (_, index) => `<path d="M${x + index * 48} ${y}v48" stroke="#17322d" stroke-width="2"/>`).join('');
  return `${box(x, y, width, 48)}${marks}${label(x + width / 2, y + 76, `${name} (${units})`, 17)}`;
}

function renderKj002(): string {
  return svg(`${label(280, 27, 'Pengukuran panjang pada kisi satuan', 20)}<path d="M48 58v142M48 58h464" stroke="#b34d35" stroke-width="4" stroke-dasharray="7 5"/>${measuredBoard(72, 74, 6, 'A')}${measuredBoard(72, 157, 4, 'B')}${label(48, 218, 'mulai', 13)}${label(280, 239, 'setiap kotak = 1 satuan', 14)}`);
}

function renderPe007(): string {
  return svg(`${label(280, 25, 'Tiga pola untuk dibandingkan', 20)}${box(22, 45, 164, 160)}<path d="M104 57v136" stroke="#b34d35" stroke-width="2" stroke-dasharray="6 5"/><path d="M104 78c-36-28-65 14-33 36-27 26 4 52 33 21 29 31 60 5 33-21 32-22 3-64-33-36Z" fill="#b7e9a7" stroke="#17322d" stroke-width="4"/>${label(104, 225, '1  simetris', 15)}${box(198, 45, 164, 160)}<path d="M230 176 330 76" stroke="#17322d" stroke-width="8" stroke-linecap="round"/>${label(280, 225, '2  satu garis miring', 14)}${box(374, 45, 164, 160)}<circle cx="425" cy="126" r="12" fill="#b34d35"/><circle cx="425" cy="158" r="12" fill="#b34d35"/>${label(456, 225, '3  titik di kiri', 14)}`);
}

function renderPe011(): string {
  return svg(`${label(280, 27, 'Perubahan wujud air', 21)}<path d="M166 63h96l-12 112h-72Z" fill="#dff1f5" stroke="#17322d" stroke-width="4"/><path d="M178 124h72" stroke="#5595d8" stroke-width="12"/><path d="M281 119h70m-16-15 16 15-16 15" fill="none" stroke="#17322d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${label(214, 201, 'air cair', 16)}<circle cx="316" cy="62" r="18" fill="#5595d8"/><path d="M316 48v28m-14-14h28" stroke="#fff" stroke-width="4"/>${box(376, 73, 105, 86)}<path d="M390 94h77v45h-77Z" fill="#dff1f5" stroke="#5595d8" stroke-width="4"/><path d="M390 94h77M405 94v45m19-45v45m19-45v45" stroke="#fff" stroke-width="3"/>${label(429, 188, 'balok es padat', 15)}${label(316, 223, 'pendinginan', 14)}`);
}

function renderRa003(): string {
  return svg(`${label(280, 25, 'Bagian tumbuhan', 21)}<path d="M28 166h504" stroke="#70452f" stroke-width="5"/><path d="M28 166h504v58H28Z" fill="#d9b184" opacity=".7"/><path d="M280 166V75" stroke="#396354" stroke-width="12"/><path d="M280 92c-46-54-95-18-63 20 19 22 48 8 63-20Zm0 26c46-54 95-18 63 20-19 22-48 8-63-20Z" fill="#63b875" stroke="#17322d" stroke-width="4"/><path d="M280 166c-24 25-38 30-58 43m58-43c24 25 38 30 58 43m-58-43c-2 27-2 34 0 43" fill="none" stroke="#70452f" stroke-width="6"/><path d="M222 207 194 224m86-17 28 17" stroke="#70452f" stroke-width="4"/>${label(280, 58, 'daun', 15)}${label(305, 116, 'batang', 15)}${label(370, 214, 'akar', 15)}${label(480, 157, 'batas tanah', 14)}`);
}

function renderRa007(): string {
  return svg(`${label(280, 25, 'Tekstur alam', 21)}${box(20, 46, 160, 155)}<path d="M37 68l25 12-18 16 28 14-22 17 30 18-23 20m76-96-25 12 18 16-28 14 22 17-30 18 23 20m-54-94h54m-54 40h54m-54 40h54" fill="none" stroke="#70452f" stroke-width="8"/>${label(100, 222, 'kulit kayu: kasar', 14)}${box(200, 46, 160, 155)}<path d="M280 78c-35 0-42 55 0 75 42-20 35-75 0-75Z" fill="#e9a4b7" stroke="#b34d35" stroke-width="3"/><path d="M250 108c20 10 40 10 60 0M250 125c20 10 40 10 60 0" fill="none" stroke="#fff" stroke-width="3"/>${label(280, 222, 'kelopak: halus', 14)}${box(380, 46, 160, 155)}<path d="M395 95q28-18 56 0t56 0m-112 30q28-18 56 0t56 0m-112 30q28-18 56 0t56 0" fill="none" stroke="#5595d8" stroke-width="6"/>${label(460, 222, 'air: licin', 14)}`);
}

function renderRa010(): string {
  const board = (y: number, units: number, name: string): string => `${box(55, y, units * 55, 34)}${Array.from({ length: units - 1 }, (_, index) => `<path d="M${110 + index * 55} ${y}v34" stroke="#17322d" stroke-width="2"/>`).join('')}${label(430, y + 25, `${name} = ${units} balok`, 15)}`;
  return svg(`${label(280, 25, 'Mengukur dengan balok satuan yang sama', 19)}${board(52, 6, 'Papan A')}${board(105, 4, 'Papan B')}${board(158, 5, 'Papan C')}${label(280, 220, 'garis sekat menunjukkan tiap balok', 14)}`);
}

function leaf(x: number, y: number, serrated: boolean, name: string): string {
  const edge = serrated ? 'M0 54l10-10 8 8 10-12 10 8 10-12 10 8 10-12 8 10' : 'M0 55C20 12 70 12 90 55 70 98 20 98 0 55Z';
  return `<g transform="translate(${x} ${y})"><path d="${serrated ? edge + 'L0 54' : edge}" fill="#b7e9a7" stroke="#17322d" stroke-width="4"/><path d="M8 54h74" stroke="#396354" stroke-width="3"/>${label(45, 124, name, 17)}</g>`;
}

function renderRa016(): string {
  return svg(`${label(280, 25, 'Bentuk tepi daun', 21)}${leaf(52, 65, true, 'A: bergerigi')}${leaf(235, 65, true, 'B: bergerigi')}${leaf(418, 65, false, 'C: rata')}`);
}

function renderTp002(): string {
  return svg(`${label(280, 27, 'Bangun datar', 22)}<polygon points="92,178 145,72 198,178" fill="#f7d995" stroke="#17322d" stroke-width="5"/>${label(145, 210, 'segitiga: 3 sisi', 15)}<rect x="233" y="72" width="106" height="106" fill="#b7e9a7" stroke="#17322d" stroke-width="5"/>${label(286, 210, 'persegi: 4 sisi', 15)}<circle cx="444" cy="125" r="53" fill="#dff1f5" stroke="#17322d" stroke-width="5"/>${label(444, 210, 'lingkaran', 15)}`);
}

function star(cx: number, cy: number): string {
  const points = Array.from({ length: 10 }, (_, index) => {
    const angle = -Math.PI / 2 + index * Math.PI / 5;
    const radius = index % 2 === 0 ? 15 : 7;
    return `${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`;
  }).join(' ');
  return `<polygon points="${points}" fill="#f2c94c" stroke="#17322d" stroke-width="2"/>`;
}

function renderTp007(): string {
  return svg(`${label(280, 25, 'Rancangan papan nama', 21)}${box(18, 45, 165, 150)}${star(68, 105)}${star(130, 105)}${star(68, 155)}${star(130, 155)}${label(100, 218, 'seimbang', 15)}${box(198, 45, 165, 150)}${star(230, 75)}${star(255, 92)}${star(280, 109)}${star(305, 126)}${label(280, 218, 'semua di satu sudut', 14)}${box(378, 45, 165, 150)}${star(410, 112)}${star(502, 112)}${label(460, 218, 'terpisah di tepi', 14)}`);
}

function renderTp016(): string {
  const rope = (y: number, length: number, name: string, steps: number): string => `<path d="M72 ${y}h${length}" stroke="#70452f" stroke-width="8" stroke-linecap="round"/>${Array.from({ length: steps + 1 }, (_, index) => `<path d="M${72 + (length / steps) * index} ${y - 10}v20" stroke="#17322d" stroke-width="2"/>`).join('')}${label(90 + length, y + 7, name, 16)}`;
  return svg(`${label(280, 25, 'Perbandingan panjang tali', 21)}<path d="M48 50v166" stroke="#b34d35" stroke-width="4" stroke-dasharray="7 5"/>${rope(78, 360, 'Tali A', 5)}${rope(131, 250, 'Tali B', 3)}${rope(184, 150, 'Tali C', 2)}${label(48, 235, 'start', 13)}`);
}

export const visualObservationRenderers: Readonly<Record<string, () => string>> = {
  'ARU-07-08-HB-003': renderHb003,
  'ARU-07-08-KJ-002': renderKj002,
  'ARU-07-08-PE-007': renderPe007,
  'ARU-07-08-PE-011': renderPe011,
  'ARU-07-08-RA-003': renderRa003,
  'ARU-07-08-RA-007': renderRa007,
  'ARU-07-08-RA-010': renderRa010,
  'ARU-07-08-RA-016': renderRa016,
  'ARU-07-08-TP-002': renderTp002,
  'ARU-07-08-TP-007': renderTp007,
  'ARU-07-08-TP-016': renderTp016,
};