
import React, { useState, useRef, useEffect } from 'react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  onCancel: () => void;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, onCancel }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    startRecording();
    return () => stopRecordingCleanup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        onRecordingComplete(blob);
        stopRecordingCleanup();
      };

      mediaRecorder.start();
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      onCancel();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const stopRecordingCleanup = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-900/80 z-50 flex flex-col items-center justify-center p-6 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm bg-orange-50 rounded-[2rem] p-8 text-center shadow-2xl space-y-8 animate-fade-in-up border-4 border-white">
        
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-stone-800">Słucham...</h3>
          <p className="text-stone-500">Poproś rozmówcę o odpowiedź.</p>
        </div>

        <div className="relative flex items-center justify-center py-6">
          <div className="absolute inset-0 bg-rose-400/20 rounded-full animate-ping"></div>
          <div className="absolute inset-2 bg-rose-400/40 rounded-full animate-pulse"></div>
          <div className="relative bg-rose-400 w-24 h-24 rounded-full flex items-center justify-center shadow-lg shadow-rose-200 text-white">
            <span className="material-icons-round text-5xl">mic</span>
          </div>
        </div>

        <div className="text-4xl font-mono text-stone-600 font-bold tracking-widest">
          00:{recordingTime.toString().padStart(2, '0')}
        </div>

        <div className="flex gap-4 w-full">
           <button 
            onClick={onCancel}
            className="flex-1 py-3 px-4 rounded-2xl border-2 border-stone-200 text-stone-600 font-bold hover:bg-stone-100 transition-colors"
          >
            Anuluj
          </button>
          <button 
            onClick={stopRecording}
            className="flex-1 py-3 px-4 rounded-2xl bg-violet-400 text-white font-bold shadow-lg shadow-violet-200 hover:bg-violet-500 transition-colors"
          >
            Tłumacz
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioRecorder;
