import React, { useState } from 'react';
import { SharePayload, Publication } from '../types/grammar';
import {
  X,
  Share2,
  Copy,
  Check,
  Download,
  Globe,
  MessageCircle,
  Send,
  Sparkles,
  Link2,
  CheckCircle2,
  User
} from 'lucide-react';
import { exportShareCardPng } from '../utils/cardExporter';
import { playSuccessSound, playBadgeUnlockSound } from '../utils/soundEffects';

interface SharePublishModalProps {
  payload: SharePayload | null;
  studentName: string;
  onClose: () => void;
  onPublishedToCommunity?: (pub: Publication) => void;
}

export const SharePublishModal: React.FC<SharePublishModalProps> = ({
  payload,
  studentName,
  onClose,
  onPublishedToCommunity,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [exportingImg, setExportingImg] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedSuccess, setPublishedSuccess] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState(studentName || 'تلميذ مجتهد');
  const [authorRole, setAuthorRole] = useState<'تلميذ' | 'أستاذ'>('تلميذ');

  if (!payload) return null;

  const formattedShareText = [
    `📚 ${payload.title}`,
    payload.highlightText ? `«${payload.highlightText}»` : '',
    payload.bodyText,
    ...(payload.lines || []).map((l) => `• ${l.label}: ${l.value}`),
    `\n🔗 افتح مباشرة في تطبيق الماهر في قواعد النحو:\n${payload.deepLinkUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(payload.deepLinkUrl);
      setCopiedLink(true);
      playSuccessSound();
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(formattedShareText);
      setCopiedText(true);
      playSuccessSound();
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleDownloadCard = async () => {
    setExportingImg(true);
    try {
      await exportShareCardPng(payload);
      playSuccessSound();
    } finally {
      setExportingImg(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: payload.title,
          text: formattedShareText,
          url: payload.deepLinkUrl,
        });
      } catch {
        // User cancelled
      }
    }
  };

  const handlePublishToCommunity = async () => {
    if (!payload.publishable || publishing || publishedSuccess) return;
    setPublishing(true);
    setPublishError(null);

    try {
      const response = await fetch('/api/publications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: payload.publishable.type,
          title: payload.publishable.title,
          authorName: authorName.trim() || studentName,
          authorRole,
          grade: payload.publishable.grade,
          content: payload.publishable.content,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'تعذر نشر المحتوى الآن.');
      }

      setPublishedSuccess(true);
      playBadgeUnlockSound();
      if (onPublishedToCommunity && data.publication) {
        onPublishedToCommunity(data.publication);
      }
    } catch (err: any) {
      setPublishError(err.message || 'تعذر الاتصال بالخادم.');
    } finally {
      setPublishing(false);
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(formattedShareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(payload.deepLinkUrl)}&text=${encodeURIComponent(`${payload.title}\n${payload.highlightText || ''}\n${payload.bodyText}`)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${payload.title}\n${payload.highlightText || ''}`)}&url=${encodeURIComponent(payload.deepLinkUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-l from-emerald-700 via-teal-700 to-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
              <Share2 className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <h3 className="text-lg font-black font-cairo">نشر ومشاركة المحتوى التعليمي</h3>
              <p className="text-xs text-emerald-100">انشر في مجتمع الماهر أو صدّر كبطاقة وصورة ورابط مباشر</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Preview Card */}
          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-slate-50 to-emerald-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-emerald-800">{payload.title}</span>
              {payload.badge && (
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {payload.badge}
                </span>
              )}
            </div>

            {payload.highlightText && (
              <div className="p-3 rounded-xl bg-slate-900 text-amber-300 font-amiri font-bold text-lg text-center tashkeel-text">
                «{payload.highlightText}»
              </div>
            )}

            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {payload.bodyText}
            </p>

            {payload.lines && payload.lines.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                {payload.lines.slice(0, 4).map((line, i) => (
                  <div key={i} className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] flex items-center justify-between gap-2">
                    <span className="font-bold text-emerald-700 font-amiri text-sm">{line.label}</span>
                    <span className="text-slate-600 truncate">{line.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 1. Publish directly to Al-Mahir Community */}
          {payload.publishable && (
            <div className="p-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 space-y-3">
              <div className="flex items-center gap-2 font-black text-slate-900 text-sm font-cairo">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>النشر في ركن مجتمع الماهر (ليستفيد زملاؤك)</span>
              </div>

              {!publishedSuccess ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">اسم الناشر:</label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
                        <input
                          type="text"
                          value={authorName}
                          onChange={(e) => setAuthorName(e.target.value)}
                          placeholder="اكتب اسمك..."
                          className="w-full pr-8 pl-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">الصفة:</label>
                      <div className="flex gap-2">
                        {(['تلميذ', 'أستاذ'] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setAuthorRole(r)}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                              authorRole === r
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {publishError && (
                    <p className="text-xs text-rose-600 font-semibold">{publishError}</p>
                  )}

                  <button
                    onClick={handlePublishToCommunity}
                    disabled={publishing}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{publishing ? 'جاري النشر...' : 'انشر الآن في مجتمع الماهر (+20 XP)'}</span>
                  </button>
                </>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>تم النشر بنجاح في ركن المجتمع! يمكنك مشاهدته والتفاعل معه الآن (+20 XP).</span>
                </div>
              )}
            </div>
          )}

          {/* 2. Export as Image Card + Copy Link & Text */}
          <div className="space-y-2.5">
            <span className="text-xs font-bold text-slate-600 block">خيارات التصدير والمشاركة السريعة:</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={handleDownloadCard}
                disabled={exportingImg}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>{exportingImg ? 'جاري التجهيز...' : 'تحميل كبطاقة صورة'}</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Link2 className="w-4 h-4 text-emerald-600" />}
                <span>{copiedLink ? 'تم نسخ الرابط!' : 'نسخ رابط النشر'}</span>
              </button>

              <button
                onClick={handleCopyText}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition cursor-pointer"
              >
                {copiedText ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-600" />}
                <span>{copiedText ? 'تم نسخ النص!' : 'نسخ النص المنسق'}</span>
              </button>
            </div>
          </div>

          {/* 3. External Platforms */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-600 block">مشاركة عبر المنصات:</span>
            <div className="flex flex-wrap gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>واتساب (WhatsApp)</span>
              </a>

              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold transition"
              >
                <Send className="w-4 h-4" />
                <span>تيليجرام (Telegram)</span>
              </a>

              <a
                href={xUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition"
              >
                <Share2 className="w-4 h-4" />
                <span>منصة X</span>
              </a>

              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  onClick={handleNativeShare}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-bold transition cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>مشاركة عبر الجهاز</span>
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
