export interface IslandGuardian {
  islandCode: string;
  name: string;
  icon: string;
  greeting: string;
  victoryBadge: string;
  closingLine: string;
}

export const ISLAND_GUARDIANS: Record<string, IslandGuardian> = {
  LW: {
    islandCode: 'LW',
    name: 'Penjaga Pelangi Nara',
    icon: '🌈',
    greeting: 'Nara mengajakmu menemukan warna dan pola terakhir dengan rasa ingin tahu.',
    victoryBadge: 'Lencana Pelangi Penuh Warna',
    closingLine: 'Nara tersenyum: setiap warna idemu membuat Arunika semakin cerah.',
  },
  TP: {
    islandCode: 'TP',
    name: 'Penjaga Pola Tala',
    icon: '🔷',
    greeting: 'Tala menunggumu membaca pola terakhir dan menemukan irama yang berulang.',
    victoryBadge: 'Lencana Penemu Pola',
    closingLine: 'Tala berkata: kamu teliti sekali membaca petunjuk kecil hari ini.',
  },
  RA: {
    islandCode: 'RA',
    name: 'Penjaga Mata Air Raka',
    icon: '💧',
    greeting: 'Raka mengundangmu mengamati aliran air terakhir dengan tenang dan cermat.',
    victoryBadge: 'Lencana Sahabat Mata Air',
    closingLine: 'Raka berterima kasih: pengamatanmu membantu alam tetap dipahami dan dijaga.',
  },
  PE: {
    islandCode: 'PE',
    name: 'Penjaga Embun Sela',
    icon: '🌿',
    greeting: 'Sela menyapamu di antara daun: mari selesaikan tantangan terakhir bersama.',
    victoryBadge: 'Lencana Sahabat Embun',
    closingLine: 'Sela berbisik: langkah kecilmu hari ini penuh perhatian dan keberanian belajar.',
  },
  HB: {
    islandCode: 'HB',
    name: 'Penjaga Irama Bima',
    icon: '🎵',
    greeting: 'Bima mengajakmu mendengarkan petunjuk terakhir dan menemukan iramanya.',
    victoryBadge: 'Lencana Pendengar Cermat',
    closingLine: 'Bima berseru: telingamu peka, dan idemu ikut membuat hutan bernyanyi.',
  },
  KJ: {
    islandCode: 'KJ',
    name: 'Penjaga Jembatan Dira',
    icon: '🌉',
    greeting: 'Dira mengajakmu menyatukan petunjuk terakhir dengan cara yang ramah dan bijak.',
    victoryBadge: 'Lencana Sahabat Jembatan',
    closingLine: 'Dira berkata: kamu membantu menghubungkan pengetahuan dengan kerja sama.',
  },
};

export function getIslandGuardian(islandCode: string): IslandGuardian {
  return ISLAND_GUARDIANS[islandCode] ?? ISLAND_GUARDIANS.LW;
}