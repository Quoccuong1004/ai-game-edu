import React, { useState, useRef } from 'react';
import type { GameConfig } from '../types';
import { GameGenre } from '../types';
import { GAME_GENRES } from '../constants';

interface GameCreationFormProps {
  onSubmit: (config: GameConfig) => void;
  error: string | null;
}

const GameCreationForm: React.FC<GameCreationFormProps> = ({ onSubmit, error }) => {
  const [topic, setTopic] = useState('');
  const [genre, setGenre] = useState<GameGenre>(GameGenre.QUIZ);
  const [level, setLevel] = useState('Học sinh tiểu học');
  const [count, setCount] = useState(5);
  const [knowledgeBaseText, setKnowledgeBaseText] = useState('');
  const [knowledgeBaseFile, setKnowledgeBaseFile] = useState<File | null>(null);
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [timeLimit, setTimeLimit] = useState(30);
  const [escapeRoomTimeLimit, setEscapeRoomTimeLimit] = useState(5); // in minutes
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setKnowledgeBaseText(e.target.value);
    if (knowledgeBaseFile) {
        setKnowledgeBaseFile(null);
        if(fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          // Add validation for file size or type if needed
          setKnowledgeBaseFile(file);
          setKnowledgeBaseText(''); // Clear text area
      }
  };

  const handleClearFile = () => {
      setKnowledgeBaseFile(null);
      if(fileInputRef.current) fileInputRef.current.value = "";
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      alert('Vui lòng nhập chủ đề cho game.');
      return;
    }
    
    let finalTimeLimit = 0;
    if (timerEnabled) {
      if (genre === GameGenre.QUIZ) {
        finalTimeLimit = timeLimit;
      } else if (genre === GameGenre.ESCAPE_ROOM) {
        finalTimeLimit = escapeRoomTimeLimit * 60; // Convert minutes to seconds
      }
    }
    
    const finalCount = genre === GameGenre.JIGSAW ? parseInt(String(count)) : count;

    onSubmit({ 
      topic, 
      genre, 
      level, 
      count: finalCount, 
      knowledgeBaseText,
      knowledgeBaseFile: knowledgeBaseFile ?? undefined,
      timeLimit: finalTimeLimit,
    });
  };
  
  const handleGenreChange = (newGenre: GameGenre) => {
    setGenre(newGenre);
    if (newGenre === GameGenre.JIGSAW) {
        setCount(3); // Default to 3x3 grid
    } else if (newGenre === GameGenre.WORD_SEARCH) {
        setCount(10); // Default to 10 words
    } else {
        setCount(5); // Default to 5 items for other games
    }
  }

  const getCountLabel = () => {
    switch(genre) {
        case GameGenre.QUIZ: return 'Số lượng câu hỏi';
        case GameGenre.MATCHING:
        case GameGenre.DRAG_AND_DROP_MATCHING:
        case GameGenre.FLASHCARDS:
            return 'Số lượng cặp';
        case GameGenre.ESCAPE_ROOM: return 'Số lượng câu đố';
        case GameGenre.WORD_SEARCH: return 'Số lượng từ';
        default: return 'Số lượng';
    }
  };
  
  const timerLabel = genre === GameGenre.QUIZ ? 'Giới hạn thời gian mỗi câu' : 'Giới hạn thời gian toàn bộ game';

  return (
     <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 w-full">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
          <strong className="font-bold">Lỗi! </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="genre" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Thể loại
            </label>
            <select
              id="genre"
              value={genre}
              onChange={(e) => handleGenreChange(e.target.value as GameGenre)}
              className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            >
              {GAME_GENRES.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="level" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Trình độ / Phong cách
            </label>
            <input
              type="text"
              id="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              placeholder={genre === GameGenre.JIGSAW ? 'Ví dụ: hoạt hình, nghệ thuật' : ''}
              className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="topic" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Chủ đề Game
          </label>
          <input
            type="text"
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ví dụ: Lịch sử Việt Nam, Hệ Mặt Trời"
            className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
            required
          />
        </div>
        
        {genre !== GameGenre.JIGSAW && (
          <div>
            <label htmlFor="knowledgeBase" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Kho nội dung (Tùy chọn)
            </label>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Dán văn bản VÀO ĐÂY hoặc tải lên một file (.pdf, .docx, .txt).
            </p>
            <div className="relative">
              <textarea
                id="knowledgeBase"
                value={knowledgeBaseText}
                onChange={handleTextChange}
                placeholder="Dán văn bản vào đây, hoặc tải file lên..."
                className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition h-28 resize-y"
              />
              <input
                type="file"
                id="file-upload"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                className="hidden"
              />
              <label htmlFor="file-upload" className="absolute bottom-3 right-3 bg-slate-500 hover:bg-slate-600 text-white text-xs font-bold py-1.5 px-3 rounded-full cursor-pointer transition">
                Tải file lên
              </label>
            </div>
            {knowledgeBaseFile && (
              <div className="mt-2 flex items-center justify-between bg-slate-100 dark:bg-slate-700 p-2 rounded-md border border-slate-200 dark:border-slate-600">
                <span className="text-sm text-slate-600 dark:text-slate-300 truncate pl-2">
                  {knowledgeBaseFile.name}
                </span>
                <button onClick={handleClearFile} type="button" className="text-red-500 hover:text-red-700 ml-2 text-xl font-bold leading-none pr-1">&times;</button>
              </div>
            )}
          </div>
        )}
        
        {genre === GameGenre.JIGSAW ? (
            <div>
                 <label htmlFor="difficulty" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Độ khó
                 </label>
                 <select
                    id="difficulty"
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                 >
                    <option value="3">Dễ (9 mảnh)</option>
                    <option value="4">Trung bình (16 mảnh)</option>
                    <option value="5">Khó (25 mảnh)</option>
                 </select>
            </div>
        ) : (
             <div>
                <label htmlFor="count" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {getCountLabel()}
                </label>
                <input
                  type="number"
                  id="count"
                  min={genre === GameGenre.WORD_SEARCH ? "5" : "3"}
                  max={genre === GameGenre.WORD_SEARCH ? "20" : "10"}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                />
            </div>
        )}

        {(genre === GameGenre.QUIZ || genre === GameGenre.ESCAPE_ROOM) && (
          <div className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
             <div className="flex items-center justify-between">
                <label htmlFor="timerEnabled" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {timerLabel}
                </label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" id="timerEnabled" className="sr-only peer" checked={timerEnabled} onChange={() => setTimerEnabled(!timerEnabled)} />
                  <div className="w-11 h-6 bg-slate-200 dark:bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
            </div>
            {timerEnabled && genre === GameGenre.QUIZ && (
               <div className="mt-4">
                  <label htmlFor="timeLimit" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Thời gian (giây)
                  </label>
                  <input
                    type="number"
                    id="timeLimit"
                    min="10"
                    max="60"
                    step="5"
                    value={timeLimit}
                    onChange={(e) => setTimeLimit(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                  />
               </div>
            )}
            {timerEnabled && genre === GameGenre.ESCAPE_ROOM && (
               <div className="mt-4">
                  <label htmlFor="escapeRoomTimeLimit" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Thời gian (phút)
                  </label>
                  <input
                    type="number"
                    id="escapeRoomTimeLimit"
                    min="2"
                    max="15"
                    step="1"
                    value={escapeRoomTimeLimit}
                    onChange={(e) => setEscapeRoomTimeLimit(Number(e.target.value))}
                    className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                  />
               </div>
            )}
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-slate-900 transition-transform transform hover:scale-105"
        >
          Tạo Game
        </button>
      </form>
    </div>
  );
};

export default GameCreationForm;