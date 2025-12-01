
import React from 'react';
import { HistoryItem } from '../types';

interface HistoryViewProps {
  history: HistoryItem[];
  onClose: () => void;
  onClear: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ history, onClose, onClear }) => {
  return (
    <div className="fixed inset-0 bg-orange-50/95 z-50 flex flex-col animate-fade-in backdrop-blur-sm">
      <div className="p-4 border-b border-stone-200 flex justify-between items-center bg-white/80 shadow-sm">
        <button onClick={onClose} className="p-2 text-stone-500 hover:bg-stone-100 rounded-full transition-colors">
          <span className="material-icons-round">arrow_back</span>
        </button>
        <h3 className="font-bold text-stone-700 text-lg">Historia rozmów</h3>
        <button onClick={onClear} className="p-2 text-rose-400 hover:bg-rose-50 rounded-full transition-colors" title="Wyczyść historię">
          <span className="material-icons-round">delete_outline</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-stone-400 space-y-4">
            <span className="material-icons-round text-6xl opacity-20">history</span>
            <p>Brak zapisanych rozmów</p>
          </div>
        ) : (
          history.map((item) => (
            <div key={item.id} className="bg-white/60 p-5 rounded-3xl border border-stone-100 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                 <span className="text-xs font-bold text-violet-400 uppercase tracking-wider bg-violet-50 px-2 py-1 rounded-lg">
                   {item.type === 'image' ? 'Obraz' : 'Pytanie'}
                 </span>
                 <span className="text-xs text-stone-400">
                    {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                 </span>
              </div>
              
              <p className="text-stone-800 font-bold text-lg leading-snug">
                {item.context}
              </p>

              {item.replyTranslation && (
                <div className="bg-teal-50/50 rounded-2xl p-3 border border-teal-100/50 mt-2">
                   <div className="flex items-center gap-2 mb-1">
                      <span className="material-icons-round text-teal-400 text-sm">record_voice_over</span>
                      <span className="text-xs font-bold text-teal-600">Odpowiedź</span>
                   </div>
                   <p className="text-stone-700 italic text-sm mb-1 opacity-80">"{item.replyTranscription}"</p>
                   <p className="text-stone-800 font-medium border-t border-teal-100 pt-1 mt-1">{item.replyTranslation}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryView;
