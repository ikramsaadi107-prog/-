import React, { useState } from 'react';
import { UserStats, Badge, GradeLevel, SharePayload } from '../types/grammar';
import { INITIAL_BADGES, GRAMMAR_MODULES } from '../data/curriculumData';
import { 
  Trophy, 
  Award, 
  Flame, 
  Sparkles, 
  CheckCircle, 
  Lock, 
  Printer, 
  Download, 
  Star, 
  Calendar, 
  Target,
  Edit3,
  Share2
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ChallengesSectionProps {
  userStats: UserStats;
  onUpdateStudentName: (name: string) => void;
  onSelectGrade: (grade: GradeLevel) => void;
  onAwardXp: (amount: number) => void;
  onOpenShareModal: (payload: SharePayload) => void;
}

export const ChallengesSection: React.FC<ChallengesSectionProps> = ({
  userStats,
  onUpdateStudentName,
  onSelectGrade,
  onAwardXp,
  onOpenShareModal,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(userStats.studentName);
  const [dailyCompleted, setDailyCompleted] = useState(false);
  const [selectedDailyAnswer, setSelectedDailyAnswer] = useState<number | null>(null);

  // Compute grade masteries
  const gradeLevels: { id: GradeLevel; title: string; count: number }[] = [
    { id: '1am', title: 'السنة الأولى متوسط (1AM)', count: GRAMMAR_MODULES.filter((m) => m.grade === '1am').length },
    { id: '2am', title: 'السنة الثانية متوسط (2AM)', count: GRAMMAR_MODULES.filter((m) => m.grade === '2am').length },
    { id: '3am', title: 'السنة الثالثة متوسط (3AM)', count: GRAMMAR_MODULES.filter((m) => m.grade === '3am').length },
    { id: '4am', title: 'السنة الرابعة متوسط (4AM - BEM)', count: GRAMMAR_MODULES.filter((m) => m.grade === '4am').length },
  ];

  const getRankTitle = (xp: number) => {
    if (xp >= 1000) return 'سِيبَوَيْهِ المُنْتَصِر (العلامة الكاملة)';
    if (xp >= 600) return 'فَارِسُ الإِعْرَابِ المُتَمَيِّز';
    if (xp >= 300) return 'بَاحِثٌ نَحْوِيٌّ نَجِيب';
    if (xp >= 100) return 'تِلْمِيذٌ مُجْتَهِدٌ وَطَمُوح';
    return 'نَحْوِيٌّ وَاعِد (المبتدئ)';
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      onUpdateStudentName(tempName.trim());
      setEditingName(false);
    }
  };

  const handleDailySubmit = (choice: number) => {
    if (dailyCompleted) return;
    setSelectedDailyAnswer(choice);
    setDailyCompleted(true);
    if (choice === 1) { // Correct answer for daily challenge
      onAwardXp(50);
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const printCertificate = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      {/* Hero Stats Card */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-right">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold">
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span>لوحة الإنجازات والتقدم الأكاديمي</span>
            </div>
            
            <div className="flex items-center justify-center md:justify-start gap-3">
              <h2 className="text-2xl sm:text-3xl font-black font-cairo">
                مرحباً يا بطل: {userStats.studentName}
              </h2>
              <button 
                onClick={() => setEditingName(true)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                title="تعديل اسم الطالب في الشهادة"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>

            <p className="text-emerald-100 text-sm max-w-xl font-medium">
              رتبتك الحالية: <span className="text-amber-300 font-bold">{getRankTitle(userStats.xp)}</span>
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center min-w-[95px]">
              <span className="text-xs text-emerald-200 block">نقاط XP</span>
              <span className="text-2xl font-black text-amber-300">{userStats.xp}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center min-w-[95px]">
              <span className="text-xs text-emerald-200 block">شعلة الالتزام</span>
              <span className="text-2xl font-black text-white flex items-center justify-center gap-1">
                <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
                {userStats.streakDays}
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl text-center min-w-[95px]">
              <span className="text-xs text-emerald-200 block">جمل معربة</span>
              <span className="text-2xl font-black text-emerald-300">{userStats.parsedSentencesCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Student Name Modal */}
      {editingName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-lg">تعديل اسم التلميذ للشهادة:</h3>
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="اكتب اسمك الكامل..."
              className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingName(false)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                onClick={handleSaveName}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
              >
                حفظ الاسم
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Daily Challenge Card */}
      <div className="bg-white rounded-2xl border-2 border-amber-300 shadow-sm p-6 space-y-4 relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">مهمة يومية متجددة</span>
              <h3 className="font-black text-slate-900 text-lg font-cairo">تحدي اليوم الإعرابي (+50 XP)</h3>
            </div>
          </div>

          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            مستوى التحدي: 4 متوسط (شهادة التعليم المتوسط)
          </span>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <p className="text-sm font-semibold text-slate-800 mb-2">
            اقرأ الجملة التالية: «تَعَلَّمْتُ مِنَ الشَّيْخِ حِكْمَتَهُ». ما نوع البدل في كلمة (حِكْمَتَهُ)؟
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
            {['بدل مطابق (كل من كل)', 'بدل اشتمال', 'بدل بعض من كل'].map((ans, idx) => {
              const isSelected = selectedDailyAnswer === idx;
              const isCorrect = idx === 1; // Badal ishtimal
              return (
                <button
                  key={idx}
                  disabled={dailyCompleted}
                  onClick={() => handleDailySubmit(idx)}
                  className={`p-3 rounded-xl border text-xs sm:text-sm font-bold text-center transition cursor-pointer ${
                    dailyCompleted && isCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20'
                      : dailyCompleted && isSelected
                      ? 'bg-rose-50 border-rose-500 text-rose-900'
                      : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-800'
                  }`}
                >
                  {ans}
                </button>
              );
            })}
          </div>
        </div>

        {dailyCompleted && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-900 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>
              {selectedDailyAnswer === 1
                ? 'رائع جداً! إجابة صحيحة؛ الحكمة صفة معنوية تشتمل عليها شخصية الشيخ فهي بدل اشتمال. حصلت على +50 XP!'
                : 'أوشكت على الصواب! الإجابة الصحيحة هي: بدل اشتمال لأن الحكمة أمر معنوي.'}
            </span>
          </div>
        )}
      </div>

      {/* Badges and Trophies Showcase */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-slate-900 font-cairo flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <span>أوسمة النحوي الصغير والمتميز</span>
          </h3>
          <span className="text-xs text-slate-500 font-semibold">
            {INITIAL_BADGES.filter((b) => b.unlocked || userStats.xp >= 100).length} من {INITIAL_BADGES.length} مفتوح
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {INITIAL_BADGES.map((badge) => {
            const isUnlocked = badge.unlocked || userStats.xp >= 150;
            return (
              <div 
                key={badge.id}
                className={`p-5 rounded-2xl border transition-all relative overflow-hidden ${
                  isUnlocked
                    ? 'bg-white border-slate-200 shadow-sm hover:border-emerald-300'
                    : 'bg-slate-50/60 border-slate-200/60 opacity-75'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-3xl p-2.5 rounded-2xl flex items-center justify-center ${
                    isUnlocked ? 'bg-amber-50 border border-amber-200' : 'bg-slate-200'
                  }`}>
                    {badge.icon}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 font-cairo">{badge.name}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isUnlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {isUnlocked ? 'مكتمل' : 'قيد الإنجاز'}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  {badge.description}
                </p>
                {!isUnlocked && (
                  <div className="absolute top-3 left-3 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Printable Certificate of Excellence (شهادة التميز النحوية) */}
      <div className="bg-white rounded-3xl border-4 border-amber-300 p-8 sm:p-12 shadow-md relative overflow-hidden print:border-none print:shadow-none">
        
        {/* Certificate decorative watermark */}
        <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-amber-50 blur-2xl pointer-events-none"></div>

        <div className="text-center space-y-4 max-w-2xl mx-auto relative z-10">
          <div className="flex items-center justify-center gap-3 text-amber-600 mb-1">
            <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
            <span className="font-cairo text-sm font-black tracking-widest uppercase">شهادة تفوق وتميز في النحو العربي</span>
            <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
          </div>

          <h3 className="text-3xl sm:text-4xl font-black font-amiri text-slate-900">
            شَهَادَةُ المَاهِرِ فِي قَوَاعِدِ اللُّغَةِ العَرَبِيَّةِ
          </h3>

          <p className="text-sm text-slate-600">
            يشهد تطبيق «الماهر في قواعد النحو» بأن التلميذ النجيب:
          </p>

          <div className="py-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 font-cairo px-6 py-2 border-b-2 border-emerald-500 inline-block">
              {userStats.studentName}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-xl mx-auto font-medium">
            قد اجتاز بنجاح وحدات النحو المقررة لمرحلة التعليم المتوسط، وأتقن إعراب الجمل الاسمية والفعلية والنواسخ والتوابع والبدل وحقق رصيد خبرة: 
            <strong className="text-emerald-700 mx-1">{userStats.xp} نقطة XP</strong>
            بدرجة امتياز وتفوق مستحق.
          </p>

          <div className="flex items-center justify-between pt-8 border-t border-slate-200 text-xs text-slate-500">
            <div>
              <span className="block font-bold text-slate-700">التاريخ:</span>
              <span>{new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>

            <div className="w-16 h-16 rounded-full border-2 border-dashed border-amber-400 flex items-center justify-center text-amber-600 text-xs font-bold rotate-12">
              ختم الماهر
            </div>

            <div>
              <span className="block font-bold text-slate-700">الرتبة الأكاديمية:</span>
              <span className="text-emerald-700 font-bold">{getRankTitle(userStats.xp)}</span>
            </div>
          </div>

          <div className="pt-6 print:hidden flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={printCertificate}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>طباعة الشهادة الرسمية</span>
            </button>
            <button
              onClick={() => {
                const origin = typeof window !== 'undefined' ? window.location.origin : '';
                onOpenShareModal({
                  title: `شهادة تفوق: ${userStats.studentName}`,
                  badge: `المستوى ${userStats.level} • ${userStats.xp} XP`,
                  highlightText: 'شَهَادَةُ المَاهِرِ فِي قَوَاعِدِ اللُّغَةِ العَرَبِيَّةِ',
                  bodyText: `حقّق التلميذ ${userStats.studentName} رتبة «${getRankTitle(userStats.xp)}» برصيد ${userStats.xp} نقطة خبرة في قواعد النحو والإعراب للمرحلة المتوسطة.`,
                  lines: [
                    { label: 'الرتبة', value: getRankTitle(userStats.xp) },
                    { label: 'نقاط الخبرة', value: `${userStats.xp} XP` },
                    { label: 'جمل معربة', value: `${userStats.parsedSentencesCount} جملة` },
                    { label: 'أيام الالتزام', value: `${userStats.streakDays} أيام` },
                  ],
                  deepLinkUrl: `${origin}/?tab=challenges`,
                });
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>نشر ومشاركة الشهادة</span>
            </button>
            <button
              onClick={() => setEditingName(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>تعديل اسم الطالب</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
