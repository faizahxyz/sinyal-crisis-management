import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  MapPin,
  MessageCircle,
  Plus,
  Radar,
  Repeat2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { CrisisCase, XPost } from '../types';
import { detectKeywords, formatDateTimeID } from '../utils/crisisRules';

interface SocialMonitoringXProps {
  posts: XPost[];
  keywords: string[];
  cases: CrisisCase[];
  onAddKeyword: (kw: string) => boolean;
  onRemoveKeyword: (kw: string) => void;
  onResetKeywords: () => void;
  onEscalatePost: (post: XPost, matchedKeywords: string[]) => void;
  onOpenExistingCase: (caseItem: CrisisCase) => void;
  onAddSimulatedPost: (payload: {
    username: string;
    displayName: string;
    content: string;
    location: string;
  }) => void;
}

export const SocialMonitoringX: React.FC<SocialMonitoringXProps> = ({
  posts,
  keywords,
  cases,
  onAddKeyword,
  onRemoveKeyword,
  onResetKeywords,
  onEscalatePost,
  onOpenExistingCase,
  onAddSimulatedPost,
}) => {
  const [newKeyword, setNewKeyword] = useState('');
  const [keywordError, setKeywordError] = useState('');
  const [scanTimestamp, setScanTimestamp] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'matched' | 'unmatched'>('all');

  // Optional form to add custom simulated tweet for live testing
  const [showAddPost, setShowAddPost] = useState(false);
  const [simUser, setSimUser] = useState('');
  const [simLocation, setSimLocation] = useState('');
  const [simContent, setSimContent] = useState('');
  const [simError, setSimError] = useState('');

  const evaluatedPosts = useMemo(() => {
    return posts.map((post) => {
      const matched = detectKeywords(post.content, keywords);
      const linkedCase = cases.find(
        (c) => c.sourcePostId === post.id || c.id === post.escalatedCaseId
      );
      return {
        post,
        matched,
        linkedCase,
      };
    });
  }, [posts, keywords, cases]);

  const summary = useMemo(() => {
    const matchedCount = evaluatedPosts.filter((p) => p.matched.length > 0).length;
    const unmatchedCount = evaluatedPosts.length - matchedCount;
    return { total: evaluatedPosts.length, matchedCount, unmatchedCount };
  }, [evaluatedPosts]);

  const visiblePosts = useMemo(() => {
    if (filterMode === 'matched') {
      return evaluatedPosts.filter((p) => p.matched.length > 0);
    }
    if (filterMode === 'unmatched') {
      return evaluatedPosts.filter((p) => p.matched.length === 0);
    }
    return evaluatedPosts;
  }, [evaluatedPosts, filterMode]);

  const handleStartMonitoring = () => {
    setScanTimestamp(
      new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      })
    );
  };

  const handleAddKeywordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newKeyword.trim();
    if (!trimmed) {
      setKeywordError('Masukkan kata kunci sebelum menambahkan.');
      return;
    }
    if (keywords.some((k) => k.toLowerCase() === trimmed.toLowerCase())) {
      setKeywordError('Kata kunci tersebut sudah ada dalam daftar.');
      return;
    }
    onAddKeyword(trimmed);
    setNewKeyword('');
    setKeywordError('');
  };

  const handleAddPostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simUser.trim() || !simContent.trim()) {
      setSimError('Username dan isi unggahan wajib diisi.');
      return;
    }
    onAddSimulatedPost({
      username: simUser.trim(),
      displayName: simUser.trim().replace('@', ''),
      content: simContent.trim(),
      location: simLocation.trim(),
    });
    setSimUser('');
    setSimLocation('');
    setSimContent('');
    setSimError('');
    setShowAddPost(false);
  };

  const renderHighlightedContent = (text: string, matched: string[]) => {
    if (matched.length === 0) return text;
    const escaped = matched
      .map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .sort((a, b) => b.length - a.length);
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) => {
      const isMatch = matched.some(
        (kw) => kw.toLowerCase() === part.toLowerCase()
      );
      if (isMatch) {
        return (
          <mark
            key={i}
            className="px-1 py-0.5 rounded-[4px] bg-[#D8E99B] text-[#193F38] dark:bg-[#A8C47E]/30 dark:text-[#D8E99B] font-medium"
          >
            {part}
          </mark>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-6">
      {/* Keyword configuration & Start Monitoring bar */}
      <div className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#202824] dark:text-[#F6F5EF]">
              Pengaturan Kata Kunci & Deteksi Media Sosial X
            </h3>
            <p className="text-xs text-[#536059] dark:text-[#A9B9AF] mt-0.5">
              Pencocokan dilakukan tanpa membedakan huruf kapital dan kecil. Unggahan tanpa kata kunci tetap berada pada daftar monitoring.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddPost((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] text-[#202824] dark:text-[#F6F5EF] hover:bg-[#F6F5EF] dark:hover:bg-[#101D19] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Simulasi Unggahan Baru</span>
            </button>
            <button
              type="button"
              onClick={handleStartMonitoring}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <Radar className="w-4 h-4" />
              <span>Mulai Monitoring</span>
            </button>
          </div>
        </div>

        {/* Add keyword form */}
        <form onSubmit={handleAddKeywordSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1">
            <label htmlFor="keyword-input" className="sr-only">
              Tambah kata kunci
            </label>
            <input
              id="keyword-input"
              type="text"
              value={newKeyword}
              onChange={(e) => {
                setNewKeyword(e.target.value);
                if (keywordError) setKeywordError('');
              }}
              placeholder="Tambah kata kunci pemantauan (contoh: bts mati, roaming)..."
              className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF] placeholder:text-[#536059]/70 dark:placeholder:text-[#A9B9AF]/60 focus:outline-none focus:border-[#193F38] dark:focus:border-[#D8E99B]"
            />
          </div>
          <button
            type="submit"
            className="h-9 px-4 rounded-[8px] border border-[#193F38] dark:border-[#D8E99B] text-xs font-medium text-[#193F38] dark:text-[#D8E99B] hover:bg-[#E1E9DF] dark:hover:bg-[#22382F] transition-colors whitespace-nowrap cursor-pointer"
          >
            Tambah Keyword
          </button>
          <button
            type="button"
            onClick={onResetKeywords}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] text-xs font-medium text-[#536059] dark:text-[#A9B9AF] hover:text-[#202824] dark:hover:text-[#F6F5EF] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Default</span>
          </button>
        </form>
        {keywordError && (
          <p className="text-xs text-[#C66B50] dark:text-[#F2A68E]">{keywordError}</p>
        )}

        {/* Active Keywords list */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-[#536059] dark:text-[#A9B9AF]">
            Kata kunci aktif ({keywords.length}):
          </span>
          {keywords.map((kw) => (
            <span
              key={kw}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-xs font-medium bg-[#E1E9DF] dark:bg-[#22382F] text-[#193F38] dark:text-[#D8E99B] border border-[#DCE2D9] dark:border-[#34483E]"
            >
              <span>{kw}</span>
              <button
                type="button"
                onClick={() => onRemoveKeyword(kw)}
                aria-label={`Hapus kata kunci ${kw}`}
                className="hover:text-[#C66B50] transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        {/* Scan feedback banner */}
        {scanTimestamp && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-[8px] bg-[#E1E9DF]/60 dark:bg-[#22382F]/70 border border-[#DCE2D9] dark:border-[#34483E] text-xs">
            <div className="flex items-center gap-2 text-[#193F38] dark:text-[#D8E99B] font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Pemindaian selesai pada <span className="font-mono">{scanTimestamp}</span>: ditemukan{' '}
                <strong className="tabular-nums">{summary.matchedCount}</strong> unggahan mengandung kata kunci dan{' '}
                <strong className="tabular-nums">{summary.unmatchedCount}</strong> unggahan tanpa kata kunci.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Add simulated X post collapsible */}
      {showAddPost && (
        <form
          onSubmit={handleAddPostSubmit}
          className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
              Tambah Unggahan Simulasi X
            </h4>
            <button
              type="button"
              onClick={() => setShowAddPost(false)}
              className="text-xs text-[#536059] dark:text-[#A9B9AF] hover:underline cursor-pointer"
            >
              Tutup
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                Username Akun X *
              </label>
              <input
                type="text"
                value={simUser}
                onChange={(e) => setSimUser(e.target.value)}
                placeholder="@pelanggan_simulasi"
                className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
                Lokasi (Opsional)
              </label>
              <input
                type="text"
                value={simLocation}
                onChange={(e) => setSimLocation(e.target.value)}
                placeholder="Contoh: Kemayoran, Jakarta Pusat"
                className="w-full h-9 px-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#202824] dark:text-[#F6F5EF] mb-1">
              Isi Unggahan Simulasi *
            </label>
            <textarea
              rows={2}
              value={simContent}
              onChange={(e) => setSimContent(e.target.value)}
              placeholder="Tulis simulasi unggahan pelanggan di media sosial X..."
              className="w-full p-3 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#F6F5EF] dark:bg-[#101D19] text-sm text-[#202824] dark:text-[#F6F5EF]"
            />
          </div>
          {simError && (
            <p className="text-xs text-[#C66B50] dark:text-[#F2A68E]">{simError}</p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-[8px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] cursor-pointer"
            >
              Tambahkan ke Stream Simulasi
            </button>
          </div>
        </form>
      )}

      {/* Filter tabs for stream */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-[8px] border border-[#DCE2D9] dark:border-[#34483E] bg-[#FFFFFF] dark:bg-[#192C25]">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
              filterMode === 'all'
                ? 'bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19]'
                : 'text-[#536059] dark:text-[#A9B9AF]'
            }`}
          >
            Semua Unggahan ({summary.total})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('matched')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
              filterMode === 'matched'
                ? 'bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19]'
                : 'text-[#536059] dark:text-[#A9B9AF]'
            }`}
          >
            Keyword Terdeteksi ({summary.matchedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('unmatched')}
            className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors whitespace-nowrap cursor-pointer ${
              filterMode === 'unmatched'
                ? 'bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19]'
                : 'text-[#536059] dark:text-[#A9B9AF]'
            }`}
          >
            Tanpa Keyword ({summary.unmatchedCount})
          </button>
        </div>
        <span className="text-xs text-[#536059] dark:text-[#A9B9AF]">
          Label: Data simulasi akun fiktif media sosial X
        </span>
      </div>

      {/* Feed list */}
      {visiblePosts.length === 0 ? (
        <div className="p-8 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] text-center">
          <Search className="w-6 h-6 mx-auto text-[#536059] dark:text-[#A9B9AF] mb-2" />
          <p className="text-sm font-medium text-[#202824] dark:text-[#F6F5EF]">
            Tidak ada unggahan yang cocok dengan filter ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visiblePosts.map(({ post, matched, linkedCase }) => {
            const hasKeyword = matched.length > 0;
            return (
              <article
                key={post.id}
                className="p-5 rounded-[8px] bg-[#FFFFFF] dark:bg-[#192C25] border border-[#DCE2D9] dark:border-[#34483E] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-display text-sm font-bold text-[#202824] dark:text-[#F6F5EF]">
                          {post.displayName}
                        </span>
                        <span className="text-xs font-mono text-[#536059] dark:text-[#A9B9AF]">
                          {post.username}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#536059] dark:text-[#A9B9AF] mt-0.5">
                        <span className="font-mono tabular-nums">
                          {formatDateTimeID(post.createdAt)}
                        </span>
                        {post.location && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 shrink-0" />
                              {post.location}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[#202824] dark:text-[#F6F5EF]">
                    {renderHighlightedContent(post.content, matched)}
                  </p>

                  {/* Engagement metrics */}
                  <div className="flex items-center gap-5 text-xs text-[#536059] dark:text-[#A9B9AF] font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5" />
                      {post.likes}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Repeat2 className="w-3.5 h-3.5" />
                      {post.repost}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.replies}
                    </span>
                  </div>
                </div>

                {/* Detection result & action footer */}
                <div className="pt-3 border-t border-[#DCE2D9] dark:border-[#34483E] flex flex-wrap items-center justify-between gap-3">
                  {hasKeyword ? (
                    <div className="text-xs">
                      <span className="font-medium text-[#193F38] dark:text-[#D8E99B]">
                        Terdeteksi:{' '}
                      </span>
                      <span className="font-mono text-[#202824] dark:text-[#F6F5EF]">
                        {matched.join(', ')}
                      </span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs text-[#536059] dark:text-[#A9B9AF]">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Tidak ada kata kunci — tetap di monitoring</span>
                    </div>
                  )}

                  {hasKeyword && (
                    <div>
                      {linkedCase ? (
                        <button
                          type="button"
                          onClick={() => onOpenExistingCase(linkedCase)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-[6px] bg-[#E1E9DF] dark:bg-[#22382F] text-[#193F38] dark:text-[#D8E99B] border border-[#DCE2D9] dark:border-[#34483E] hover:opacity-90 whitespace-nowrap cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span className="font-mono">{linkedCase.id}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onEscalatePost(post, matched)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-[6px] bg-[#193F38] text-[#F6F5EF] dark:bg-[#D8E99B] dark:text-[#101D19] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                        >
                          <span>Kumpulkan Data Krisis</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
