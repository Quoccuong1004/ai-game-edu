import React, { useState, useEffect, useCallback } from 'react';
import type { QuizData, GameConfig } from '../../types';

interface QuizGameProps {
  data: QuizData;
  gameConfig: GameConfig;
  onGameEnd: (result: { score: number; userAnswers: (string | null)[] }) => void;
}

const QuizGame: React.FC<QuizGameProps> = ({ data, gameConfig, onGameEnd }) => {
  const { timeLimit } = gameConfig;
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [userAnswers, setUserAnswers] = useState<(string | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(timeLimit);

  const currentQuestion = data.questions[currentQuestionIndex];
  const maxPointsPerQuestion = 100 / data.questions.length;

  const handleNext = useCallback(() => {
    const newAnswers = [...userAnswers, selectedAnswer];
    setUserAnswers(newAnswers);

    if (currentQuestionIndex < data.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      onGameEnd({ score: Math.round(score), userAnswers: newAnswers });
    }
  }, [userAnswers, selectedAnswer, currentQuestionIndex, data.questions.length, onGameEnd, score]);

  // Timer reset effect
  useEffect(() => {
    if (timeLimit > 0) {
      setTimeLeft(timeLimit);
    }
  }, [currentQuestionIndex, timeLimit]);

  // Countdown effect
  useEffect(() => {
    if (!timeLimit || isAnswered) {
      return;
    }

    if (timeLeft <= 0) {
      setIsAnswered(true); // Lock options and show correct answer
      const timeoutId = setTimeout(() => {
        handleNext();
      }, 2000); // Wait 2s before moving to the next question
      return () => clearTimeout(timeoutId);
    }

    const intervalId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [timeLeft, isAnswered, timeLimit, handleNext]);


  const handleAnswerClick = (option: string) => {
    if (isAnswered) return;

    setIsAnswered(true);
    setSelectedAnswer(option);

    if (option === currentQuestion.correctAnswer) {
      const timeTaken = timeLimit > 0 ? timeLimit - timeLeft : 0;
      // Penalty: 2% of max points per second.
      const penaltyPercentage = timeTaken * 0.02;
      // Score cannot be less than 0.
      const pointsAwarded = Math.max(0, maxPointsPerQuestion * (1 - penaltyPercentage));
      setScore(score + pointsAwarded);
    }
  };
  
  const getButtonClass = (option: string) => {
    if (!isAnswered) {
        return "bg-slate-100 dark:bg-slate-700 hover:bg-blue-100 dark:hover:bg-slate-600";
    }
    if (option === currentQuestion.correctAnswer) {
        return "bg-green-500 text-white";
    }
    if (option === selectedAnswer && option !== currentQuestion.correctAnswer) {
        return "bg-red-500 text-white";
    }
    return "bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400";
  }

  return (
    <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-slate-500 dark:text-slate-400">
          Câu hỏi {currentQuestionIndex + 1} / {data.questions.length}
        </div>
        <div className="text-sm font-bold text-blue-600 dark:text-blue-400">Điểm: {Math.round(score)}</div>
      </div>
      
      {/* Question Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mb-2">
        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${((currentQuestionIndex + 1) / data.questions.length) * 100}%` }}></div>
      </div>
      
      {/* Timer Progress Bar */}
      {timeLimit > 0 && (
         <div className="mb-6">
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5">
              <div 
                className="bg-yellow-400 h-1.5 rounded-full transition-all duration-1000 ease-linear" 
                style={{ width: `${(timeLeft / timeLimit) * 100}%` }}>
              </div>
            </div>
            <p className="text-right text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
              {timeLeft}s
            </p>
        </div>
      )}

      <div key={currentQuestionIndex} className="animate-fadeIn">
        <h2 className="text-xl md:text-2xl font-semibold mb-6 text-slate-800 dark:text-slate-200 min-h-[6rem] flex items-center">{currentQuestion.question}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswerClick(option)}
              disabled={isAnswered}
              className={`w-full p-4 rounded-lg text-left font-medium transition-all duration-300 ${getButtonClass(option)} disabled:cursor-not-allowed`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 text-right h-12 flex justify-end items-center">
        <button
          onClick={handleNext}
          className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-all duration-300 transform ${isAnswered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
        >
          {currentQuestionIndex < data.questions.length - 1 ? 'Câu tiếp' : 'Hoàn thành'}
        </button>
      </div>
    </div>
  );
};

export default QuizGame;