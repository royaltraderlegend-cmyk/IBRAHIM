import React from 'react';
import { AnalysisResult, FutureSignal } from '../types.ts';
import { ArrowDownIcon, ArrowUpIcon, ReasoningIcon, ResetIcon, SignalIcon, FutureIcon, DrawingIcon } from './Icons.tsx';

interface AnalysisViewProps {
  imageUrl: string;
  analysisResult: AnalysisResult;
  futureSignals: FutureSignal[];
  onReset: () => void;
}

const SignalCard: React.FC<{ result: AnalysisResult }> = ({ result }) => {
  const isCall = result.signal === 'CALL';
  const glowClass = isCall ? 'text-glow-green' : 'text-glow-red';
  const colorClass = isCall ? 'text-ai-green' : 'text-ai-red';
  const confidenceColor = result.confidence > 75 ? 'bg-ai-cyan' : result.confidence > 50 ? 'bg-yellow-400' : 'bg-ai-red';
  const Icon = isCall ? ArrowUpIcon : ArrowDownIcon;

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-gray-700 animate-fade-in">
      <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider flex items-center"><SignalIcon className="w-5 h-5 mr-2" />Immediate Signal</h2>
      
      <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0 sm:space-x-4">
        <div className={`flex items-center space-x-2 font-bold text-4xl md:text-5xl ${colorClass} ${glowClass}`}>
          <Icon className="w-8 h-8" />
          <span>{result.signal}</span>
        </div>
        <div className="w-full sm:w-auto text-right">
          <p className="text-3xl font-bold">{result.confidence.toFixed(1)}%</p>
          <p className="text-xs text-gray-400">Confidence</p>
        </div>
      </div>

      <div className="mt-4">
         <div className="w-full bg-gray-700 rounded-full h-2.5">
            <div className={`${confidenceColor} h-2.5 rounded-full`} style={{ width: `${result.confidence}%`, transition: 'width 0.5s ease-in-out' }}></div>
         </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-700">
        <h3 className="text-xs font-semibold text-gray-400 mb-2 flex items-center">
          <ReasoningIcon className="w-4 h-4 mr-2" />
          <DrawingIcon className="w-4 h-4 mr-2" />
          AI Reasoning
        </h3>
        <p className="text-sm text-gray-300 font-roboto-mono">{result.reasoning}</p>
      </div>
    </div>
  );
};


const AnalysisView: React.FC<AnalysisViewProps> = ({ imageUrl, analysisResult, futureSignals, onReset }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 w-full h-full p-2 animate-fade-in">
      {/* Left side: Image and Reset */}
      <div className="lg:col-span-3 flex flex-col items-center">
        <div className="relative w-full h-full min-h-[300px]">
          <img src={imageUrl} alt="Trading Chart" className="rounded-lg shadow-2xl w-full h-full object-contain" />
          <button 
            onClick={onReset} 
            className="absolute top-4 right-4 bg-gray-800/80 p-2 rounded-full text-gray-300 hover:bg-ai-cyan hover:text-white transition-all duration-200"
            title="Analyze New Chart"
          >
            <ResetIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
      
      {/* Right side: Analysis */}
      <div className="lg:col-span-2 flex flex-col space-y-6 text-white overflow-y-auto pr-2">
        {/* Main Signal */}
        <SignalCard result={analysisResult} />

        {/* Future Signals */}
        <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-gray-700 flex-grow animate-fade-in" style={{ animationDelay: '200ms' }}>
          <h2 className="text-sm font-semibold text-gray-400 mb-4 uppercase tracking-wider flex items-center"><FutureIcon className="w-5 h-5 mr-2" />Future Signals</h2>
          <div className="space-y-4">
            {futureSignals.map((signal, index) => (
              <div key={index} className="p-3 bg-gray-900/50 rounded-lg border border-transparent hover:border-ai-cyan/50 transition-colors">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-lg font-roboto-mono">{signal.time} <span className="text-xs text-gray-400">({signal.expiry})</span></p>
                    <p className={`font-semibold ${signal.direction === 'CALL' ? 'text-green-400' : 'text-red-400'}`}>{signal.direction}</p>
                  </div>
                  <div className="text-right">
                      <p className="font-bold text-lg">{signal.confidence.toFixed(1)}%</p>
                      <p className="text-xs text-gray-400">Confidence</p>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2 font-roboto-mono">{signal.reasoning}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;