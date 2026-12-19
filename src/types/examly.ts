export type Difficulty = "easy" | "medium" | "hard";
export type TestMode = "study" | "exam";
export type AttemptStatus = "in_progress" | "completed";

export interface TopicDTO {
  slug: string;
  name: string;
  description: string;
  questionCount?: number;
  accuracy?: number | null;
  attempted?: number;
}

export interface SubjectDTO {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortDescription: string;
  semester: number;
  order: number;
  topics: TopicDTO[];
  questionCount: number;
}

export interface QuestionDTO {
  id: string;
  subjectSlug: string;
  topicSlug: string;
  topicName?: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex?: number;
  explanation?: string;
  difficulty: Difficulty;
  examTag?: string;
  bookmarked?: boolean;
}

export interface AttemptItemDTO {
  questionId: string;
  selectedIndex: number | null;
  checked: boolean;
  flagged: boolean;
  timeSpentSeconds: number;
  question: QuestionDTO;
}

export interface AttemptDTO {
  id: string;
  subjectSlug: string;
  subjectName: string;
  topicSlugs: string[];
  mode: TestMode;
  difficulty: "all" | Difficulty;
  status: AttemptStatus;
  timeLimitSeconds: number | null;
  startedAt: string;
  submittedAt?: string | null;
  durationSeconds?: number | null;
  totalQuestions: number;
  score?: number | null;
  correctCount?: number | null;
  incorrectCount?: number | null;
  skippedCount?: number | null;
  items: AttemptItemDTO[];
}

export interface AttemptSummaryDTO {
  id: string;
  subjectSlug: string;
  subjectName: string;
  mode: TestMode;
  difficulty: "all" | Difficulty;
  status: AttemptStatus;
  totalQuestions: number;
  score: number | null;
  correctCount: number | null;
  incorrectCount: number | null;
  skippedCount: number | null;
  durationSeconds: number | null;
  startedAt: string;
  submittedAt: string | null;
}

export interface BookmarkDTO {
  id: string;
  questionId: string;
  subjectSlug: string;
  subjectName: string;
  topicSlug: string;
  topicName: string;
  note: string;
  createdAt: string;
  updatedAt: string;
  question: QuestionDTO;
}

export interface UserPreferences {
  defaultMode: TestMode;
  defaultQuestionCount: 5 | 10 | 20;
  dailyGoal: number;
}

export interface DashboardDTO {
  metrics: {
    questionsAttempted: number;
    accuracy: number;
    completedTests: number;
    inProgressTests: number;
    bookmarkCount: number;
    todayAttempted: number;
    dailyGoal: number;
  };
  subjectMastery: {
    slug: string;
    code: string;
    name: string;
    attempted: number;
    correct: number;
    accuracy: number;
    totalQuestions: number;
  }[];
  weakTopics: {
    subjectSlug: string;
    subjectName: string;
    topicSlug: string;
    topicName: string;
    attempted: number;
    accuracy: number;
  }[];
  recentAttempts: AttemptSummaryDTO[];
}
