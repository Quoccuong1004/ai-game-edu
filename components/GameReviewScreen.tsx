import React, { useState } from 'react';
// FIX: Import EscapeRoomPuzzle to correctly cast puzzle types.
import type { GameConfig, GameData, MatchingData, QuizData, EscapeRoomData, JigsawData, EscapeRoomPuzzle, WordSearchData } from '../types';
import { GameGenre } from '../types';

interface GameReviewScreenProps {
  gameData: GameData;
  gameConfig: GameConfig;
  onStart: () => void;
  onRestart: () => void;
}

// Helper function to safely encode a UTF-8 string to Base64
const utf8ToBase64 = (str: string): string => {
  try {
    // This trick converts a UTF-8 string to a percent-encoded string,
    // and then decodes it into a "binary" string that btoa can handle.
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,
        function toSolidBytes(match, p1) {
            return String.fromCharCode(parseInt(p1, 16));
    }));
  } catch (e) {
    console.error("Lỗi mã hóa Base64:", e);
    return '';
  }
};


const GameReviewScreen: React.FC<GameReviewScreenProps> = ({ gameData, gameConfig, onStart, onRestart }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleShare = () => {
    const shareableData = {
      config: gameConfig,
      data: gameData,
    };
    try {
      const jsonString = JSON.stringify(shareableData);
      const base64String = utf8ToBase64(jsonString);
      if (!base64String) {
        throw new Error("Mã hóa dữ liệu để chia sẻ thất bại.");
      }
      
      let baseUrl = window.location.href.split('#')[0];

      if (baseUrl.startsWith('blob:')) {
        const referrer = document.referrer;
        if (referrer) {
          baseUrl = referrer.split('#')[0];
        } else {
          alert("Lỗi: Không thể tự động xác định URL có thể chia sẻ của ứng dụng này.");
          window.prompt("Gợi ý: Sao chép URL từ thanh địa chỉ của trình duyệt và thêm vào cuối:", `#${base64String}`);
          return;
        }
      }

      const shareUrl = `${baseUrl}#${base64String}`;
      
      navigator.clipboard.writeText(shareUrl).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2500);
      }).catch(err => {
        console.error('Không thể sao chép link:', err);
        window.prompt("Không thể tự động sao chép. Vui lòng sao chép link này:", shareUrl);
      });
    } catch (error) {
      console.error("Lỗi khi tạo link chia sẻ:", error);
      alert("Đã có lỗi xảy ra khi tạo link chia sẻ.");
    }
  };

  const renderQuizReview = () => {
    if (!gameData || !('questions' in gameData)) return null;
    const quizData = gameData as QuizData;

    return (
      <div className="space-y-6">
        {quizData.questions.map((q, index) => (
          <div key={index} className="p-4 border border-slate-300 dark:border-slate-600 rounded-lg">
            <p className="font-semibold mb-3 text-slate-700 dark:text-slate-300">
              Câu {index + 1}: {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((option, optIndex) => {
                const isCorrectAnswer = option === q.correctAnswer;
                const optionClass = isCorrectAnswer
                  ? 'bg-green-100 dark:bg-green-900/50 border-green-500'
                  : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600';

                return (
                  <div key={optIndex} className={`p-3 border rounded-md flex justify-between items-center ${optionClass}`}>
                    <span>{option}</span>
                    {isCorrectAnswer && <span className="text-sm font-semibold text-green-700 dark:text-green-300">Đáp án đúng</span>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderMatchingReview = () => {
    if (!gameData || !('items' in gameData)) return null;
    const matchingData = gameData as MatchingData;

    return (
      <div className="space-y-4 mt-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center">Các cặp ghép nối</h3>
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
          <h3 className="text-xl font-bold">{escapeRoomData.title}</h3>
          <p className="text-slate-600 dark:text-slate-400 mt-1">{escapeRoomData.scenario}</p>
        </div>
        <h4 className="text-lg font-semibold text-center mt-4">Các câu đố và hình ảnh minh họa:</h4>
        {/* FIX: Use the correctly typed `puzzles` array. */}
        {puzzles.map((puzzle, index) => (
          <div key={index} className="p-4 border border-slate-300 dark:border-slate-600 rounded-lg">
            <div className="w-full aspect-video rounded-md overflow-hidden mb-4 border border-slate-200 dark:border-slate-700">
                <img src={puzzle.imageUrl} alt={`Hình minh họa cho câu đố ${index + 1}`} className="w-full h-full object-cover" />
            </div>
            <p className="font-semibold mb-2 text-slate-700 dark:text-slate-300">
              Câu đố {index + 1}: {puzzle.description}
            </p>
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
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center">Ảnh xếp hình</h3>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-4">Đây là ảnh sẽ được dùng cho game xếp hình của bạn.</p>
        <img src={jigsawData.imageUrl} alt="Generated for Jigsaw" className="max-w-sm w-full rounded-lg shadow-lg border-2 border-slate-300 dark:border-slate-600" />
      </div>
    );
  };

  const renderWordSearchReview = () => {
    if (!gameData || !('grid' in gameData)) return null;
    const wordSearchData = gameData as WordSearchData;
    const { grid, words } = wordSearchData;

    return (
      <div className="flex flex-col md:flex-row gap-6 mt-6">
        <div className="w-full md:w-2/3">
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 text-center mb-4">Lưới chữ</h3>
          <div className="grid select-none bg-slate-200 dark:bg-slate-900 p-2 rounded-lg" style={{gridTemplateColumns: `repeat(${grid[0].length}, minmax(0, 1fr))`}}>
            {grid.map((row, rIndex) => 
              row.map((letter, cIndex) => (
                <div 
                  key={`${rIndex}-${cIndex}`}
                  className="flex items-center justify-center aspect-square text-sm md:text-lg font-bold uppercase bg-slate-100 dark:bg-slate-700"
                >
                  {letter}
                </div>
              ))
            )}
          </div>
        </div>
        <div className="w-full md:w-1/3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-3">Từ cần tìm ({words.length})</h3>
          <ul className="space-y-1 text-slate-700 dark:text-slate-300">
            {words.map(word => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  const renderReviewContent = () => {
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
        return <p>Loại game không xác định.</p>;
    }
  };

  return (
    <div className="p-8 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 w-full">
      <h2 className="text-3xl font-bold text-center text-slate-800 dark:text-slate-200">Xem trước Game</h2>
      <p className="text-center text-slate-500 dark:text-slate-400 mt-2">
        Đây là nội dung game được tạo bởi AI. Bạn có thể bắt đầu chơi hoặc tạo lại nếu chưa hài lòng.
      </p>

      <div className="my-8 max-h-[50vh] overflow-y-auto p-1 pr-2">
        {renderReviewContent()}
      </div>

      <div className="flex flex-wrap justify-center items-center gap-4 mt-6">
        <button
          onClick={onRestart}
          className="bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 dark:focus:ring-offset-slate-800 transition-transform transform hover:scale-105"
        >
          Tạo lại Game
        </button>
        <button
            onClick={handleShare}
            className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 dark:focus:ring-offset-slate-800 transition-transform transform hover:scale-105"
          >
            {isCopied ? 'Đã sao chép!' : 'Chia sẻ link'}
          </button>
        <button
          onClick={onStart}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-800 transition-transform transform hover:scale-105"
        >
          Bắt đầu chơi
        </button>
      </div>
    </div>
  );
};

export default GameReviewScreen;