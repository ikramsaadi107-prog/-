import React from 'react';
import { GradeLevel, UserStats } from '../types/grammar';
import { GRADE_LEVELS } from '../data/curriculumData';
import { BookOpen, BrainCircuit, Trophy, CheckCircle2, Flame, Sparkles, Code2, Award, Globe } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  currentTab: 'lessons' | 'quizzes' | 'parser' | 'challenges' | 'publish';
  setCurrentTab: (tab: 'lessons' | 'quizzes' | 'parser' | 'challenges' | 'publish') => void;
  selectedGrade: GradeLevel;
  setSelectedGrade: (grade: GradeLevel) => void;
  userStats: UserStats;
  onOpenBlueprint: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  selectedGrade,
  setSelectedGrade,
  userStats,
  onOpenBlueprint,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-sm transition-all">
      {/* Top Utility & Stats Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-200">
              <span className="font-amiri text-2xl font-bold">م</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-cairo">
                  المَاهِرُ <span className="text-emerald-600 font-bold">فِي قَوَاعِدِ النَّحْوِ</span>
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  التعليم المتوسط
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                منصة النحو التفاعلية والإعراب الذكي لتلاميذ المتوسط (1AM - 4AM)
              </p>
            </div>
          </div>

          {/* Gamification Stats: XP, Streak, Blueprint Button */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Counter */}
            <div 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-bold shadow-xs cursor-default"
              title="أيام الالتزام المتتالية"
            >
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-bounce" />
              <span>{userStats.streakDays}</span>
              <span className="text-[11px] text-amber-700 font-normal hidden sm:inline">أيام</span>
            </div>

            {/* XP Points */}
            <div 
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold shadow-xs cursor-default"
              title="نقاط الخبرة الكلية"
            >
              <Sparkles className="w-4 h-4 text-emerald-600 fill-emerald-500" />
              <span>{userStats.xp}</span>
              <span className="text-[11px] text-emerald-700 font-normal">XP</span>
            </div>

            {/* Student Level */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-bold">
              <Award className="w-4 h-4 text-teal-600" />
              <span>المستوى {userStats.level}</span>
            </div>

            {/* Install App on Phone Button */}
            <PWAInstallButton />

            {/* Technical Blueprint Modal Button */}
            <button
              onClick={onOpenBlueprint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-medium transition shadow-xs cursor-pointer"
              title="عرض المخطط التقني الكامل وهيكل البيانات وأكواد Gemini SDK"
            >
              <Code2 className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">المخطط المعماري</span>
              <span className="sm:hidden">المخطط</span>
            </button>
          </div>
        </div>

        {/* Grade Level Selector Pills */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-semibold text-slate-500 ml-2 shrink-0">المستوى:</span>
          {GRADE_LEVELS.map((g) => {
            const isSelected = selectedGrade === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGrade(g.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/20'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{g.icon}</span>
                <span>{g.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Section Navigation Tabs */}
      <div className="bg-slate-50/80 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-2 space-x-reverse -mb-px overflow-x-auto py-1">
            
            <button
              onClick={() => setCurrentTab('lessons')}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentTab === 'lessons'
                  ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <span>قسم الدروس والقواعد</span>
            </button>

            <button
              onClick={() => setCurrentTab('quizzes')}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentTab === 'quizzes'
                  ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-teal-600" />
              <span>التدريبات التفاعلية</span>
            </button>

            <button
              onClick={() => setCurrentTab('parser')}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap relative ${
                currentTab === 'parser'
                  ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BrainCircuit className="w-4 h-4 text-emerald-600" />
              <span>قسم الإعراب الذكي</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping absolute -top-0.5 -right-0.5"></span>
            </button>

            <button
              onClick={() => setCurrentTab('challenges')}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentTab === 'challenges'
                  ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>التحديات والتقييم</span>
            </button>

            <button
              onClick={() => setCurrentTab('publish')}
              className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentTab === 'publish'
                  ? 'bg-white text-emerald-700 shadow-xs border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Globe className="w-4 h-4 text-emerald-600" />
              <span>ركن النشر والمجتمع</span>
            </button>

          </nav>
        </div>
      </div>
    </header>
  );
};
