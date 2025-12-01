
import React from 'react';
import { ImageAnalysisResult, LANGUAGE_CODES } from '../types';
import CustomTranslationInput from './CustomTranslationInput';
import { QuestionCard } from './QuestionCard';

interface ResultViewProps {
  result: ImageAnalysisResult;
  onRecordReply: () => void;
  imagePreview: string;
  targetLanguage: string;
  onContextChange: (ctx: string) => void;
}

const ResultView: React.FC<ResultViewProps> = ({ result, onRecordReply, imagePreview, targetLanguage, onContextChange }) => {
  const showPolishTranslation = result.description.toLowerCase() !== result.descriptionPolish.toLowerCase();

  const speakDescription = () => {
    const utterance = new SpeechSynthesisUtterance(result.description);
    const langCode = LANGUAGE_CODES[targetLanguage] || 'en-US';
    utterance.lang = langCode;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 pb-28">
      {/* Image Preview */}
      <div className="relative h-56 w-full rounded-3xl overflow-hidden shadow-sm border-4 border-white">
        <img 
          src={imagePreview} 
          alt="Analyzed context" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent flex items-end p-5">
          <span className="text-white font-medium flex items-center gap-2 bg-black/20 backdrop-blur-md px-3 py-1 rounded-full text-xs border border-white/20">
            <span className="material-icons-round text-sm">translate</span>
            Język: {result.detectedLanguage}
          </span>
        </div>
      </div>

      {/* Description as Title */}
      <div className="bg-white/60 backdrop-blur-sm px-6 py-6 rounded-3xl shadow-sm border border-stone-100 text-center relative">
        <h2 className="text-violet-400 text-xs font-bold uppercase tracking-wider mb-3">Rozpoznano</h2>
        
        <div className="flex items-center justify-center gap-3">
          <p className="text-stone-800 text-3xl font-bold leading-tight capitalize">
            {result.description}
          </p>
          <button 
            onClick={speakDescription}
            className="w-10 h-10 rounded-full bg-violet-100 text-violet-500 flex items-center justify-center hover:bg-violet-200 transition-colors flex-shrink-0"
            title="Odsłuchaj"
          >
            <span className="material-icons-round text-xl">volume_up</span>
          </button>
        </div>
        
        {showPolishTranslation && (
          <p className="text-stone-500 text-lg font-medium leading-tight capitalize mt-2">
            ({result.descriptionPolish})
          </p>
        )}
      </div>

      {/* Questions */}
      <div className="space-y-3">
        <h2 className="text-stone-400 text-xs font-bold uppercase tracking-wider ml-1">Sugerowane pytania</h2>
        {result.questions.map((q, idx) => (
          <QuestionCard key={idx} question={q} targetLanguage={targetLanguage} />
        ))}
      </div>

      {/* Custom Question Input */}
      <CustomTranslationInput 
        targetLanguage={targetLanguage} 
        className="pt-2" 
        onContextChange={onContextChange}
      />

      {/* Action to Listen - Fixed Bottom */}
      <div className="fixed bottom-8 left-0 right-0 px-4 flex justify-center z-20 pointer-events-none">
        <button
          onClick={onRecordReply}
          disabled={!navigator.onLine}
          className={`pointer-events-auto bg-rose-400 hover:bg-rose-500 text-white font-bold py-4 px-8 rounded-full shadow-lg shadow-rose-200 flex items-center gap-3 transition-all active:scale-95 w-full max-w-sm justify-center ${!navigator.onLine ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
        >
          <span className="material-icons-round">mic</span>
          {navigator.onLine ? 'Słuchaj Odpowiedzi' : 'Offline'}
        </button>
      </div>
    </div>
  );
};

export default ResultView;
