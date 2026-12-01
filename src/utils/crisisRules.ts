import { CrisisCategory, CrisisCase, PeriodFilter } from '../types';

export const CRISIS_CATEGORIES: CrisisCategory[] = [
  'Gangguan jaringan',
  'Kualitas sinyal',
  'Paket internet',
  'Tagihan dan pulsa',
  'Pelayanan pelanggan',
  'Gangguan aplikasi',
  'Lainnya',
];

export const DEFAULT_KEYWORDS: string[] = [
  'sinyal hilang',
  'jaringan mati',
  'internet mati',
  'lemot',
  'gangguan',
  'pulsa terpotong',
  'kuota',
  'tagihan',
  'error',
];

/**
 * Pencocokan kata kunci berbasis JavaScript (case-insensitive)
 */
export function detectKeywords(text: string, keywords: string[]): string[] {
  if (!text.trim() || keywords.length === 0) return [];
  const lowerText = text.toLowerCase();
  const matched: string[] = [];

  for (const kw of keywords) {
    const clean = kw.trim();
    if (!clean) continue;
    if (lowerText.includes(clean.toLowerCase())) {
      if (!matched.some((m) => m.toLowerCase() === clean.toLowerCase())) {
        matched.push(clean.toLowerCase());
      }
    }
  }
  return matched;
}

/**
 * Template respons chatbot berbasis aturan (tanpa AI/LLM API eksternal)
 */
export function generateChatbotTemplate(
  keywords: string[],
  username: string,
  reason: 'Tidak Valid' | 'Risiko Rendah'
): string {
  const handle = username.startsWith('@') ? username : `@${username}`;
  const lowerKeywords = keywords.map((k) => k.toLowerCase());

  if (reason === 'Tidak Valid') {
    return `Halo ${handle}, terima kasih telah menghubungi kami melalui X. Untuk membantu tim kami memverifikasi informasi keluhan Anda secara akurat, mohon kirimkan detail tambahan berupa lokasi spesifik (kecamatan/kota), waktu kejadian, serta tangkapan layar kendala melalui pesan langsung (DM).`;
  }

  if (
    lowerKeywords.some(
      (k) => k.includes('sinyal hilang') || k.includes('jaringan mati') || k.includes('internet mati')
    )
  ) {
    return `Halo ${handle}, kami memohon maaf atas kendala jaringan atau sinyal yang Anda alami. Saat ini tim teknis kami sedang memantau stabilitas layanan di area terkait. Silakan coba aktifkan Mode Pesawat selama 30 detik lalu matikan kembali, atau kirimkan lokasi lengkap Anda via DM agar dapat kami periksa lebih lanjut.`;
  }

  if (lowerKeywords.some((k) => k.includes('lemot') || k.includes('gangguan'))) {
    return `Halo ${handle}, mohon maaf atas ketidaknyamanan terkait kecepatan koneksi internet Anda. Kami menyarankan untuk memeriksa pengaturan jaringan pada perangkat (4G/5G otomatis) dan memastikan kuota utama masih tersedia. Jika kendala masih berlanjut, silakan kirimkan nomor layanan Anda melalui DM.`;
  }

  if (lowerKeywords.some((k) => k.includes('pulsa terpotong') || k.includes('tagihan'))) {
    return `Halo ${handle}, terima kasih atas laporannya mengenai transaksi pulsa atau tagihan. Anda dapat memeriksa rincian pemakaian terakhir melalui aplikasi resmi layanan pada menu Riwayat Transaksi. Untuk pengecekan lebih rinci, silakan kirimkan nomor pelanggan dan tanggal kejadian melalui DM.`;
  }

  if (lowerKeywords.some((k) => k.includes('kuota'))) {
    return `Halo ${handle}, mohon maaf atas kebingungan terkait penggunaan kuota paket internet Anda. Pembagian kuota (kuota utama, malam, atau aplikasi) dapat dipantau langsung pada beranda aplikasi resmi. Jika terdapat selisih pemotongan, kirimkan nomor Anda via DM untuk pengecekan sistem.`;
  }

  if (lowerKeywords.some((k) => k.includes('error'))) {
    return `Halo ${handle}, mohon maaf atas kendala teknis atau pesan error yang muncul. Silakan pastikan aplikasi berada pada versi terbaru, bersihkan cache perangkat, lalu coba kembali beberapa saat lagi. Jika kendala tetap muncul, mohon kirimkan tangkapan layar error via DM.`;
  }

  return `Halo ${handle}, terima kasih telah menyampaikan masukan Anda. Tim kami telah mencatat laporan terkait "${keywords.join(', ') || 'layanan'}" dan menyarankan untuk menghubungi kami melalui DM dengan menyertakan nomor pelanggan agar dapat kami bantu lebih lanjut.`;
}

export function generateNextCaseId(cases: CrisisCase[]): string {
  const year = 2026;
  let maxNum = 0;
  for (const c of cases) {
    const match = c.id.match(/SGL-\d{4}-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const next = String(maxNum + 1).padStart(3, '0');
  return `SGL-${year}-${next}`;
}

export function getReferenceDate(cases: CrisisCase[]): Date {
  // Gunakan tanggal terbaru dalam dataset atau tanggal sistem (2026-12-01) agar filter periode selalu konsisten
  let latest = new Date('2026-12-01T23:59:59').getTime();
  for (const c of cases) {
    const t = new Date(c.postDate).getTime();
    if (!Number.isNaN(t) && t > latest) {
      latest = t;
    }
  }
  return new Date(latest);
}

export function filterCasesByPeriod(cases: CrisisCase[], period: PeriodFilter): CrisisCase[] {
  if (period === 'all') return cases;
  const ref = getReferenceDate(cases).getTime();
  const days = period === '7d' ? 7 : period === '14d' ? 14 : 30;
  const cutoff = ref - days * 24 * 60 * 60 * 1000;
  return cases.filter((c) => {
    const t = new Date(c.postDate).getTime();
    return !Number.isNaN(t) && t >= cutoff;
  });
}

export function formatDateShortID(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeID(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const datePart = d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  return `${datePart}, ${timePart}`;
}
