import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart2,
  CheckCircle2,
  Menu,
  MessageSquareText,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { CaseDetailModal, CaseListSection } from './components/CaseListAndDetail';
import { CrisisInputForm } from './components/CrisisInputForm';
import { DashboardMonitoring } from './components/DashboardMonitoring';
import { RadarIllustration } from './components/RadarIllustration';
import { ReportsAndEvaluation } from './components/ReportsAndEvaluation';
import { RestoreConfirmModal } from './components/RestoreConfirmModal';
import { SocialMonitoringX } from './components/SocialMonitoringX';
import { StaffPanelView, StaffTab } from './components/StaffPanelView';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { WorkflowSection } from './components/WorkflowSection';
import { useSinyalStore } from './hooks/useSinyalStore';
import { useTheme } from './hooks/useTheme';
import { CrisisCase, PeriodFilter, XPost } from './types';

export default function App() {
  const { preference, resolvedTheme, setPreference } = useTheme();
  const store = useSinyalStore();

  const [viewMode, setViewMode] = useState<'public' | 'panel'>('public');
  const [staffTab, setStaffTab] = useState<StaffTab>('dashboard');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [detailModalCaseId, setDetailModalCaseId] = useState<string | null>(null);

  const [monitoringTab, setMonitoringTab] = useState<
    'dashboard' | 'stream' | 'input'
  >('dashboard');
  const [dashboardPeriod, setDashboardPeriod] = useState<PeriodFilter>('30d');

  const [prefillPost, setPrefillPost] = useState<{
    post: XPost;
    matchedKeywords: string[];
  } | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const detailModalCase = useMemo(
    () => store.cases.find((c) => c.id === detailModalCaseId) || null,
    [store.cases, detailModalCaseId]
  );

  const heroStats = useMemo(() => {
    const highRiskCount = store.cases.filter(
      (c) => c.riskLevel === 'Tinggi'
    ).length;
    return {
      totalDetected: store.cases.length,
      highRiskCount,
    };
  }, [store.cases]);

  const handleOpenDetail = (caseItem: CrisisCase) => {
    setDetailModalCaseId(caseItem.id);
  };

  const handleManageInPanel = (caseItem: CrisisCase) => {
    setSelectedCaseId(caseItem.id);
    setStaffTab('penanganan');
    setViewMode('panel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEscalateFromXPublic = (post: XPost, matched: string[]) => {
    setPrefillPost({ post, matchedKeywords: matched });
    setMonitoringTab('input');
    const el = document.getElementById('monitoring');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEscalateFromXPanel = (post: XPost, matched: string[]) => {
    setPrefillPost({ post, matchedKeywords: matched });
  };

  const handleStartMonitoringCTA = () => {
    setMonitoringTab('stream');
    const el = document.getElementById('monitoring');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleConfirmRestore = () => {
    store.restoreSampleData();
    setPrefillPost(null);
    setSelectedCaseId(null);
    setRestoreOpen(false);
    showToast('Data contoh simulasi berhasil dipulihkan.');
  };

  return (
    <div className="min-h-screen bg-[#F6F5EF] dark:bg-[#101D19] text-[#202824] dark:text-[#F6F5EF] transition-colors">
      {/* Global Toast */}
      {toastMessage && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] border border-[#29554C] dark:border-[#A8C47E] flex items-center gap-2.5 text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {viewMode === 'panel' ? (
        <StaffPanelView
          activeTab={staffTab}
          onTabChange={setStaffTab}
          onExitPanel={() => setViewMode('public')}
          themePreference={preference}
          resolvedTheme={resolvedTheme}
          onThemeChange={setPreference}
          onRequestRestore={() => setRestoreOpen(true)}
          cases={store.cases}
          xPosts={store.xPosts}
          keywords={store.keywords}
          periodEvaluations={store.periodEvaluations}
          demoOfficer={store.demoOfficer}
          onSetDemoOfficer={store.setDemoOfficer}
          period={dashboardPeriod}
          onPeriodChange={setDashboardPeriod}
          selectedCaseId={selectedCaseId}
          onSelectCaseId={setSelectedCaseId}
          prefillPost={prefillPost}
          onClearPrefill={() => setPrefillPost(null)}
          onEscalateFromX={handleEscalateFromXPanel}
          onAddKeyword={store.addKeyword}
          onRemoveKeyword={store.removeKeyword}
          onResetKeywords={store.resetKeywords}
          onAddSimulatedPost={store.addSimulatedXPost}
          onCreateCrisisCase={store.createCrisisCase}
          onSubmitVerification={store.submitVerification}
          onSubmitRiskAnalysis={store.submitRiskAnalysis}
          onSimulateChatbot={store.simulateChatbotResponse}
          onSubmitCustomerService={store.submitCustomerService}
          onSubmitReMonitoring={store.submitReMonitoring}
          onSubmitEvaluation={store.submitCaseEvaluation}
          onSavePeriodEvaluation={store.savePeriodEvaluation}
          onOpenDetailModal={handleOpenDetail}
        />
      ) : (
        <>
          {/* Top Navigation Bar (Single Row, 3 Zones) */}
          <header className="no-print sticky top-0 z-40 h-16 bg-[#F6F5EF]/95 dark:bg-[#101D19]/95 backdrop-blur-sm border-b border-[#DCE2D9] dark:border-[#34483E]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-8">
              {/* Zone 1: Brand Wordmark */}
              <a
                href="#beranda"
                className="font-display text-2xl font-extrabold tracking-tight text-[#193F38] dark:text-[#D8E99B] whitespace-nowrap shrink-0"
              >
                sinyal.
              </a>

              {/* Zone 2: Desktop Navigation Links */}
              <nav
                className="hidden md:flex items-center gap-6 text-sm font-medium text-[#536059] dark:text-[#A9B9AF]"
                aria-label="Navigasi utama"
              >
                <a
                  href="#beranda"
                  className="hover:text-[#193F38] dark:hover:text-[#D8E99B] transition-colors whitespace-nowrap shrink-0"
                >
                  Beranda
                </a>
                <a
                  href="#cara-kerja"
                  className="hover:text-[#193F38] dark:hover:text-[#D8E99B] transition-colors whitespace-nowrap shrink-0"
                >
                  Cara Kerja
                </a>
                <a
                  href="#monitoring"
                  className="hover:text-[#193F38] dark:hover:text-[#D8E99B] transition-colors whitespace-nowrap shrink-0"
                >
                  Monitoring
                </a>
                <a
                  href="#daftar-kasus"
                  className="hover:text-[#193F38] dark:hover:text-[#D8E99B] transition-colors whitespace-nowrap shrink-0"
                >
                  Daftar Kasus
                </a>
                <a
                  href="#laporan"
                  className="hover:text-[#193F38] dark:hover:text-[#D8E99B] transition-colors whitespace-nowrap shrink-0"
                >
                  Laporan
                </a>
              </nav>

              {/* Zone 3: Theme Control & Primary Action */}
              <div className="flex items-center gap-2.5 shrink-0">
                <ThemeSwitcher
                  preference={preference}
                  resolvedTheme={resolvedTheme}
                  onChange={setPreference}
                  variant="dropdown"
                />

                <button
                  type="button"
                  onClick={() => {
                    setStaffTab('penanganan');
                    setViewMode('panel');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hidden sm:inline-flex items-center justify-center px-4 h-9 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Panel Petugas
                </button>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  aria-label="Buka menu navigasi"
                  aria-expanded={mobileMenuOpen}
                  className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-[#202824] dark:text-[#F6F5EF]"
                >
                  {mobileMenuOpen ? (
                    <X className="w-4 h-4" />
                  ) : (
                    <Menu className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {mobileMenuOpen && (
              <div className="md:hidden bg-[#FFFFFF] dark:bg-[#192C25] border-b border-[#DCE2D9] dark:border-[#34483E] px-4 py-4 space-y-3">
                <nav className="flex flex-col space-y-2 text-sm font-medium">
                  {[
                    { href: '#beranda', label: 'Beranda' },
                    { href: '#cara-kerja', label: 'Cara Kerja' },
                    { href: '#monitoring', label: 'Monitoring' },
                    { href: '#daftar-kasus', label: 'Daftar Kasus' },
                    { href: '#laporan', label: 'Laporan' },
                  ].map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2 px-2 rounded-[6px] text-[#202824] dark:text-[#F6F5EF] hover:bg-[#F6F5EF] dark:hover:bg-[#101D19]"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
                <div className="pt-2 border-t border-[#DCE2D9] dark:border-[#34483E]">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setStaffTab('penanganan');
                      setViewMode('panel');
                    }}
                    className="w-full py-2.5 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19]"
                  >
                    Buka Panel Petugas
                  </button>
                </div>
              </div>
            )}
          </header>

          {/* Main Content */}
          <main>
            {/* HERO SECTION */}
            <section
              id="beranda"
              className="no-print border-b border-[#DCE2D9] dark:border-[#34483E]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-14 lg:pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                  {/* Left Column */}
                  <div className="lg:col-span-7 space-y-5">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold tracking-wide text-[#193F38] dark:text-[#D8E99B]">
                        Pemantauan Media Sosial X · Manajemen Krisis Telekomunikasi
                      </p>
                      <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#202824] dark:text-[#F6F5EF] [text-wrap:balance] max-w-xl">
                        Setiap keluhan adalah sebuah{' '}
                        <span className="text-[#193F38] dark:text-[#D8E99B]">
                          sinyal.
                        </span>
                      </h1>
                    </div>

                    <p className="text-base sm:text-lg leading-relaxed text-[#536059] dark:text-[#A9B9AF] max-w-xl">
                      Platform pemantauan dan pengelolaan potensi krisis komunikasi perusahaan telekomunikasi di media sosial X. Deteksi lebih awal. Respons lebih tepat.
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleStartMonitoringCTA}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                      >
                        <span>Mulai Monitoring</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <a
                        href="#cara-kerja"
                        className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-[8px] border border-[#193F38]/35 dark:border-[#D8E99B]/40 text-[#193F38] dark:text-[#F6F5EF] hover:bg-[#E1E9DF]/60 dark:hover:bg-[#192C25] transition-colors whitespace-nowrap"
                      >
                        Pelajari Cara Kerja
                      </a>
                    </div>
                  </div>

                  {/* Right Column: SVG Radar */}
                  <div className="lg:col-span-5 flex justify-center lg:justify-end">
                    <RadarIllustration
                      totalDetected={heroStats.totalDetected}
                      highRiskCount={heroStats.highRiskCount}
                    />
                  </div>
                </div>

                {/* Bottom 3-column open editorial strip */}
                <div className="mt-10 pt-8 border-t border-[#DCE2D9] dark:border-[#34483E] grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="flex items-start gap-3">
                    <Activity className="w-5 h-5 text-[#193F38] dark:text-[#D8E99B] shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                        Monitor
                      </h2>
                      <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-0.5">
                        Pantau keluhan pelanggan di media sosial X berbasis kata kunci layanan.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <BarChart2 className="w-5 h-5 text-[#193F38] dark:text-[#D8E99B] shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                        Analyze
                      </h2>
                      <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-0.5">
                        Verifikasi keabsahan informasi, identifikasi penyebab, dan klasifikasi risiko.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MessageSquareText className="w-5 h-5 text-[#193F38] dark:text-[#D8E99B] shrink-0 mt-0.5" />
                    <div>
                      <h2 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                        Respond
                      </h2>
                      <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-0.5">
                        Arahkan penanganan tepat melalui chatbot berbasis aturan atau eskalasi Customer Service.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 01: CARA KERJA */}
            <section
              id="cara-kerja"
              className="no-print py-14 sm:py-16 border-b border-[#DCE2D9] dark:border-[#34483E]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="max-w-2xl space-y-2">
                  <p className="font-mono text-xs font-medium text-[#193F38] dark:text-[#D8E99B]">
                    01 — Cara Kerja
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202824] dark:text-[#F6F5EF]">
                    Enam Tahapan Terstruktur dari Deteksi hingga Evaluasi
                  </h2>
                  <p className="text-sm leading-relaxed text-[#536059] dark:text-[#A9B9AF]">
                    Alur kerja Sinyal. memastikan setiap keluhan yang masuk dari media sosial X ditangani secara proporsional sesuai validitas dan tingkat risikonya.
                  </p>
                </div>

                <WorkflowSection />
              </div>
            </section>

            {/* SECTION 02: MONITORING & DASHBOARD */}
            <section
              id="monitoring"
              className="no-print py-14 sm:py-16 border-b border-[#DCE2D9] dark:border-[#34483E]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
                  <div className="max-w-2xl space-y-2">
                    <p className="font-mono text-xs font-medium text-[#193F38] dark:text-[#D8E99B]">
                      02 — Monitoring & Pengumpulan Data
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202824] dark:text-[#F6F5EF]">
                      Dashboard Pemantauan & Simulasi Media Sosial X
                    </h2>
                    <p className="text-sm text-[#536059] dark:text-[#A9B9AF]">
                      Seluruh grafik dan angka statistik dihitung langsung dari data kasus simulasi yang tersimpan pada browser Anda.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setRestoreOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-[#202824] dark:text-[#F6F5EF] hover:border-[#193F38] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Pulihkan Data Contoh</span>
                    </button>
                  </div>
                </div>

                {/* Sub-navigation Tabs for Monitoring Section */}
                <div
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#E1E9DF]/50 dark:bg-[#192C25]"
                  role="tablist"
                  aria-label="Tab pemantauan"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={monitoringTab === 'dashboard'}
                    onClick={() => setMonitoringTab('dashboard')}
                    className={`px-4 py-2 text-xs font-semibold rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
                      monitoringTab === 'dashboard'
                        ? 'bg-[#FFFFFF] dark:bg-[#101D19] text-[#193F38] dark:text-[#D8E99B] border border-[#DCE2D9] dark:border-[#34483E]'
                        : 'text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF]'
                    }`}
                  >
                    Dashboard Statistik
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={monitoringTab === 'stream'}
                    onClick={() => setMonitoringTab('stream')}
                    className={`px-4 py-2 text-xs font-semibold rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
                      monitoringTab === 'stream'
                        ? 'bg-[#FFFFFF] dark:bg-[#101D19] text-[#193F38] dark:text-[#D8E99B] border border-[#DCE2D9] dark:border-[#34483E]'
                        : 'text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF]'
                    }`}
                  >
                    Monitoring Media Sosial X
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={monitoringTab === 'input'}
                    onClick={() => setMonitoringTab('input')}
                    className={`px-4 py-2 text-xs font-semibold rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
                      monitoringTab === 'input'
                        ? 'bg-[#FFFFFF] dark:bg-[#101D19] text-[#193F38] dark:text-[#D8E99B] border border-[#DCE2D9] dark:border-[#34483E]'
                        : 'text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF]'
                    }`}
                  >
                    Input Data Krisis
                  </button>
                </div>

                {monitoringTab === 'dashboard' && (
                  <DashboardMonitoring
                    cases={store.cases}
                    period={dashboardPeriod}
                    onPeriodChange={setDashboardPeriod}
                    resolvedTheme={resolvedTheme}
                    onOpenDetail={handleOpenDetail}
                    onViewAllCases={() => {
                      const el = document.getElementById('daftar-kasus');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                  />
                )}

                {monitoringTab === 'stream' && (
                  <SocialMonitoringX
                    posts={store.xPosts}
                    keywords={store.keywords}
                    cases={store.cases}
                    onAddKeyword={store.addKeyword}
                    onRemoveKeyword={store.removeKeyword}
                    onResetKeywords={store.resetKeywords}
                    onEscalatePost={handleEscalateFromXPublic}
                    onOpenExistingCase={handleOpenDetail}
                    onAddSimulatedPost={store.addSimulatedXPost}
                  />
                )}

                {monitoringTab === 'input' && (
                  <CrisisInputForm
                    keywords={store.keywords}
                    prefillPost={prefillPost}
                    onClearPrefill={() => setPrefillPost(null)}
                    onSubmitCase={store.createCrisisCase}
                    onOpenCaseDetail={handleOpenDetail}
                  />
                )}
              </div>
            </section>

            {/* SECTION 03: DAFTAR KASUS & TIMELINE */}
            <section
              id="daftar-kasus"
              className="no-print py-14 sm:py-16 border-b border-[#DCE2D9] dark:border-[#34483E]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                  <div className="max-w-2xl space-y-2">
                    <p className="font-mono text-xs font-medium text-[#193F38] dark:text-[#D8E99B]">
                      03 — Daftar Kasus & Timeline
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202824] dark:text-[#F6F5EF]">
                      Penelusuran Kasus & Riwayat Penanganan
                    </h2>
                    <p className="text-sm text-[#536059] dark:text-[#A9B9AF]">
                      Cari kasus berdasarkan ID tiket, username, atau keluhan. Klik Detail untuk melihat riwayat jalur yang dilalui setiap kasus.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setStaffTab('penanganan');
                      setViewMode('panel');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-[8px] border border-[#193F38] dark:border-[#D8E99B] text-[#193F38] dark:text-[#D8E99B] hover:bg-[#E1E9DF]/60 dark:hover:bg-[#192C25] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Kelola di Panel Petugas</span>
                  </button>
                </div>

                <CaseListSection
                  cases={store.cases}
                  onOpenDetail={handleOpenDetail}
                  onManageInPanel={handleManageInPanel}
                />
              </div>
            </section>

            {/* SECTION 04: LAPORAN & EVALUASI */}
            <section id="laporan" className="py-14 sm:py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="no-print max-w-2xl space-y-2">
                  <p className="font-mono text-xs font-medium text-[#193F38] dark:text-[#D8E99B]">
                    04 — Laporan & Evaluasi
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#202824] dark:text-[#F6F5EF]">
                    Rekapitulasi Periodik & Tindak Lanjut
                  </h2>
                  <p className="text-sm text-[#536059] dark:text-[#A9B9AF]">
                    Susun laporan berdasarkan periode, catat evaluasi dan rekomendasi, lalu unduh sebagai berkas CSV atau cetak laporan.
                  </p>
                </div>

                <ReportsAndEvaluation
                  cases={store.cases}
                  periodEvaluations={store.periodEvaluations}
                  onSavePeriodEvaluation={store.savePeriodEvaluation}
                />
              </div>
            </section>
          </main>

          {/* FOOTER */}
          <footer className="no-print border-t border-[#DCE2D9] dark:border-[#34483E] bg-[#E1E9DF]/40 dark:bg-[#192C25]/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-display text-xl font-extrabold text-[#193F38] dark:text-[#D8E99B]">
                    sinyal.
                  </span>
                  <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                    Crisis Monitoring & Management System — Deteksi lebih awal. Respons lebih tepat.
                  </p>
                </div>

                <nav className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
                  <a href="#beranda" className="hover:text-[#193F38] dark:hover:text-[#D8E99B]">
                    Beranda
                  </a>
                  <a href="#cara-kerja" className="hover:text-[#193F38] dark:hover:text-[#D8E99B]">
                    Cara Kerja
                  </a>
                  <a href="#monitoring" className="hover:text-[#193F38] dark:hover:text-[#D8E99B]">
                    Monitoring
                  </a>
                  <a href="#daftar-kasus" className="hover:text-[#193F38] dark:hover:text-[#D8E99B]">
                    Daftar Kasus
                  </a>
                  <a href="#laporan" className="hover:text-[#193F38] dark:hover:text-[#D8E99B]">
                    Laporan
                  </a>
                </nav>
              </div>

              <div className="pt-5 border-t border-[#DCE2D9] dark:border-[#34483E] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-xs leading-relaxed text-[#536059] dark:text-[#A9B9AF] max-w-2xl">
                  Website ini merupakan prototipe akademik proyek mata kuliah Aplikasi Komputer untuk simulasi manajemen krisis komunikasi perusahaan telekomunikasi di media sosial X. Seluruh akun, unggahan, dan riwayat penanganan bersifat simulasi lokal.
                </p>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setRestoreOpen(true)}
                    className="px-3 py-1.5 text-xs font-medium rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-[#202824] dark:text-[#F6F5EF] cursor-pointer"
                  >
                    Pulihkan Data Contoh
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStaffTab('penanganan');
                      setViewMode('panel');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3 py-1.5 text-xs font-semibold rounded-[6px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
                  >
                    Panel Petugas (Demo)
                  </button>
                </div>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Case Detail & Dynamic Timeline Modal */}
      <CaseDetailModal
        caseItem={detailModalCase}
        onClose={() => setDetailModalCaseId(null)}
        onManageInPanel={handleManageInPanel}
      />

      {/* Restore Sample Data Confirmation Dialog */}
      <RestoreConfirmModal
        open={restoreOpen}
        onCancel={() => setRestoreOpen(false)}
        onConfirm={handleConfirmRestore}
      />
    </div>
  );
}
