export type ThemePreference = 'light' | 'dark' | 'system';

export type CrisisCategory =
  | 'Gangguan jaringan'
  | 'Kualitas sinyal'
  | 'Paket internet'
  | 'Tagihan dan pulsa'
  | 'Pelayanan pelanggan'
  | 'Gangguan aplikasi'
  | 'Lainnya';

export type RiskLevel = 'Rendah' | 'Tinggi';

export type VerificationStatus = 'Menunggu' | 'Valid' | 'Tidak Valid';

export type CaseStatus =
  | 'Perlu Verifikasi'
  | 'Perlu Analisis Risiko'
  | 'Menunggu Chatbot'
  | 'Ditangani Chatbot'
  | 'Eskalasi Customer Service'
  | 'Monitoring Kembali'
  | 'Siap Evaluasi'
  | 'Selesai';

export type PeriodFilter = '7d' | '14d' | '30d' | 'all';

export interface XPost {
  id: string;
  username: string;
  displayName: string;
  createdAt: string; // ISO string
  url: string;
  content: string;
  location?: string;
  likes: number;
  repost: number;
  replies: number;
  escalatedCaseId?: string;
}

export interface TimelineEvent {
  id: string;
  stepKey:
    | 'monitoring'
    | 'collection'
    | 'verification'
    | 'analysis'
    | 'chatbot'
    | 'cs'
    | 'remonitoring'
    | 'report_eval';
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  outcome?: string;
}

export interface CrisisCase {
  id: string; // e.g., SGL-2026-001
  sourcePostId?: string;
  username: string;
  postDate: string; // ISO string
  postUrl: string;
  content: string;
  location: string;
  detectedKeywords: string[];
  likes: number;
  repost: number;
  replies: number;
  attachmentName?: string;
  attachmentNote?: string;

  // Stage 2: Verifikasi Informasi
  verificationStatus: VerificationStatus;
  verificationNotes: string;
  verifiedAt?: string;
  verifiedBy?: string;

  // Stage 3 & 4: Identifikasi & Analisis Risiko (hanya jika Valid)
  category?: CrisisCategory;
  crisisCause?: string;
  impactAnalysis?: string;
  riskNotes?: string;
  riskLevel?: RiskLevel;
  analyzedAt?: string;

  // Branch A / B1: Penanganan Chatbot (Tidak Valid atau Risiko Rendah)
  handlingPath?: 'Chatbot' | 'Customer Service';
  chatbotResponse?: string;
  chatbotSimulatedAt?: string;
  chatbotTargetReason?: 'Tidak Valid' | 'Risiko Rendah';

  // Branch B2: Customer Service (Risiko Tinggi)
  csOfficerName?: string;
  csActionTaken?: string;
  csOfficialResponse?: string;
  csHandlingStatus?: 'Sedang Ditangani' | 'Eskalasi Teknis' | 'Selesai Ditangani';
  csUpdatedAt?: string;

  // Monitoring Kembali (Risiko Tinggi)
  reMonitoringCondition?: string;
  reMonitoringCustomerFeedback?: string;
  reMonitoringProblemStatus?: 'Membaik' | 'Masih Dipantau' | 'Terkendali';
  reMonitoringNotes?: string;
  reMonitoredAt?: string;

  // Laporan & Evaluasi (Risiko Tinggi)
  evaluationResult?: string;
  evaluationConclusion?: string;
  evaluationRecommendation?: string;
  evaluatedAt?: string;

  status: CaseStatus;
  timeline: TimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface PeriodReportEvaluation {
  period: PeriodFilter;
  evaluationResult: string;
  conclusion: string;
  recommendation: string;
  updatedAt: string;
}
