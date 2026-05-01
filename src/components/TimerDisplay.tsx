import React from 'react';

interface TimerDisplayProps {
  timeLeft: number;
  mode: 'FOCUS' | 'BREAK';
  totalTime: number;
}

const TimerDisplay: React.FC<TimerDisplayProps> = ({ timeLeft, mode, totalTime }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  
  // Progress calculation based on totalTime
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  const accentColor = mode === 'FOCUS' ? '#f97316' : '#10b981'; // orange-500, emerald-500

  return (
    <div className="relative flex items-center justify-center w-64 h-64">
      {/* Static outer ring */}
      <div className="absolute inset-0 rounded-full border-[10px] border-white/5"></div>
      
      {/* SVG Progress Ring */}
      <svg className="absolute inset-0 w-full h-full -rotate-90">
        <circle
          cx="128"
          cy="128"
          r="118"
          fill="transparent"
          stroke={accentColor}
          strokeWidth="10"
          strokeDasharray="741.42"
          strokeDashoffset={741.42 - (741.42 * progress) / 100}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-linear opacity-80"
        />
      </svg>

      {/* Inner Glow */}
      <div className={`absolute inset-5 rounded-full bg-gradient-to-br from-white/10 to-transparent backdrop-blur-sm border border-white/10 shadow-inner flex flex-col items-center justify-center`}>
        <span className="text-6xl font-light tracking-tighter text-white drop-shadow-lg">
          {formattedTime}
        </span>
      </div>
    </div>
  );
};

export default TimerDisplay;
