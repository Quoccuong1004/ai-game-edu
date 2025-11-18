import { GameGenre } from './types';

export const GAME_GENRES: { value: GameGenre; label: string }[] = [
  { value: GameGenre.QUIZ, label: 'Trắc nghiệm' },
  { value: GameGenre.MATCHING, label: 'Ghép nối' },
  { value: GameGenre.DRAG_AND_DROP_MATCHING, label: 'Kéo-thả ghép cặp' },
  { value: GameGenre.FLASHCARDS, label: 'Lật thẻ' },
  { value: GameGenre.ESCAPE_ROOM, label: 'Thoát hiểm' },
  { value: GameGenre.JIGSAW, label: 'Xếp hình' },
  { value: GameGenre.WORD_SEARCH, label: 'Tìm kiếm từ' },
];