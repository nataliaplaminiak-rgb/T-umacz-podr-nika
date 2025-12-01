
export interface SuggestedQuestion {
  text: string;          // Question in target language (e.g., Thai)
  pronunciation: string; // Phonetic transcription
  translation: string;   // Polish translation
}

export interface ImageAnalysisResult {
  description: string;
  descriptionPolish: string;
  detectedLanguage: string;
  questions: SuggestedQuestion[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  context: string; // The question asked or object analyzed
  replyTranscription?: string;
  replyTranslation?: string;
  targetLanguage: string;
  type: 'image' | 'text';
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  LISTENING = 'LISTENING',
  TRANSLATING_REPLY = 'TRANSLATING_REPLY',
  REPLY_SHOWN = 'REPLY_SHOWN',
  ERROR = 'ERROR',
  HISTORY = 'HISTORY'
}

export interface AudioRecording {
  blob: Blob;
  url: string;
}

export const LANGUAGE_CODES: Record<string, string> = {
  'Polski': 'pl-PL',
  'English': 'en-US',
  'Deutsch': 'de-DE',
  'Español': 'es-ES',
  'Français': 'fr-FR',
  'Italiano': 'it-IT',
  '한국어': 'ko-KR',
  'ไทย': 'th-TH'
};
