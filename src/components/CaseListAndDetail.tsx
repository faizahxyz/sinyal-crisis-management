import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Headset,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CaseStatus, CrisisCase } from '../types';
import {
  CRISIS_CATEGORIES,
  formatDateShortID,
  formatDateTimeID,
} from '../utils/crisisRules';
import { CaseStatusIndicator, RiskIndicator } from './StatusIndicator';

interface CaseListSectionProps {
  cases: CrisisCase[];
  onOpenDetail: (caseItem: CrisisCase) => void;
  onManageInPanel: (caseItem: CrisisCase) => void;
}

export const CaseListSection: React.FC<CaseListSectionProps> = ({
  cases,
  onOpenDetail,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const statusOptions: CaseStatus[] = [
    'Perlu Verifikasi',
    'Perlu Analisis Risiko',
    'Menunggu Chatbot',
    'Ditangani Chatbot',
    'Eskalasi Customer Service',
    'Monitoring Kembali',
    'Siap Evaluasi',
    'Selesai',
  ];

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases
      .filter((c) => {
        if (q) {
          const hitId = c.id.toLowerCase().includes(q);
          const hitUser = c.username.toLowerCase().includes(q);
          const hitContent = c.content.toLowerCase().includes(q);
          const hitLocation = c.location.toLowerCase().includes(q);
          if (!hitId && !hitUser && !hitContent && !hitLocation) return false;
        }
        if (categoryFilter !== 'all') {
          if (categoryFilter === 'unclassified') {
            if (c.category) return false;
          } else if (c.category !== categoryFilter) {
            return false;
          }
        }
        if (riskFilter !== 'all') {
          if (riskFilter === 'unclassified') {
            if (c.riskLevel) return false;
          } else if (c.riskLevel !== riskFilter) {
            return false;
          }
        }
        if (statusFilter !== 'all' && c.status !== statusFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ta = new Date(a.postDate).getTime();
        const tb = new Date(b.postDate).getTime();
        return sortOrder === 'newest' ? tb - ta : ta - tb;
      });
  }, [cases, searchQuery, categoryFilter, riskFilter, statusFilter, sortOrder]);

  const hasActiveFilters =
    searchQuery !== '' ||
    categoryFilter !== 'all' ||
    riskFilter !== 'all' ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setRiskFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="p-4 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#536059] dark:text-[#A9B9AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari ID kasus, username, atau keluhan..."
              aria-label="Cari kasus"
              className="w-full h-9 pl-9 pr-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter kategori"
              className="w-full h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
            >
              <option value="all">Semua Kategori</option>
              {CRISIS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value="unclassified">Belum Dikategorikan</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              aria-label="Filter tingkat risiko"
              className="w-full h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
            >
              <option value="all">Semua Risiko</option>
              <option value="Rendah">Risiko Rendah</option>
              <option value="Tinggi">Risiko Tinggi</option>
              <option value="unclassified">Belum Klasifikasi</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status penanganan"
              className="w-full h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
            >
              <option value="all">Semua Status</option>
              {statusOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
              }
              title="Urutkan berdasarkan tanggal"
              className="inline-flex items-center gap-1 h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs font-medium text-[#202824] dark:text-[#F6F5EF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowDownUp className="w-3.5 h-3.5" />
              <span>{sortOrder === 'newest' ? 'Terbaru' : 'Terlama'}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#536059] dark:text-[#A9B9AF]">
          <span>
            Menampilkan <strong className="tabular-nums text-[#202824] dark:text-[#F6F5EF]">{filteredCases.length}</strong> dari{' '}
            <strong className="tabular-nums text-[#202824] dark:text-[#F6F5EF]">{cases.length}</strong> kasus
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#193F38] dark:text-[#D8E99B] hover:underline cursor-pointer"
            >
              Reset filter
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredCases.length === 0 ? (
        <div className="p-10 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] text-center space-y-3">
          <p className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]">
            Tidak ada kasus yang sesuai dengan pencarian atau filter.
          </p>
          <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
            Ubah kata kunci pencarian atau atur ulang filter untuk melihat seluruh daftar kasus.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-xs font-medium rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
            >
              Tampilkan Semua Kasus
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF]/70 dark:bg-[#101D19]/50 text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
                    <th className="py-3 px-4 whitespace-nowrap">ID Kasus</th>
                    <th className="py-3 px-4 whitespace-nowrap">Tanggal</th>
                    <th className="py-3 px-4">Keluhan & Akun</th>
                    <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                    <th className="py-3 px-4 whitespace-nowrap">Tingkat Risiko</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status Penanganan</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE2D9] dark:divide-[#34483E] text-sm">
                  {filteredCases.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F6F5EF]/60 dark:hover:bg-[#101D19]/40 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#193F38] dark:text-[#D8E99B] whitespace-nowrap tabular-nums">
                        {item.id}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#536059] dark:text-[#A9B9AF] whitespace-nowrap tabular-nums">
                        {formatDateShortID(item.postDate)}
                      </td>
                      <td className="py-3.5 px-4 max-w-md">
                        <p className="text-sm font-medium text-[#202824] dark:text-[#F6F5EF] line-clamp-1">
                          {item.content}
                        </p>
                        <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-0.5">
                          <span className="font-mono">{item.username}</span> · {item.location}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#202824] dark:text-[#F6F5EF] whitespace-nowrap">
                        {item.category || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <RiskIndicator risk={item.riskLevel} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <CaseStatusIndicator status={item.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-[#202824] dark:text-[#F6F5EF] hover:border-[#193F38] dark:hover:border-[#D8E99B] transition-colors cursor-pointer"
                        >
                          <span>Detail</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Compact List */}
          <div className="md:hidden space-y-3">
            {filteredCases.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#193F38] dark:text-[#D8E99B] tabular-nums">
                    {item.id}
                  </span>
                  <span className="font-mono text-xs text-[#536059] dark:text-[#A9B9AF] tabular-nums">
                    {formatDateShortID(item.postDate)}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#202824] dark:text-[#F6F5EF] line-clamp-2">
                  {item.content}
                </p>
                <div className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                  <span className="font-mono">{item.username}</span> ·{' '}
                  {item.category || 'Belum dikategorikan'}
                </div>
                <div className="pt-2 border-t border-[#DCE2D9] dark:border-[#34483E] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskIndicator risk={item.riskLevel} />
                    <CaseStatusIndicator status={item.status} />
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] text-[#202824] dark:text-[#F6F5EF]"
                  >
                    <span>Detail</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

interface CaseDetailModalProps {
  caseItem: CrisisCase | null;
  onClose: () => void;
  onManageInPanel: (caseItem: CrisisCase) => void;
}

export const CaseDetailModal: React.FC<CaseDetailModalProps> = ({
  caseItem,
  onClose,
  onManageInPanel,
}) => {
  const [activeTab, setActiveTab] = useState<'detail' | 'timeline' | 'evaluasi'>('detail');

  if (!caseItem) return null;

  // Build expected path stages dynamically based on the actual branch traversed
  const buildPathStages = () => {
    const stages: {
      key: string;
      label: string;
      done: boolean;
      current: boolean;
      event?: CrisisCase['timeline'][number];
    }[] = [];

    const findEv = (stepKey: string) =>
      caseItem.timeline.find((t) => t.stepKey === stepKey);

    stages.push({
      key: 'monitoring',
      label: 'Deteksi Keyword di Media Sosial X',
      done: Boolean(findEv('monitoring')),
      current: false,
      event: findEv('monitoring'),
    });
    stages.push({
      key: 'collection',
      label: 'Pengumpulan Data Krisis',
      done: Boolean(findEv('collection')),
      current: caseItem.status === 'Perlu Verifikasi',
      event: findEv('collection'),
    });
    stages.push({
      key: 'verification',
      label:
        caseItem.verificationStatus === 'Tidak Valid'
          ? 'Verifikasi Informasi (Tidak Valid)'
          : caseItem.verificationStatus === 'Valid'
            ? 'Verifikasi Informasi (Valid)'
            : 'Verifikasi Informasi',
      done: caseItem.verificationStatus !== 'Menunggu',
      current: caseItem.status === 'Perlu Verifikasi',
      event: findEv('verification'),
    });

    if (caseItem.verificationStatus === 'Tidak Valid') {
      stages.push({
        key: 'chatbot',
        label: 'Respons Chatbot Klarifikasi (Sesuai Keyword)',
        done: Boolean(caseItem.chatbotSimulatedAt),
        current: caseItem.status === 'Menunggu Chatbot',
        event: findEv('chatbot'),
      });
      return stages;
    }

    if (caseItem.verificationStatus === 'Valid') {
      stages.push({
        key: 'analysis',
        label: caseItem.riskLevel
          ? `Identifikasi Krisis & Analisis Risiko (${caseItem.riskLevel})`
          : 'Identifikasi Krisis & Analisis Risiko',
        done: Boolean(caseItem.riskLevel),
        current: caseItem.status === 'Perlu Analisis Risiko',
        event: findEv('analysis'),
      });

      if (caseItem.riskLevel === 'Rendah') {
        stages.push({
          key: 'chatbot',
          label: 'Respons Chatbot Penanganan (Sesuai Keyword)',
          done: Boolean(caseItem.chatbotSimulatedAt),
          current: caseItem.status === 'Menunggu Chatbot',
          event: findEv('chatbot'),
        });
      } else if (caseItem.riskLevel === 'Tinggi') {
        stages.push({
          key: 'cs',
          label: 'Penanganan Customer Service',
          done: caseItem.csHandlingStatus === 'Selesai Ditangani',
          current: caseItem.status === 'Eskalasi Customer Service',
          event: findEv('cs'),
        });
        stages.push({
          key: 'remonitoring',
          label: 'Monitoring Kembali',
          done: Boolean(caseItem.reMonitoredAt),
          current: caseItem.status === 'Monitoring Kembali',
          event: findEv('remonitoring'),
        });
        stages.push({
          key: 'report_eval',
          label: 'Laporan & Evaluasi',
          done: caseItem.status === 'Selesai',
          current: caseItem.status === 'Siap Evaluasi',
          event: findEv('report_eval'),
        });
      }
    }

    return stages;
  };

  const pathStages = buildPathStages();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[10px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-[#DCE2D9] dark:border-[#34483E] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3
                id="case-modal-title"
                className="font-display text-xl font-bold font-mono text-[#202824] dark:text-[#F6F5EF] tabular-nums"
              >
                {caseItem.id}
              </h3>
              <RiskIndicator risk={caseItem.riskLevel} />
              <CaseStatusIndicator status={caseItem.status} />
            </div>
            <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
              <span className="font-mono">{caseItem.username}</span> ·{' '}
              <span className="font-mono tabular-nums">
                {formatDateTimeID(caseItem.postDate)}
              </span>{' '}
              · {caseItem.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail kasus"
            className="p-1.5 rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="px-5 pt-3 border-b border-[#DCE2D9] dark:border-[#34483E] flex items-center gap-4 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('detail')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'detail'
                ? 'border-[#193F38] dark:border-[#D8E99B] text-[#193F38] dark:text-[#D8E99B]'
                : 'border-transparent text-[#536059] dark:text-[#A9B9AF]'
            }`}
          >
            Detail Kasus
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('timeline')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'timeline'
                ? 'border-[#193F38] dark:border-[#D8E99B] text-[#193F38] dark:text-[#D8E99B]'
                : 'border-transparent text-[#536059] dark:text-[#A9B9AF]'
            }`}
          >
            Timeline Penanganan ({pathStages.length} Tahap)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('evaluasi')}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'evaluasi'
                ? 'border-[#193F38] dark:border-[#D8E99B] text-[#193F38] dark:text-[#D8E99B]'
                : 'border-transparent text-[#536059] dark:text-[#A9B9AF]'
            }`}
          >
            Penanganan & Evaluasi
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'detail' && (
            <div className="space-y-4">
              <div className="p-4 rounded-[8px] bg-[#F6F5EF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-2">
                <p className="text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
                  Isi Unggahan Keluhan
                </p>
                <p className="text-sm leading-relaxed text-[#202824] dark:text-[#F6F5EF]">
                  {caseItem.content}
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#536059] dark:text-[#A9B9AF]">
                  <span className="font-mono tabular-nums">
                    {caseItem.likes} likes · {caseItem.repost} repost ·{' '}
                    {caseItem.replies} replies
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    <ExternalLink className="w-3 h-3" />
                    {caseItem.postUrl}
                  </span>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                    Kata Kunci Terdeteksi
                  </dt>
                  <dd className="font-mono text-xs font-medium text-[#193F38] dark:text-[#D8E99B] mt-1">
                    {caseItem.detectedKeywords.join(', ') || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                    Lokasi Kejadian
                  </dt>
                  <dd className="text-xs text-[#202824] dark:text-[#F6F5EF] mt-1 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {caseItem.location}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                    Status Verifikasi
                  </dt>
                  <dd className="text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mt-1">
                    {caseItem.verificationStatus}
                    {caseItem.verifiedBy ? ` (${caseItem.verifiedBy})` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                    Jalur Penanganan
                  </dt>
                  <dd className="text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mt-1">
                    {caseItem.handlingPath || 'Menunggu penentuan jalur'}
                  </dd>
                </div>
              </dl>

              {caseItem.verificationNotes && (
                <div className="pt-3 border-t border-[#DCE2D9] dark:border-[#34483E]">
                  <p className="text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
                    Catatan Verifikasi
                  </p>
                  <p className="text-sm text-[#202824] dark:text-[#F6F5EF] mt-1">
                    {caseItem.verificationNotes}
                  </p>
                </div>
              )}

              {caseItem.category && (
                <div className="pt-3 border-t border-[#DCE2D9] dark:border-[#34483E] space-y-2">
                  <p className="text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
                    Identifikasi & Analisis Risiko ({caseItem.category})
                  </p>
                  <p className="text-xs text-[#202824] dark:text-[#F6F5EF]">
                    <strong>Penyebab:</strong> {caseItem.crisisCause}
                  </p>
                  <p className="text-xs text-[#202824] dark:text-[#F6F5EF]">
                    <strong>Dampak:</strong> {caseItem.impactAnalysis}
                  </p>
                  {caseItem.riskNotes && (
                    <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                      <strong>Catatan Risiko:</strong> {caseItem.riskNotes}
                    </p>
                  )}
                </div>
              )}

              {caseItem.attachmentName && (
                <div className="pt-3 border-t border-[#DCE2D9] dark:border-[#34483E] text-xs">
                  <span className="text-[#536059] dark:text-[#A9B9AF]">
                    Lampiran Bukti:{' '}
                  </span>
                  <span className="font-mono text-[#202824] dark:text-[#F6F5EF]">
                    {caseItem.attachmentName}
                  </span>
                  {caseItem.attachmentNote && ` — ${caseItem.attachmentNote}`}
                </div>
              )}
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                Jalur timeline otomatis menyesuaikan cabang alur kasus:{' '}
                <strong className="text-[#202824] dark:text-[#F6F5EF]">
                  {caseItem.verificationStatus === 'Tidak Valid'
                    ? 'Informasi Tidak Valid → Chatbot Klarifikasi'
                    : caseItem.riskLevel === 'Rendah'
                      ? 'Informasi Valid + Risiko Rendah → Chatbot'
                      : caseItem.riskLevel === 'Tinggi'
                        ? 'Informasi Valid + Risiko Tinggi → Customer Service → Monitoring Kembali → Laporan & Evaluasi'
                        : 'Dalam proses verifikasi / analisis'}
                </strong>
              </p>

              <ol className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-[#DCE2D9] dark:before:bg-[#34483E]">
                {pathStages.map((stage) => (
                  <li key={stage.key} className="relative">
                    <span
                      className={`absolute -left-6 top-0.5 w-[22px] h-[22px] rounded-full flex items-center justify-center border ${
                        stage.done
                          ? 'bg-[#193F38] border-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:border-[#D8E99B] dark:text-[#101D19]'
                          : stage.current
                            ? 'bg-[#FFFFFF] dark:bg-[#192C25] border-[#C66B50] text-[#C66B50]'
                            : 'bg-[#F6F5EF] dark:bg-[#101D19] border-[#DCE2D9] dark:border-[#34483E] text-[#536059] dark:text-[#A9B9AF]'
                      }`}
                    >
                      {stage.done ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#202824] dark:text-[#F6F5EF]">
                          {stage.label}
                        </span>
                        {stage.event && (
                          <span className="font-mono text-[11px] text-[#536059] dark:text-[#A9B9AF] tabular-nums">
                            {formatDateTimeID(stage.event.timestamp)}
                          </span>
                        )}
                      </div>
                      {stage.event ? (
                        <div className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                          <p>{stage.event.description}</p>
                          <p className="mt-0.5 font-medium text-[#202824] dark:text-[#F6F5EF]">
                            Oleh: {stage.event.actor}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                          {stage.current
                            ? 'Tahap ini sedang menunggu tindak lanjut petugas.'
                            : 'Menunggu penyelesaian tahap sebelumnya.'}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {activeTab === 'evaluasi' && (
            <div className="space-y-4">
              {caseItem.handlingPath === 'Chatbot' && (
                <div className="p-4 rounded-[8px] bg-[#F6F5EF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#193F38] dark:text-[#D8E99B]">
                    <Bot className="w-4 h-4" />
                    <span>
                      Respons Chatbot ({caseItem.chatbotTargetReason})
                    </span>
                  </div>
                  <p className="text-sm text-[#202824] dark:text-[#F6F5EF] leading-relaxed">
                    {caseItem.chatbotResponse || 'Belum disimulasikan.'}
                  </p>
                  {caseItem.chatbotSimulatedAt && (
                    <p className="font-mono text-[11px] text-[#536059] dark:text-[#A9B9AF]">
                      Disimulasikan: {formatDateTimeID(caseItem.chatbotSimulatedAt)}
                    </p>
                  )}
                </div>
              )}

              {caseItem.handlingPath === 'Customer Service' && (
                <>
                  <div className="p-4 rounded-[8px] bg-[#F6F5EF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#C66B50] dark:text-[#F2A68E]">
                      <Headset className="w-4 h-4" />
                      <span>Penanganan Customer Service</span>
                    </div>
                    {caseItem.csOfficerName ? (
                      <div className="space-y-1.5 text-xs text-[#202824] dark:text-[#F6F5EF]">
                        <p>
                          <strong>Petugas:</strong> {caseItem.csOfficerName} ({caseItem.csHandlingStatus})
                        </p>
                        <p>
                          <strong>Tindakan:</strong> {caseItem.csActionTaken}
                        </p>
                        <p>
                          <strong>Tanggapan Resmi:</strong> {caseItem.csOfficialResponse}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                        Menunggu input penanganan dari tim Customer Service.
                      </p>
                    )}
                  </div>

                  {caseItem.reMonitoredAt && (
                    <div className="p-4 rounded-[8px] bg-[#F6F5EF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-1.5 text-xs text-[#202824] dark:text-[#F6F5EF]">
                      <div className="flex items-center gap-2 font-semibold text-[#193F38] dark:text-[#D8E99B]">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Monitoring Kembali ({caseItem.reMonitoringProblemStatus})</span>
                      </div>
                      <p>
                        <strong>Perkembangan Kondisi:</strong> {caseItem.reMonitoringCondition}
                      </p>
                      <p>
                        <strong>Tanggapan Pelanggan:</strong> {caseItem.reMonitoringCustomerFeedback}
                      </p>
                      {caseItem.reMonitoringNotes && (
                        <p>
                          <strong>Catatan Petugas:</strong> {caseItem.reMonitoringNotes}
                        </p>
                      )}
                    </div>
                  )}

                  {caseItem.evaluatedAt && (
                    <div className="p-4 rounded-[8px] bg-[#E1E9DF]/60 dark:bg-[#22382F] border border-[#DCE2D9] dark:border-[#34483E] space-y-1.5 text-xs text-[#202824] dark:text-[#F6F5EF]">
                      <div className="flex items-center gap-2 font-semibold text-[#193F38] dark:text-[#D8E99B]">
                        <FileText className="w-4 h-4" />
                        <span>Hasil Evaluasi Akhir</span>
                      </div>
                      <p>
                        <strong>Hasil Evaluasi:</strong> {caseItem.evaluationResult}
                      </p>
                      <p>
                        <strong>Kesimpulan:</strong> {caseItem.evaluationConclusion}
                      </p>
                      <p>
                        <strong>Rekomendasi:</strong> {caseItem.evaluationRecommendation}
                      </p>
                    </div>
                  )}
                </>
              )}

              {!caseItem.handlingPath && (
                <div className="p-6 text-center text-xs text-[#536059] dark:text-[#A9B9AF] border border-dashed border-[#DCE2D9] dark:border-[#34483E] rounded-[8px]">
                  <ShieldAlert className="w-5 h-5 mx-auto mb-2" />
                  Jalur penanganan akan ditentukan setelah tahap Verifikasi Informasi dan Klasifikasi Risiko selesai.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#DCE2D9] dark:border-[#34483E] flex flex-wrap items-center justify-between gap-3 bg-[#F6F5EF]/60 dark:bg-[#101D19]/50">
          <span className="text-xs text-[#536059] dark:text-[#A9B9AF]">
            Terakhir diperbarui:{' '}
            <span className="font-mono">{formatDateTimeID(caseItem.updatedAt)}</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-medium rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] text-[#202824] dark:text-[#F6F5EF] cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onManageInPanel(caseItem);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
            >
              <span>Kelola di Panel Petugas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
