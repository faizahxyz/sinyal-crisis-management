import { useCallback, useEffect, useState } from 'react';
import {
  SEED_CASES,
  SEED_PERIOD_EVALUATIONS,
  SEED_X_POSTS,
} from '../data/seedData';
import {
  CrisisCategory,
  CrisisCase,
  PeriodFilter,
  PeriodReportEvaluation,
  RiskLevel,
  TimelineEvent,
  XPost,
} from '../types';
import {
  DEFAULT_KEYWORDS,
  generateChatbotTemplate,
  generateNextCaseId,
} from '../utils/crisisRules';

const KEYS = {
  cases: 'sinyal_cases_v1',
  posts: 'sinyal_xposts_v1',
  keywords: 'sinyal_keywords_v1',
  periodEvals: 'sinyal_period_evals_v1',
  officer: 'sinyal_demo_officer_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function upsertTimeline(
  list: TimelineEvent[],
  event: TimelineEvent
): TimelineEvent[] {
  const idx = list.findIndex((item) => item.stepKey === event.stepKey);
  if (idx >= 0) {
    const copy = [...list];
    copy[idx] = event;
    return copy;
  }
  return [...list, event];
}

export function useSinyalStore() {
  const [cases, setCases] = useState<CrisisCase[]>(() =>
    readStorage<CrisisCase[]>(KEYS.cases, SEED_CASES)
  );
  const [xPosts, setXPosts] = useState<XPost[]>(() =>
    readStorage<XPost[]>(KEYS.posts, SEED_X_POSTS)
  );
  const [keywords, setKeywords] = useState<string[]>(() =>
    readStorage<string[]>(KEYS.keywords, DEFAULT_KEYWORDS)
  );
  const [periodEvaluations, setPeriodEvaluations] = useState<
    Record<string, PeriodReportEvaluation>
  >(() =>
    readStorage<Record<string, PeriodReportEvaluation>>(
      KEYS.periodEvals,
      SEED_PERIOD_EVALUATIONS
    )
  );
  const [demoOfficer, setDemoOfficer] = useState<string>(() =>
    readStorage<string>(KEYS.officer, 'Rizka Aneira (Petugas Demo)')
  );

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.cases, JSON.stringify(cases));
    } catch {
      // ignore storage quota errors
    }
  }, [cases]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.posts, JSON.stringify(xPosts));
    } catch {
      // ignore
    }
  }, [xPosts]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.keywords, JSON.stringify(keywords));
    } catch {
      // ignore
    }
  }, [keywords]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.periodEvals, JSON.stringify(periodEvaluations));
    } catch {
      // ignore
    }
  }, [periodEvaluations]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.officer, JSON.stringify(demoOfficer));
    } catch {
      // ignore
    }
  }, [demoOfficer]);

  const addKeyword = useCallback((kw: string) => {
    const clean = kw.trim().toLowerCase();
    if (!clean) return false;
    setKeywords((prev) => {
      if (prev.some((item) => item.toLowerCase() === clean)) return prev;
      return [...prev, clean];
    });
    return true;
  }, []);

  const removeKeyword = useCallback((kw: string) => {
    setKeywords((prev) => prev.filter((item) => item !== kw));
  }, []);

  const resetKeywords = useCallback(() => {
    setKeywords(DEFAULT_KEYWORDS);
  }, []);

  const addSimulatedXPost = useCallback(
    (payload: {
      username: string;
      displayName: string;
      content: string;
      location: string;
    }) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      const handle = payload.username.startsWith('@')
        ? payload.username
        : `@${payload.username}`;
      const newPost: XPost = {
        id: `xpost-${Date.now()}`,
        username: handle,
        displayName: payload.displayName || handle.replace('@', ''),
        createdAt: nowIso,
        url: `https://x.com/${handle.replace('@', '')}/status/${Math.floor(
          1892000000 + Math.random() * 900000
        )}`,
        content: payload.content,
        location: payload.location || undefined,
        likes: Math.floor(Math.random() * 25) + 1,
        repost: Math.floor(Math.random() * 8),
        replies: Math.floor(Math.random() * 6),
      };
      setXPosts((prev) => [newPost, ...prev]);
      return newPost;
    },
    []
  );

  const createCrisisCase = useCallback(
    (payload: {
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
    }): { ok: boolean; caseItem?: CrisisCase; error?: string } => {
      if (payload.sourcePostId) {
        const duplicate = cases.find(
          (c) => c.sourcePostId === payload.sourcePostId
        );
        if (duplicate) {
          return {
            ok: false,
            error: `Unggahan ini sudah terdaftar sebagai kasus ${duplicate.id}.`,
          };
        }
      }

      const nowIso = new Date().toISOString().slice(0, 19);
      const newId = generateNextCaseId(cases);
      const handle = payload.username.startsWith('@')
        ? payload.username
        : `@${payload.username}`;

      const newCase: CrisisCase = {
        id: newId,
        sourcePostId: payload.sourcePostId,
        username: handle,
        postDate: payload.postDate || nowIso,
        postUrl: payload.postUrl,
        content: payload.content,
        location: payload.location || 'Tidak dicantumkan',
        detectedKeywords: payload.detectedKeywords,
        likes: payload.likes,
        repost: payload.repost,
        replies: payload.replies,
        attachmentName: payload.attachmentName,
        attachmentNote: payload.attachmentNote,
        verificationStatus: 'Menunggu',
        verificationNotes: '',
        status: 'Perlu Verifikasi',
        createdAt: nowIso,
        updatedAt: nowIso,
        timeline: [
          {
            id: `tl-${Date.now()}-1`,
            stepKey: 'monitoring',
            title: 'Keyword Terdeteksi di X',
            description:
              payload.detectedKeywords.length > 0
                ? `Kata kunci "${payload.detectedKeywords.join(', ')}" terdeteksi pada unggahan ${handle}.`
                : `Unggahan ${handle} dicatat melalui input manual pemantauan.`,
            timestamp: payload.postDate || nowIso,
            actor: 'Sistem Monitoring',
          },
          {
            id: `tl-${Date.now()}-2`,
            stepKey: 'collection',
            title: 'Data Krisis Dikumpulkan',
            description: `Data unggahan lengkap dicatat sebagai tiket ${newId} dan menunggu verifikasi informasi.`,
            timestamp: nowIso,
            actor: demoOfficer,
          },
        ],
      };

      setCases((prev) => [newCase, ...prev]);
      if (payload.sourcePostId) {
        setXPosts((prev) =>
          prev.map((p) =>
            p.id === payload.sourcePostId ? { ...p, escalatedCaseId: newId } : p
          )
        );
      }

      return { ok: true, caseItem: newCase };
    },
    [cases, demoOfficer]
  );

  const submitVerification = useCallback(
    (
      caseId: string,
      verificationStatus: 'Valid' | 'Tidak Valid',
      verificationNotes: string
    ) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          if (verificationStatus === 'Tidak Valid') {
            const template = generateChatbotTemplate(
              c.detectedKeywords,
              c.username,
              'Tidak Valid'
            );
            const timeline = upsertTimeline(c.timeline, {
              id: `tl-${Date.now()}-ver`,
              stepKey: 'verification',
              title: 'Informasi Tidak Valid',
              description:
                verificationNotes ||
                'Informasi belum terkonfirmasi valid; diarahkan ke chatbot untuk permintaan klarifikasi.',
              timestamp: nowIso,
              actor: demoOfficer,
              outcome: 'Tidak Valid',
            });
            return {
              ...c,
              verificationStatus: 'Tidak Valid',
              verificationNotes,
              verifiedAt: nowIso,
              verifiedBy: demoOfficer,
              handlingPath: 'Chatbot',
              chatbotTargetReason: 'Tidak Valid',
              chatbotResponse: c.chatbotResponse || template,
              status: 'Menunggu Chatbot',
              updatedAt: nowIso,
              timeline,
            };
          }

          const timeline = upsertTimeline(c.timeline, {
            id: `tl-${Date.now()}-ver`,
            stepKey: 'verification',
            title: 'Informasi Terverifikasi (Valid)',
            description:
              verificationNotes ||
              'Informasi keluhan terkonfirmasi valid dan dilanjutkan ke identifikasi krisis.',
            timestamp: nowIso,
            actor: demoOfficer,
            outcome: 'Valid',
          });
          return {
            ...c,
            verificationStatus: 'Valid',
            verificationNotes,
            verifiedAt: nowIso,
            verifiedBy: demoOfficer,
            status: 'Perlu Analisis Risiko',
            updatedAt: nowIso,
            timeline,
          };
        })
      );
    },
    [demoOfficer]
  );

  const submitRiskAnalysis = useCallback(
    (
      caseId: string,
      payload: {
        category: CrisisCategory;
        crisisCause: string;
        impactAnalysis: string;
        riskNotes: string;
        riskLevel: RiskLevel;
      }
    ) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const isLow = payload.riskLevel === 'Rendah';
          const timeline = upsertTimeline(c.timeline, {
            id: `tl-${Date.now()}-ana`,
            stepKey: 'analysis',
            title: `Analisis & Klasifikasi Risiko ${payload.riskLevel}`,
            description: `Kategori ${payload.category}. ${payload.crisisCause}`,
            timestamp: nowIso,
            actor: demoOfficer,
            outcome: `Risiko ${payload.riskLevel}`,
          });

          if (isLow) {
            const template = generateChatbotTemplate(
              c.detectedKeywords,
              c.username,
              'Risiko Rendah'
            );
            return {
              ...c,
              ...payload,
              analyzedAt: nowIso,
              handlingPath: 'Chatbot',
              chatbotTargetReason: 'Risiko Rendah',
              chatbotResponse: c.chatbotResponse || template,
              status: 'Menunggu Chatbot',
              updatedAt: nowIso,
              timeline,
            };
          }

          return {
            ...c,
            ...payload,
            analyzedAt: nowIso,
            handlingPath: 'Customer Service',
            status: 'Eskalasi Customer Service',
            updatedAt: nowIso,
            timeline,
          };
        })
      );
    },
    [demoOfficer]
  );

  const simulateChatbotResponse = useCallback(
    (caseId: string, responseText: string) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const isInvalid = c.verificationStatus === 'Tidak Valid';
          const timeline = upsertTimeline(c.timeline, {
            id: `tl-${Date.now()}-bot`,
            stepKey: 'chatbot',
            title: isInvalid
              ? 'Klarifikasi Chatbot Dikirim (Simulasi)'
              : 'Respons Chatbot Dikirim (Simulasi)',
            description: isInvalid
              ? 'Chatbot berbasis aturan mengirimkan pesan klarifikasi sesuai kata kunci.'
              : 'Chatbot berbasis aturan mengirimkan tanggapan penanganan risiko rendah.',
            timestamp: nowIso,
            actor: 'Chatbot Berbasis Aturan',
            outcome: 'Ditangani Chatbot',
          });
          return {
            ...c,
            chatbotResponse: responseText,
            chatbotSimulatedAt: nowIso,
            status: 'Ditangani Chatbot',
            updatedAt: nowIso,
            timeline,
          };
        })
      );
    },
    []
  );

  const submitCustomerService = useCallback(
    (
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
    ) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const nextStatus =
            payload.csHandlingStatus === 'Selesai Ditangani'
              ? 'Monitoring Kembali'
              : 'Eskalasi Customer Service';
          const timeline = upsertTimeline(c.timeline, {
            id: `tl-${Date.now()}-cs`,
            stepKey: 'cs',
            title: 'Penanganan Customer Service',
            description: payload.csActionTaken,
            timestamp: nowIso,
            actor: payload.csOfficerName,
            outcome: payload.csHandlingStatus,
          });
          return {
            ...c,
            ...payload,
            csUpdatedAt: nowIso,
            status: nextStatus,
            updatedAt: nowIso,
            timeline,
          };
        })
      );
    },
    []
  );

  const submitReMonitoring = useCallback(
    (
      caseId: string,
      payload: {
        reMonitoringCondition: string;
        reMonitoringCustomerFeedback: string;
        reMonitoringProblemStatus: 'Membaik' | 'Masih Dipantau' | 'Terkendali';
        reMonitoringNotes: string;
      }
    ) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const timeline = upsertTimeline(c.timeline, {
            id: `tl-${Date.now()}-remon`,
            stepKey: 'remonitoring',
            title: 'Monitoring Kembali',
            description: payload.reMonitoringCondition,
            timestamp: nowIso,
            actor: demoOfficer,
            outcome: payload.reMonitoringProblemStatus,
          });
          return {
            ...c,
            ...payload,
            reMonitoredAt: nowIso,
            status: 'Siap Evaluasi',
            updatedAt: nowIso,
            timeline,
          };
        })
      );
    },
    [demoOfficer]
  );

  const submitCaseEvaluation = useCallback(
    (
      caseId: string,
      payload: {
        evaluationResult: string;
        evaluationConclusion: string;
        evaluationRecommendation: string;
      }
    ) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      setCases((prev) =>
        prev.map((c) => {
          if (c.id !== caseId) return c;
          const timeline = upsertTimeline(c.timeline, {
            id: `tl-${Date.now()}-eval`,
            stepKey: 'report_eval',
            title: 'Laporan & Evaluasi Selesai',
            description: payload.evaluationConclusion,
            timestamp: nowIso,
            actor: demoOfficer,
            outcome: 'Selesai',
          });
          return {
            ...c,
            ...payload,
            evaluatedAt: nowIso,
            status: 'Selesai',
            updatedAt: nowIso,
            timeline,
          };
        })
      );
    },
    [demoOfficer]
  );

  const savePeriodEvaluation = useCallback(
    (
      period: PeriodFilter,
      evaluationResult: string,
      conclusion: string,
      recommendation: string
    ) => {
      const nowIso = new Date().toISOString().slice(0, 19);
      setPeriodEvaluations((prev) => ({
        ...prev,
        [period]: {
          period,
          evaluationResult,
          conclusion,
          recommendation,
          updatedAt: nowIso,
        },
      }));
    },
    []
  );

  const restoreSampleData = useCallback(() => {
    setCases(SEED_CASES);
    setXPosts(SEED_X_POSTS);
    setKeywords(DEFAULT_KEYWORDS);
    setPeriodEvaluations(SEED_PERIOD_EVALUATIONS);
  }, []);

  return {
    cases,
    xPosts,
    keywords,
    periodEvaluations,
    demoOfficer,
    setDemoOfficer,
    addKeyword,
    removeKeyword,
    resetKeywords,
    addSimulatedXPost,
    createCrisisCase,
    submitVerification,
    submitRiskAnalysis,
    simulateChatbotResponse,
    submitCustomerService,
    submitReMonitoring,
    submitCaseEvaluation,
    savePeriodEvaluation,
    restoreSampleData,
  };
}
