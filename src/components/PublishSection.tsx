import React, { useState, useEffect } from 'react';
import { GradeLevel, Publication, PublicationType, SharePayload } from '../types/grammar';
import { GRADE_LEVELS } from '../data/curriculumData';
import {
  Globe,
  PlusCircle,
  Sparkles,
  BookOpen,
  BrainCircuit,
  HelpCircle,
  Heart,
  Share2,
  CheckCircle2,
  XCircle,
  Send,
  User,
  Clock,
  Filter,
  X,
  ArrowLeft
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSuccessSound, playErrorSound, playBadgeUnlockSound } from '../utils/soundEffects';

interface PublishSectionProps {
  selectedGrade: GradeLevel;
  studentName: string;
  highlightedPostId?: string;
  refreshSignal: number;
  onAwardXp: (amount: number) => void;
  onPublishedCountIncrement: () => void;
  onParseSentence: (sentence: string) => void;
  onOpenShareModal: (payload: SharePayload) => void;
}

export const PublishSection: React.FC<PublishSectionProps> = ({
  selectedGrade,
  studentName,
  highlightedPostId,
  refreshSignal,
  onAwardXp,
  onPublishedCountIncrement,
  onParseSentence,
  onOpenShareModal,
}) => {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<'all' | PublicationType>('all');
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Composer Modal state
  const [composerOpen, setComposerOpen] = useState<boolean>(false);
  const [pubType, setPubType] = useState<PublicationType>('rule');
  const [authorName, setAuthorName] = useState<string>(studentName || 'تلميذ مجتهد');
  const [authorRole, setAuthorRole] = useState<'تلميذ' | 'أستاذ'>('تلميذ');
  const [pubGrade, setPubGrade] = useState<GradeLevel>(selectedGrade === 'all' ? '4am' : selectedGrade);
  const [pubTitle, setPubTitle] = useState<string>('');
  const [pubSentence, setPubSentence] = useState<string>('');
  const [pubSummary, setPubSummary] = useState<string>('');
  const [pubGoldenRule, setPubGoldenRule] = useState<string>('');
  const [pubQuestion, setPubQuestion] = useState<string>('');
  const [pubOptions, setPubOptions] = useState<string[]>(['', '', '']);
  const [pubCorrectIdx, setPubCorrectIdx] = useState<number>(0);
  const [pubExplanation, setPubExplanation] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchPublications = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedGrade !== 'all') params.set('grade', selectedGrade);
      if (filterType !== 'all') params.set('type', filterType);

      const res = await fetch(`/api/publications?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPublications(data.publications || []);
      }
    } catch {
      // Ignore network error quietly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublications();
  }, [selectedGrade, filterType, refreshSignal]);

  const handleLike = async (id: string) => {
    if (likedIds[id]) return;
    setLikedIds((prev) => ({ ...prev, [id]: true }));
    setPublications((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: p.likes + 1 } : p))
    );
    playSuccessSound();

    try {
      await fetch(`/api/publications/${encodeURIComponent(id)}/like`, { method: 'POST' });
    } catch {
      // Ignore
    }
  };

  const handleSolveInlineQuiz = (pub: Publication, optIdx: number) => {
    if (quizAnswers[pub.id] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [pub.id]: optIdx }));

    if (optIdx === pub.content.correctAnswer) {
      playSuccessSound();
      onAwardXp(15);
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    } else {
      playErrorSound();
    }
  };

  const handleCreatePublication = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!pubTitle.trim() || pubTitle.trim().length < 3) {
      setFormError('يرجى كتابة عنوان واضح للمنشور.');
      return;
    }

    setSubmitting(true);
    try {
      let contentPayload: Record<string, any> = {};

      if (pubType === 'rule') {
        if (!pubSummary.trim()) {
          throw new Error('يرجى كتابة شرح القاعدة أو الفائدة النحوية.');
        }
        contentPayload = {
          sentence: pubSentence.trim(),
          summary: pubSummary.trim(),
          goldenRule: pubGoldenRule.trim(),
        };
      } else if (pubType === 'parse') {
        if (!pubSentence.trim()) {
          throw new Error('يرجى إدخال الجملة المراد إعرابها ونشرها.');
        }
        // Parse automatically via Smart Parser backend before publishing
        let parseData = undefined;
        try {
          const pRes = await fetch('/api/parse', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sentence: pubSentence.trim(), gradeLevel: pubGrade }),
          });
          if (pRes.ok) {
            parseData = await pRes.json();
          }
        } catch {
          // Server will generate heuristic fallback
        }
        contentPayload = {
          sentence: pubSentence.trim(),
          parseData,
          goldenRule: pubGoldenRule.trim() || parseData?.goldenRule || '',
        };
      } else if (pubType === 'quiz') {
        const validOpts = pubOptions.map((o) => o.trim()).filter(Boolean);
        if (!pubQuestion.trim() || validOpts.length < 2) {
          throw new Error('يرجى كتابة نص السؤال وخيارين على الأقل.');
        }
        contentPayload = {
          sentence: pubSentence.trim(),
          question: pubQuestion.trim(),
          options: validOpts,
          correctAnswer: Math.min(pubCorrectIdx, validOpts.length - 1),
          explanation: pubExplanation.trim() || 'راجع القاعدة النحوية المرتبطة بهذا المثال.',
        };
      }

      const res = await fetch('/api/publications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: pubType,
          title: pubTitle.trim(),
          authorName: authorName.trim() || studentName,
          authorRole,
          grade: pubGrade,
          content: contentPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر نشر المنشور.');
      }

      setPublications((prev) => [data.publication, ...prev]);
      setComposerOpen(false);
      setPubTitle('');
      setPubSentence('');
      setPubSummary('');
      setPubGoldenRule('');
      setPubQuestion('');
      setPubOptions(['', '', '']);
      setPubExplanation('');

      playBadgeUnlockSound();
      onAwardXp(25);
      onPublishedCountIncrement();
      confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
    } catch (err: any) {
      setFormError(err.message || 'حدث خطأ أثناء النشر.');
    } finally {
      setSubmitting(false);
    }
  };

  const getGradeLabel = (g: GradeLevel) =>
    GRADE_LEVELS.find((item) => item.id === g)?.short || 'المتوسط';

  const getTypeBadge = (t: PublicationType) => {
    if (t === 'parse') return { label: 'إعراب منشور', style: 'bg-emerald-100 text-emerald-800', icon: <BrainCircuit className="w-3.5 h-3.5" /> };
    if (t === 'quiz') return { label: 'تحدي سؤالي', style: 'bg-amber-100 text-amber-800', icon: <HelpCircle className="w-3.5 h-3.5" /> };
    return { label: 'قاعدة وفائدة', style: 'bg-sky-100 text-sky-800', icon: <BookOpen className="w-3.5 h-3.5" /> };
  };

  const buildSharePayload = (pub: Publication): SharePayload => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const deepLinkUrl = `${origin}/?tab=publish&post=${encodeURIComponent(pub.id)}`;

    return {
      title: pub.title,
      badge: `${getGradeLabel(pub.grade)} • ${pub.authorRole}: ${pub.authorName}`,
      highlightText: pub.content.sentence,
      bodyText:
        pub.content.summary ||
        pub.content.question ||
        pub.content.goldenRule ||
        'منشور تعليمي تفاعلي في قواعد النحو العربي.',
      lines: pub.content.parseData?.words?.slice(0, 5).map((w) => ({
        label: w.word,
        value: `${w.role} (${w.mark})`,
      })),
      deepLinkUrl,
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Hero Banner */}
      <div className="bg-gradient-to-l from-emerald-700 via-teal-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 w-56 h-56 rounded-full bg-emerald-400/10 blur-2xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-bold text-emerald-200">
              <Globe className="w-3.5 h-3.5" />
              <span>بوابة النشر التربوي ومجتمع الماهر</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-cairo">
              رُكْنُ النَّشْرِ وَالمُشَارَكَةِ التَّفَاعُلِيُّ
            </h2>
            <p className="text-emerald-50 text-xs sm:text-sm leading-relaxed">
              انشر ملخصاتك النحوية، وشارك إعراب الجمل الذكي، أو اصنع تحدياً سؤالياً لزملائك وتلاميذ التعليم المتوسط واكسب نقاط خبرة (+25 XP) على كل نشر مفيد!
            </p>
          </div>

          <button
            onClick={() => setComposerOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-lg transition cursor-pointer shrink-0"
          >
            <PlusCircle className="w-5 h-5" />
            <span>انشر درساً أو إعراباً الآن</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1 ml-1">
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            <span>تصنيف المنشورات:</span>
          </span>
          {[
            { id: 'all', label: 'الكل' },
            { id: 'rule', label: 'قواعد وفوائد' },
            { id: 'parse', label: 'جمل معربة' },
            { id: 'quiz', label: 'تحديات سؤاليه' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterType === tab.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 font-semibold">
          عدد المنشورات: {publications.length}
        </span>
      </div>

      {/* Publications Feed */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((n) => (
            <div key={n} className="bg-white rounded-2xl border border-slate-200 p-6 h-56 animate-pulse space-y-4">
              <div className="h-4 bg-slate-200 rounded w-1/3"></div>
              <div className="h-6 bg-slate-200 rounded w-3/4"></div>
              <div className="h-20 bg-slate-100 rounded"></div>
            </div>
          ))}
        </div>
      ) : publications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <Globe className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-bold text-slate-800 text-lg font-cairo">لا توجد منشورات في هذا التصنيف بعد</h3>
          <p className="text-xs text-slate-500">كن أول من يبادر بنشر قاعدة أو إعراب جميل لزملائه!</p>
          <button
            onClick={() => setComposerOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
          >
            إضافة أول منشور
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {publications.map((pub) => {
            const typeBadge = getTypeBadge(pub.type);
            const isHighlighted = highlightedPostId === pub.id;
            const userQuizPick = quizAnswers[pub.id];

            return (
              <div
                key={pub.id}
                className={`bg-white rounded-3xl border p-6 shadow-xs flex flex-col justify-between space-y-4 transition-all ${
                  isHighlighted
                    ? 'border-emerald-500 ring-4 ring-emerald-500/20 shadow-md'
                    : 'border-slate-200 hover:border-emerald-300'
                }`}
              >
                <div className="space-y-4">
                  {/* Top Meta */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${typeBadge.style}`}>
                        {typeBadge.icon}
                        <span>{typeBadge.label}</span>
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                        {getGradeLabel(pub.grade)}
                      </span>
                    </div>

                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(pub.createdAt).toLocaleDateString('ar-EG')}
                    </span>
                  </div>

                  {/* Author + Title */}
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        pub.authorRole === 'أستاذ'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-teal-50 text-teal-800'
                      }`}>
                        {pub.authorRole}
                      </span>
                      <span className="font-bold text-slate-700">{pub.authorName}</span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 font-cairo leading-snug">
                      {pub.title}
                    </h3>
                  </div>

                  {/* Highlighted Sentence if present */}
                  {pub.content.sentence && (
                    <div className="p-3.5 rounded-2xl bg-slate-900 text-amber-300 font-amiri font-bold text-lg text-center tashkeel-text">
                      «{pub.content.sentence}»
                    </div>
                  )}

                  {/* Type: Rule Summary */}
                  {pub.type === 'rule' && pub.content.summary && (
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      {pub.content.summary}
                    </p>
                  )}

                  {/* Type: Parsed Table Preview */}
                  {pub.type === 'parse' && pub.content.parseData?.words && (
                    <div className="overflow-x-auto rounded-2xl border border-slate-200">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-100 text-slate-700 font-bold">
                          <tr>
                            <th className="py-2 px-3">الكلمة</th>
                            <th className="py-2 px-3">الإعراب</th>
                            <th className="py-2 px-3">العلامة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {pub.content.parseData.words.slice(0, 5).map((w, idx) => (
                            <tr key={idx}>
                              <td className="py-2 px-3 font-amiri font-bold text-sm text-emerald-900">{w.word}</td>
                              <td className="py-2 px-3 font-bold text-slate-800">{w.role}</td>
                              <td className="py-2 px-3 text-emerald-700">{w.mark}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Type: Inline Interactive Quiz */}
                  {pub.type === 'quiz' && pub.content.question && pub.content.options && (
                    <div className="space-y-2.5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <p className="text-xs sm:text-sm font-bold text-slate-900">{pub.content.question}</p>
                      <div className="space-y-1.5">
                        {pub.content.options.map((opt, idx) => {
                          const answered = userQuizPick !== undefined;
                          const isCorrect = idx === pub.content.correctAnswer;
                          const isPicked = idx === userQuizPick;
                          return (
                            <button
                              key={idx}
                              disabled={answered}
                              onClick={() => handleSolveInlineQuiz(pub, idx)}
                              className={`w-full text-right px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                                answered && isCorrect
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : answered && isPicked
                                  ? 'bg-rose-50 border-rose-500 text-rose-900'
                                  : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                              {answered && isPicked && !isCorrect && <XCircle className="w-4 h-4 text-rose-600" />}
                            </button>
                          );
                        })}
                      </div>
                      {userQuizPick !== undefined && pub.content.explanation && (
                        <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl font-medium">
                          {pub.content.explanation}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Golden Rule Callout */}
                  {pub.content.goldenRule && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold">
                      <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{pub.content.goldenRule}</span>
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleLike(pub.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        likedIds[pub.id]
                          ? 'bg-rose-50 border-rose-200 text-rose-700'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${likedIds[pub.id] ? 'fill-rose-500 text-rose-500' : ''}`} />
                      <span>مفيد ({pub.likes})</span>
                    </button>

                    {pub.content.sentence && (
                      <button
                        onClick={() => onParseSentence(pub.content.sentence!)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition cursor-pointer"
                      >
                        <span>جرّب في المعرب</span>
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => onOpenShareModal(buildSharePayload(pub))}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>مشاركة / بطاقة</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Publish Composer Modal */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <PlusCircle className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-black font-cairo">استوديو النشر التربوي</h3>
              </div>
              <button
                onClick={() => setComposerOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePublication} className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
              
              {/* Type Tabs */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1.5">ماذا تريد أن تنشر؟</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'rule', label: 'قاعدة أو ملخص', icon: <BookOpen className="w-4 h-4" /> },
                    { id: 'parse', label: 'إعراب جملة ذكي', icon: <BrainCircuit className="w-4 h-4" /> },
                    { id: 'quiz', label: 'تحدي وسؤال', icon: <HelpCircle className="w-4 h-4" /> },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPubType(item.id as PublicationType)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        pubType === item.id
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Author + Grade */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">اسمك:</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      className="w-full pr-8 pl-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">الصفة:</label>
                  <select
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value as 'تلميذ' | 'أستاذ')}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none"
                  >
                    <option value="تلميذ">تلميذ</option>
                    <option value="أستاذ">أستاذ</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">السنة الدراسية:</label>
                  <select
                    value={pubGrade}
                    onChange={(e) => setPubGrade(e.target.value as GradeLevel)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none"
                  >
                    <option value="1am">الأولى متوسط (1AM)</option>
                    <option value="2am">الثانية متوسط (2AM)</option>
                    <option value="3am">الثالثة متوسط (3AM)</option>
                    <option value="4am">الرابعة متوسط (4AM BEM)</option>
                  </select>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">عنوان المنشور:</label>
                <input
                  type="text"
                  value={pubTitle}
                  onChange={(e) => setPubTitle(e.target.value)}
                  placeholder="مثال: قاعدة سهلة للتفريق بين الفاعل ونائب الفاعل"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              {/* Example / Target Sentence */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  {pubType === 'parse' ? 'الجملة المراد إعرابها ونشرها (إلزامي):' : 'جملة مثال توضيحية (اختياري):'}
                </label>
                <input
                  type="text"
                  value={pubSentence}
                  onChange={(e) => setPubSentence(e.target.value)}
                  placeholder="مثال: كَانَ الجَوُّ مَاطِراً"
                  className="w-full px-3.5 py-2.5 text-sm font-amiri rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              {/* Rule Specific Fields */}
              {pubType === 'rule' && (
                <>
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">شرح القاعدة أو التلخيص (إلزامي):</label>
                    <textarea
                      rows={3}
                      value={pubSummary}
                      onChange={(e) => setPubSummary(e.target.value)}
                      placeholder="اشرح الفكرة بأسلوب بسيط وواضح لزملائك..."
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">القاعدة الذهبية (اختياري):</label>
                    <input
                      type="text"
                      value={pubGoldenRule}
                      onChange={(e) => setPubGoldenRule(e.target.value)}
                      placeholder="خلاصة سريعة في سطر واحد..."
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {/* Parse Specific Note */}
              {pubType === 'parse' && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  سيقوم نظام الإعراب الذكي بتحليل الجملة وتشكيلها وإنشاء جدول الإعراب الكامل تلقائياً فور الضغط على «نشر الآن»!
                </div>
              )}

              {/* Quiz Specific Fields */}
              {pubType === 'quiz' && (
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">نص السؤال:</label>
                    <input
                      type="text"
                      value={pubQuestion}
                      onChange={(e) => setPubQuestion(e.target.value)}
                      placeholder="مثال: ما إعراب الكلمة المسطرة؟"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 block">الخيارات (اختر الدائرة بجانب الإجابة الصحيحة):</label>
                    {pubOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="correctOpt"
                          checked={pubCorrectIdx === idx}
                          onChange={() => setPubCorrectIdx(idx)}
                          className="accent-emerald-600 w-4 h-4 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const copy = [...pubOptions];
                            copy[idx] = e.target.value;
                            setPubOptions(copy);
                          }}
                          placeholder={`الخيار ${idx + 1}`}
                          className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">تعليل الإجابة الصحيحة:</label>
                    <input
                      type="text"
                      value={pubExplanation}
                      onChange={(e) => setPubExplanation(e.target.value)}
                      placeholder="لماذا هذه الإجابة هي الصحيحة؟"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {formError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white text-xs sm:text-sm font-black shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4 rotate-180" />
                  <span>{submitting ? 'جاري النشر...' : 'نشر الآن (+25 XP)'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
