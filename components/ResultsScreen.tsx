import React, { useState, useEffect } from 'react';
// FIX: Import EscapeRoomPuzzle to correctly cast puzzle types.
import type { GameConfig, GameData, MatchingData, QuizData, EscapeRoomData, JigsawData, EscapeRoomPuzzle, WordSearchData } from '../types';
import { GameGenre } from '../types';


interface ResultsScreenProps {
  score: number;
  total: number;
  onRestart: () => void;
  onPlayAgain: () => void;
  gameData: GameData;
  gameConfig: GameConfig;
  userAnswers: (string | null)[] | null;
  timeTaken: number | null;
}

const formatTimeForResults = (seconds: number): string => {
    if (seconds < 60) {
        return `${seconds} giây`;
    }
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (secs === 0) {
        return `${mins} phút`;
    }
    return `${mins} phút ${secs} giây`;
};

const ResultsScreen: React.FC<ResultsScreenProps> = ({ score, total, onRestart, onPlayAgain, gameData, gameConfig, userAnswers, timeTaken }) => {
  const [showReview, setShowReview] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  useEffect(() => {
    if (score === 0) {
      setDisplayScore(0);
      return;
    }
    const duration = 1000; // 1 second for animation
    let startTime: number | null = null;

    const animate = (currentTime: number) => {
      if (startTime === null) {
        startTime = currentTime;
      }
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const currentAnimatedScore = Math.round(progress * score);
      
      setDisplayScore(currentAnimatedScore);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayScore(score); // Ensure it ends on the exact score
      }
    };

    requestAnimationFrame(animate);
  }, [score]);


  const renderQuizReview = () => {
    if (!gameData || !('questions' in gameData) || !userAnswers) return null;
    const quizData = gameData as QuizData;

    return (
      <div className="space-y-6 mt-6">
        {quizData.questions.map((q, index) => {
          const userAnswer = userAnswers[index];
          const isCorrect = userAnswer === q.correctAnswer;
          return (
            <div key={index} className="p-4 border border-slate-300 dark:border-slate-600 rounded-lg">
              <p className="font-semibold mb-3 text-slate-700 dark:text-slate-300">
                Câu {index + 1}: {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((option, optIndex) => {
                  const isCorrectAnswer = option === q.correctAnswer;
                  const isUserAnswer = option === userAnswer;

                  let optionClass = 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600';

                  if (isCorrectAnswer) {
                    optionClass = 'bg-green-100 dark:bg-green-900/50 border-green-500';
                  } else if (isUserAnswer) { // and not correct, because of else if
                      optionClass = 'bg-red-100 dark:bg-red-900/50 border-red-500';
                  }

                  return (
                    <div key={optIndex} className={`p-3 border rounded-md flex justify-between items-center ${optionClass}`}>
                      <span>{option}</span>
                      <div className="text-right">
                        {isCorrectAnswer && <span className="text-sm font-semibold text-green-700 dark:text-green-300">Đáp án đúng</span>}
                        {isUserAnswer && !isCorrect && <span className="text-sm font-semibold text-red-700 dark:text-red-300">Câu trả lời của bạn</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };
  
  const renderMatchingReview = () => {
    if (!gameData || !('items' in gameData)) return null;
    const matchingData = gameData as MatchingData;

    return (
      <div className="space-y-4 mt-6">
        {matchingData.items.map((item, index) => (
          <div key={index} className="p-4 border border-green-400 dark:border-green-700 bg-green-50 dark:bg-green-900/30 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="font-semibold text-slate-700 dark:text-slate-300 text-center">{item.term}</div>
            <div className="text-slate-600 dark:text-slate-400 text-center">{item.definition}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderEscapeRoomReview = () => {
    if (!gameData || !('puzzles' in gameData)) return null;
    const escapeRoomData = gameData as EscapeRoomData;
    // FIX: Cast puzzles to correct type because EscapeRoomData['puzzles'] is incorrectly typed in types.ts
    const puzzles = escapeRoomData.puzzles as unknown as (Omit<EscapeRoomPuzzle, 'id'>)[];

    return (
      <div className="space-y-6 mt-6">
        <div className="text-center p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
          <h4 className="text-xl font-bold">{escapeRoomData.title}</h4>
          <p className="text-slate-600 dark:text-slate-400 mt-1">{escapeRoomData.scenario}</p>
        </div>
        {/* FIX: Use the correctly typed `puzzles` array. */}
        {puzzles.map((puzzle, index) => (
          <div key={index} className="p-4 border border-slate-300 dark:border-slate-600 rounded-lg">
             <div className="w-full aspect-video rounded-md overflow-hidden mb-4 border border-slate-200 dark:border-slate-700">
                <img src={puzzle.imageUrl} alt={`Hình minh họa cho câu đố ${index + 1}`} className="w-full h-full object-cover" />
            </div>
            <p className="font-semibold mb-2 text-slate-700 dark:text-slate-300">
              Câu đố {index + 1}: {puzzle.description}
            </p>
            <p className="text-sm text-yellow-600 dark:text-yellow-400 my-2"><span className="font-bold">Gợi ý:</span> {puzzle.clue}</p>
            <p className="text-sm text-green-600 dark:text-green-400"><span className="font-bold">Đáp án:</span> {puzzle.answer}</p>
          </div>
        ))}
      </div>
    );
  };

  const renderJigsawReview = () => {
    if (!gameData || !('imageUrl' in gameData)) return null;
    const jigsawData = gameData as JigsawData;
    return (
      <div className="mt-6 flex flex-col items-center">
        <h4 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center mb-4">Ảnh gốc</h4>
        <img src={jigsawData.imageUrl} alt="Completed Jigsaw" className="max-w-xs w-full rounded-lg shadow-lg border-2 border-slate-300 dark:border-slate-600" />
      </div>
    );
  };

  const renderWordSearchReview = () => {
    if (!gameData || !('words' in gameData)) return null;
    const wordSearchData = gameData as WordSearchData;

    return (
      <div className="space-y-4 mt-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center">Các từ đã tìm</h3>
        <div className="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
            <ul className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-2 text-slate-700 dark:text-slate-300">
                {wordSearchData.words.map((word, index) => (
                    <li key={index} className="font-semibold">{word}</li>
                ))}
            </ul>
        </div>
      </div>
    );
  };

  const renderReview = () => {
    switch (gameConfig.genre) {
      case GameGenre.QUIZ:
        return renderQuizReview();
      case GameGenre.MATCHING:
      case GameGenre.DRAG_AND_DROP_MATCHING:
      case GameGenre.FLASHCARDS:
        return renderMatchingReview();
      case GameGenre.ESCAPE_ROOM:
        return renderEscapeRoomReview();
      case GameGenre.JIGSAW:
        return renderJigsawReview();
      case GameGenre.WORD_SEARCH:
        return renderWordSearchReview();
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 w-full">
      <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200">Hoàn thành!</h2>
      <p className="text-lg text-slate-600 dark:text-slate-400 mt-2">Bạn đã hoàn thành trò chơi.</p>
      
      <div className="my-8">
        <p className="text-5xl font-bold text-blue-500">{displayScore} / {total}</p>
        {gameConfig.genre !== GameGenre.JIGSAW && gameConfig.genre !== GameGenre.WORD_SEARCH && <p className="text-xl text-slate-500 dark:text-slate-400 mt-2">({percentage}%)</p>}
      </div>

      {gameConfig.genre === GameGenre.WORD_SEARCH && timeTaken !== null && (
          <div className="mb-8 -mt-4">
              <p className="text-lg text-slate-600 dark:text-slate-400">
                  Thời gian hoàn thành: <span className="font-bold text-blue-500">{formatTimeForResults(timeTaken)}</span>
              </p>
          </div>
      )}

       <div className="flex flex-wrap justify-center gap-4">
        <button
          onClick={onPlayAgain}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-slate-800 transition-transform transform hover:scale-105"
        >
          Chơi lại
        </button>
        <button
          onClick={onRestart}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 transition-transform transform hover:scale-105"
        >
          Tạo Game Mới
        </button>
        {!showReview && (
           <button
            onClick={() => setShowReview(true)}
            className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:focus:ring-offset-slate-800 transition-transform transform hover:scale-105"
           >
            Xem lại câu trả lời
           </button>
        )}
      </div>

      {showReview && (
        <div className="mt-8 w-full text-left animate-fadeIn">
           <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-200 text-center mb-4">Xem lại</h3>
           {renderReview()}
        </div>
      )}
    </div>
  );
};

export default ResultsScreen;