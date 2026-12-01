import React from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  Eye,
  Headset,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { CaseStatus, RiskLevel } from '../types';

export const RiskIndicator: React.FC<{ risk?: RiskLevel }> = ({ risk }) => {
  if (!risk) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#536059] dark:text-[#A9B9AF] whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        Belum diklasifikasi
      </span>
    );
  }

  if (risk === 'Tinggi') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-xs font-medium bg-[#C66B50]/12 text-[#A74C32] dark:bg-[#C66B50]/20 dark:text-[#F2A68E] border border-[#C66B50]/30 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        Risiko Tinggi
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-xs font-medium bg-[#E1E9DF] text-[#193F38] dark:bg-[#22382F] dark:text-[#D8E99B] border border-[#DCE2D9] dark:border-[#34483E] whitespace-nowrap">
      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
      Risiko Rendah
    </span>
  );
};

export const CaseStatusIndicator: React.FC<{ status: CaseStatus }> = ({
  status,
}) => {
  switch (status) {
    case 'Perlu Verifikasi':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A5B13] dark:text-[#E7B773] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Perlu Verifikasi
        </span>
      );
    case 'Perlu Analisis Risiko':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#193F38] dark:text-[#D8E99B] whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          Perlu Analisis Risiko
        </span>
      );
    case 'Menunggu Chatbot':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#36534C] dark:text-[#A9B9AF] whitespace-nowrap">
          <Bot className="w-3.5 h-3.5 shrink-0" />
          Menunggu Chatbot
        </span>
      );
    case 'Ditangani Chatbot':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#193F38] dark:text-[#A8C47E] whitespace-nowrap">
          <Bot className="w-3.5 h-3.5 shrink-0" />
          Ditangani Chatbot
        </span>
      );
    case 'Eskalasi Customer Service':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A74C32] dark:text-[#F2A68E] whitespace-nowrap">
          <Headset className="w-3.5 h-3.5 shrink-0" />
          Eskalasi Customer Service
        </span>
      );
    case 'Monitoring Kembali':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#193F38] dark:text-[#D8E99B] whitespace-nowrap">
          <Eye className="w-3.5 h-3.5 shrink-0" />
          Monitoring Kembali
        </span>
      );
    case 'Siap Evaluasi':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#193F38] dark:text-[#D8E99B] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Siap Evaluasi
        </span>
      );
    case 'Selesai':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D5B3A] dark:text-[#A8C47E] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Selesai
        </span>
      );
    default:
      return <span className="text-xs">{status}</span>;
  }
};
