import React, { useState, useEffect } from 'react';
import { GradeLevel, UserStats, SharePayload } from './types/grammar';
import { Header } from './components/Header';
import { LessonsSection } from './components/LessonsSection';
import { QuizSection } from './components/QuizSection';
import { SmartParserSection } from './components/SmartParserSection';
import { ChallengesSection } from './components/ChallengesSection';
import { PublishSection } from './components/PublishSection';
import { SharePublishModal } from './components/SharePublishModal';
import { BlueprintModal } from './components/BlueprintModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Heart } from 'lucide-react';

const STORAGE_KEY = 'almahir_grammar_user_stats';

const DEFAULT_USER_STATS: UserStats = {
  xp: 120,
  level: 1,
  streakDays: 3,
  completedQuizzesCount: 2,
  parsedSentencesCount: 4,
  publishedCount: 0,
  completedModuleIds: ['inna-and-sisters'],
  studentName: 'إكرام السعدي',
};

type AppTab = 'lessons' | 'quizzes' | 'parser' | 'challenges' | 'publish';

export default function App() {
  const [currentTab, setCurrentTab] = useState<AppTab>(() => {
    if (typeof window !== 'undefined') {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      if (tabParam === 'lessons' || tabParam === 'quizzes' || tabParam === 'parser' || tabParam === 'challenges' || tabParam === 'publish') {
        return tabParam;
      }
    }
    return 'lessons';
  });

  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('all');
  const [userStats, setUserStats] = useState<UserStats>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      // Ignore
    }
    return DEFAULT_USER_STATS;
  });

  const [initialLessonId] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('lesson') || undefined;
    }
    return undefined;
  });

  const [highlightedPostId] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('post') || undefined;
    }
    return undefined;
  });

  const [activeQuizModuleId, setActiveQuizModuleId] = useState<string | undefined>(undefined);
  const [parserTargetSentence, setParserTargetSentence] = useState<string | undefined>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('sentence') || undefined;
    }
    return undefined;
  });
  const [blueprintOpen, setBlueprintOpen] = useState<boolean>(false);
  const [sharePayload, setSharePayload] = useState<SharePayload | null>(null);
  const [publishRefreshSignal, setPublishRefreshSignal] = useState<number>(0);

  // Save stats to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userStats));
    } catch (e) {
      // Ignore
    }
  }, [userStats]);

  const handleAwardXp = (amount: number) => {
    setUserStats((prev) => {
      const newXp = prev.xp + amount;
      const newLevel = Math.floor(newXp / 150) + 1;
      return {
        ...prev,
        xp: newXp,
        level: newLevel,
      };
    });
  };

  const handleIncrementParserCount = () => {
    setUserStats((prev) => ({
      ...prev,
      parsedSentencesCount: prev.parsedSentencesCount + 1,
    }));
  };

  const handleIncrementPublishedCount = () => {
    setUserStats((prev) => ({
      ...prev,
      publishedCount: (prev.publishedCount || 0) + 1,
    }));
  };

  const handleQuizCompleted = (moduleId: string) => {
    setUserStats((prev) => ({
      ...prev,
      completedQuizzesCount: prev.completedQuizzesCount + 1,
      completedModuleIds: prev.completedModuleIds.includes(moduleId)
        ? prev.completedModuleIds
        : [...prev.completedModuleIds, moduleId],
    }));
  };

  const handleUpdateStudentName = (name: string) => {
    setUserStats((prev) => ({
      ...prev,
      studentName: name,
    }));
  };

  // Cross-section navigation helpers
  const handleStartQuizFromLesson = (moduleId: string) => {
    setActiveQuizModuleId(moduleId);
    setCurrentTab('quizzes');
  };

  const handleParseSentenceFromLesson = (sentence: string) => {
    setParserTargetSentence(sentence);
    setCurrentTab('parser');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* Top Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        selectedGrade={selectedGrade}
        setSelectedGrade={setSelectedGrade}
        userStats={userStats}
        onOpenBlueprint={() => setBlueprintOpen(true)}
      />

      {/* Main App Body */}
      <main className="flex-1 pb-16">
        {currentTab === 'lessons' && (
          <LessonsSection
            selectedGrade={selectedGrade}
            initialModuleId={initialLessonId}
            onStartQuiz={handleStartQuizFromLesson}
            onParseSentence={handleParseSentenceFromLesson}
            onOpenShareModal={(payload) => setSharePayload(payload)}
          />
        )}

        {currentTab === 'quizzes' && (
          <QuizSection
            selectedGrade={selectedGrade}
            initialModuleId={activeQuizModuleId}
            onAwardXp={handleAwardXp}
            onQuizCompleted={handleQuizCompleted}
          />
        )}

        {currentTab === 'parser' && (
          <SmartParserSection
            initialSentence={parserTargetSentence}
            selectedGrade={selectedGrade}
            onAwardXp={handleAwardXp}
            onIncrementParserCount={handleIncrementParserCount}
            onOpenShareModal={(payload) => setSharePayload(payload)}
          />
        )}

        {currentTab === 'challenges' && (
          <ChallengesSection
            userStats={userStats}
            onUpdateStudentName={handleUpdateStudentName}
            onSelectGrade={setSelectedGrade}
            onAwardXp={handleAwardXp}
            onOpenShareModal={(payload) => setSharePayload(payload)}
          />
        )}

        {currentTab === 'publish' && (
          <PublishSection
            selectedGrade={selectedGrade}
            studentName={userStats.studentName}
            highlightedPostId={highlightedPostId}
            refreshSignal={publishRefreshSignal}
            onAwardXp={handleAwardXp}
            onPublishedCountIncrement={handleIncrementPublishedCount}
            onParseSentence={handleParseSentenceFromLesson}
            onOpenShareModal={(payload) => setSharePayload(payload)}
          />
        )}
      </main>

      {/* Share & Publish Modal */}
      <SharePublishModal
        payload={sharePayload}
        studentName={userStats.studentName}
        onClose={() => setSharePayload(null)}
        onPublishedToCommunity={() => {
          handleAwardXp(20);
          handleIncrementPublishedCount();
          setPublishRefreshSignal((n) => n + 1);
        }}
      />

      {/* Technical Blueprint Modal */}
      <BlueprintModal
        isOpen={blueprintOpen}
        onClose={() => setBlueprintOpen(false)}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Modern Arabic Educational Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-amiri">م</span>
            <span>تطبيق الماهر في قواعد النحو © 2026</span>
          </div>

          <div className="flex items-center gap-4 text-slate-600">
            <span>من السنة الأولى إلى الرابعة متوسط (1AM - 4AM BEM)</span>
            <span>•</span>
            <button 
              onClick={() => setBlueprintOpen(true)}
              className="text-emerald-700 hover:text-emerald-800 font-bold underline cursor-pointer"
            >
              وثيقة المخطط المعماري
            </button>
          </div>

          <div className="flex items-center gap-1 text-slate-400">
            <span>صُمم بعناية لدعم طلاب اللغة العربية</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </div>
        </div>
      </footer>
    </div>
  );
}
