
import React, { useState, useRef, useEffect } from 'react';
import { AppState, ImageAnalysisResult, HistoryItem } from './types';
import { analyzeImageContent, fileToGenerativePart, translateAudioReply } from './services/geminiService';
import ResultView from './components/ResultView';
import AudioRecorder from './components/AudioRecorder';
import ReplyView from './components/ReplyView';
import CustomTranslationInput from './components/CustomTranslationInput';
import HistoryView from './components/HistoryView';

const SUPPORTED_LANGUAGES = [
  'Polski',
  'English',
  'Deutsch',
  'Español',
  'Français',
  'Italiano',
  '한국어',
  'ไทย'
];

function App() {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ImageAnalysisResult | null>(null);
  const [replyTranslation, setReplyTranslation] = useState<string | null>(null);
  const [replyTranscription, setReplyTranscription] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<string>('English'); // Default to English for broader utility
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [currentContext, setCurrentContext] = useState<string>('');
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem('travel_helper_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Monitor Online Status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const addToHistory = (item: HistoryItem) => {
    const newHistory = [item, ...history];
    setHistory(newHistory);
    localStorage.setItem('travel_helper_history', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('travel_helper_history');
    setState(AppState.IDLE);
  };

  const performAnalysis = async (file: File, lang: string) => {
    if (!isOnline) {
      setErrorMsg("Brak internetu. Funkcja analizy obrazu wymaga połączenia.");
      setState(AppState.ERROR);
      return;
    }

    try {
      setState(AppState.ANALYZING);
      setErrorMsg(null);

      const base64Data = await fileToGenerativePart(file);
      const result = await analyzeImageContent(base64Data, file.type, lang);
      
      setAnalysisResult(result);
      setCurrentContext(result.description); // Set initial context from analysis
      setState(AppState.RESULTS);
      
      // We don't save to history immediately after analysis, only after a conversation/reply happens?
      // Or we could save the "Question" part. For now, following user request to link context+reply.
    } catch (err: any) {
      console.error(err);
      let message = "Nie udało się przeanalizować zdjęcia.";
      if (err instanceof Error) {
        message += ` ${err.message}`;
      } else if (err?.toString) {
         message += ` ${err.toString()}`;
      }
      setErrorMsg(message);
      setState(AppState.ERROR);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Show Preview
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setCurrentFile(file);
    
    // 2. Start Analysis
    await performAnalysis(file, targetLanguage);
  };

  const handleLanguageChange = async (newLang: string) => {
    setTargetLanguage(newLang);
    // If we already have a file and are in a state where analysis makes sense, re-analyze
    if (currentFile && (state === AppState.RESULTS || state === AppState.REPLY_SHOWN || state === AppState.ERROR)) {
      await performAnalysis(currentFile, newLang);
    }
  };

  const handleAudioRecorded = async (audioBlob: Blob) => {
    setState(AppState.TRANSLATING_REPLY);
    try {
      const base64Audio = await fileToGenerativePart(audioBlob);
      const mimeType = audioBlob.type || 'audio/webm';
      
      const result = await translateAudioReply(
        base64Audio, 
        mimeType, 
        analysisResult?.detectedLanguage || 'unknown',
        targetLanguage
      );
      
      setReplyTranslation(result.translation);
      setReplyTranscription(result.transcription);
      
      // Save to History
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        context: currentContext || 'Nieznany kontekst',
        replyTranscription: result.transcription,
        replyTranslation: result.translation,
        targetLanguage: targetLanguage,
        type: imagePreview ? 'image' : 'text'
      };
      addToHistory(newItem);

      setState(AppState.REPLY_SHOWN);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Błąd podczas tłumaczenia głosu.");
      // Go back to previous state if possible, else IDLE
      if (analysisResult) {
        setState(AppState.RESULTS);
      } else {
        setState(AppState.IDLE);
      }
    }
  };

  const resetApp = () => {
    setState(AppState.IDLE);
    setImagePreview(null);
    setAnalysisResult(null);
    setReplyTranslation(null);
    setReplyTranscription(null);
    setErrorMsg(null);
    setCurrentFile(null);
    setCurrentContext('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isLanguageSelectorVisible = state !== AppState.ANALYZING && state !== AppState.LISTENING && state !== AppState.TRANSLATING_REPLY;

  return (
    <div className="min-h-screen bg-orange-50 text-stone-700 font-sans selection:bg-rose-200 selection:text-rose-900">
      
      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-stone-800 text-white text-center py-1 text-xs font-bold tracking-wide">
          TRYB OFFLINE - Ograniczona funkcjonalność
        </div>
      )}

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-stone-100 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
          <div className="bg-gradient-to-br from-violet-400 to-rose-400 text-white p-2 rounded-xl shadow-md shadow-rose-100">
            <span className="material-icons-round text-xl block">travel_explore</span>
          </div>
          <h1 className="font-bold text-lg text-stone-700 tracking-tight hidden sm:block">Tłumacz Podróżnika</h1>
        </div>
        
        <div className="flex items-center gap-3">
          {/* History Button */}
          <button 
             onClick={() => setState(AppState.HISTORY)}
             className="p-2 text-stone-400 hover:text-violet-500 hover:bg-violet-50 rounded-full transition-colors"
             title="Historia"
          >
             <span className="material-icons-round">history</span>
          </button>

          {isLanguageSelectorVisible && (
            <div className="flex items-center bg-stone-100/50 rounded-xl px-3 py-2 border border-stone-200 hover:border-violet-200 transition-colors">
              <span className="material-icons-round text-stone-400 text-2xl mr-2">language</span>
              <select 
                value={targetLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-transparent text-base font-bold text-stone-600 outline-none cursor-pointer pr-1 appearance-none"
                aria-label="Wybierz język docelowy"
              >
                {SUPPORTED_LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              <span className="material-icons-round text-stone-400 text-sm ml-1">expand_more</span>
            </div>
          )}

          {state !== AppState.IDLE && state !== AppState.HISTORY && (
            <button onClick={resetApp} className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors" title="Zacznij od nowa">
              <span className="material-icons-round">refresh</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="p-4 max-w-3xl mx-auto min-h-[calc(100vh-64px)] flex flex-col">
        
        {/* Error State */}
        {state === AppState.ERROR && (
          <div className="bg-rose-50 border border-rose-100 text-rose-800 p-6 rounded-3xl mb-6 flex items-start gap-4 shadow-sm animate-fade-in-up">
             <div className="bg-rose-100 p-2 rounded-full text-rose-500">
                <span className="material-icons-round">error_outline</span>
             </div>
             <div className="flex-1">
               <p className="font-bold text-lg">Wystąpił błąd</p>
               <p className="text-stone-600 mt-1">{errorMsg}</p>
               <div className="mt-4 flex gap-4">
                 <button onClick={() => { if(currentFile) performAnalysis(currentFile, targetLanguage); else resetApp(); }} className="bg-rose-200 hover:bg-rose-300 text-rose-800 px-4 py-2 rounded-xl font-bold text-sm transition-colors">
                   Spróbuj ponownie
                 </button>
                 <button onClick={resetApp} className="text-rose-600 font-semibold text-sm hover:underline px-2">
                   Wróć do startu
                 </button>
               </div>
             </div>
          </div>
        )}

        {/* HISTORY State */}
        {state === AppState.HISTORY && (
           <HistoryView 
              history={history} 
              onClose={() => setState(analysisResult ? AppState.RESULTS : AppState.IDLE)} 
              onClear={clearHistory}
           />
        )}

        {/* IDLE State: Dashboard */}
        {state === AppState.IDLE && (
          <div className="flex-1 flex flex-col items-center space-y-8 animate-fade-in pb-12 pt-6">
            <div className="text-center space-y-2">
              <p className="text-violet-400 text-xs font-bold uppercase tracking-wider">Witaj Obieżyświecie</p>
              <h2 className="text-3xl font-extrabold text-stone-700 tracking-tight">Jak mogę pomóc?</h2>
              <p className="text-stone-400 max-w-xs mx-auto">
                Tłumaczenie na język: <span className="font-bold text-violet-500">{targetLanguage}</span>
              </p>
            </div>

            <div className="grid gap-6 w-full max-w-sm">
              {/* Photo Section */}
              <div className="space-y-3">
                <h2 className="text-violet-400 text-xs font-bold uppercase tracking-wider ml-1">Dodaj zdjęcie</h2>
                <div className="grid grid-cols-2 gap-4">
                  <label className={`cursor-pointer group relative col-span-1 ${!isOnline ? 'opacity-60 grayscale pointer-events-none' : ''}`}>
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      accept="image/*" 
                      capture="environment" 
                      onChange={handleFileSelect} 
                      className="hidden" 
                      disabled={!isOnline}
                    />
                    <div className="bg-gradient-to-br from-violet-400 to-violet-500 text-white rounded-3xl p-4 h-36 flex flex-col items-center justify-center gap-3 shadow-xl shadow-violet-200 transition-all active:scale-95 text-center">
                      <span className="material-icons-round text-3xl">camera_alt</span>
                      <span className="text-sm font-bold">Aparat</span>
                    </div>
                  </label>

                  <label className={`cursor-pointer group relative col-span-1 ${!isOnline ? 'opacity-60 grayscale pointer-events-none' : ''}`}>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileSelect} 
                      className="hidden" 
                      disabled={!isOnline}
                    />
                    <div className="bg-white border-2 border-stone-100 hover:border-violet-200 hover:bg-violet-50 text-stone-600 hover:text-violet-600 rounded-3xl p-4 h-36 flex flex-col items-center justify-center gap-3 transition-colors shadow-sm text-center">
                      <span className="material-icons-round text-3xl">photo_library</span>
                      <span className="text-sm font-bold">Galeria</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Custom Translation Input (Works offline for basics) */}
              <div className="border-t border-stone-200/50 pt-4">
                 <CustomTranslationInput 
                    targetLanguage={targetLanguage} 
                    onContextChange={setCurrentContext}
                    title="Własne pytanie"
                 />
              </div>

              {/* Listen Button */}
              <button 
                onClick={() => setState(AppState.LISTENING)}
                disabled={!isOnline}
                className={`bg-white border-2 border-stone-100 hover:border-rose-200 hover:bg-rose-50 text-stone-600 hover:text-rose-600 rounded-3xl p-5 flex items-center justify-center gap-4 transition-colors shadow-sm w-full ${!isOnline ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
              >
                 <div className="bg-rose-100 text-rose-500 p-2.5 rounded-full">
                    <span className="material-icons-round text-xl block">mic</span>
                 </div>
                 <span className="font-bold text-lg">{isOnline ? 'Słuchaj odpowiedzi' : 'Słuchanie niedostępne offline'}</span>
              </button>

            </div>
          </div>
        )}

        {/* ANALYZING State */}
        {state === AppState.ANALYZING && (
          <div className="flex-1 flex flex-col items-center justify-center space-y-6 animate-fade-in">
            <div className="relative">
              {imagePreview && (
                 <img src={imagePreview} alt="analyzing" className="w-40 h-40 object-cover rounded-[2rem] opacity-50 blur-sm shadow-inner" />
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-16 h-16 border-4 border-violet-400 border-t-transparent rounded-full animate-spin"></div>
              </div>
            </div>
            <div className="text-center">
              <p className="text-stone-700 font-bold text-xl">Analizuję obraz...</p>
              <p className="text-stone-400">Szukam kontekstu dla {targetLanguage}</p>
            </div>
          </div>
        )}

        {/* RESULTS State */}
        {state === AppState.RESULTS && analysisResult && imagePreview && (
          <ResultView 
            result={analysisResult} 
            imagePreview={imagePreview}
            onRecordReply={() => setState(AppState.LISTENING)}
            targetLanguage={targetLanguage}
            onContextChange={setCurrentContext}
          />
        )}

        {/* LISTENING State */}
        {state === AppState.LISTENING && (
          <AudioRecorder 
            onRecordingComplete={handleAudioRecorded}
            onCancel={() => setState(analysisResult ? AppState.RESULTS : AppState.IDLE)}
          />
        )}

        {/* TRANSLATING REPLY State */}
        {state === AppState.TRANSLATING_REPLY && (
           <div className="fixed inset-0 bg-orange-50/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-fade-in">
              <div className="w-20 h-20 border-4 border-rose-400 border-t-transparent rounded-full animate-spin mb-8"></div>
              <p className="text-stone-800 font-bold text-2xl">Tłumaczę odpowiedź...</p>
              <p className="text-stone-500 mt-2">Przetwarzanie głosu na język polski</p>
           </div>
        )}

        {/* REPLY SHOWN State */}
        {state === AppState.REPLY_SHOWN && replyTranslation && (
          <ReplyView 
            translation={replyTranslation}
            transcription={replyTranscription || ''}
            targetLanguage={targetLanguage}
            onReset={resetApp}
            onBack={() => setState(analysisResult ? AppState.RESULTS : AppState.IDLE)}
            onRetry={() => setState(AppState.LISTENING)}
          />
        )}

      </main>
    </div>
  );
}

export default App;
