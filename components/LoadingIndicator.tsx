
import React from 'react';

const LoadingIndicator: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
      <div className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full animate-spin mb-4"></div>
      <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-300">AI đang sáng tạo...</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2">Vui lòng chờ một lát, game của bạn đang được tạo!</p>
    </div>
  );
};

export default LoadingIndicator;
