
import React from 'react';
import { SuggestedQuestion, LANGUAGE_CODES } from '../types';

export const QuestionCard: React.FC<{ question: SuggestedQuestion; targetLanguage: string; isCustom?: boolean }> = ({ question, targetLanguage, isCustom }) => {
  const speak = (e: React.MouseEvent) => {
    e.stopPropagation();
    const utterance = new SpeechSynthesisUtterance(question.text);
    const langCode = LANGUAGE_CODES[targetLanguage] || 'en-US';
    utterance.lang = langCode;
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div 
      className={`p-5 rounded-3xl shadow-sm border transition-colors ${isCustom 
        ? 'bg-indigo-50/50 border-indigo-100' 
        : 'bg-white/70 border-stone-100 hover:bg-white'}`}
    >
      <div className="flex justify-between items-start gap-4">
        <div className="space-y-1 flex-1">
          {/* Main Question (Target Language) */}
          <p className="text-violet-600 font-bold text-lg leading-snug">
            {question.text}
          </p>
          
          {/* Pronunciation */}
          <p className="text-stone-500 text-sm font-serif italic">
            /{question.pronunciation}/
          </p>
          
          {/* Polish Translation (Small) */}
          <p className="text-stone-400 text-xs font-medium pt-2 border-t border-stone-100 mt-2">
            {question.translation}
          </p>
        </div>

        <button 
          onClick={speak}
          className="flex-shrink-0 w-10 h-10 rounded-full bg-violet-100 text-violet-500 flex items-center justify-center hover:bg-violet-200 transition-colors"
        >
           <span className="material-icons-round text-xl">volume_up</span>
        </button>
      </div>
    </div>
  );
};
