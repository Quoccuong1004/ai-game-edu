import React, { useState, useCallback, useEffect } from 'react';
import { GameState, type GameConfig, type GameData, GameGenre, type EscapeRoomData, type WordSearchData } from './types';
import GameCreationForm from './components/GameCreationForm';
import LoadingIndicator from './components/LoadingIndicator';
import GamePlayer from './components/GamePlayer';
import ResultsScreen from './components/ResultsScreen';
import { generateGameContent } from './services/geminiService';
import GameReviewScreen from './components/GameReviewScreen';

// Helper function to safely decode a Base64 string to a UTF-8 string
const base64ToUtf8 = (str: string): string => {
  try {
    // This reverses the trick from utf8ToBase64 by converting the decoded
    // "binary" string back to a percent-encoded string that decodeURIComponent can handle.
    return decodeURIComponent(atob(str).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
  } catch (e) {
    console.error("Lỗi giải mã Base64:", e);
    return '';
  }
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.FORM);
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [gameData, setGameData] = useState<GameData | null>(null);
  const [score, setScore] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<(string | null)[] | null>(null);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);

  useEffect(() => {
    const hash = window.location.hash.substring(1);
    if (hash) {
      try {
        const decodedString = base64ToUtf8(hash);
        if (!decodedString) {
          throw new Error("Giải mã dữ liệu game thất bại.");
        }

        const sharedGame = JSON.parse(decodedString);
        
        if (sharedGame.config && sharedGame.data) {
          setGameConfig(sharedGame.config);
          setGameData(sharedGame.data);
          setGameState(GameState.PLAYING);
          // Xóa hash để tránh tải lại game khi refresh
          window.history.pushState("", document.title, window.location.pathname + window.location.search);
        }
      } catch (e) {
        console.error("Không thể phân tích dữ liệu game từ URL:", e);
        setError("Link game không hợp lệ hoặc đã bị hỏng.");
        setGameState(GameState.FORM);
      }
    }
  }, []);

  const handleCreateGame = useCallback(async (config: GameConfig) => {
    setGameState(GameState.LOADING);
    setGameConfig(config);
    setError(null);
    try {
      const data = await generateGameContent(config);
      setGameData(data);
      setGameState(GameState.REVIEW);
    } catch (err) {
      console.error(err);
      setError(
        'Đã xảy ra lỗi khi tạo game. Vui lòng thử lại sau.'
      );
      setGameState(GameState.FORM);
    }
  }, []);

  const handleStartPlaying = useCallback(() => {
    setGameState(GameState.PLAYING);
  }, []);

  const handleGameEnd = useCallback((result: { score: number; userAnswers?: (string | null)[]; timeTaken?: number }) => {
    setScore(result.score);
    setUserAnswers(result.userAnswers || null);
    setTimeTaken(result.timeTaken ?? null);
    setGameState(GameState.RESULTS);
  }, []);

  const handleRestart = useCallback(() => {
    setGameState(GameState.FORM);
    setGameConfig(null);
    setGameData(null);
    setScore(0);
    setError(null);
    setUserAnswers(null);
    setTimeTaken(null);
  }, []);

  const handlePlayAgain = useCallback(() => {
    setScore(0);
    setUserAnswers(null);
    setTimeTaken(null);
    setGameState(GameState.PLAYING);
  }, []);


  const renderContent = () => {
    switch (gameState) {
      case GameState.LOADING:
        return <LoadingIndicator />;
      case GameState.REVIEW:
        if (!gameData || !gameConfig) {
           setError("Lỗi: Dữ liệu game không tồn tại.");
           setGameState(GameState.FORM);
           return null;
        }
        return (
          <GameReviewScreen
            gameData={gameData}
            gameConfig={gameConfig}
            onStart={handleStartPlaying}
            onRestart={handleRestart}
          />
        );
      case GameState.PLAYING:
        if (!gameData || !gameConfig) {
           // Nếu người dùng vào từ link mà chưa có data, có thể hiển thị loading hoặc form
           if (window.location.hash) {
             return <LoadingIndicator />;
           }
           setError("Lỗi: Dữ liệu game không tồn tại.");
           setGameState(GameState.FORM);
           return null;
        }
        return (
          <GamePlayer
            gameData={gameData}
            gameConfig={gameConfig}
            onGameEnd={handleGameEnd}
          />
        );
      case GameState.RESULTS:
         if (!gameConfig || !gameData) {
           setError("Lỗi: Cấu hình game không tồn tại.");
           setGameState(GameState.FORM);
           return null;
        }
        let totalScore = gameConfig.count;
        if (gameConfig.genre === GameGenre.QUIZ) {
          totalScore = 100;
        } else if (gameConfig.genre === GameGenre.ESCAPE_ROOM) {
          totalScore = (gameData as EscapeRoomData).puzzles.length;
        } else if (gameConfig.genre === GameGenre.JIGSAW) {
          totalScore = 1;
        } else if (gameConfig.genre === GameGenre.WORD_SEARCH) {
            totalScore = (gameData as WordSearchData).words.length;
        }
        
        return (
          <ResultsScreen
            score={score}
            total={totalScore}
            onRestart={handleRestart}
            onPlayAgain={handlePlayAgain}
            gameData={gameData}
            gameConfig={gameConfig}
            userAnswers={userAnswers}
            timeTaken={timeTaken}
          />
        );
      case GameState.FORM:
      default:
        return (
          <GameCreationForm onSubmit={handleCreateGame} error={error} />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 flex flex-col items-center justify-center p-4">
       <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-teal-400">
                Trình tạo game học tập AI
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
                Biến bất kỳ chủ đề nào thành một trò chơi thú vị!
            </p>
        </header>
        <main className="w-full animate-fadeIn" key={gameState}>
            {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;