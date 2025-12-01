
import React, { useState } from 'react';
import { translateText } from '../services/geminiService';
import { getOfflineTranslation } from '../services/offlineService';
import { SuggestedQuestion } from '../types';
import { QuestionCard } from './QuestionCard';

interface Props {
  targetLanguage: string;
  className?: string;
  title?: string;
  onContextChange?: (context: string) => void;
}

const CustomTranslationInput: React.FC<Props> = ({ targetLanguage, className, title = "Własne pytanie", onContextChange }) => {
  const [customInput, setCustomInput] = useState('');
  const [customResult, setCustomResult] = useState<SuggestedQuestion | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCustomTranslate = async () => {
    if (!customInput.trim()) return;
    setIsTranslating(true);
    setCustomResult(null);
    setErrorMsg(null);
    
    // Notify parent about the context immediately
    if (onContextChange) onContextChange(customInput);

    // Check Offline Status
    if (!navigator.onLine) {
      const offlineResult = getOfflineTranslation(customInput, targetLanguage);
      setIsTranslating(false);
      
      if (offlineResult) {
        setCustomResult(offlineResult);
      } else {
        setErrorMsg("Jesteś offline. Spróbuj podstawowych zwrotów (np. 'cześć', 'dziękuję', 'ile to kosztuje').");
      }
      return;
    }

    // Online Mode
    try {
      const translation = await translateText(customInput, targetLanguage);
      setCustomResult(translation);
    } catch (e) {
      console.error(e);
      setErrorMsg("Błąd tłumaczenia.");
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {title && <h2 className="text-violet-400 text-xs font-bold uppercase tracking-wider ml-1">{title}</h2>}
      <div className="bg-white/60 backdrop-blur-sm p-4 rounded-3xl shadow-sm border border-stone-100 space-y-3">
        <div className="relative">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Wpisz pytanie po polsku..."
            className="w-full bg-stone-50 border border-stone-200 text-stone-700 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-300 focus:border-transparent transition-all placeholder:text-stone-400"
            onKeyDown={(e) => e.key === 'Enter' && handleCustomTranslate()}
          />
           {customInput && (
              <button 
                onClick={() => setCustomInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                <span className="material-icons-round text-sm">close</span>
              </button>
            )}
        </div>
        
        {errorMsg && (
          <p className="text-xs text-rose-400 font-medium px-1">{errorMsg}</p>
        )}
        
        {!customResult && !isTranslating && (
           <button 
            onClick={handleCustomTranslate}
            disabled={!customInput.trim()}
            className="w-full bg-violet-400 text-white font-bold py-3 rounded-2xl hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm shadow-violet-200"
          >
            Przetłumacz
          </button>
        )}

        {isTranslating && (
           <div className="flex justify-center py-4">
              <div className="w-6 h-6 border-2 border-violet-400 border-t-transparent rounded-full animate-spin"></div>
           </div>
        )}

        {customResult && (
           <div className="animate-fade-in pt-2">
              <QuestionCard question={customResult} targetLanguage={targetLanguage} isCustom />
              <button 
                 onClick={() => { setCustomResult(null); setCustomInput(''); setErrorMsg(null); }}
                 className="w-full mt-3 text-sm text-stone-500 hover:text-violet-600 font-medium"
              >
                 Wpisz inne
              </button>
           </div>
        )}
      </div>
    </div>
  );
};

export default CustomTranslationInput;
