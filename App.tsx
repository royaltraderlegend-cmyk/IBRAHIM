import React, { useState, useEffect } from 'react';
// Fix: Added full implementation for the main App component and corrected import paths.
import UploadView from './components/UploadView.tsx';
import AnalysisView from './components/AnalysisView.tsx';
import { VIEWS } from './constants.ts';
import { View, AnalysisResult, FutureSignal } from './types.ts';
import { analyzeChart } from './services/geminiService.ts';

const loadingMessages = [
  "Initializing AI Pro Engine...",
  "Reading market structure...",
  "Analyzing geometric patterns & drawings...",
  "Analyzing candlestick patterns...",
  "Detecting support & resistance...",
  "Checking for confluence...",
  "Synthesizing signal..."
];

function App() {
  const [view, setView] = useState<View>(VIEWS.UPLOAD);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [futureSignals, setFutureSignals] = useState<FutureSignal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>(loadingMessages[0]);

  useEffect(() => {
    let intervalId: number;
    if (isLoading) {
      let index = 0;
      setLoadingMessage(loadingMessages[index]); 
      intervalId = window.setInterval(() => {
        index = (index + 1) % loadingMessages.length;
        setLoadingMessage(loadingMessages[index]);
      }, 2000); 
    }
    return () => clearInterval(intervalId);
  }, [isLoading]);

  const handleImageUpload = async (file: File) => {
    setView(VIEWS.ANALYSIS);
    setIsLoading(true);
    setError(null);
    setImageUrl(URL.createObjectURL(file));

    try {
      const result = await analyzeChart(file);
      setAnalysisResult(result.analysisResult);
      setFutureSignals(result.futureSignals);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      setTimeout(() => {
        handleReset();
      }, 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setView(VIEWS.UPLOAD);
    setImageUrl(null);
    setAnalysisResult(null);
    setFutureSignals([]);
    setError(null);
    setIsLoading(false);
  };

  const renderContent = () => {
    if (view === VIEWS.UPLOAD) {
      return <UploadView onImageUpload={handleImageUpload} />;
    }
    
    if (view === VIEWS.ANALYSIS) {
      if (error) {
        return (
          <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in text-red-400">
            <h2 className="text-xl font-bold">Analysis Failed</h2>
            <p className="mt-2 max-w-md">{error}</p>
            <p className="mt-4 text-sm text-gray-400">Returning to upload screen...</p>
          </div>
        );
      }
      
      if (isLoading || !analysisResult || !imageUrl) {
        return (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-ai-cyan mb-4"></div>
            <h2 className="text-xl font-bold text-white animate-pulse">AI Analyzing Chart...</h2>
            <p className="text-gray-400 mt-2 transition-all duration-500">{loadingMessage}</p>
          </div>
        );
      }

      return (
        <AnalysisView 
          imageUrl={imageUrl}
          analysisResult={analysisResult}
          futureSignals={futureSignals}
          onReset={handleReset}
        />
      );
    }
  };

  return (
    <main className="bg-ai-dark text-white min-h-screen flex flex-col items-center justify-center p-4 font-inter relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-ai-dark via-ai-dark to-ai-blue animate-bg-pan z-0"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,242,254,0.3),rgba(255,255,255,0))] animate-aurora-glow opacity-30 z-0"></div>

       <div className="w-full max-w-7xl h-[90vh] bg-black/30 rounded-2xl shadow-2xl backdrop-blur-xl border border-white/10 flex flex-col p-4 z-10">
        <header className="flex-shrink-0 text-center mb-4">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-ai-cyan to-fuchsia-500 text-transparent bg-clip-text">
              RT | AI Pro
            </h1>
            <p className="text-gray-400 text-sm">Upload a chart for instant AI-powered binary trading signals</p>
        </header>
        <div className="flex-grow overflow-y-auto overflow-x-hidden p-1">
            {renderContent()}
        </div>
       </div>
    </main>
  );
}

export default App;