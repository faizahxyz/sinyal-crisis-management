import React from 'react';
import { RotateCcw, X } from 'lucide-react';

interface RestoreConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const RestoreConfirmModal: React.FC<RestoreConfirmModalProps> = ({
  open,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restore-dialog-title"
    >
      <div className="w-full max-w-md rounded-[10px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <RotateCcw className="w-5 h-5 text-[#193F38] dark:text-[#D8E99B] shrink-0" />
            <h3
              id="restore-dialog-title"
              className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]"
            >
              Pulihkan Data Contoh?
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup dialog"
            className="text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[#536059] dark:text-[#A9B9AF]">
          Tindakan ini akan mengembalikan seluruh daftar kasus, unggahan simulasi X, pengaturan kata kunci, dan catatan evaluasi periode ke data contoh awal. Perubahan yang Anda buat di browser ini akan digantikan.
        </p>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] text-[#202824] dark:text-[#F6F5EF] cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
          >
            Ya, Pulihkan Data
          </button>
        </div>
      </div>
    </div>
  );
};
