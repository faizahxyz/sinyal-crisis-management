import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileCheck2,
  Headset,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { CrisisCategory, CrisisCase, RiskLevel } from '../types';
import {
  CRISIS_CATEGORIES,
  formatDateShortID,
  formatDateTimeID,
  generateChatbotTemplate,
} from '../utils/crisisRules';
import { CaseStatusIndicator, RiskIndicator } from './StatusIndicator';

interface OfficerWorkbenchProps {
  cases: CrisisCase[];
  selectedCaseId: string | null;
  onSelectCase: (id: string) => void;
  demoOfficer: string;
  onSubmitVerification: (
    caseId: string,
    status: 'Valid' | 'Tidak Valid',
    notes: string
  ) => void;
  onSubmitRiskAnalysis: (
    caseId: string,
    payload: {
      category: CrisisCategory;
      crisisCause: string;
      impactAnalysis: string;
      riskNotes: string;
      riskLevel: RiskLevel;
    }
  ) => void;
  onSimulateChatbot: (caseId: string, responseText: string) => void;
  onSubmitCustomerService: (
    caseId: string,
    payload: {
      csOfficerName: string;
      csActionTaken: string;
      csOfficialResponse: string;
      csHandlingStatus:
        | 'Sedang Ditangani'
        | 'Eskalasi Teknis'
        | 'Selesai Ditangani';
    }
  ) => void;
  onSubmitReMonitoring: (
    caseId: string,
    payload: {
      reMonitoringCondition: string;
      reMonitoringCustomerFeedback: string;
      reMonitoringProblemStatus: 'Membaik' | 'Masih Dipantau' | 'Terkendali';
      reMonitoringNotes: string;
    }
  ) => void;
  onSubmitEvaluation: (
    caseId: string,
    payload: {
      evaluationResult: string;
      evaluationConclusion: string;
      evaluationRecommendation: string;
    }
  ) => void;
  onOpenDetailModal: (caseItem: CrisisCase) => void;
}

export const OfficerWorkbench: React.FC<OfficerWorkbenchProps> = ({
  cases,
  selectedCaseId,
  onSelectCase,
  demoOfficer,
  onSubmitVerification,
  onSubmitRiskAnalysis,
  onSimulateChatbot,
  onSubmitCustomerService,
  onSubmitReMonitoring,
  onSubmitEvaluation,
  onOpenDetailModal,
}) => {
  const [queueFilter, setQueueFilter] = useState<string>('actionable');

  const filteredQueue = useMemo(() => {
    const sorted = [...cases].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    if (queueFilter === 'actionable') {
      return sorted.filter(
        (c) => c.status !== 'Selesai' && c.status !== 'Ditangani Chatbot'
      );
    }
    if (queueFilter === 'all') return sorted;
    return sorted.filter((c) => c.status === queueFilter);
  }, [cases, queueFilter]);

  const activeCase = useMemo(() => {
    if (selectedCaseId) {
      const found = cases.find((c) => c.id === selectedCaseId);
      if (found) return found;
    }
    return filteredQueue[0] || cases[0] || null;
  }, [cases, selectedCaseId, filteredQueue]);

  // Local form states synced when activeCase changes
  const [verifChoice, setVerifChoice] = useState<'Valid' | 'Tidak Valid'>('Valid');
  const [verifNotes, setVerifNotes] = useState('');

  const [category, setCategory] = useState<CrisisCategory>('Gangguan jaringan');
  const [crisisCause, setCrisisCause] = useState('');
  const [impactAnalysis, setImpactAnalysis] = useState('');
  const [riskNotes, setRiskNotes] = useState('');
  const [riskLevel, setRiskLevel] = useState<RiskLevel | ''>('');

  const [chatbotText, setChatbotText] = useState('');

  const [csOfficerName, setCsOfficerName] = useState('');
  const [csActionTaken, setCsActionTaken] = useState('');
  const [csOfficialResponse, setCsOfficialResponse] = useState('');
  const [csHandlingStatus, setCsHandlingStatus] = useState<
    'Sedang Ditangani' | 'Eskalasi Teknis' | 'Selesai Ditangani'
  >('Selesai Ditangani');

  const [reMonCondition, setReMonCondition] = useState('');
  const [reMonFeedback, setReMonFeedback] = useState('');
  const [reMonStatus, setReMonStatus] = useState<
    'Membaik' | 'Masih Dipantau' | 'Terkendali'
  >('Terkendali');
  const [reMonNotes, setReMonNotes] = useState('');

  const [evalResult, setEvalResult] = useState('');
  const [evalConclusion, setEvalConclusion] = useState('');
  const [evalRecommendation, setEvalRecommendation] = useState('');

  const [feedbackBanner, setFeedbackBanner] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!activeCase) return;
    setVerifChoice(
      activeCase.verificationStatus === 'Tidak Valid' ? 'Tidak Valid' : 'Valid'
    );
    setVerifNotes(activeCase.verificationNotes || '');

    setCategory(activeCase.category || 'Gangguan jaringan');
    setCrisisCause(activeCase.crisisCause || '');
    setImpactAnalysis(activeCase.impactAnalysis || '');
    setRiskNotes(activeCase.riskNotes || '');
    setRiskLevel(activeCase.riskLevel || '');

    setChatbotText(
      activeCase.chatbotResponse ||
        generateChatbotTemplate(
          activeCase.detectedKeywords,
          activeCase.username,
          activeCase.verificationStatus === 'Tidak Valid'
            ? 'Tidak Valid'
            : 'Risiko Rendah'
        )
    );

    setCsOfficerName(
      activeCase.csOfficerName || demoOfficer.replace(' (Petugas Demo)', '')
    );
    setCsActionTaken(activeCase.csActionTaken || '');
    setCsOfficialResponse(activeCase.csOfficialResponse || '');
    setCsHandlingStatus(activeCase.csHandlingStatus || 'Selesai Ditangani');

    setReMonCondition(activeCase.reMonitoringCondition || '');
    setReMonFeedback(activeCase.reMonitoringCustomerFeedback || '');
    setReMonStatus(activeCase.reMonitoringProblemStatus || 'Terkendali');
    setReMonNotes(activeCase.reMonitoringNotes || '');

    setEvalResult(activeCase.evaluationResult || '');
    setEvalConclusion(activeCase.evaluationConclusion || '');
    setEvalRecommendation(activeCase.evaluationRecommendation || '');

    setFeedbackBanner('');
    setFormError('');
  }, [activeCase?.id, activeCase?.status, demoOfficer]);

  if (!activeCase) {
    return (
      <div className="p-8 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] text-center text-sm text-[#536059] dark:text-[#A9B9AF]">
        Belum ada kasus terdaftar untuk ditangani.
      </div>
    );
  }

  const handleVerifSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifNotes.trim()) {
      setFormError('Catatan verifikasi wajib diisi sebelum menyimpan.');
      return;
    }
    setFormError('');
    onSubmitVerification(activeCase.id, verifChoice, verifNotes.trim());
    setFeedbackBanner(
      verifChoice === 'Valid'
        ? 'Kasus terverifikasi Valid dan dilanjutkan ke Identifikasi & Analisis Risiko.'
        : 'Kasus ditandai Tidak Valid dan diarahkan ke fitur Chatbot klarifikasi.'
    );
  };

  const handleRiskSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crisisCause.trim() || !impactAnalysis.trim() || !riskLevel) {
      setFormError(
        'Lengkapi penyebab krisis, analisis dampak, dan pilih tingkat risiko secara manual.'
      );
      return;
    }
    setFormError('');
    onSubmitRiskAnalysis(activeCase.id, {
      category,
      crisisCause: crisisCause.trim(),
      impactAnalysis: impactAnalysis.trim(),
      riskNotes: riskNotes.trim(),
      riskLevel,
    });
    setFeedbackBanner(
      riskLevel === 'Rendah'
        ? 'Klasifikasi Risiko Rendah disimpan. Kasus diarahkan ke Respons Chatbot.'
        : 'Klasifikasi Risiko Tinggi disimpan. Kasus dieskalasi ke Customer Service.'
    );
  };

  const handleChatbotSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatbotText.trim()) {
      setFormError('Teks respons chatbot tidak boleh kosong.');
      return;
    }
    setFormError('');
    onSimulateChatbot(activeCase.id, chatbotText.trim());
    setFeedbackBanner(
      'Simulasi pengiriman respons chatbot berhasil dicatat (tidak mengirim pesan sungguhan ke X).'
    );
  };

  const handleCsSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csOfficerName.trim() || !csActionTaken.trim() || !csOfficialResponse.trim()) {
      setFormError('Lengkapi nama petugas, tindakan penanganan, dan tanggapan resmi.');
      return;
    }
    setFormError('');
    onSubmitCustomerService(activeCase.id, {
      csOfficerName: csOfficerName.trim(),
      csActionTaken: csActionTaken.trim(),
      csOfficialResponse: csOfficialResponse.trim(),
      csHandlingStatus,
    });
    setFeedbackBanner(
      csHandlingStatus === 'Selesai Ditangani'
        ? 'Penanganan Customer Service selesai. Kasus diteruskan ke tahap Monitoring Kembali.'
        : 'Progres penanganan Customer Service berhasil diperbarui.'
    );
  };

  const handleReMonSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reMonCondition.trim() || !reMonFeedback.trim()) {
      setFormError('Perkembangan kondisi dan tanggapan pelanggan wajib diisi.');
      return;
    }
    setFormError('');
    onSubmitReMonitoring(activeCase.id, {
      reMonitoringCondition: reMonCondition.trim(),
      reMonitoringCustomerFeedback: reMonFeedback.trim(),
      reMonitoringProblemStatus: reMonStatus,
      reMonitoringNotes: reMonNotes.trim(),
    });
    setFeedbackBanner(
      'Hasil Monitoring Kembali disimpan. Kasus siap masuk ke tahap Evaluasi akhir.'
    );
  };

  const handleEvalSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalResult.trim() || !evalConclusion.trim() || !evalRecommendation.trim()) {
      setFormError('Lengkapi hasil evaluasi, kesimpulan, dan rekomendasi tindak lanjut.');
      return;
    }
    setFormError('');
    onSubmitEvaluation(activeCase.id, {
      evaluationResult: evalResult.trim(),
      evaluationConclusion: evalConclusion.trim(),
      evaluationRecommendation: evalRecommendation.trim(),
    });
    setFeedbackBanner(
      'Evaluasi kasus selesai dan tercatat ke dalam Laporan & Dashboard Monitoring.'
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Queue Panel */}
      <div className="lg:col-span-4 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] overflow-hidden">
        <div className="p-4 border-b border-[#DCE2D9] dark:border-[#34483E] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
              Antrean Penanganan
            </h3>
            <span className="font-mono text-xs text-[#536059] dark:text-[#A9B9AF] tabular-nums">
              {filteredQueue.length} kasus
            </span>
          </div>
          <select
            value={queueFilter}
            onChange={(e) => setQueueFilter(e.target.value)}
            aria-label="Filter antrean kasus"
            className="w-full h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
          >
            <option value="actionable">Perlu Tindak Lanjut</option>
            <option value="Perlu Verifikasi">Perlu Verifikasi</option>
            <option value="Perlu Analisis Risiko">Perlu Analisis Risiko</option>
            <option value="Menunggu Chatbot">Menunggu Chatbot</option>
            <option value="Eskalasi Customer Service">Customer Service</option>
            <option value="Monitoring Kembali">Monitoring Kembali</option>
            <option value="Siap Evaluasi">Siap Evaluasi</option>
            <option value="all">Semua Kasus ({cases.length})</option>
          </select>
        </div>

        <div className="divide-y divide-[#DCE2D9] dark:divide-[#34483E] max-h-[540px] overflow-y-auto">
          {filteredQueue.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#536059] dark:text-[#A9B9AF]">
              Tidak ada kasus pada filter antrean ini.
            </div>
          ) : (
            filteredQueue.map((item) => {
              const selected = item.id === activeCase.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCase(item.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#E1E9DF]/70 dark:bg-[#22382F]'
                      : 'hover:bg-[#F6F5EF]/60 dark:hover:bg-[#101D19]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[#193F38] dark:text-[#D8E99B] tabular-nums">
                      {item.id}
                    </span>
                    <span className="font-mono text-[#536059] dark:text-[#A9B9AF] tabular-nums">
                      {formatDateShortID(item.postDate)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#202824] dark:text-[#F6F5EF] line-clamp-2">
                    {item.content}
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <CaseStatusIndicator status={item.status} />
                    {item.riskLevel && <RiskIndicator risk={item.riskLevel} />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Interactive Workflow Area */}
      <div className="lg:col-span-8 space-y-5">
        {/* Case Context Header */}
        <div className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="font-display text-lg font-bold font-mono text-[#202824] dark:text-[#F6F5EF] tabular-nums">
                  {activeCase.id}
                </h3>
                <RiskIndicator risk={activeCase.riskLevel} />
                <CaseStatusIndicator status={activeCase.status} />
              </div>
              <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-1">
                <span className="font-mono">{activeCase.username}</span> ·{' '}
                {formatDateTimeID(activeCase.postDate)} · {activeCase.location}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenDetailModal(activeCase)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] text-[#202824] dark:text-[#F6F5EF] hover:border-[#193F38] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Detail & Timeline</span>
            </button>
          </div>

          <p className="p-3.5 rounded-[6px] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF] leading-relaxed">
            {activeCase.content}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#536059] dark:text-[#A9B9AF]">
            <span>
              Kata kunci:{' '}
              <strong className="font-mono text-[#193F38] dark:text-[#D8E99B]">
                {activeCase.detectedKeywords.join(', ') || '—'}
              </strong>
            </span>
            <span className="font-mono tabular-nums">
              {activeCase.likes} likes · {activeCase.repost} repost ·{' '}
              {activeCase.replies} replies
            </span>
          </div>
        </div>

        {feedbackBanner && (
          <div className="p-3.5 rounded-[8px] bg-[#E1E9DF] dark:bg-[#22382F] border border-[#193F38]/30 dark:border-[#D8E99B]/40 flex items-center gap-2 text-xs font-medium text-[#193F38] dark:text-[#D8E99B]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedbackBanner}</span>
          </div>
        )}

        {formError && (
          <div className="p-3.5 rounded-[8px] bg-[#C66B50]/10 border border-[#C66B50]/40 flex items-center gap-2 text-xs font-medium text-[#A74C32] dark:text-[#F2A68E]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* STAGE 1: VERIFIKASI INFORMASI */}
        <form
          onSubmit={handleVerifSave}
          className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-[#193F38] dark:text-[#D8E99B]" />
              <h4 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                1. Verifikasi Informasi
              </h4>
            </div>
            <span className="text-xs text-[#536059] dark:text-[#A9B9AF]">
              Status saat ini: <strong>{activeCase.verificationStatus}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setVerifChoice('Valid')}
              className={`p-3 rounded-[8px] border text-left transition-colors cursor-pointer ${
                verifChoice === 'Valid'
                  ? 'border-[#193F38] dark:border-[#D8E99B] bg-[#E1E9DF]/60 dark:bg-[#22382F]'
                  : 'border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF]/50 dark:bg-[#101D19]/50'
              }`}
            >
              <p className="text-xs font-bold text-[#202824] dark:text-[#F6F5EF]">
                Informasi Valid
              </p>
              <p className="text-[11px] text-[#536059] dark:text-[#A9B9AF] mt-0.5">
                Lanjutkan ke identifikasi jenis krisis & analisis risiko.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setVerifChoice('Tidak Valid')}
              className={`p-3 rounded-[8px] border text-left transition-colors cursor-pointer ${
                verifChoice === 'Tidak Valid'
                  ? 'border-[#C66B50] bg-[#C66B50]/10'
                  : 'border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF]/50 dark:bg-[#101D19]/50'
              }`}
            >
              <p className="text-xs font-bold text-[#202824] dark:text-[#F6F5EF]">
                Informasi Tidak Valid
              </p>
              <p className="text-[11px] text-[#536059] dark:text-[#A9B9AF] mt-0.5">
                Arahkan ke chatbot berbasis kata kunci untuk klarifikasi.
              </p>
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
              Catatan Verifikasi Petugas *
            </label>
            <textarea
              rows={2}
              value={verifNotes}
              onChange={(e) => setVerifNotes(e.target.value)}
              placeholder="Tuliskan hasil pengecekan keabsahan data dengan NOC/sistem terkait..."
              className="w-full p-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
            >
              Simpan Hasil Verifikasi
            </button>
          </div>
        </form>

        {/* STAGE 2B: IDENTIFIKASI & ANALISIS RISIKO (ONLY IF VALID) */}
        {activeCase.verificationStatus === 'Valid' && (
          <form
            onSubmit={handleRiskSave}
            className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#193F38] dark:text-[#D8E99B]" />
                <h4 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                  2. Identifikasi Krisis & Klasifikasi Risiko Manual
                </h4>
              </div>
              {activeCase.riskLevel && <RiskIndicator risk={activeCase.riskLevel} />}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                  Kategori Krisis *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CrisisCategory)}
                  className="w-full h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                >
                  {CRISIS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                  Klasifikasi Tingkat Risiko (Penentuan Manual) *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRiskLevel('Rendah')}
                    className={`h-9 px-3 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer ${
                      riskLevel === 'Rendah'
                        ? 'border-[#193F38] dark:border-[#D8E99B] bg-[#E1E9DF] dark:bg-[#22382F] text-[#193F38] dark:text-[#D8E99B]'
                        : 'border-[#DCE2D9] dark:border-[#34483E] text-[#536059] dark:text-[#A9B9AF]'
                    }`}
                  >
                    Risiko Rendah
                  </button>
                  <button
                    type="button"
                    onClick={() => setRiskLevel('Tinggi')}
                    className={`h-9 px-3 rounded-[8px] border text-xs font-medium transition-colors cursor-pointer ${
                      riskLevel === 'Tinggi'
                        ? 'border-[#C66B50] bg-[#C66B50]/15 text-[#A74C32] dark:text-[#F2A68E]'
                        : 'border-[#DCE2D9] dark:border-[#34483E] text-[#536059] dark:text-[#A9B9AF]'
                    }`}
                  >
                    Risiko Tinggi
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                Penyebab Krisis *
              </label>
              <input
                type="text"
                value={crisisCause}
                onChange={(e) => setCrisisCause(e.target.value)}
                placeholder="Jelaskan akar penyebab keluhan yang teridentifikasi..."
                className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                Analisis Dampak *
              </label>
              <textarea
                rows={2}
                value={impactAnalysis}
                onChange={(e) => setImpactAnalysis(e.target.value)}
                placeholder="Uraikan sebaran dampak layanan, reputasi, dan jumlah pengguna terdampak..."
                className="w-full p-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                Catatan Risiko
              </label>
              <input
                type="text"
                value={riskNotes}
                onChange={(e) => setRiskNotes(e.target.value)}
                placeholder="Catatan pertimbangan klasifikasi risiko..."
                className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
              >
                Simpan Analisis & Tetapkan Jalur
              </button>
            </div>
          </form>
        )}

        {/* BRANCH CHATBOT (TIDAK VALID OR VALID + RISIKO RENDAH) */}
        {(activeCase.verificationStatus === 'Tidak Valid' ||
          (activeCase.verificationStatus === 'Valid' &&
            activeCase.riskLevel === 'Rendah')) && (
          <form
            onSubmit={handleChatbotSend}
            className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#193F38] dark:text-[#D8E99B]" />
                <h4 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                  Penanganan Chatbot Berbasis Aturan (
                  {activeCase.verificationStatus === 'Tidak Valid'
                    ? 'Klarifikasi Informasi Tidak Valid'
                    : 'Risiko Rendah'}
                  )
                </h4>
              </div>
              <button
                type="button"
                onClick={() =>
                  setChatbotText(
                    generateChatbotTemplate(
                      activeCase.detectedKeywords,
                      activeCase.username,
                      activeCase.verificationStatus === 'Tidak Valid'
                        ? 'Tidak Valid'
                        : 'Risiko Rendah'
                    )
                  )
                }
                className="inline-flex items-center gap-1 text-xs text-[#193F38] dark:text-[#D8E99B] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Muat Ulang Template Aturan</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                Edit Teks Respons Chatbot (Kata kunci:{' '}
                <span className="font-mono">
                  {activeCase.detectedKeywords.join(', ') || 'umum'}
                </span>
                )
              </label>
              <textarea
                rows={4}
                value={chatbotText}
                onChange={(e) => setChatbotText(e.target.value)}
                className="w-full p-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs leading-relaxed text-[#202824] dark:text-[#F6F5EF]"
              />
            </div>

            {/* Preview respons */}
            <div className="p-3.5 rounded-[8px] bg-[#F6F5EF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-1.5">
              <p className="text-[11px] font-medium text-[#536059] dark:text-[#A9B9AF]">
                Preview Balasan Simulasi untuk {activeCase.username}
              </p>
              <p className="text-xs leading-relaxed text-[#202824] dark:text-[#F6F5EF]">
                {chatbotText}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-[#536059] dark:text-[#A9B9AF]">
                Simulasi lokal — tidak mengirim balasan sungguhan ke media sosial X.
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Simulasikan Respons</span>
              </button>
            </div>
          </form>
        )}

        {/* BRANCH CUSTOMER SERVICE + RE-MONITORING + EVALUASI (VALID + RISIKO TINGGI) */}
        {activeCase.verificationStatus === 'Valid' &&
          activeCase.riskLevel === 'Tinggi' && (
            <>
              {/* 3B: Customer Service */}
              <form
                onSubmit={handleCsSave}
                className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Headset className="w-4 h-4 text-[#C66B50] dark:text-[#F2A68E]" />
                    <h4 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                      3. Panel Penanganan Customer Service (Risiko Tinggi)
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                      Nama Petugas Customer Service *
                    </label>
                    <input
                      type="text"
                      value={csOfficerName}
                      onChange={(e) => setCsOfficerName(e.target.value)}
                      className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                      Status Penanganan *
                    </label>
                    <select
                      value={csHandlingStatus}
                      onChange={(e) =>
                        setCsHandlingStatus(
                          e.target.value as
                            | 'Sedang Ditangani'
                            | 'Eskalasi Teknis'
                            | 'Selesai Ditangani'
                        )
                      }
                      className="w-full h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                    >
                      <option value="Sedang Ditangani">Sedang Ditangani</option>
                      <option value="Eskalasi Teknis">Eskalasi Teknis</option>
                      <option value="Selesai Ditangani">
                        Selesai Ditangani (Lanjut Monitoring Kembali)
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                    Tindakan Penanganan *
                  </label>
                  <textarea
                    rows={2}
                    value={csActionTaken}
                    onChange={(e) => setCsActionTaken(e.target.value)}
                    placeholder="Contoh: Eskalasi prioritas ke NOC dan penyesuaian tagihan..."
                    className="w-full p-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                    Tanggapan Resmi kepada Pelanggan (Simulasi) *
                  </label>
                  <textarea
                    rows={2}
                    value={csOfficialResponse}
                    onChange={(e) => setCsOfficialResponse(e.target.value)}
                    placeholder="Tulis tanggapan resmi tim Customer Service..."
                    className="w-full p-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
                  >
                    Simpan Penanganan CS
                  </button>
                </div>
              </form>

              {/* 4: Monitoring Kembali */}
              {activeCase.csHandlingStatus === 'Selesai Ditangani' && (
                <form
                  onSubmit={handleReMonSave}
                  className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-[#193F38] dark:text-[#D8E99B]" />
                    <h4 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                      4. Monitoring Kembali
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                        Status Permasalahan *
                      </label>
                      <select
                        value={reMonStatus}
                        onChange={(e) =>
                          setReMonStatus(
                            e.target.value as
                              | 'Membaik'
                              | 'Masih Dipantau'
                              | 'Terkendali'
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                      >
                        <option value="Membaik">Membaik</option>
                        <option value="Masih Dipantau">Masih Dipantau</option>
                        <option value="Terkendali">Terkendali</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                        Catatan Petugas
                      </label>
                      <input
                        type="text"
                        value={reMonNotes}
                        onChange={(e) => setReMonNotes(e.target.value)}
                        placeholder="Catatan hasil pemantauan ulang..."
                        className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                      Perkembangan Kondisi *
                    </label>
                    <textarea
                      rows={2}
                      value={reMonCondition}
                      onChange={(e) => setReMonCondition(e.target.value)}
                      placeholder="Uraikan kondisi layanan setelah tindakan Customer Service..."
                      className="w-full p-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                      Tanggapan Pelanggan *
                    </label>
                    <input
                      type="text"
                      value={reMonFeedback}
                      onChange={(e) => setReMonFeedback(e.target.value)}
                      placeholder="Contoh: Pelanggan mengonfirmasi jaringan kembali normal."
                      className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
                    >
                      Simpan Monitoring Kembali
                    </button>
                  </div>
                </form>
              )}

              {/* 5: Evaluasi Akhir */}
              {Boolean(activeCase.reMonitoredAt) && (
                <form
                  onSubmit={handleEvalSave}
                  className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
                >
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-[#193F38] dark:text-[#D8E99B]" />
                    <h4 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                      5. Laporan & Evaluasi Akhir Kasus
                    </h4>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                      Hasil Evaluasi *
                    </label>
                    <textarea
                      rows={2}
                      value={evalResult}
                      onChange={(e) => setEvalResult(e.target.value)}
                      placeholder="Evaluasi efektivitas waktu respons dan koordinasi penanganan..."
                      className="w-full p-2.5 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                      Kesimpulan *
                    </label>
                    <input
                      type="text"
                      value={evalConclusion}
                      onChange={(e) => setEvalConclusion(e.target.value)}
                      placeholder="Ringkasan kesimpulan penyelesaian krisis..."
                      className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                      Rekomendasi Tindak Lanjut *
                    </label>
                    <input
                      type="text"
                      value={evalRecommendation}
                      onChange={(e) => setEvalRecommendation(e.target.value)}
                      placeholder="Rekomendasi pencegahan agar insiden tidak berulang..."
                      className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-xs text-[#202824] dark:text-[#F6F5EF]"
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
                    >
                      Selesaikan & Simpan Evaluasi
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
      </div>
    </div>
  );
};
