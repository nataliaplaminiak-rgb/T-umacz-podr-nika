
import { SuggestedQuestion, LANGUAGE_CODES } from '../types';

interface PhrasebookEntry {
  pl: string;
  translations: Record<string, { text: string; pronunciation: string }>;
}

const PHRASEBOOK: PhrasebookEntry[] = [
  {
    pl: 'cześć',
    translations: {
      'English': { text: 'Hello', pronunciation: 'he-lo' },
      'Deutsch': { text: 'Hallo', pronunciation: 'ha-lo' },
      'Español': { text: 'Hola', pronunciation: 'o-la' },
      'Français': { text: 'Bonjour', pronunciation: 'bon-zjur' },
      'Italiano': { text: 'Ciao', pronunciation: 'cza-o' },
      '한국어': { text: '안녕하세요', pronunciation: 'an-nyeong-ha-se-yo' },
      'ไทย': { text: 'สวัสดี', pronunciation: 'sa-wat-dee' }
    }
  },
  {
    pl: 'dziękuję',
    translations: {
      'English': { text: 'Thank you', pronunciation: 'fank ju' },
      'Deutsch': { text: 'Danke', pronunciation: 'dan-ke' },
      'Español': { text: 'Gracias', pronunciation: 'gra-thjas' },
      'Français': { text: 'Merci', pronunciation: 'mer-si' },
      'Italiano': { text: 'Grazie', pronunciation: 'gra-cje' },
      '한국어': { text: '감사합니다', pronunciation: 'gam-sa-ham-ni-da' },
      'ไทย': { text: 'ขอบคุณ', pronunciation: 'khop-khun' }
    }
  },
  {
    pl: 'ile to kosztuje',
    translations: {
      'English': { text: 'How much is it?', pronunciation: 'hau macz iz it' },
      'Deutsch': { text: 'Wie viel kostet das?', pronunciation: 'vi fil kos-tet das' },
      'Español': { text: '¿Cuánto cuesta?', pronunciation: 'kwan-to kwes-ta' },
      'Français': { text: 'Combien ça coûte ?', pronunciation: 'kom-bjen sa kut' },
      'Italiano': { text: 'Quanto costa?', pronunciation: 'kwan-to kos-ta' },
      '한국어': { text: '얼마입니까?', pronunciation: 'ol-ma-im-ni-kka' },
      'ไทย': { text: 'ราคาเท่าไหร่', pronunciation: 'ra-kha thao-rai' }
    }
  },
  {
    pl: 'gdzie jest toaleta',
    translations: {
      'English': { text: 'Where is the restroom?', pronunciation: 'wer iz de rest-rum' },
      'Deutsch': { text: 'Wo ist die Toilette?', pronunciation: 'vo ist di to-i-le-te' },
      'Español': { text: '¿Dónde está el baño?', pronunciation: 'don-de es-ta el ba-njo' },
      'Français': { text: 'Où sont les toilettes ?', pronunciation: 'u son le twa-let' },
      'Italiano': { text: 'Dov\'è il bagno?', pronunciation: 'do-ve il ba-njo' },
      '한국어': { text: '화장실이 어디에 있습니까?', pronunciation: 'hwa-jang-sil-i o-di-e is-sum-ni-kka' },
      'ไทย': { text: 'ห้องน้ำอยู่ที่ไหน', pronunciation: 'hong-nam yu tee-nai' }
    }
  },
  {
    pl: 'nie rozumiem',
    translations: {
      'English': { text: 'I don\'t understand', pronunciation: 'aj dont an-der-stend' },
      'Deutsch': { text: 'Ich verstehe nicht', pronunciation: 'iś fer-szte-he niśt' },
      'Español': { text: 'No entiendo', pronunciation: 'no en-tjen-do' },
      'Français': { text: 'Je ne comprends pas', pronunciation: 'że ne kom-pron pa' },
      'Italiano': { text: 'Non capisco', pronunciation: 'non ka-pis-ko' },
      '한국어': { text: '이해가 안 됩니다', pronunciation: 'i-he-ga an dem-ni-da' },
      'ไทย': { text: 'ฉันไม่เข้าใจ', pronunciation: 'chan mai khao-jai' }
    }
  },
  {
    pl: 'tak',
    translations: {
      'English': { text: 'Yes', pronunciation: 'jes' },
      'Deutsch': { text: 'Ja', pronunciation: 'ja' },
      'Español': { text: 'Sí', pronunciation: 'si' },
      'Français': { text: 'Oui', pronunciation: 'wi' },
      'Italiano': { text: 'Sì', pronunciation: 'si' },
      '한국어': { text: '네', pronunciation: 'ne' },
      'ไทย': { text: 'ใช่', pronunciation: 'chai' }
    }
  },
  {
    pl: 'nie',
    translations: {
      'English': { text: 'No', pronunciation: 'no' },
      'Deutsch': { text: 'Nein', pronunciation: 'najn' },
      'Español': { text: 'No', pronunciation: 'no' },
      'Français': { text: 'Non', pronunciation: 'non' },
      'Italiano': { text: 'No', pronunciation: 'no' },
      '한국어': { text: '아니요', pronunciation: 'a-ni-yo' },
      'ไทย': { text: 'ไม่', pronunciation: 'mai' }
    }
  }
];

export const getOfflineTranslation = (text: string, targetLanguage: string): SuggestedQuestion | null => {
  const normalizedInput = text.toLowerCase().trim();
  
  // Find exact match or partial match
  const entry = PHRASEBOOK.find(item => 
    normalizedInput.includes(item.pl.toLowerCase()) || item.pl.toLowerCase().includes(normalizedInput)
  );

  if (entry && entry.translations[targetLanguage]) {
    const translation = entry.translations[targetLanguage];
    return {
      text: translation.text,
      pronunciation: translation.pronunciation,
      translation: entry.pl // Return the full canonical Polish phrase
    };
  }

  return null;
};
