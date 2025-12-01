
import React from 'react';

interface ReplyViewProps {
  translation: string;
  transcription: string;
  targetLanguage: string;
  onReset: () => void;
  onBack: () => void;
  onRetry: () => void;
}

const ReplyView: React.FC<ReplyViewProps> = ({ translation, transcription, targetLanguage, onReset, onBack, onRetry }) => {
  return (
    <div className="fixed inset-0 bg-orange-50 z-50 flex flex-col animate-fade-in">
       <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-white/60 backdrop-blur-md shadow-sm">
         <button onClick={onBack} className="p-2 text-stone-500 hover:bg-stone-100 rounded-full transition-colors">
            <span className="material-icons-round">arrow_back</span>
         </button>
         <h3 className="font-bold text-stone-700">Tłumaczenie</h3>
         <div className="w-10"></div> {/* Spacer for balance */}
       </div>

       <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center space-y-8">
          <div className="w-24 h-24 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
            <span className="material-icons-round text-5xl">record_voice_over</span>
          </div>
          
          <div className="space-y-6 max-w-md w-full">
            {/* Original Transcription */}
            <div className="animate-fade-in-up">
              <p className="text-xs text-stone-400 uppercase tracking-widest font-bold mb-2">
                Oryginał ({targetLanguage})
              </p>
              <div className="bg-white/50 p-4 rounded-3xl border border-stone-100">
                <p className="text-lg text-stone-600 font-medium italic leading-relaxed">
                  "{transcription}"
                </p>
              </div>
            </div>

            {/* Polish Translation */}
            <div className="animate-fade-in-up delay-100">
              <p className="text-xs text-rose-400 uppercase tracking-widest font-bold mb-2">
                Polski
              </p>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <p className="text-3xl font-bold text-stone-800 leading-snug">
                  "{translation}"
                </p>
              </div>
            </div>
          </div>
       </div>

       <div className="p-6 bg-white/60 backdrop-blur-sm space-y-3">
         <button 
            onClick={onRetry}
            className="w-full bg-rose-400 text-white font-bold py-4 rounded-2xl shadow-lg shadow-rose-200 hover:bg-rose-500 transition-transform active:scale-95 flex items-center justify-center gap-2"
         >
           <span className="material-icons-round">mic</span>
           Nagraj ponownie
         </button>
         
         <button 
            onClick={onReset}
            className="w-full bg-white text-stone-600 font-bold py-4 rounded-2xl border-2 border-stone-100 hover:bg-stone-50 transition-colors"
         >
           Nowe Zdjęcie
         </button>
       </div>
    </div>
  );
};

export default ReplyView;
