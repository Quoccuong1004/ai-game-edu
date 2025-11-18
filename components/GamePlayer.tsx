import React from 'react';
import type { GameConfig, GameData } from '../types';
import { GameGenre, type QuizData, type MatchingData, type EscapeRoomData, type JigsawData, type WordSearchData } from '../types';
import QuizGame from './games/QuizGame';
import MatchingGame from './games/MatchingGame';
import DragAndDropMatchingGame from './games/DragAndDropMatchingGame';
import FlashcardGame from './games/FlashcardGame';
import EscapeRoomGame from './games/EscapeRoomGame';
import JigsawGame from './games/JigsawGame';
import WordSearchGame from './games/WordSearchGame';

interface GamePlayerProps {
  gameData: GameData;
  gameConfig: GameConfig;
  onGameEnd: (result: { score: number; userAnswers?: (string | null)[]; timeTaken?: number }) => void;
}

const GamePlayer: React.FC<GamePlayerProps> = ({ gameData, gameConfig, onGameEnd }) => {
  switch (gameConfig.genre) {
    case GameGenre.QUIZ:
      return (
        <QuizGame
          data={gameData as QuizData}
          onGameEnd={onGameEnd}
          gameConfig={gameConfig}
        />
      );
    case GameGenre.MATCHING:
       return (
        <MatchingGame
          data={gameData as MatchingData}
          onGameEnd={onGameEnd}
        />
      );
    case GameGenre.DRAG_AND_DROP_MATCHING:
      return (
        <DragAndDropMatchingGame
          data={gameData as MatchingData}
          onGameEnd={onGameEnd}
        />
      );
    case GameGenre.FLASHCARDS:
      return (
        <FlashcardGame
          data={gameData as MatchingData}
          onGameEnd={onGameEnd}
        />
      );
    case GameGenre.ESCAPE_ROOM:
      return (
        <EscapeRoomGame
          data={gameData as EscapeRoomData}
          gameConfig={gameConfig}
          onGameEnd={onGameEnd}
        />
      );
    case GameGenre.JIGSAW:
      return (
        <JigsawGame
          data={gameData as JigsawData}
          gameConfig={gameConfig}
          onGameEnd={onGameEnd}
        />
      );
    case GameGenre.WORD_SEARCH:
      return (
        <WordSearchGame
          data={gameData as WordSearchData}
          onGameEnd={onGameEnd}
        />
      );
    default:
      return <div>Thể loại game không hợp lệ.</div>;
  }
};

export default GamePlayer;