import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Paperclip,
  Send,
  X,
} from 'lucide-react';
import { CrisisCase, XPost } from '../types';
import { detectKeywords, formatDateTimeID } from '../utils/crisisRules';

interface CrisisInputFormProps {
  keywords: string[];
  prefillPost?: { post: XPost; matchedKeywords: string[] } | null;
  onClearPrefill?: () => void;
  onSubmitCase: (payload: {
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
  onOpenCaseDetail: (caseItem: CrisisCase) => void;
}

export const CrisisInputForm: React.FC<CrisisInputFormProps> = ({
  keywords,
  prefillPost,
  onClearPrefill,
  onSubmitCase,
  onOpenCaseDetail,
}) => {
  const [username, setUsername] = useState('');
  const [postDate, setPostDate] = useState(() =>
    new Date().toISOString().slice(0, 16)
  );
  const [postUrl, setPostUrl] = useState('');
  const [content, setContent] = useState('');
  const [location, setLocation] = useState('');
  const [detectedKwInput, setDetectedKwInput] = useState('');
  const [likes, setLikes] = useState('0');
  const [repost, setRepost] = useState('0');
  const [replies, setReplies] = useState('0');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentNote, setAttachmentNote] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<CrisisCase | null>(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (prefillPost) {
      const { post, matchedKeywords } = prefillPost;
      setUsername(post.username);
      setPostDate(post.createdAt.slice(0, 16));
      setPostUrl(post.url);
      setContent(post.content);
      setLocation(post.location || '');
      setDetectedKwInput(matchedKeywords.join(', '));
      setLikes(String(post.likes));
      setRepost(String(post.repost));
      setReplies(String(post.replies));
      setErrors({});
      setShowPreview(false);
      setSubmitError('');
    }
  }, [prefillPost]);

  // Auto-detect keyword saat isi unggahan diketik manual
  const handleContentChange = (val: string) => {
    setContent(val);
    const autoFound = detectKeywords(val, keywords);
    if (autoFound.length > 0 && !prefillPost) {
      setDetectedKwInput(autoFound.join(', '));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentName(`${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
  };

  const parseKeywordsList = (): string[] => {
    return detectedKwInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!username.trim()) nextErrors.username = 'Username akun X wajib diisi.';
    if (!postDate) nextErrors.postDate = 'Tanggal dan waktu unggahan wajib diisi.';
    if (!postUrl.trim()) {
      nextErrors.postUrl = 'URL unggahan wajib diisi.';
    } else if (!/^https?:\/\/.+/i.test(postUrl.trim())) {
      nextErrors.postUrl = 'Masukkan format URL yang valid (diawali https://).';
    }
    if (!content.trim() || content.trim().length < 10) {
      nextErrors.content = 'Isi unggahan minimal 10 karakter.';
    }
    if (!location.trim()) nextErrors.location = 'Lokasi kejadian wajib diisi.';
    if (parseKeywordsList().length === 0) {
      nextErrors.keywords = 'Minimal satu kata kunci terdeteksi wajib diisi.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePreviewClick = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (validate()) {
      setShowPreview(true);
    }
  };

  const handleConfirmSave = () => {
    const res = onSubmitCase({
      sourcePostId: prefillPost?.post.id,
      username: username.trim(),
      postDate: postDate.length === 16 ? `${postDate}:00` : postDate,
      postUrl: postUrl.trim(),
      content: content.trim(),
      location: location.trim(),
      detectedKeywords: parseKeywordsList(),
      likes: Math.max(0, parseInt(likes, 10) || 0),
      repost: Math.max(0, parseInt(repost, 10) || 0),
      replies: Math.max(0, parseInt(replies, 10) || 0),
      attachmentName: attachmentName || undefined,
      attachmentNote: attachmentNote.trim() || undefined,
    });

    if (!res.ok) {
      setSubmitError(res.error || 'Gagal menyimpan data krisis.');
      setShowPreview(false);
      return;
    }

    if (res.caseItem) {
      setSubmitSuccess(res.caseItem);
    }

    setShowPreview(false);
    setUsername('');
    setPostDate(new Date().toISOString().slice(0, 16));
    setPostUrl('');
    setContent('');
    setLocation('');
    setDetectedKwInput('');
    setLikes('0');
    setRepost('0');
    setReplies('0');
    setAttachmentName('');
    setAttachmentNote('');
    onClearPrefill?.();
  };

  const resetForm = () => {
    setUsername('');
    setPostDate(new Date().toISOString().slice(0, 16));
    setPostUrl('');
    setContent('');
    setLocation('');
    setDetectedKwInput('');
    setLikes('0');
    setRepost('0');
    setReplies('0');
    setAttachmentName('');
    setAttachmentNote('');
    setErrors({});
    setShowPreview(false);
    setSubmitError('');
    onClearPrefill?.();
  };

  return (
    <div className="space-y-5">
      {submitSuccess && (
        <div className="p-4 rounded-[8px] bg-[#E1E9DF] dark:bg-[#22382F] border border-[#193F38]/30 dark:border-[#D8E99B]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#193F38] dark:text-[#D8E99B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#193F38] dark:text-[#D8E99B]">
                Data krisis berhasil disimpan dengan ID{' '}
                <span className="font-mono">{submitSuccess.id}</span>
              </p>
              <p className="text-xs text-[#202824] dark:text-[#F6F5EF] mt-0.5">
                Kasus masuk ke antrean Verifikasi Informasi dan statistik dashboard diperbarui otomatis.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenCaseDetail(submitSuccess)}
              className="px-3 py-1.5 text-xs font-semibold rounded-[6px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
            >
              Lihat Detail Kasus
            </button>
            <button
              type="button"
              onClick={() => setSubmitSuccess(null)}
              aria-label="Tutup notifikasi"
              className="p-1 text-[#536059] dark:text-[#A9B9AF] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {submitError && (
        <div className="p-4 rounded-[8px] bg-[#C66B50]/10 border border-[#C66B50]/40 flex items-center gap-2.5 text-xs text-[#A74C32] dark:text-[#F2A68E]">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {prefillPost && (
        <div className="p-3.5 rounded-[8px] bg-[#E1E9DF]/70 dark:bg-[#22382F] border border-[#DCE2D9] dark:border-[#34483E] flex items-center justify-between gap-3 text-xs">
          <span className="text-[#193F38] dark:text-[#D8E99B] font-medium">
            Formulir terisi otomatis dari unggahan monitoring {prefillPost.post.username}. Periksa kembali lalu klik Preview Sebelum Simpan.
          </span>
          <button
            type="button"
            onClick={resetForm}
            className="text-xs underline text-[#536059] dark:text-[#A9B9AF] shrink-0 cursor-pointer"
          >
            Batalkan
          </button>
        </div>
      )}

      {!showPreview ? (
        <form
          onSubmit={handlePreviewClick}
          className="p-6 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-6"
        >
          <div>
            <h3 className="font-display text-lg font-bold text-[#202824] dark:text-[#F6F5EF]">
              Input Data Krisis Media Sosial X
            </h3>
            <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-1">
              Lengkapi data unggahan keluhan untuk dicatat ke tahap Verifikasi Informasi. Nomor tiket <span className="font-mono">SGL-2026-XXX</span> dibuat otomatis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                Username Akun X *
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="@contoh_pengguna"
                className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF]"
              />
              {errors.username && (
                <p className="mt-1 text-xs text-[#C66B50] dark:text-[#F2A68E]">
                  {errors.username}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                Tanggal & Waktu Unggahan *
              </label>
              <input
                type="datetime-local"
                value={postDate}
                onChange={(e) => setPostDate(e.target.value)}
                className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm font-mono text-[#202824] dark:text-[#F6F5EF]"
              />
              {errors.postDate && (
                <p className="mt-1 text-xs text-[#C66B50] dark:text-[#F2A68E]">
                  {errors.postDate}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                URL Unggahan *
              </label>
              <input
                type="url"
                value={postUrl}
                onChange={(e) => setPostUrl(e.target.value)}
                placeholder="https://x.com/username/status/..."
                className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF]"
              />
              {errors.postUrl && (
                <p className="mt-1 text-xs text-[#C66B50] dark:text-[#F2A68E]">
                  {errors.postUrl}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                Lokasi Kejadian *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Kecamatan, Kota/Kabupaten"
                className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF]"
              />
              {errors.location && (
                <p className="mt-1 text-xs text-[#C66B50] dark:text-[#F2A68E]">
                  {errors.location}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
              Isi Unggahan Keluhan *
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Salin atau tulis isi keluhan pelanggan di X..."
              className="w-full p-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF]"
            />
            {errors.content && (
              <p className="mt-1 text-xs text-[#C66B50] dark:text-[#F2A68E]">
                {errors.content}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                Kata Kunci Terdeteksi * (pisahkan dengan koma)
              </label>
              <input
                type="text"
                value={detectedKwInput}
                onChange={(e) => setDetectedKwInput(e.target.value)}
                placeholder="sinyal hilang, gangguan"
                className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm font-mono text-[#202824] dark:text-[#F6F5EF]"
              />
              {errors.keywords && (
                <p className="mt-1 text-xs text-[#C66B50] dark:text-[#F2A68E]">
                  {errors.keywords}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                  Likes
                </label>
                <input
                  type="number"
                  min={0}
                  value={likes}
                  onChange={(e) => setLikes(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm font-mono tabular-nums text-[#202824] dark:text-[#F6F5EF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                  Repost
                </label>
                <input
                  type="number"
                  min={0}
                  value={repost}
                  onChange={(e) => setRepost(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm font-mono tabular-nums text-[#202824] dark:text-[#F6F5EF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1.5">
                  Replies
                </label>
                <input
                  type="number"
                  min={0}
                  value={replies}
                  onChange={(e) => setReplies(e.target.value)}
                  className="w-full h-10 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm font-mono tabular-nums text-[#202824] dark:text-[#F6F5EF]"
                />
              </div>
            </div>
          </div>

          {/* Lampiran bukti opsional */}
          <div className="p-4 rounded-[8px] border border-dashed border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF]/60 dark:bg-[#101D19]/50 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#202824] dark:text-[#F6F5EF]">
                  Lampiran Bukti Tangkapan Layar (Opsional)
                </p>
                <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                  {attachmentName
                    ? `Terlampir: ${attachmentName}`
                    : 'Format PNG/JPG/PDF — hanya nama berkas yang dicatat di penyimpanan lokal.'}
                </p>
              </div>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-[#202824] dark:text-[#F6F5EF] hover:border-[#193F38] cursor-pointer shrink-0">
                <Paperclip className="w-3.5 h-3.5" />
                <span>Pilih Berkas</span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
            <input
              type="text"
              value={attachmentNote}
              onChange={(e) => setAttachmentNote(e.target.value)}
              placeholder="Catatan keterangan bukti (opsional)"
              className="w-full h-9 px-3 rounded-[6px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25] text-xs text-[#202824] dark:text-[#F6F5EF]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#DCE2D9] dark:border-[#34483E]">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-xs font-medium rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF] cursor-pointer"
            >
              Bersihkan Isian
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] hover:opacity-90 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Preview Sebelum Simpan</span>
            </button>
          </div>
        </form>
      ) : (
        /* Preview Step */
        <div className="p-6 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#193F38]/40 dark:border-[#D8E99B]/40 space-y-5">
          <div className="flex items-center justify-between border-b border-[#DCE2D9] dark:border-[#34483E] pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#202824] dark:text-[#F6F5EF]">
                Ringkasan Preview Data Krisis
              </h3>
              <p className="text-xs text-[#536059] dark:text-[#A9B9AF]">
                Periksa kesesuaian informasi sebelum diteruskan ke tahap Verifikasi Informasi.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">Username X</dt>
              <dd className="font-mono font-medium text-[#202824] dark:text-[#F6F5EF] mt-0.5">
                {username.startsWith('@') ? username : `@${username}`}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">Tanggal Unggahan</dt>
              <dd className="font-mono text-[#202824] dark:text-[#F6F5EF] mt-0.5">
                {formatDateTimeID(postDate)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">Lokasi Kejadian</dt>
              <dd className="text-[#202824] dark:text-[#F6F5EF] mt-0.5">{location}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">Kata Kunci Terdeteksi</dt>
              <dd className="font-mono text-[#193F38] dark:text-[#D8E99B] mt-0.5">
                {parseKeywordsList().join(', ')}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">URL Unggahan</dt>
              <dd className="text-xs font-mono break-all text-[#202824] dark:text-[#F6F5EF] mt-0.5">
                {postUrl}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">Isi Unggahan</dt>
              <dd className="mt-1 p-3 rounded-[6px] bg-[#F6F5EF] dark:bg-[#101D19] text-[#202824] dark:text-[#F6F5EF]">
                {content}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">Interaksi</dt>
              <dd className="font-mono text-xs text-[#202824] dark:text-[#F6F5EF] mt-0.5 tabular-nums">
                {likes} likes · {repost} repost · {replies} replies
              </dd>
            </div>
            {attachmentName && (
              <div>
                <dt className="text-xs text-[#536059] dark:text-[#A9B9AF]">Lampiran</dt>
                <dd className="text-xs text-[#202824] dark:text-[#F6F5EF] mt-0.5">
                  {attachmentName} {attachmentNote ? `(${attachmentNote})` : ''}
                </dd>
              </div>
            )}
          </dl>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#DCE2D9] dark:border-[#34483E]">
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="px-4 py-2 text-xs font-medium rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] text-[#202824] dark:text-[#F6F5EF] cursor-pointer"
            >
              Ubah Data
            </button>
            <button
              type="button"
              onClick={handleConfirmSave}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Simpan Data Krisis</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
