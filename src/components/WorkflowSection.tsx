import React from 'react';
import { ArrowRight } from 'lucide-react';

const WORKFLOW_STAGES = [
  {
    number: '01',
    title: 'Monitoring dan Deteksi',
    description:
      'Memindai unggahan keluhan pelanggan di media sosial X menggunakan pencocokan kata kunci tanpa membedakan huruf kapital. Unggahan tanpa kata kunci tetap berada pada daftar monitoring.',
  },
  {
    number: '02',
    title: 'Pengumpulan dan Verifikasi',
    description:
      'Unggahan yang mengandung kata kunci diteruskan menjadi tiket kasus SGL-2026-XXX, lalu diperiksa keabsahannya oleh petugas. Jika tidak valid, diarahkan ke chatbot untuk permintaan klarifikasi.',
  },
  {
    number: '03',
    title: 'Identifikasi Krisis',
    description:
      'Untuk keluhan terverifikasi valid, petugas mengelompokkan permasalahan ke dalam tujuh kategori layanan telekomunikasi serta mencatat akar penyebab krisis.',
  },
  {
    number: '04',
    title: 'Analisis dan Klasifikasi Risiko',
    description:
      'Petugas menelaah sebaran dampak dan menentukan tingkat risiko secara manual menjadi dua kategori tegas: Risiko Rendah atau Risiko Tinggi.',
  },
  {
    number: '05',
    title: 'Penanganan Krisis',
    description:
      'Kasus Risiko Rendah dan informasi tidak valid ditangani melalui simulasi respons chatbot berbasis aturan. Kasus Risiko Tinggi dieskalasi langsung ke tim Customer Service.',
  },
  {
    number: '06',
    title: 'Monitoring Kembali dan Evaluasi',
    description:
      'Khusus kasus Risiko Tinggi, petugas memantau perkembangan kondisi setelah penanganan Customer Service, menyusun laporan periodik, dan mencatat evaluasi tindak lanjut.',
  },
];

export const WorkflowSection: React.FC = () => {
  return (
    <div className="space-y-10">
      {/* 6-Stage Editorial Timeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 border-t border-[#DCE2D9] dark:border-[#34483E] pt-8">
        {WORKFLOW_STAGES.map((stage) => (
          <div
            key={stage.number}
            className="flex flex-col justify-between pb-6 border-b border-[#DCE2D9] dark:border-[#34483E]"
          >
            <div>
              <span className="font-mono text-xs font-semibold text-[#193F38] dark:text-[#D8E99B] tabular-nums">
                Tahap {stage.number}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[#202824] dark:text-[#F6F5EF]">
                {stage.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#536059] dark:text-[#A9B9AF]">
                {stage.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Ringkasan Percabangan Alur */}
      <div className="p-5 sm:p-6 rounded-[8px] bg-[#E1E9DF]/55 dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
            Alur Keputusan Penanganan Krisis
          </h3>
          <span className="text-xs text-[#536059] dark:text-[#A9B9AF]">
            Setiap kasus mengikuti jalur timeline sesuai hasil verifikasi & klasifikasi
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-1.5">
            <p className="font-semibold text-[#536059] dark:text-[#A9B9AF]">
              Jalur 1 · Tanpa Keyword / Tidak Valid
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-[#202824] dark:text-[#F6F5EF] font-medium">
              <span>Monitoring</span>
              <ArrowRight className="w-3 h-3 text-[#536059]" />
              <span>Verifikasi Tidak Valid</span>
              <ArrowRight className="w-3 h-3 text-[#536059]" />
              <span className="text-[#193F38] dark:text-[#D8E99B]">
                Chatbot Klarifikasi
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-1.5">
            <p className="font-semibold text-[#193F38] dark:text-[#D8E99B]">
              Jalur 2 · Valid & Risiko Rendah
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-[#202824] dark:text-[#F6F5EF] font-medium">
              <span>Verifikasi Valid</span>
              <ArrowRight className="w-3 h-3 text-[#536059]" />
              <span>Risiko Rendah</span>
              <ArrowRight className="w-3 h-3 text-[#536059]" />
              <span className="text-[#193F38] dark:text-[#D8E99B]">
                Chatbot Sesuai Keyword
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-1.5">
            <p className="font-semibold text-[#C66B50] dark:text-[#F2A68E]">
              Jalur 3 · Valid & Risiko Tinggi
            </p>
            <div className="flex flex-wrap items-center gap-1.5 text-[#202824] dark:text-[#F6F5EF] font-medium">
              <span>Customer Service</span>
              <ArrowRight className="w-3 h-3 text-[#536059]" />
              <span>Monitoring Kembali</span>
              <ArrowRight className="w-3 h-3 text-[#536059]" />
              <span>Laporan & Evaluasi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
