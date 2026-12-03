import React, { useState, useEffect } from 'react';
import { GradeLevel, SmartParseResponse, WordParse, SharePayload } from '../types/grammar';
import { SAMPLE_SENTENCES_FOR_PARSER } from '../data/curriculumData';
import { 
  BrainCircuit, 
  Sparkles, 
  Send, 
  Volume2, 
  Lightbulb, 
  Copy, 
  Check, 
  Layers, 
  BookOpen, 
  Info,
  Table as TableIcon,
  HelpCircle,
  Share2
} from 'lucide-react';
import { playSuccessSound } from '../utils/soundEffects';

interface SmartParserSectionProps {
  initialSentence?: string;
  selectedGrade: GradeLevel;
  onAwardXp: (amount: number) => void;
  onIncrementParserCount: () => void;
  onOpenShareModal: (payload: SharePayload) => void;
}

export const SmartParserSection: React.FC<SmartParserSectionProps> = ({
  initialSentence,
  selectedGrade,
  onAwardXp,
  onIncrementParserCount,
  onOpenShareModal,
}) => {
  const [inputSentence, setInputSentence] = useState<string>(initialSentence || 'إِنَّ العِلْمَ نُورٌ');
  const [loading, setLoading] = useState<boolean>(false);
  const [parseResult, setParseResult] = useState<SmartParseResponse | null>(null);
  const [selectedWordIndex, setSelectedWordIndex] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Parse sentence on load or trigger
  const handleParse = async (sentenceToParse?: string) => {
    const text = (sentenceToParse !== undefined ? sentenceToParse : inputSentence).trim();
    if (!text) {
      setErrorMessage('يرجى كتابة جملة أولاً لإعرابها.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sentence: text,
          gradeLevel: selectedGrade === 'all' ? 'جميع سنوات التعليم المتوسط' : selectedGrade,
        }),
      });

      if (!response.ok) {
        throw new Error('حدث خطأ أثناء معالجة الجملة');
      }

      const data: SmartParseResponse = await response.json();
      setParseResult(data);
      setSelectedWordIndex(0);
      playSuccessSound();
      onAwardXp(15);
      onIncrementParserCount();
    } catch (err: any) {
      setErrorMessage(err.message || 'تعذر الاتصال بخدمة الإعراب الذكي.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialSentence) {
      setInputSentence(initialSentence);
      handleParse(initialSentence);
    } else if (!parseResult) {
      handleParse('إِنَّ العِلْمَ نُورٌ');
    }
  }, [initialSentence]);

  const speakSentence = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    }
  };

  const copyToClipboard = () => {
    if (!parseResult) return;
    const text = `إعراب: ${parseResult.sentenceVocalized}\nنوع الجملة: ${parseResult.sentenceType}\n` +
      parseResult.words.map((w) => `${w.word}: ${w.role} (${w.mark})`).join('\n') +
      (parseResult.clauses && parseResult.clauses.length > 0 ? `\n\nمحل الجمل:\n` + parseResult.clauses.map((c) => `${c.clause}: ${c.position}`).join('\n') : '');
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedWord: WordParse | undefined = parseResult?.words?.[selectedWordIndex];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Smart Parser Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg border border-emerald-900/50">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>نظام الإعراب الذكي التفاعلي المعزز بنماذج Gemini AI</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black font-cairo text-white">
            مُعْرِبُ المَاهِرِ الذَّكِيُّ
          </h2>
          <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed">
            اكتب أي جملة عربية تريدها، وسيقوم المعلم الآلي بتشكيلها وإعرابها كلمة كلمة مع جدول تفاعلي، وتحديد محل الجمل لشهادة المتوسط (BEM)، مع نصائح ذهبية مبسطة.
          </p>
        </div>
      </div>

      {/* Input Box & Quick Samples */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
        
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleParse();
          }}
          className="flex flex-col sm:flex-row items-stretch gap-3"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={inputSentence}
              onChange={(e) => setInputSentence(e.target.value)}
              placeholder="اكتب جملتك هنا... (مثال: قَرَأْتُ الكِتَابَ نِصْفَهُ أو إِنَّ الحَقَّ مُنْتَصِرٌ)"
              className="w-full text-base sm:text-lg font-amiri tashkeel-text py-3.5 px-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-slate-900 bg-slate-50/50"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold text-sm shadow-md shadow-emerald-200 transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>جاري الإعراب والتحليل...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>أعرب الجملة فوراً</span>
                <Send className="w-3.5 h-3.5 rotate-180" />
              </>
            )}
          </button>
        </form>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        {/* Quick Sample Suggestions */}
        <div className="pt-2">
          <div className="text-xs font-bold text-slate-500 mb-2 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>أو جرب إحدى الجمل النموذجية المقررة في المنهاج:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_SENTENCES_FOR_PARSER.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInputSentence(sample.sentence);
                  handleParse(sample.sentence);
                }}
                className="text-xs font-amiri font-bold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-slate-200 text-slate-700 transition cursor-pointer flex items-center gap-1.5"
              >
                <span className="text-[10px] px-1 py-0.2 rounded bg-white text-emerald-700 font-sans">{sample.level}</span>
                <span>«{sample.sentence}»</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Parse Results Display */}
      {parseResult && (
        <div className="space-y-6">
          
          {/* Vocalized Sentence Hero Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
            
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                  {parseResult.sentenceType}
                </span>
                {parseResult.source === 'gemini' && (
                  <span className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    تحليل معتمد بالذكاء الاصطناعي
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => speakSentence(parseResult.sentenceVocalized)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                  title="استمع إلى القراءة الصحيحة بالحركات"
                >
                  <Volume2 className="w-4 h-4 text-emerald-600" />
                  <span>استماع</span>
                </button>

                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                  title="نسخ الإعراب الكامل"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'تم النسخ!' : 'نسخ الإعراب'}</span>
                </button>

                <button
                  onClick={() => {
                    const origin = typeof window !== 'undefined' ? window.location.origin : '';
                    onOpenShareModal({
                      title: `إعراب جملة: ${parseResult.sentenceVocalized}`,
                      badge: parseResult.sentenceType,
                      highlightText: parseResult.sentenceVocalized,
                      bodyText: parseResult.goldenRule || parseResult.generalMeaning || 'إعراب تفصيلي مبسط لمرحلة التعليم المتوسط.',
                      lines: parseResult.words.map((w) => ({
                        label: w.word,
                        value: `${w.role} (${w.mark})`,
                      })),
                      deepLinkUrl: `${origin}/?tab=parser&sentence=${encodeURIComponent(parseResult.sentenceVocalized)}`,
                      publishable: {
                        type: 'parse',
                        title: `إعراب تطبيقي: ${parseResult.sentenceVocalized}`,
                        grade: selectedGrade === 'all' ? '2am' : selectedGrade,
                        content: {
                          sentence: parseResult.sentenceVocalized,
                          parseData: parseResult,
                          goldenRule: parseResult.goldenRule,
                        },
                      },
                    });
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                  title="نشر الإعراب في مجتمع الماهر أو مشاركته كبطاقة"
                >
                  <Share2 className="w-4 h-4" />
                  <span>نشر ومشاركة الإعراب</span>
                </button>
              </div>
            </div>

            {/* Large Tashkeel Sentence with Interactive Word Click Chips */}
            <div className="py-2">
              <div className="text-xs text-slate-400 mb-2">اضغط على أي كلمة لعرض بطاقة إعرابها الفردية:</div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {parseResult.words.map((w, index) => {
                  const isSelected = index === selectedWordIndex;
                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedWordIndex(index)}
                      className={`text-xl sm:text-2xl font-amiri font-bold px-4 py-2 rounded-xl transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-4 ring-emerald-500/20'
                          : 'bg-slate-50 hover:bg-emerald-50 text-slate-900 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {w.word}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* General meaning */}
            {parseResult.generalMeaning && (
              <p className="text-xs sm:text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 font-medium">
                <span className="font-bold text-slate-800 ml-1">المعنى العام للجملة:</span>
                {parseResult.generalMeaning}
              </p>
            )}

            {/* Golden Rule banner */}
            {parseResult.goldenRule && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-emerald-50 border border-amber-200 text-amber-950 text-xs sm:text-sm font-medium">
                <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-900 block mb-0.5">القاعدة الذهبية المستفادة:</span>
                  <span>{parseResult.goldenRule}</span>
                </div>
              </div>
            )}

          </div>

          {/* Interactive Word Card for the currently selected word */}
          {selectedWord && (
            <div className="bg-white rounded-2xl border-2 border-emerald-500 shadow-sm p-6 sm:p-7 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-emerald-600 text-white px-3 py-1 text-xs font-bold rounded-bl-xl">
                الكلمة المحددة حالياً
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Word badge */}
                <div className="md:col-span-4 text-center md:text-right space-y-2 border-b md:border-b-0 md:border-l border-slate-100 pb-4 md:pb-0 md:pl-6">
                  <div className="text-3xl sm:text-4xl font-amiri font-bold text-emerald-700 bg-emerald-50 py-3 px-5 rounded-2xl inline-block border border-emerald-200">
                    {selectedWord.word}
                  </div>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 mt-2">
                    <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 text-xs font-bold">
                      {selectedWord.tokenType}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 text-xs font-semibold">
                      {selectedWord.state}
                    </span>
                  </div>
                  {selectedWord.morphology && (
                    <div className="text-xs text-slate-500">
                      الصيغة: {selectedWord.morphology}
                    </div>
                  )}
                </div>

                {/* Parsing role, mark, and explanation */}
                <div className="md:col-span-8 space-y-3">
                  <div>
                    <span className="text-xs font-bold text-slate-400 block mb-1">الإعراب والموقع التركيبي:</span>
                    <div className="text-base sm:text-lg font-bold text-slate-900 font-cairo">
                      {selectedWord.role}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-400 block mb-1">العلامة الإعرابية:</span>
                    <div className="text-sm font-semibold text-emerald-700">
                      {selectedWord.mark}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-400 block mb-1">التوضيح المبسط:</span>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                      {selectedWord.explanation}
                    </p>
                  </div>

                  {selectedWord.pedagogicalTip && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium mt-2">
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">نصيحة الماهر لتجنب الخطأ: </span>
                        <span>{selectedWord.pedagogicalTip}</span>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* School Parsing Table - Full Detailed Chart */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold font-cairo text-sm sm:text-base">
                <TableIcon className="w-4 h-4 text-emerald-400" />
                <span>جدول الإعراب المدرسي الكامل والمفصل</span>
              </div>
              <span className="text-xs text-emerald-300 font-medium">وفق نماذج تصحيح الامتحانات الرسمية</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">الكلمة</th>
                    <th className="py-3 px-4">نوعها</th>
                    <th className="py-3 px-4">الموقع الإعرابي الكامل</th>
                    <th className="py-3 px-4">العلامة الإعرابية</th>
                    <th className="py-3 px-4">الشرح والتعليل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parseResult.words.map((row, idx) => (
                    <tr 
                      key={idx} 
                      onClick={() => setSelectedWordIndex(idx)}
                      className={`cursor-pointer transition ${
                        idx === selectedWordIndex ? 'bg-emerald-50/70 font-semibold' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-4 font-amiri font-bold text-lg text-emerald-900 whitespace-nowrap">
                        {row.word}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                          {row.tokenType}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-900 font-bold">{row.role}</td>
                      <td className="py-3 px-4 text-emerald-700 font-medium">{row.mark}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs">{row.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Subclauses section (خصوصاً لطلاب السنة الرابعة متوسط BEM) */}
          {parseResult.clauses && parseResult.clauses.length > 0 && (
            <div className="bg-white rounded-2xl border border-indigo-200 shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-black text-slate-900 font-cairo">
                  محل الجمل من الإعراب (خصيصاً لمقرر السنة الرابعة متوسط BEM)
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {parseResult.clauses.map((clause, cIdx) => (
                  <div key={cIdx} className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-amiri font-bold text-base text-indigo-950">
                        ({clause.clause})
                      </span>
                      {clause.type && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white text-indigo-700 border border-indigo-200 font-semibold">
                          {clause.type}
                        </span>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-emerald-800">
                      المحل: {clause.position}
                    </div>
                    {clause.reason && (
                      <p className="text-xs text-slate-500">
                        التعليل: {clause.reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
