import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Download, Printer, Save } from 'lucide-react';
import { CrisisCase, PeriodFilter, PeriodReportEvaluation } from '../types';
import {
  CRISIS_CATEGORIES,
  filterCasesByPeriod,
  formatDateShortID,
  formatDateTimeID,
} from '../utils/crisisRules';

interface ReportsAndEvaluationProps {
  cases: CrisisCase[];
  periodEvaluations: Record<string, PeriodReportEvaluation>;
  onSavePeriodEvaluation: (
    period: PeriodFilter,
    evaluationResult: string,
    conclusion: string,
    recommendation: string
  ) => void;
}

export const ReportsAndEvaluation: React.FC<ReportsAndEvaluationProps> = ({
  cases,
  periodEvaluations,
  onSavePeriodEvaluation,
}) => {
  const [period, setPeriod] = useState<PeriodFilter>('30d');
  const [evalResult, setEvalResult] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const filteredCases = useMemo(
    () => filterCasesByPeriod(cases, period),
    [cases, period]
  );

  useEffect(() => {
    const existing = periodEvaluations[period];
    setEvalResult(existing?.evaluationResult || '');
    setConclusion(existing?.conclusion || '');
    setRecommendation(existing?.recommendation || '');
    setSavedNotice(false);
  }, [period, periodEvaluations]);

  const stats = useMemo(() => {
    const total = filteredCases.length;
    const validCount = filteredCases.filter(
      (c) => c.verificationStatus === 'Valid'
    ).length;
    const invalidCount = filteredCases.filter(
      (c) => c.verificationStatus === 'Tidak Valid'
    ).length;
    const lowRisk = filteredCases.filter((c) => c.riskLevel === 'Rendah').length;
    const highRisk = filteredCases.filter((c) => c.riskLevel === 'Tinggi').length;
    const chatbotPath = filteredCases.filter(
      (c) => c.handlingPath === 'Chatbot'
    ).length;
    const csPath = filteredCases.filter(
      (c) => c.handlingPath === 'Customer Service'
    ).length;
    const closedCount = filteredCases.filter(
      (c) => c.status === 'Selesai' || c.status === 'Ditangani Chatbot'
    ).length;

    const byCategory = CRISIS_CATEGORIES.map((cat) => ({
      category: cat,
      count: filteredCases.filter((c) => c.category === cat).length,
    }));

    return {
      total,
      validCount,
      invalidCount,
      lowRisk,
      highRisk,
      chatbotPath,
      csPath,
      closedCount,
      byCategory,
    };
  }, [filteredCases]);

  const handleSaveEval = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePeriodEvaluation(period, evalResult, conclusion, recommendation);
    setSavedNotice(true);
  };

  const handleDownloadCSV = () => {
    const headers = [
      'ID Kasus',
      'Tanggal Unggahan',
      'Username',
      'Lokasi',
      'Kata Kunci',
      'Verifikasi',
      'Kategori',
      'Tingkat Risiko',
      'Jalur Penanganan',
      'Status Kasus',
      'Isi Keluhan',
    ];

    const escapeCsv = (val: string | undefined) => {
      const s = (val || '').replace(/"/g, '""');
      return `"${s}"`;
    };

    const rows = filteredCases.map((c) => [
      escapeCsv(c.id),
      escapeCsv(formatDateTimeID(c.postDate)),
      escapeCsv(c.username),
      escapeCsv(c.location),
      escapeCsv(c.detectedKeywords.join('; ')),
      escapeCsv(c.verificationStatus),
      escapeCsv(c.category || 'Belum dikategorikan'),
      escapeCsv(c.riskLevel || 'Belum diklasifikasi'),
      escapeCsv(c.handlingPath || '-'),
      escapeCsv(c.status),
      escapeCsv(c.content),
    ]);

    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-sinyal-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const periodLabel =
    period === '7d'
      ? '7 Hari Terakhir'
      : period === '14d'
        ? '14 Hari Terakhir'
        : period === '30d'
          ? '30 Hari Terakhir'
          : 'Semua Periode';

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#DCE2D9] dark:border-[#34483E]">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25]">
          {(
            [
              { value: '7d', label: '7 hari' },
              { value: '14d', label: '14 hari' },
              { value: '30d', label: '30 hari' },
              { value: 'all', label: 'Semua' },
            ] as { value: PeriodFilter; label: string }[]
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPeriod(opt.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors cursor-pointer ${
                period === opt.value
                  ? 'bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19]'
                  : 'text-[#536059] dark:text-[#A9B9AF]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={filteredCases.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-[#202824] dark:text-[#F6F5EF] hover:border-[#193F38] disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Report Summary Grid */}
      <div className="print-surface p-6 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-[#DCE2D9] dark:border-[#34483E] pb-4">
          <div>
            <p className="text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
              Rekapitulasi Periode: {periodLabel}
            </p>
            <h3 className="font-display text-xl font-bold text-[#202824] dark:text-[#F6F5EF] mt-0.5">
              Laporan Pemantauan & Penanganan Krisis Sinyal.
            </h3>
          </div>
          <span className="font-mono text-xs text-[#536059] dark:text-[#A9B9AF] tabular-nums">
            Total {stats.total} kasus tercatat
          </span>
        </div>

        {/* 3 Breakdown Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Statistik & Jalur */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-[#536059] dark:text-[#A9B9AF]">
              Statistik Verifikasi & Jalur
            </h4>
            <dl className="divide-y divide-[#DCE2D9] dark:divide-[#34483E] text-xs">
              <div className="py-2 flex justify-between">
                <dt>Total Keluhan</dt>
                <dd className="font-mono font-semibold tabular-nums">{stats.total}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt>Terverifikasi Valid</dt>
                <dd className="font-mono font-semibold tabular-nums">{stats.validCount}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt>Tidak Valid</dt>
                <dd className="font-mono font-semibold tabular-nums">{stats.invalidCount}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt>Jalur Chatbot</dt>
                <dd className="font-mono font-semibold tabular-nums">{stats.chatbotPath}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt>Jalur Customer Service</dt>
                <dd className="font-mono font-semibold tabular-nums">{stats.csPath}</dd>
              </div>
            </dl>
          </div>

          {/* Tingkat Risiko & Status */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-[#536059] dark:text-[#A9B9AF]">
              Tingkat Risiko & Penyelesaian
            </h4>
            <dl className="divide-y divide-[#DCE2D9] dark:divide-[#34483E] text-xs">
              <div className="py-2 flex justify-between">
                <dt>Risiko Rendah</dt>
                <dd className="font-mono font-semibold tabular-nums">{stats.lowRisk}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-[#C66B50] dark:text-[#F2A68E] font-medium">
                  Risiko Tinggi
                </dt>
                <dd className="font-mono font-semibold text-[#C66B50] dark:text-[#F2A68E] tabular-nums">
                  {stats.highRisk}
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt>Selesai / Ditangani</dt>
                <dd className="font-mono font-semibold tabular-nums">{stats.closedCount}</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt>Masih Berjalan</dt>
                <dd className="font-mono font-semibold tabular-nums">
                  {Math.max(0, stats.total - stats.closedCount)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Jenis Keluhan */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-[#536059] dark:text-[#A9B9AF]">
              Sebaran Jenis Keluhan
            </h4>
            <dl className="divide-y divide-[#DCE2D9] dark:divide-[#34483E] text-xs">
              {stats.byCategory.map((item) => (
                <div key={item.category} className="py-1.5 flex justify-between">
                  <dt>{item.category}</dt>
                  <dd className="font-mono font-semibold tabular-nums">{item.count}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Ringkasan Kasus pada Periode */}
        {filteredCases.length > 0 && (
          <div className="pt-4 border-t border-[#DCE2D9] dark:border-[#34483E]">
            <h4 className="text-xs font-semibold text-[#536059] dark:text-[#A9B9AF] mb-3">
              Daftar Ringkas Kasus Periode Ini
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#DCE2D9] dark:border-[#34483E] text-[#536059] dark:text-[#A9B9AF]">
                    <th className="py-2 pr-3">ID</th>
                    <th className="py-2 pr-3">Tanggal</th>
                    <th className="py-2 pr-3">Kategori</th>
                    <th className="py-2 pr-3">Risiko</th>
                    <th className="py-2 pr-3">Jalur</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE2D9] dark:divide-[#34483E]">
                  {filteredCases.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 pr-3 font-mono font-medium tabular-nums">
                        {c.id}
                      </td>
                      <td className="py-2 pr-3 font-mono tabular-nums">
                        {formatDateShortID(c.postDate)}
                      </td>
                      <td className="py-2 pr-3">{c.category || '—'}</td>
                      <td className="py-2 pr-3">{c.riskLevel || '—'}</td>
                      <td className="py-2 pr-3">{c.handlingPath || '—'}</td>
                      <td className="py-2">{c.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Form Hasil Evaluasi, Kesimpulan, dan Rekomendasi */}
      <form
        onSubmit={handleSaveEval}
        className="print-surface p-6 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]">
              Evaluasi, Kesimpulan & Rekomendasi Tindak Lanjut ({periodLabel})
            </h3>
            <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-0.5">
              Catatan evaluasi periodik tersimpan otomatis pada browser dan ikut tercetak saat mencetak laporan.
            </p>
          </div>
          {periodEvaluations[period]?.updatedAt && (
            <span className="font-mono text-[11px] text-[#536059] dark:text-[#A9B9AF]">
              Disimpan: {formatDateTimeID(periodEvaluations[period].updatedAt)}
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
            Hasil Evaluasi
          </label>
          <textarea
            rows={2}
            value={evalResult}
            onChange={(e) => setEvalResult(e.target.value)}
            placeholder="Tuliskan hasil evaluasi efektivitas pemantauan dan penanganan pada periode ini..."
            className="w-full p-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
              Kesimpulan
            </label>
            <textarea
              rows={2}
              value={conclusion}
              onChange={(e) => setConclusion(e.target.value)}
              placeholder="Ringkasan kesimpulan kondisi komunikasi krisis..."
              className="w-full p-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
              Rekomendasi Tindak Lanjut
            </label>
            <textarea
              rows={2}
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="Saran perbaikan teknis, SOP, maupun komunikasi publik..."
              className="w-full p-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
            />
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2">
          <div>
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#193F38] dark:text-[#D8E99B]">
                <CheckCircle2 className="w-4 h-4" />
                Ringkasan evaluasi periode berhasil disimpan.
              </span>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Simpan Evaluasi Laporan</span>
          </button>
        </div>
      </form>
    </div>
  );
};
