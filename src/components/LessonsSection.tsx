import React, { useState, useEffect } from 'react';
import { GrammarModule, GradeLevel, SharePayload } from '../types/grammar';
import { GRAMMAR_MODULES, GRADE_LEVELS } from '../data/curriculumData';
import { 
  BookOpen, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  Lightbulb, 
  Table, 
  ArrowLeft, 
  Clock, 
  Search, 
  ChevronDown, 
  ChevronUp,
  Volume2,
  Share2
} from 'lucide-react';

interface LessonsSectionProps {
  selectedGrade: GradeLevel;
  initialModuleId?: string;
  onStartQuiz: (moduleId: string) => void;
  onParseSentence: (sentence: string) => void;
  onOpenShareModal: (payload: SharePayload) => void;
}

export const LessonsSection: React.FC<LessonsSectionProps> = ({
  selectedGrade,
  initialModuleId,
  onStartQuiz,
  onParseSentence,
  onOpenShareModal,
}) => {
  const [activeModuleId, setActiveModuleId] = useState<string>(initialModuleId || GRAMMAR_MODULES[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedSections, setCollapsedSections] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (initialModuleId) {
      setActiveModuleId(initialModuleId);
    }
  }, [initialModuleId]);

  // Filter modules according to selected grade and search
  const filteredModules = GRAMMAR_MODULES.filter((m) => {
    const matchesGrade = selectedGrade === 'all' || m.grade === selectedGrade;
    const matchesSearch = 
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.shortSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGrade && matchesSearch;
  });

  const currentModule = GRAMMAR_MODULES.find((m) => m.id === activeModuleId) || filteredModules[0] || GRAMMAR_MODULES[0];

  const toggleSection = (index: number) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const speakArabicText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Intro banner */}
      <div className="mb-6 bg-gradient-to-l from-emerald-600 via-teal-600 to-slate-800 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-white/10 blur-2xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>مقرر التعليم المتوسط الرسمي والشامل</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black font-cairo">
              قسم الدروس والقواعد النحوية
            </h2>
            <p className="text-emerald-50 text-sm mt-1 max-w-2xl leading-relaxed">
              شروحات مبسطة بالألوان، وجداول إعراب تفاعلية، وقواعد ذهبية لتفوقك في اللغة العربية وشهادة التعليم المتوسط (BEM).
            </p>
          </div>
          
          {/* Search bar inside header */}
          <div className="w-full md:w-72 relative">
            <Search className="w-4 h-4 text-emerald-300 absolute right-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن درس (إنّ، البدل، الحال...)"
              className="w-full pr-9 pl-3 py-2 text-sm rounded-xl bg-white/15 border border-white/25 text-white placeholder-emerald-100 focus:outline-none focus:bg-white/25 transition"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Sidebar: Modules List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>الوحدات والدروس المتاحة ({filteredModules.length})</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              {GRADE_LEVELS.find((g) => g.id === selectedGrade)?.short}
            </span>
          </div>

          <div className="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
            {filteredModules.map((module) => {
              const isSelected = module.id === currentModule.id;
              return (
                <button
                  key={module.id}
                  onClick={() => setActiveModuleId(module.id)}
                  className={`w-full text-right p-4 rounded-2xl transition-all border cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-500/10'
                      : 'bg-white/80 hover:bg-white border-slate-200/80 hover:border-emerald-300'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-0 right-0 w-1.5 h-full bg-emerald-600" />
                  )}
                  <div className="flex items-start gap-3">
                    <span className="text-2xl p-2 rounded-xl bg-slate-50 border border-slate-100 shrink-0">
                      {module.badgeIcon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                          {module.gradeLabel}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {module.estimatedMinutes} د
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm truncate font-cairo">
                        {module.title}
                      </h4>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                        {module.shortSummary}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredModules.length === 0 && (
              <div className="text-center py-10 px-4 bg-white rounded-2xl border border-slate-200 text-slate-500">
                <p className="font-bold text-sm">لم يتم العثور على دروس مطابقة</p>
                <p className="text-xs mt-1">جرب تغيير مستوى السنة أو كلمة البحث</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Main Content: Selected Module Detail View */}
        <div className="lg:col-span-8 space-y-6">
          {currentModule ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              
              {/* Module Header Bar */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">
                      {currentModule.gradeLabel}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                      {currentModule.category}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {currentModule.estimatedMinutes} دقائق قراءة
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-cairo flex items-center gap-2">
                    <span>{currentModule.badgeIcon}</span>
                    <span>{currentModule.title}</span>
                  </h2>
                </div>

                {/* Quick Actions: Publish/Share & Start Quiz */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      const origin = typeof window !== 'undefined' ? window.location.origin : '';
                      const firstExample = currentModule.sections.find((s) => s.examples && s.examples.length > 0)?.examples?.[0];
                      onOpenShareModal({
                        title: `درس: ${currentModule.title}`,
                        badge: currentModule.gradeLabel,
                        highlightText: firstExample?.sentence,
                        bodyText: `${currentModule.shortSummary}\n\nالقاعدة الذهبية: ${currentModule.goldenRules[0] || ''}`,
                        lines: firstExample?.parsingTable.slice(0, 4).map((r) => ({
                          label: r.word,
                          value: `${r.role} (${r.mark})`,
                        })),
                        deepLinkUrl: `${origin}/?tab=lessons&lesson=${encodeURIComponent(currentModule.id)}`,
                        publishable: {
                          type: 'rule',
                          title: `ملخص درس: ${currentModule.title}`,
                          grade: currentModule.grade,
                          content: {
                            sentence: firstExample?.sentence,
                            summary: currentModule.shortSummary,
                            goldenRule: currentModule.goldenRules[0] || '',
                          },
                        },
                      });
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-emerald-400" />
                    <span>نشر ومشاركة</span>
                  </button>

                  <button
                    onClick={() => onStartQuiz(currentModule.id)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-200 transition cursor-pointer"
                  >
                    <span>بدء الاختبار التفاعلي</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Golden Rules Callout Box */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5">
                <div className="flex items-center gap-2 font-black text-amber-900 text-sm mb-3">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <span>القواعد الذهبية للدرس (احفظها وافهمها جيداً)</span>
                </div>
                <ul className="space-y-2">
                  {currentModule.goldenRules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-950 font-medium">
                      <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Lesson Core Sections */}
              <div className="space-y-5">
                {currentModule.sections.map((section, idx) => {
                  const isCollapsed = !!collapsedSections[idx];
                  return (
                    <div 
                      key={idx}
                      className="border border-slate-200 rounded-2xl p-5 sm:p-6 bg-slate-50/50 hover:bg-slate-50 transition"
                    >
                      <div 
                        onClick={() => toggleSection(idx)}
                        className="flex items-center justify-between cursor-pointer select-none"
                      >
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 font-cairo flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 text-xs flex items-center justify-center font-bold">
                            {idx + 1}
                          </span>
                          <span>{section.title}</span>
                        </h3>
                        <button className="text-slate-400 hover:text-slate-600 p-1">
                          {isCollapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
                        </button>
                      </div>

                      {!isCollapsed && (
                        <div className="mt-4 space-y-4 pt-3 border-t border-slate-200/60">
                          <p className="text-sm text-slate-700 leading-relaxed font-medium">
                            {section.description}
                          </p>

                          {/* Points breakdown */}
                          <ul className="space-y-2">
                            {section.points.map((pt, pIdx) => (
                              <li key={pIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-800 leading-relaxed">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0"></span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Smart Pro Tip */}
                          {section.proTip && (
                            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs sm:text-sm">
                              <Lightbulb className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold block text-emerald-800 mb-0.5">نصيحة الماهر الذكية:</span>
                                <span>{section.proTip}</span>
                              </div>
                            </div>
                          )}

                          {/* Alert Note */}
                          {section.alertNote && (
                            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 text-xs sm:text-sm">
                              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold block text-rose-800 mb-0.5">تنبيه امتحاني هام:</span>
                                <span>{section.alertNote}</span>
                              </div>
                            </div>
                          )}

                          {/* Visual Parsing Table Example */}
                          {section.examples && section.examples.length > 0 && (
                            <div className="mt-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                  <Table className="w-4 h-4 text-emerald-600" />
                                  <span>جدول الإعراب التفاعلي المدرسي:</span>
                                </span>
                              </div>

                              {section.examples.map((example, eIdx) => (
                                <div key={eIdx} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                                  
                                  {/* Example sentence vocalized banner */}
                                  <div className="bg-slate-900 text-white p-3.5 flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                      <span className="text-base sm:text-lg font-bold font-amiri tashkeel-text text-emerald-300">
                                        «{example.sentence}»
                                      </span>
                                      <button 
                                        onClick={() => speakArabicText(example.sentence)}
                                        className="text-slate-400 hover:text-white p-1 rounded-md transition cursor-pointer"
                                        title="استمع لنطق الجملة"
                                      >
                                        <Volume2 className="w-4 h-4" />
                                      </button>
                                    </div>

                                    {/* Try in Smart Parser button */}
                                    <button
                                      onClick={() => onParseSentence(example.sentence)}
                                      className="text-xs px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition cursor-pointer flex items-center gap-1"
                                    >
                                      <span>إعراب بالذكاء الاصطناعي</span>
                                    </button>
                                  </div>

                                  {/* Responsive Parsing Table */}
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-right text-xs sm:text-sm">
                                      <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                                        <tr>
                                          <th className="py-2.5 px-3.5">الكلمة</th>
                                          <th className="py-2.5 px-3.5">الموقع الإعرابي</th>
                                          <th className="py-2.5 px-3.5">العلامة الإعرابية</th>
                                          <th className="py-2.5 px-3.5">التعليل والشرح</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {example.parsingTable.map((row, rIdx) => (
                                          <tr key={rIdx} className="hover:bg-slate-50 transition">
                                            <td className="py-2.5 px-3.5 font-amiri font-bold text-base text-slate-900">
                                              <span className={`inline-block px-2 py-0.5 rounded ${row.color || 'bg-slate-100'}`}>
                                                {row.word}
                                              </span>
                                            </td>
                                            <td className="py-2.5 px-3.5 font-bold text-slate-800">{row.role}</td>
                                            <td className="py-2.5 px-3.5 text-emerald-700 font-medium">{row.mark}</td>
                                            <td className="py-2.5 px-3.5 text-slate-600">{row.explanation}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Common Mistakes & Pitfalls */}
              {currentModule.commonMistakes.length > 0 && (
                <div className="border border-rose-200 rounded-2xl p-5 bg-rose-50/40">
                  <h3 className="font-bold text-rose-900 text-base mb-3 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                    <span>أخطاء شائعة يقع فيها التلاميذ (احذر منها في الامتحان!)</span>
                  </h3>
                  <div className="space-y-3">
                    {currentModule.commonMistakes.map((item, mIdx) => (
                      <div key={mIdx} className="bg-white p-3.5 rounded-xl border border-rose-100 text-xs sm:text-sm space-y-1">
                        <div className="flex items-center gap-2 text-rose-700 font-bold">
                          <span className="w-4 h-4 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center text-xs">✕</span>
                          <span>الخطأ: {item.mistake}</span>
                        </div>
                        <div className="flex items-center gap-2 text-emerald-700 font-bold">
                          <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">✓</span>
                          <span>الصواب: {item.correction}</span>
                        </div>
                        <p className="text-slate-500 text-xs pr-6">
                          السبب: {item.why}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Call to Action for Quizzes */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-gradient-to-r from-slate-900 to-emerald-950 text-white rounded-2xl">
                <div>
                  <h4 className="font-bold text-base font-cairo">جاهز لاختبار فهمك؟</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    أجب عن أسئلة هذا الدرس واكسب نقاط خبرة (XP) لفتح أوسمة جديدة!
                  </p>
                </div>
                <button
                  onClick={() => onStartQuiz(currentModule.id)}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-md transition cursor-pointer whitespace-nowrap"
                >
                  بدء التحدي الآن (+{currentModule.quizQuestions.length * 25} XP)
                </button>
              </div>

            </div>
          ) : null}
        </div>

      </div>

    </div>
  );
};
