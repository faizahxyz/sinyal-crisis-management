import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  ClipboardEdit,
  FileSpreadsheet,
  Layers,
  Menu,
  Radar,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CrisisCategory,
  CrisisCase,
  PeriodFilter,
  PeriodReportEvaluation,
  RiskLevel,
  ThemePreference,
  XPost,
} from '../types';
import { DashboardMonitoring } from './DashboardMonitoring';
import { SocialMonitoringX } from './SocialMonitoringX';
import { CrisisInputForm } from './CrisisInputForm';
import { OfficerWorkbench } from './OfficerWorkbench';
import { ReportsAndEvaluation } from './ReportsAndEvaluation';
import { ThemeSwitcher } from './ThemeSwitcher';

export type StaffTab =
  | 'dashboard'
  | 'monitoring-x'
  | 'input-krisis'
  | 'penanganan'
  | 'laporan';

interface StaffPanelViewProps {
  activeTab: StaffTab;
  onTabChange: (tab: StaffTab) => void;
  onExitPanel: () => void;
  themePreference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  onThemeChange: (pref: ThemePreference) => void;
  onRequestRestore: () => void;

  // Store & state
  cases: CrisisCase[];
  xPosts: XPost[];
  keywords: string[];
  periodEvaluations: Record<string, PeriodReportEvaluation>;
  demoOfficer: string;
  onSetDemoOfficer: (name: string) => void;
  period: PeriodFilter;
  onPeriodChange: (p: PeriodFilter) => void;
  selectedCaseId: string | null;
  onSelectCaseId: (id: string) => void;
  prefillPost: { post: XPost; matchedKeywords: string[] } | null;
  onClearPrefill: () => void;
  onEscalateFromX: (post: XPost, matched: string[]) => void;

  // Actions
  onAddKeyword: (kw: string) => boolean;
  onRemoveKeyword: (kw: string) => void;
  onResetKeywords: () => void;
  onAddSimulatedPost: (payload: {
    username: string;
    displayName: string;
    content: string;
    location: string;
  }) => void;
  onCreateCrisisCase: (payload: {
    sourcePostId?: string;
    username: string;
    postDate: string;
    postUrl: string;
    content: string;
    location: string;
    detectedKeywords: string[];
    likes: number;
    repost: number;
    replies: number;
    attachmentName?: string;
    attachmentNote?: string;
  }) => { ok: boolean; caseItem?: CrisisCase; error?: string };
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
  onSavePeriodEvaluation: (
    period: PeriodFilter,
    evaluationResult: string,
    conclusion: string,
    recommendation: string
  ) => void;
  onOpenDetailModal: (caseItem: CrisisCase) => void;
}

export const StaffPanelView: React.FC<StaffPanelViewProps> = ({
  activeTab,
  onTabChange,
  onExitPanel,
  themePreference,
  resolvedTheme,
  onThemeChange,
  onRequestRestore,
  cases,
  xPosts,
  keywords,
  periodEvaluations,
  demoOfficer,
  onSetDemoOfficer,
  period,
  onPeriodChange,
  selectedCaseId,
  onSelectCaseId,
  prefillPost,
  onClearPrefill,
  onEscalateFromX,
  onAddKeyword,
  onRemoveKeyword,
  onResetKeywords,
  onAddSimulatedPost,
  onCreateCrisisCase,
  onSubmitVerification,
  onSubmitRiskAnalysis,
  onSimulateChatbot,
  onSubmitCustomerService,
  onSubmitReMonitoring,
  onSubmitEvaluation,
  onSavePeriodEvaluation,
  onOpenDetailModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingActionCount = cases.filter(
    (c) => c.status !== 'Selesai' && c.status !== 'Ditangani Chatbot'
  ).length;

  const navItems: {
    id: StaffTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard Monitoring',
      icon: <BarChart3 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'monitoring-x',
      label: 'Monitoring Media X',
      icon: <Radar className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'input-krisis',
      label: 'Input Data Krisis',
      icon: <ClipboardEdit className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'penanganan',
      label: 'Penanganan Kasus',
      icon: <Layers className="w-4 h-4 shrink-0" />,
      badge: pendingActionCount,
    },
    {
      id: 'laporan',
      label: 'Laporan & Evaluasi',
      icon: <FileSpreadsheet className="w-4 h-4 shrink-0" />,
    },
  ];

  const currentNavLabel =
    navItems.find((n) => n.id === activeTab)?.label || 'Dashboard Monitoring';

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={onExitPanel}
            className="font-display text-2xl font-extrabold tracking-tight text-[#193F38] dark:text-[#D8E99B] cursor-pointer"
          >
            sinyal.
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E]"
            aria-label="Tutup menu sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Petugas Demo selector */}
        <div className="p-3 rounded-[8px] bg-[#F6F5EF] dark:bg-[#101D19] border border-[#DCE2D9] dark:border-[#34483E] space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#193F38] dark:text-[#D8E99B]">
            <UserCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Mode Petugas Demo</span>
          </div>
          <select
            value={demoOfficer}
            onChange={(e) => onSetDemoOfficer(e.target.value)}
            aria-label="Pilih nama petugas demo"
            className="w-full h-8 px-2 rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-xs text-[#202824] dark:text-[#F6F5EF]"
          >
            <option value="Rizka Aneira (Petugas Demo)">Rizka Aneira</option>
            <option value="Naurah Afifah (Petugas Demo)">Naurah Afifah</option>
            <option value="Yasmine Farhah (Petugas Demo)">Yasmine Farhah</option>
          </select>
          <p className="text-[11px] leading-snug text-[#536059] dark:text-[#A9B9AF]">
            Simulasi tanpa autentikasi produksi. Data tersimpan di browser lokal.
          </p>
        </div>

        {/* Sidebar Links */}
        <nav className="space-y-1" aria-label="Menu panel petugas">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E1E9DF] dark:bg-[#22382F] text-[#193F38] dark:text-[#D8E99B] font-semibold'
                    : 'text-[#536059] dark:text-[#A9B9AF] hover:bg-[#F6F5EF] dark:hover:bg-[#101D19] hover:text-[#202824] dark:hover:text-[#F6F5EF]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-[4px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer Controls */}
      <div className="space-y-3 pt-4 border-t border-[#DCE2D9] dark:border-[#34483E]">
        <div className="space-y-1.5">
          <span className="text-[11px] font-medium text-[#536059] dark:text-[#A9B9AF]">
            Mode Tampilan
          </span>
          <ThemeSwitcher
            preference={themePreference}
            resolvedTheme={resolvedTheme}
            onChange={onThemeChange}
            variant="segmented"
          />
        </div>

        <button
          type="button"
          onClick={onRequestRestore}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] text-xs font-medium text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Pulihkan Data Contoh</span>
        </button>

        <button
          type="button"
          onClick={onExitPanel}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F5EF] dark:bg-[#101D19] text-[#202824] dark:text-[#F6F5EF]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block w-[264px] shrink-0 bg-[#FFFFFF] dark:bg-[#192C25] border-r border-[#DCE2D9] dark:border-[#34483E] sticky top-0 h-screen overflow-y-auto">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#FFFFFF] dark:bg-[#192C25] h-full overflow-y-auto border-r border-[#DCE2D9] dark:border-[#34483E]">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar inside Staff Panel */}
        <header className="no-print sticky top-0 z-30 bg-[#FFFFFF]/95 dark:bg-[#192C25]/95 backdrop-blur-sm border-b border-[#DCE2D9] dark:border-[#34483E] px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi panel"
              className="lg:hidden p-2 -ml-2 rounded-[6px] text-[#202824] dark:text-[#F6F5EF] hover:bg-[#F6F5EF] dark:hover:bg-[#101D19]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs truncate">
              <span className="text-[#536059] dark:text-[#A9B9AF] hidden sm:inline">
                Panel Petugas
              </span>
              <span className="text-[#536059] dark:text-[#A9B9AF] hidden sm:inline">
                /
              </span>
              <span className="font-display font-bold text-sm text-[#202824] dark:text-[#F6F5EF] truncate">
                {currentNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExitPanel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] text-[#202824] dark:text-[#F6F5EF] hover:border-[#193F38] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Halaman Publik</span>
              <span className="sm:hidden">Beranda</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardMonitoring
              cases={cases}
              period={period}
              onPeriodChange={onPeriodChange}
              resolvedTheme={resolvedTheme}
              onOpenDetail={onOpenDetailModal}
              onViewAllCases={() => onTabChange('penanganan')}
            />
          )}

          {activeTab === 'monitoring-x' && (
            <SocialMonitoringX
              posts={xPosts}
              keywords={keywords}
              cases={cases}
              onAddKeyword={onAddKeyword}
              onRemoveKeyword={onRemoveKeyword}
              onResetKeywords={onResetKeywords}
              onEscalatePost={(post, matched) => {
                onEscalateFromX(post, matched);
                onTabChange('input-krisis');
              }}
              onOpenExistingCase={onOpenDetailModal}
              onAddSimulatedPost={onAddSimulatedPost}
            />
          )}

          {activeTab === 'input-krisis' && (
            <CrisisInputForm
              keywords={keywords}
              prefillPost={prefillPost}
              onClearPrefill={onClearPrefill}
              onSubmitCase={onCreateCrisisCase}
              onOpenCaseDetail={onOpenDetailModal}
            />
          )}

          {activeTab === 'penanganan' && (
            <OfficerWorkbench
              cases={cases}
              selectedCaseId={selectedCaseId}
              onSelectCase={onSelectCaseId}
              demoOfficer={demoOfficer}
              onSubmitVerification={onSubmitVerification}
              onSubmitRiskAnalysis={onSubmitRiskAnalysis}
              onSimulateChatbot={onSimulateChatbot}
              onSubmitCustomerService={onSubmitCustomerService}
              onSubmitReMonitoring={onSubmitReMonitoring}
              onSubmitEvaluation={onSubmitEvaluation}
              onOpenDetailModal={onOpenDetailModal}
            />
          )}

          {activeTab === 'laporan' && (
            <ReportsAndEvaluation
              cases={cases}
              periodEvaluations={periodEvaluations}
              onSavePeriodEvaluation={onSavePeriodEvaluation}
            />
          )}
        </main>
      </div>
    </div>
  );
};
