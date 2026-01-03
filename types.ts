
export interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  text: string;
  imageUrl?: string;
  visual?: {
    icon: string;
    groups: number;
    items: number;
    label: string;
  };
  options: Option[];
  explanation?: string;
  hint?: string;
  level?: 1 | 2 | 3;
  exerciseType?: 1 | 2 | 3;
}

export interface ExamSession {
  id: string;
  name: string;
  tableNumber: number;
  operation: 'multiply' | 'divide';
  durationMinutes: number;
  startTime: number;
  isActive: boolean;
}

export interface StudentResult {
  id: string;
  studentName: string;
  topic: string;
  sessionId?: string; // Links result to a specific exam session
  score: number;
  totalQuestions: number;
  timestamp: number;
  exerciseScores: {
    ex1: number;
    ex2: number;
    ex3: number;
  };
  details: {
    questionText: string;
    isCorrect: boolean;
  }[];
}

export enum AppView {
  ENTRANCE = 'ENTRANCE',
  LOGIN = 'LOGIN',
  HOME = 'HOME',
  STUDENT_GAME = 'STUDENT_GAME',
  TEACHER_DASHBOARD = 'TEACHER_DASHBOARD',
  EXAM_SETUP = 'EXAM_SETUP'
}
