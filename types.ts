export enum GameState {
  FORM = 'form',
  LOADING = 'loading',
  REVIEW = 'review',
  PLAYING = 'playing',
  RESULTS = 'results',
}

export enum GameGenre {
  QUIZ = 'quiz',
  MATCHING = 'matching',
  DRAG_AND_DROP_MATCHING = 'drag_and_drop_matching',
  FLASHCARDS = 'flashcards',
  ESCAPE_ROOM = 'escape_room',
  JIGSAW = 'jigsaw',
  WORD_SEARCH = 'word_search',
}

export interface GameConfig {
  topic: string;
  genre: GameGenre;
  level: string;
  count: number; // For Quiz/Matching: number of items. For Jigsaw: grid size (e.g., 3 for 3x3).
  knowledgeBaseText?: string;
  knowledgeBaseFile?: File;
  timeLimit: number; // in seconds. 0 means unlimited.
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface MatchItem {
  id: string;
  term: string;
  definition: string;
}

export interface EscapeRoomPuzzle {
  id: string;
  description: string;
  clue: string;
  answer: string;
  feedback: string;
  imageUrl: string; // Thêm trường hình ảnh cho mỗi câu đố
}

export type QuizData = {
  questions: QuizQuestion[];
};

export type MatchingData = {
  items: Omit<MatchItem, 'id'>[];
};

export type EscapeRoomData = {
  title: string;
  scenario: string;
  puzzles: Omit<EscapeRoomPuzzle, 'id' | 'imageUrl'> & { imageUrl: string }[];
};


export interface JigsawData {
  imageUrl: string; // Base64 data URL
}

export interface WordSearchData {
  grid: string[][];
  words: string[];
}

export type GameData = QuizData | MatchingData | EscapeRoomData | JigsawData | WordSearchData;