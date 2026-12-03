export type GradeLevel = 'all' | '1am' | '2am' | '3am' | '4am';

export interface WordParse {
  word: string;
  tokenType: string;
  morphology?: string;
  role: string;
  state: string;
  mark: string;
  explanation: string;
  pedagogicalTip?: string;
}

export interface ClauseParse {
  clause: string;
  type?: string;
  position: string;
  reason?: string;
}

export interface SmartParseResponse {
  sentenceVocalized: string;
  sentenceType: string;
  generalMeaning?: string;
  words: WordParse[];
  clauses?: ClauseParse[];
  goldenRule: string;
  source?: 'gemini' | 'curated' | 'fallback';
  note?: string;
}

export interface ParsingTableRow {
  word: string;
  role: string;
  mark: string;
  explanation: string;
  color?: string;
}

export interface LessonExample {
  sentence: string;
  meaning: string;
  parsingTable: ParsingTableRow[];
}

export interface LessonSection {
  title: string;
  description: string;
  points: string[];
  examples?: LessonExample[];
  proTip?: string;
  alertNote?: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'fill_in_the_blank' | 'parse_step';
  question: string;
  sentenceContext?: string;
  options: string[];
  correctAnswer: string | number;
  explanation: string;
  ruleReference: string;
  xpReward: number;
}

export interface GrammarModule {
  id: string;
  title: string;
  grade: GradeLevel;
  gradeLabel: string;
  category: 'الجملة والنواسخ' | 'المنصوبات' | 'المرفوعات' | 'المجرورات والتوابع' | 'إعراب الجمل';
  badgeIcon: string;
  color: string;
  shortSummary: string;
  estimatedMinutes: number;
  sections: LessonSection[];
  goldenRules: string[];
  commonMistakes: { mistake: string; correction: string; why: string }[];
  quizQuestions: QuizQuestion[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  requiredXp?: number;
  category: 'accuracy' | 'streak' | 'modules' | 'parser';
}

export interface UserStats {
  xp: number;
  level: number;
  streakDays: number;
  completedQuizzesCount: number;
  parsedSentencesCount: number;
  publishedCount?: number;
  completedModuleIds: string[];
  studentName: string;
}

export type PublicationType = 'parse' | 'rule' | 'quiz';

export interface PublicationContent {
  sentence?: string;
  parseData?: SmartParseResponse;
  summary?: string;
  goldenRule?: string;
  question?: string;
  options?: string[];
  correctAnswer?: number;
  explanation?: string;
}

export interface Publication {
  id: string;
  type: PublicationType;
  title: string;
  authorName: string;
  authorRole: 'تلميذ' | 'أستاذ';
  grade: GradeLevel;
  createdAt: string;
  likes: number;
  content: PublicationContent;
}

export interface SharePayload {
  title: string;
  subtitle?: string;
  badge?: string;
  highlightText?: string;
  bodyText: string;
  lines?: { label: string; value: string }[];
  deepLinkUrl: string;
  publishable?: {
    type: PublicationType;
    title: string;
    grade: GradeLevel;
    content: PublicationContent;
  };
}

