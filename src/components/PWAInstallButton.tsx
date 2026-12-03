import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, X, Share, MoreVertical, ExternalLink, Copy, Check, CheckCircle2 } from 'lucide-react';
import { playSuccessSound } from '../utils/soundEffects';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Hide when already installed and running in standalone mode
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        playSuccessSound();
      }
      return;
    }
    setShowGuideModal(true);
  };

  const handleCopyAppLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      playSuccessSound();
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore
    }
  };

  const safeHref = typeof window !== 'undefined' && (window.location.protocol === 'https:' || window.location.protocol === 'http:')
    ? window.location.href
    : '/';

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-emerald-200 transition cursor-pointer shrink-0"
        title="تنزيل التطبيق وتثبيته على الهاتف"
      >
        <Smartphone className="w-4 h-4" />
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">تنزيل على الهاتف</span>
      </button>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-l from-emerald-700 to-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20">
                  <Smartphone className="w-6 h-6 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black font-cairo">تثبيت تطبيق «الماهر» على الهاتف</h3>
                  <p className="text-xs text-emerald-100">يعمل كـتطبيق مستقل وسريع وبدون إنترنت</p>
                </div>
              </div>
              <button
                onClick={() => setShowGuideModal(false)}
                className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm:p-6 space-y-4 text-right">
              
              {/* If viewed inside an iframe preview, offer direct open in browser tab for one-tap native install */}
              {isInIframe && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <p className="text-xs font-bold text-emerald-950">
                    للتنزيل التلقائي بضغطة واحدة على هاتفك:
                  </p>
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-2 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>افتح التطبيق في المتصفح للتثبيت الفوري</span>
                  </a>
                </div>
              )}

              {isIOS ? (
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm font-cairo">خطوات التثبيت على هواتف iPhone و iPad (Safari):</h4>
                  <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                    <li className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">1</span>
                      <span>اضغط على أيقونة <strong>المشاركة</strong></span>
                      <Share className="w-4 h-4 text-sky-600 shrink-0" />
                      <span>في شريط سفاري.</span>
                    </li>
                    <li className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">2</span>
                      <span>اختر <strong>«إضافة إلى الصفحة الرئيسية»</strong> (Add to Home Screen).</span>
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm font-cairo">خطوات التثبيت على هواتف Android (Chrome):</h4>
                  <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                    <li className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">1</span>
                      <span>اضغط على قائمة المتصفح</span>
                      <MoreVertical className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>في الزاوية العلوية.</span>
                    </li>
                    <li className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">2</span>
                      <span>اضغط على <strong>«تثبيت التطبيق»</strong> أو <strong>«إضافة إلى الشاشة الرئيسية»</strong>.</span>
                    </li>
                  </ol>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-emerald-800 bg-amber-50 border border-amber-200 p-3 rounded-xl font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>بعد التثبيت ستظهر أيقونة «الماهر النحو» بين تطبيقات هاتفك ويعمل حتى بدون إنترنت!</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleCopyAppLink}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {copiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedUrl ? 'تم نسخ الرابط!' : 'نسخ رابط التطبيق'}</span>
                </button>
                <button
                  onClick={() => setShowGuideModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
                >
                  حسناً
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
