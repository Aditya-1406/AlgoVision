import React from 'react';
import { Play, Pause, StepForward, StepBack, RotateCcw } from 'lucide-react';

export default function Controls({
  isPlaying,
  setIsPlaying,
  currentStep,
  totalSteps,
  setStep,
  onReset,
  playbackSpeed,
  setPlaybackSpeed
}) {
  return (
    <div className="flex items-center space-x-6 w-full max-w-3xl mx-auto glass-panel px-6 py-4 rounded-2xl">
      <div className="flex space-x-3">
        <button
          onClick={onReset}
          className="p-2 rounded-full hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
          title="Reset"
        >
          <RotateCcw size={20} />
        </button>
        <button
          onClick={() => { setIsPlaying(false); setStep(Math.max(0, currentStep - 1)); }}
          disabled={currentStep === 0}
          className="p-2 rounded-full hover:bg-slate-700/50 text-slate-400 hover:text-white disabled:opacity-50 transition-colors"
        >
          <StepBack size={20} />
        </button>
        
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-3 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 transition-all active:scale-95"
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
        </button>

        <button
          onClick={() => { setIsPlaying(false); setStep(Math.min(totalSteps - 1, currentStep + 1)); }}
          disabled={currentStep === totalSteps - 1 || totalSteps === 0}
          className="p-2 rounded-full hover:bg-slate-700/50 text-slate-400 hover:text-white disabled:opacity-50 transition-colors"
        >
          <StepForward size={20} />
        </button>
      </div>

      <div className="flex-1 flex items-center space-x-4">
        <span className="text-xs font-mono text-slate-400 w-12 text-right">
          {currentStep}/{Math.max(0, totalSteps - 1)}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0, totalSteps - 1)}
          value={currentStep}
          onChange={(e) => {
            setIsPlaying(false);
            setStep(parseInt(e.target.value, 10));
          }}
          className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
        />
      </div>

      <div className="flex items-center space-x-2">
        <span className="text-xs text-slate-400 font-bold uppercase">Speed</span>
        <select 
          value={playbackSpeed}
          onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
          className="bg-slate-800 border border-slate-600 text-slate-200 text-xs rounded px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value={0.25}>0.25x</option>
          <option value={0.5}>0.5x</option>
          <option value={1}>1.0x</option>
          <option value={2}>2.0x</option>
          <option value={4}>4.0x</option>
        </select>
      </div>
    </div>
  );
}
