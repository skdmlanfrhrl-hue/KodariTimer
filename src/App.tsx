import { useState, useEffect, useCallback, useRef } from 'react';
import TimerDisplay from './components/TimerDisplay';
import Controls from './components/Controls';
import { Coffee, Rocket, Plus, Minus, Settings2, Volume2, VolumeX, Music, X } from 'lucide-react';

type Mode = 'FOCUS' | 'BREAK';

function App() {
  // Durations are now stored in total seconds
  const [focusDuration, setFocusDuration] = useState(25 * 60);
  const [breakDuration, setBreakDuration] = useState(5 * 60);
  
  const [timeLeft, setTimeLeft] = useState(focusDuration);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<Mode>('FOCUS');
  const [isSoundOn, setIsSoundOn] = useState(true);

  // Custom Audio State
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  const playSound = useCallback(() => {
    if (!isSoundOn) return;

    if (customAudioUrl) {
      const audio = new Audio(customAudioUrl);
      audioRef.current = audio;
      audio.play().catch(e => console.error("Custom Audio Play Error:", e));
    } else {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5);

        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
      } catch (e) {
        console.error("Default Audio Play Error:", e);
      }
    }
  }, [isSoundOn, customAudioUrl]);

  const toggleSound = () => {
    const nextState = !isSoundOn;
    setIsSoundOn(nextState);
    if (!nextState) stopSound();
  };

  useEffect(() => {
    let timer: number | undefined;
    if (isRunning && timeLeft > 0) {
      timer = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      if (mode === 'FOCUS') {
        playSound();
        setMode('BREAK');
        setTimeLeft(breakDuration);
      } else {
        setMode('FOCUS');
        setTimeLeft(focusDuration);
        setIsRunning(false);
      }
    }
    return () => clearInterval(timer);
  }, [isRunning, timeLeft, mode, focusDuration, breakDuration, playSound]);

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  const handleReset = () => {
    setIsRunning(false);
    stopSound();
    setMode('FOCUS');
    setTimeLeft(focusDuration);
  };

  const handleSkip = () => {
    stopSound();
    if (mode === 'FOCUS') {
      setMode('BREAK');
      setTimeLeft(breakDuration);
    } else {
      setMode('FOCUS');
      setTimeLeft(focusDuration);
    }
    setIsRunning(false);
  };

  // Adjust time logic (amount in seconds)
  const adjustTime = useCallback((type: 'FOCUS' | 'BREAK', amount: number) => {
    if (type === 'FOCUS') {
      setFocusDuration(prev => {
        const newVal = Math.max(1, Math.min(99 * 60 + 59, prev + amount));
        if (mode === 'FOCUS') setTimeLeft(newVal);
        return newVal;
      });
    } else {
      setBreakDuration(prev => {
        const newVal = Math.max(1, Math.min(99 * 60 + 59, prev + amount));
        if (mode === 'BREAK') setTimeLeft(newVal);
        return newVal;
      });
    }
  }, [mode]);

  const adjustIntervalRef = useRef<number | null>(null);

  const startAdjust = (type: 'FOCUS' | 'BREAK', amount: number) => {
    if (isRunning) return;
    adjustTime(type, amount);
    adjustIntervalRef.current = window.setInterval(() => {
      adjustTime(type, amount);
    }, 150);
  };

  const stopAdjust = () => {
    if (adjustIntervalRef.current) {
      clearInterval(adjustIntervalRef.current);
      adjustIntervalRef.current = null;
    }
  };

  const handleManualInput = (type: 'FOCUS' | 'BREAK', field: 'MIN' | 'SEC', value: string) => {
    if (isRunning) return;
    const num = parseInt(value.replace(/\D/g, '')) || 0;
    
    if (type === 'FOCUS') {
      setFocusDuration(prev => {
        const currentM = Math.floor(prev / 60);
        const currentS = prev % 60;
        let newM = field === 'MIN' ? num : currentM;
        let newS = field === 'SEC' ? num : currentS;
        
        if (newM > 99) newM = 99;
        if (newS > 59) newS = 59;
        
        const newVal = Math.max(1, newM * 60 + newS);
        if (mode === 'FOCUS') setTimeLeft(newVal);
        return newVal;
      });
    } else {
      setBreakDuration(prev => {
        const currentM = Math.floor(prev / 60);
        const currentS = prev % 60;
        let newM = field === 'MIN' ? num : currentM;
        let newS = field === 'SEC' ? num : currentS;
        
        if (newM > 99) newM = 99;
        if (newS > 59) newS = 59;
        
        const newVal = Math.max(1, newM * 60 + newS);
        if (mode === 'BREAK') setTimeLeft(newVal);
        return newVal;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
      const url = URL.createObjectURL(file);
      setCustomAudioUrl(url);
      setCustomAudioName(file.name);
    }
  };

  const removeCustomAudio = () => {
    stopSound();
    if (customAudioUrl) URL.revokeObjectURL(customAudioUrl);
    setCustomAudioUrl(null);
    setCustomAudioName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Helper to render dual inputs
  const renderDurationInput = (type: 'FOCUS' | 'BREAK', durationInSeconds: number) => {
    const m = Math.floor(durationInSeconds / 60);
    const s = durationInSeconds % 60;

    return (
      <div className="flex items-center space-x-1" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <input 
          type="text"
          value={String(m).padStart(2, '0')}
          onChange={(e) => handleManualInput(type, 'MIN', e.target.value)}
          disabled={isRunning}
          className={`w-10 bg-transparent text-right text-white outline-none text-2xl font-bold ${isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10 rounded focus:bg-white/20'} transition-colors`}
        />
        <span className="text-white/50 text-xl font-bold pb-1">:</span>
        <input 
          type="text"
          value={String(s).padStart(2, '0')}
          onChange={(e) => handleManualInput(type, 'SEC', e.target.value)}
          disabled={isRunning}
          className={`w-10 bg-transparent text-left text-white outline-none text-2xl font-bold ${isRunning ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10 rounded focus:bg-white/20'} transition-colors`}
        />
      </div>
    );
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 select-none" style={{ WebkitAppRegion: 'drag' } as any}>
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="relative w-full max-w-md p-8 bg-white/10 backdrop-blur-2xl rounded-[40px] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] flex flex-col items-center space-y-7 transition-all duration-500">
        
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-2xl ${mode === 'FOCUS' ? 'bg-orange-500/20' : 'bg-emerald-500/20'}`}>
              {mode === 'FOCUS' ? (
                <Rocket className="text-orange-400" size={24} />
              ) : (
                <Coffee className="text-emerald-400" size={24} />
              )}
            </div>
            <span className={`text-lg font-bold tracking-tight ${mode === 'FOCUS' ? 'text-orange-100' : 'text-emerald-100'}`}>
              {mode === 'FOCUS' ? 'Focus Session' : 'Short Break'}
            </span>
          </div>
          
          <button 
            onClick={toggleSound}
            style={{ WebkitAppRegion: 'no-drag' } as any}
            className={`p-2 rounded-xl transition-colors ${isSoundOn ? 'bg-white/5 hover:bg-white/10 text-white/60' : 'bg-red-500/20 text-red-400'}`}
          >
            {isSoundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
        </div>

        <TimerDisplay 
          timeLeft={timeLeft} 
          mode={mode} 
          totalTime={(mode === 'FOCUS' ? focusDuration : breakDuration)} 
        />

        <Controls 
          isRunning={isRunning} 
          onStart={handleStart} 
          onPause={handlePause} 
          onReset={handleReset}
          onSkip={handleSkip}
        />

        <div className="w-full pt-6 border-t border-white/10 flex flex-col space-y-5">
          <div className="flex items-center justify-between text-white/60">
            <div className="flex items-center space-x-2">
              <Settings2 size={16} />
              <span className="text-xs font-semibold uppercase tracking-wider">Settings</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {/* Focus Setting */}
            <div className="bg-white/5 rounded-2xl p-3 flex flex-col items-center space-y-2 border border-white/5 transition-opacity">
              <span className="text-[10px] uppercase text-orange-200/50 font-bold">Focus (mm:ss)</span>
              <div className="flex items-center space-x-2">
                <button 
                  onMouseDown={() => startAdjust('FOCUS', -15)} 
                  onMouseUp={stopAdjust} 
                  onMouseLeave={stopAdjust}
                  onTouchStart={() => startAdjust('FOCUS', -15)}
                  onTouchEnd={stopAdjust}
                  style={{ WebkitAppRegion: 'no-drag' } as any}
                  className={`p-1 rounded-lg text-white/70 ${isRunning ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10'}`}
                >
                  <Minus size={14}/>
                </button>
                
                {renderDurationInput('FOCUS', focusDuration)}

                <button 
                  onMouseDown={() => startAdjust('FOCUS', 15)} 
                  onMouseUp={stopAdjust} 
                  onMouseLeave={stopAdjust}
                  onTouchStart={() => startAdjust('FOCUS', 15)}
                  onTouchEnd={stopAdjust}
                  style={{ WebkitAppRegion: 'no-drag' } as any}
                  className={`p-1 rounded-lg text-white/70 ${isRunning ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10'}`}
                >
                  <Plus size={14}/>
                </button>
              </div>
            </div>

            {/* Break Setting */}
            <div className="bg-white/5 rounded-2xl p-3 flex flex-col items-center space-y-2 border border-white/5 transition-opacity">
              <span className="text-[10px] uppercase text-emerald-200/50 font-bold">Break (mm:ss)</span>
              <div className="flex items-center space-x-2">
                <button 
                  onMouseDown={() => startAdjust('BREAK', -15)} 
                  onMouseUp={stopAdjust} 
                  onMouseLeave={stopAdjust}
                  onTouchStart={() => startAdjust('BREAK', -15)}
                  onTouchEnd={stopAdjust}
                  style={{ WebkitAppRegion: 'no-drag' } as any}
                  className={`p-1 rounded-lg text-white/70 ${isRunning ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10'}`}
                >
                  <Minus size={14}/>
                </button>
                
                {renderDurationInput('BREAK', breakDuration)}

                <button 
                  onMouseDown={() => startAdjust('BREAK', 15)} 
                  onMouseUp={stopAdjust} 
                  onMouseLeave={stopAdjust}
                  onTouchStart={() => startAdjust('BREAK', 15)}
                  onTouchEnd={stopAdjust}
                  style={{ WebkitAppRegion: 'no-drag' } as any}
                  className={`p-1 rounded-lg text-white/70 ${isRunning ? 'opacity-30 cursor-not-allowed' : 'hover:bg-white/10'}`}
                >
                  <Plus size={14}/>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-2xl p-4 flex flex-col space-y-3 border border-white/5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase text-white/40 font-bold tracking-widest">Alarm Sound</span>
              <button 
                onClick={() => fileInputRef.current?.click()}
                style={{ WebkitAppRegion: 'no-drag' } as any}
                className="flex items-center space-x-1 text-[10px] font-bold text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Music size={12} />
                <span>UPLOAD</span>
              </button>
            </div>
            
            <div className="flex items-center justify-between px-1">
              <span className="text-xs text-white/70 truncate max-w-[200px]">
                {customAudioName || 'Default "Ding" Sound'}
              </span>
              {customAudioName && (
                <button 
                  onClick={removeCustomAudio} 
                  style={{ WebkitAppRegion: 'no-drag' } as any}
                  className="text-white/40 hover:text-red-400 p-1"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="audio/*" className="hidden" />
          </div>
        </div>
        
        <p className="text-[9px] font-medium text-white/20 uppercase tracking-[0.4em]">
          Ready for your success
        </p>
      </div>
    </div>
  );
}

export default App;
