import React, { useState, useEffect } from 'react';
// FIX: Import EscapeRoomPuzzle for correct type casting.
import type { EscapeRoomData, GameConfig, EscapeRoomPuzzle } from '../../types';

interface EscapeRoomGameProps {
  data: EscapeRoomData;
  gameConfig: GameConfig;
  onGameEnd: (result: { score: number }) => void;
}

// Helper function to format seconds into MM:SS format
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const EscapeRoomGame: React.FC<EscapeRoomGameProps> = ({ data, gameConfig, onGameEnd }) => {
  const [roomState, setRoomState] = useState<'intro' | 'playing' | 'outro'>('intro');
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect' | 'clue' | 'info'; message: string } | null>(null);
  const [score, setScore] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [timeLeft, setTimeLeft] = useState(gameConfig.timeLimit);
  
  // FIX: Cast puzzles to correct type because EscapeRoomData['puzzles'] is incorrectly typed in types.ts
  const puzzles = data.puzzles as unknown as (Omit<EscapeRoomPuzzle, 'id'>)[];
  const currentPuzzle = puzzles[currentPuzzleIndex];
  const totalPuzzles = puzzles.length;

  // Master Timer Countdown
  useEffect(() => {
    if (gameConfig.timeLimit <= 0 || roomState !== 'playing' || currentPuzzleIndex >= totalPuzzles) return;

    if (timeLeft <= 0) {
      onGameEnd({ score });
      return;
    }

    const intervalId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft, gameConfig.timeLimit, onGameEnd, score, currentPuzzleIndex, totalPuzzles, roomState]);
  
  // Handle game end transition
  useEffect(() => {
    if (roomState === 'outro') {
        const timer = setTimeout(() => {
            onGameEnd({ score });
        }, 3000); // Show outro for 3 seconds
        return () => clearTimeout(timer);
    }
  }, [roomState, onGameEnd, score]);


  const handleNextPuzzle = () => {
      if (currentPuzzleIndex < totalPuzzles - 1) {
        setCurrentPuzzleIndex(prev => prev + 1);
        setIsSolved(false);
        setFeedback(null);
        setUserInput('');
      } else {
        // This case should be handled by the handleSubmit logic setting state to 'outro'
        onGameEnd({ score: score });
      }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSolved || !userInput.trim()) return;

    const isCorrect = userInput.trim().toLowerCase() === currentPuzzle.answer.toLowerCase();

    if (isCorrect) {
      const newScore = score + 1;
      setScore(newScore);
      setFeedback({ type: 'correct', message: currentPuzzle.feedback });
      setIsSolved(true);
      if (newScore === totalPuzzles) {
        setRoomState('outro');
      }
    } else {
      setFeedback({ type: 'incorrect', message: 'Truy cập bị từ chối. Thử lại.' });
      setUserInput('');
    }
  };

  const handleShowClue = () => {
    setFeedback({ type: 'clue', message: currentPuzzle.clue });
  };

  const FeedbackIcon = () => {
    if (!feedback) return null;
    switch (feedback.type) {
      case 'correct': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mr-2 text-green-400"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>;
      case 'incorrect': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mr-2 text-red-400"><path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>;
      case 'clue': return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 mr-2 text-yellow-400"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.311a7.5 7.5 0 0 1-7.5 0c-1.255 0-2.443.29-3.5.832M12 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>;
      default: return null;
    }
  }

  const getFeedbackClass = () => {
    if (!feedback) return '';
    switch (feedback.type) {
      case 'correct': return 'text-green-400 border-green-500/50 bg-green-500/10';
      case 'incorrect': return 'text-red-400 border-red-500/50 bg-red-500/10';
      case 'clue': return 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10';
      default: return 'text-slate-400 border-slate-700 bg-slate-800/20';
    }
  };

  const renderIntro = () => (
    <div className="p-4 md:p-6 bg-slate-900/95 text-slate-300 rounded-xl shadow-2xl border border-blue-500/20 w-full font-mono backdrop-blur-sm flex flex-col items-center justify-center text-center animate-fadeIn">
        <div className="w-full max-w-md aspect-video rounded-lg overflow-hidden mb-6 shadow-lg border border-slate-700">
          <img src={data.puzzles[0].imageUrl} alt={data.title} className="w-full h-full object-cover" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-cyan-400 tracking-wider mb-4">{data.title}</h2>
        <p className="text-slate-400 mb-8 italic max-w-xl">"{data.scenario}"</p>
        <button 
            onClick={() => setRoomState('playing')}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-8 rounded-lg transition transform hover:scale-105 text-lg"
        >
            Bắt đầu Thử thách
        </button>
    </div>
  );

  const renderOutro = () => (
     <div className="p-4 md:p-6 bg-slate-900/95 text-slate-300 rounded-xl shadow-2xl border border-green-500/20 w-full font-mono backdrop-blur-sm flex flex-col items-center justify-center text-center animate-fadeIn">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-green-400 mb-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 1 1 9 0v3.75M3.75 21.75h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
        </svg>
        <h2 className="text-2xl md:text-3xl font-bold text-green-400 tracking-wider mb-4">THOÁT RA THÀNH CÔNG!</h2>
        <p className="text-slate-400 mb-6 max-w-xl">{feedback?.message || "Bạn đã giải mã tất cả các câu đố và mở được cánh cửa."}</p>
        <p className="text-sm text-slate-500">Đang chuyển đến màn hình kết quả...</p>
    </div>
  );

  const renderPlaying = () => (
     <div className="p-4 md:p-6 bg-slate-900/95 text-slate-300 rounded-xl shadow-2xl border border-blue-500/20 w-full font-mono backdrop-blur-sm animate-fadeIn">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-3">
        <h2 className="text-xl md:text-2xl font-bold text-cyan-400 tracking-wider">{data.title}</h2>
        {gameConfig.timeLimit > 0 && (
          <div className="bg-black/50 text-red-500 font-bold text-2xl tracking-widest p-2 px-4 rounded-md border border-red-500/50">
            {formatTime(timeLeft)}
          </div>
        )}
      </div>
      
      {/* Image Display */}
      <div key={currentPuzzleIndex} className="w-full aspect-video rounded-lg overflow-hidden mb-4 shadow-lg animate-fadeIn border border-slate-700">
        <img src={currentPuzzle.imageUrl} alt={data.title} className="w-full h-full object-cover" />
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-800 rounded-full h-2.5 my-4 border border-slate-700">
          <div 
            className="bg-cyan-400 h-2 rounded-full" 
            style={{ width: `${((score) / totalPuzzles) * 100}%` }}>
          </div>
      </div>

      <div key={`desc-${currentPuzzleIndex}`} className="animate-fadeIn bg-black/50 border border-cyan-500/30 p-4 md:p-6 rounded-lg min-h-[100px] text-cyan-200 text-base leading-relaxed shadow-inner">
        <p>
          {currentPuzzle.description}
        </p>
      </div>
      
      <div className="mt-6">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Nhập mật mã..."
            disabled={isSolved}
            className="flex-grow w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none transition disabled:opacity-50 font-mono text-white"
            required
          />
          <button
            type="submit"
            disabled={isSolved}
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-600"
          >
            Giải mã
          </button>
        </form>
      </div>

      <div className={`mt-4 min-h-[4rem] flex items-center justify-center text-center p-3 rounded-md border transition-all duration-300 ${feedback ? getFeedbackClass() : 'border-transparent'}`}>
        {feedback ? (
          <div className="flex items-center">
            <FeedbackIcon />
            <p className="font-semibold">{feedback.message}</p>
          </div>
        ) : !isSolved ? (
          <button 
            onClick={handleShowClue}
            className="text-sm text-yellow-500 hover:underline hover:text-yellow-400 transition-colors"
          >
            Yêu cầu gợi ý
          </button>
        ) : null}
      </div>

      {isSolved && roomState === 'playing' && (
        <div className="mt-4 text-center animate-fadeIn">
            <button 
                onClick={handleNextPuzzle}
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition transform hover:scale-105"
            >
                {currentPuzzleIndex < totalPuzzles - 1 ? 'Tiến tới câu đố tiếp theo' : 'Thoát khỏi phòng!'}
            </button>
        </div>
      )}
    </div>
  );
  
  switch (roomState) {
    case 'intro':
        return renderIntro();
    case 'outro':
        return renderOutro();
    case 'playing':
    default:
        return renderPlaying();
  }
};

export default EscapeRoomGame;