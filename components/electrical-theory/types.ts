import type { ReactNode } from "react";
import type { ElectricalTheoryChapterId } from "../../lib/electrical-theory-progress";

export type DecisionCardItem = {
  color: string;
  question: string;
  equation: ReactNode;
  exercisesHint: string;
};

export type ConstantRowItem = {
  name: string;
  symbol: ReactNode;
  value: ReactNode;
  note: ReactNode;
};

export type FormulaCardItem = {
  id: string;
  badge: string;
  color: string;
  animKey: string;
  title: string;
  eq: ReactNode;
  unit: ReactNode;
  isolated: ReactNode;
  meaning: ReactNode;
  symbols: ReactNode[];
  when: ReactNode;
  exercises: string[];
  pitfall: ReactNode;
};

export type NotebookExerciseItem = {
  id: string;
  topic: string;
  title: string;
  statement: string;
  approach: string;
  animCaption: string;
  given: ReactNode[];
  steps: Array<{ label: string; content: ReactNode }>;
  finalAnswer: ReactNode;
};

export type QuizQuestionItem = {
  id: string;
  tag: string;
  question: ReactNode;
  options: ReactNode[];
  correct: number;
  explanation: ReactNode[];
};

export type ChapterDefinition = {
  chapterId: ElectricalTheoryChapterId;
  chapterNumber: number;
  shortTitle: string;
  fullTitle: string;
  badgeText: string;
  notebookTabLabel: string;
  quizBannerTitle: string;
  decisionCards: DecisionCardItem[];
  constantsRows: ConstantRowItem[];
  formulas: FormulaCardItem[];
  exercises: NotebookExerciseItem[];
  quiz: QuizQuestionItem[];
  renderFormulaAnim: (animKey: string, canvas: HTMLCanvasElement, t: number) => void;
  renderExerciseAnim: (exerciseId: string, canvas: HTMLCanvasElement, t: number) => void;
  renderLabs: (props: { animRunning: boolean }) => ReactNode;
};
