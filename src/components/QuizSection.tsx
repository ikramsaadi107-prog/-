import React, { useState } from 'react';
import { GradeLevel, QuizQuestion, GrammarModule } from '../types/grammar';
import { GRAMMAR_MODULES } from '../data/curriculumData';
import { 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  ArrowLeft, 
  RotateCcw, 
  HelpCircle, 
  Trophy, 
  Award, 
  BookOpen, 
  Lightbulb,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSuccessSound, playErrorSound, playBadgeUnlockSound } from '../utils/soundEffects';

interface QuizSectionProps {
  selectedGrade: GradeLevel;
  initialModuleId?: string;
  onAwardXp: (amount: number) => void;
  onQuizCompleted: (moduleId: string) => void;
}

export const QuizSection: React.FC<QuizSectionProps> = ({
  selectedGrade,
  initialModuleId,
  onAwardXp,
  onQuizCompleted,
}) => {
  // All questions relevant to this grade
  const availableModules = GRAMMAR_MODULES.filter(
    (m) => selectedGrade === 'all' || m.grade === selectedGrade
  );

  const [activeModuleId, setActiveModuleId] = useState<string>(
    initialModuleId || availableModules[0]?.id || GRAMMAR_MODULES[0].id
  );

  const currentModule: GrammarModule = 
    GRAMMAR_MODULES.find((m) => m.id === activeModuleId) || GRAMMAR_MODULES[0];

  const questions: QuizQuestion[] = currentModule.quizQuestions;

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [earnedXp, setEarnedXp] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const currentQuestion = questions[currentQuestionIndex] || questions[0];

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQuestion.correctAnswer;
    if (isCorrect) {
      playSuccessSound();
      const xp = currentQuestion.xpReward;
      setScore((prev) => prev + 1);
      setEarnedXp((prev) => prev + xp);
      onAwardXp(xp);

      // Trigger mini confetti burst for correct answer
      confetti({
        particleCount: 25,
        spread: 60,
        origin: { y: 0.7 }
      });
    } else {
      playErrorSound();
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // Quiz completed
      setQuizFinished(true);
      playBadgeUnlockSound();
      onQuizCompleted(currentModule.id);

      // Big celebratory confetti
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setEarnedXp(0);
    setQuizFinished(false);
  };

  const handleSwitchModule = (modId: string) => {
    setActiveModuleId(modId);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setEarnedXp(0);
    setQuizFinished(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Module Selector Chips */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
        <div className="text-xs font-bold text-slate-500 mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
            <span>اختر الدرس المراد اختباره:</span>
          </span>
          <span className="text-[11px] text-emerald-700 font-semibold">
            {availableModules.length} وحدات تدريبية متاحة
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {availableModules.map((m) => {
            const isCurrent = m.id === activeModuleId;
            return (
              <button
                key={m.id}
                onClick={() => handleSwitchModule(m.id)}
                className={`text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer border ${
                  isCurrent
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <span>{m.badgeIcon}</span>
                <span>{m.title}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${isCurrent ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'}`}>
                  {m.gradeLabel.split(' ')[1]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {!quizFinished ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          
          {/* Quiz Progress & XP Bar */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-700">
                السؤال {currentQuestionIndex + 1} من {questions.length}
              </span>
              <div className="w-36 sm:w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>جائزة السؤال: +{currentQuestion.xpReward} XP</span>
              </div>
            </div>
          </div>

          {/* Question Body */}
          <div className="space-y-4">
            
            {/* Optional Context Sentence with Tashkeel */}
            {currentQuestion.sentenceContext && (
              <div className="p-4 rounded-2xl bg-slate-900 text-white text-center">
                <span className="text-xs text-emerald-400 block mb-1">اقرأ الجملة بتمعن:</span>
                <div className="text-xl sm:text-2xl font-amiri font-bold tashkeel-text text-amber-300">
                  {currentQuestion.sentenceContext}
                </div>
              </div>
            )}

            <h3 className="text-lg sm:text-xl font-black text-slate-900 font-cairo leading-relaxed">
              {currentQuestion.question}
            </h3>

            {/* Answer Options */}
            <div className="space-y-3 pt-2">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctAnswer;
                
                let btnStyle = 'bg-slate-50 hover:bg-slate-100 text-slate-900 border-slate-200';
                if (isAnswered) {
                  if (isCorrect) {
                    btnStyle = 'bg-emerald-50 text-emerald-950 border-emerald-500 ring-2 ring-emerald-500/20';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-50 text-rose-950 border-rose-500 ring-2 ring-rose-500/20';
                  } else {
                    btnStyle = 'opacity-60 bg-slate-50 border-slate-200 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-right p-4 rounded-2xl border text-sm sm:text-base font-semibold transition-all flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                        isAnswered && isCorrect ? 'bg-emerald-600 text-white' :
                        isAnswered && isSelected ? 'bg-rose-600 text-white' :
                        'bg-slate-200 text-slate-700'
                      }`}>
                        {idx + 1}
                      </span>
                      <span>{option}</span>
                    </div>

                    {isAnswered && (
                      <div>
                        {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                        {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

          </div>

          {/* Explanation Box shown after answering */}
          {isAnswered && (
            <div className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-2 animate-fadeIn ${
              selectedOption === currentQuestion.correctAnswer
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                : 'bg-amber-50/80 border-amber-200 text-amber-950'
            }`}>
              <div className="flex items-center gap-2 font-bold text-sm">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {selectedOption === currentQuestion.correctAnswer ? 'إجابة نموذجية ممتازة! 🎉' : 'توضيح القاعدة الصحيحة:'}
                </span>
              </div>
              <p className="leading-relaxed font-medium">
                {currentQuestion.explanation}
              </p>
              <div className="text-[11px] font-bold text-slate-500 pt-1">
                مرجع القاعدة: {currentQuestion.ruleReference}
              </div>
            </div>
          )}

          {/* Bottom Next Question Button */}
          {isAnswered && (
            <div className="pt-2 flex justify-end">
              <button
                onClick={handleNextQuestion}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md shadow-emerald-200 transition flex items-center gap-2 cursor-pointer"
              >
                <span>
                  {currentQuestionIndex < questions.length - 1 ? 'السؤال التالي' : 'عرض النتيجة النهائية'}
                </span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      ) : (
        /* Quiz Finished Victory Card */
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-8 sm:p-10 text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center text-4xl shadow-inner">
            <Trophy className="w-10 h-10 text-amber-500" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 font-cairo">
              أحسنت صنعاً! أكملت تدريب «{currentModule.title}»
            </h3>
            <p className="text-sm text-slate-600">
              استمر في التدرب اليومي لتضمن العلامة الكاملة في مادة اللغة العربية!
            </p>
          </div>

          {/* Score stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
              <span className="text-xs text-emerald-700 font-semibold block mb-1">الإجابات الصحيحة</span>
              <span className="text-2xl font-black text-emerald-900">{score} / {questions.length}</span>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
              <span className="text-xs text-amber-700 font-semibold block mb-1">النقاط المكتسبة</span>
              <span className="text-2xl font-black text-amber-900">+{earnedXp} XP</span>
            </div>

            <div className="p-4 rounded-2xl bg-teal-50 border border-teal-100 col-span-2 sm:col-span-1">
              <span className="text-xs text-teal-700 font-semibold block mb-1">نسبة الإتقان</span>
              <span className="text-2xl font-black text-teal-900">
                {Math.round((score / questions.length) * 100)}%
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <button
              onClick={resetQuiz}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة التدريب</span>
            </button>

            {availableModules.length > 1 && (
              <button
                onClick={() => {
                  const nextMod = availableModules.find((m) => m.id !== activeModuleId) || availableModules[0];
                  handleSwitchModule(nextMod.id);
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition cursor-pointer"
              >
                <span>الانتقال للوحدة التالية</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
