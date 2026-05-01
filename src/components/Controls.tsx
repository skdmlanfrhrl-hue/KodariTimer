import React from 'react';
import { Play, Pause, Square, SkipForward } from 'lucide-react';

interface ControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
}

const Controls: React.FC<ControlsProps> = ({ isRunning, onStart, onPause, onReset, onSkip }) => {
  return (
    <div className="flex items-center space-x-6" style={{ WebkitAppRegion: 'no-drag' } as any}>
      <button 
        onClick={onReset}
        className="p-4 rounded-full bg-slate-700 hover:bg-slate-600 transition-transform transform hover:scale-110 shadow-lg text-white"
        aria-label="Reset"
      >
        <Square size={24} className="fill-current" />
      </button>

      {isRunning ? (
        <button 
          onClick={onPause}
          className="p-6 rounded-full bg-brand-focus hover:bg-red-400 transition-transform transform hover:scale-110 shadow-[0_0_20px_rgba(255,113,113,0.5)] text-white"
          aria-label="Pause"
        >
          <Pause size={32} className="fill-current" />
        </button>
      ) : (
        <button 
          onClick={onStart}
          className="p-6 rounded-full bg-brand-break hover:bg-green-400 transition-transform transform hover:scale-110 shadow-[0_0_20px_rgba(74,222,128,0.5)] text-white pl-7"
          aria-label="Start"
        >
          <Play size={32} className="fill-current" />
        </button>
      )}

      <button 
        onClick={onSkip}
        className="p-4 rounded-full bg-slate-700 hover:bg-slate-600 transition-transform transform hover:scale-110 shadow-lg text-white"
        aria-label="Skip"
      >
        <SkipForward size={24} />
      </button>
    </div>
  );
};

export default Controls;
