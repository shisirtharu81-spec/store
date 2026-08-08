import { useStore } from '../store/useStore';

export const translations: Record<string, Record<string, string>> = {
  english: {
    'nav.home': 'Home',
    'nav.shop': 'Shop',
    'nav.rules': 'Rules',
    'nav.vote': 'Vote',
    'nav.ranking': 'Ranking',
    'nav.howToPlay': 'How To Play',
    'nav.other': 'Other',
    'nav.staff': 'Staff',
    'nav.support': 'Support',
    'nav.discord': 'Discord',
    
    'home.newSeason': 'NEW SEASON RELEASED',
    'home.welcome': 'WELCOME TO',
    'home.desc': 'Dive into the most immersive dark fantasy Minecraft experience. Custom enchantments, epic boss fights, and a thriving player economy await you.',
    'home.playNow': 'PLAY NOW',
    'home.online': 'Join {count} players online',
    
    'stats.players': 'Total Players',
    'stats.uptime': 'Uptime',
    'stats.modes': 'Game Modes',
    
    'shop.title': 'STORE',
    'shop.desc': 'Support the server and unlock exclusive perks.',
    'shop.all': 'All Items',
    'shop.search': 'Search products...',
    'shop.categories': 'Categories',
  },
  nepali: {
    'nav.home': 'गृहपृष्ठ',
    'nav.shop': 'पसल',
    'nav.rules': 'नियमहरू',
    'nav.vote': 'भोट',
    'nav.ranking': 'वरियता',
    'nav.howToPlay': 'कसरी खेल्ने',
    'nav.other': 'अन्य',
    'nav.support': 'समर्थन',
    'nav.discord': 'डिस्कर्ड',

    'home.newSeason': 'नयाँ सिजन रिलिज भयो',
    'home.welcome': 'स्वागत छ',
    'home.desc': 'सबैभन्दा इमर्सिभ डार्क फ्यान्टेसी माइनक्राफ्ट अनुभवमा डुब्नुहोस्। कस्टम इन्च्यान्टमेन्ट, एपिक बॉस लडाईहरू, र एक फस्टाउँदै गरेको प्लेयर अर्थतन्त्र तपाईंलाई पर्खिरहेका छन्।',
    'home.playNow': 'अहिले खेल्नुहोस्',
    'home.online': '{count} खेलाडीहरूसँग अनलाइन जोडिनुहोस्',

    'stats.players': 'कुल खेलाडीहरू',
    'stats.uptime': 'अपटाइम',
    'stats.modes': 'गेम मोडहरू',

    'shop.title': 'स्टोर',
    'shop.desc': 'सर्भरलाई समर्थन गर्नुहोस् र विशेष सुविधाहरू अनलक गर्नुहोस्।',
    'shop.all': 'सबै वस्तुहरू',
    'shop.search': 'उत्पादनहरू खोज्नुहोस्...',
    'shop.categories': 'वर्गहरू',
  },
  hindi: {
    'nav.home': 'होम',
    'nav.shop': 'दुकान',
    'nav.rules': 'नियम',
    'nav.vote': 'वोट',
    'nav.ranking': 'रैंकिंग',
    'nav.howToPlay': 'कैसे खेलें',
    'nav.other': 'अन्य',
    'nav.support': 'समर्थन',
    'nav.discord': 'डिस्कॉर्ड',

    'home.newSeason': 'नया सीज़न रिलीज़ हुआ',
    'home.welcome': 'स्वागत है',
    'home.desc': 'सबसे इमर्सिव डार्क फैंटेसी माइनक्राफ्ट अनुभव में गोता लगाएँ। कस्टम इंचैंटमेंट, एपिक बॉस की लड़ाई और एक संपन्न खिलाड़ी अर्थव्यवस्था आपका इंतजार कर रही है।',
    'home.playNow': 'अभी खेलें',
    'home.online': 'ऑनलाइन {count} खिलाड़ियों से जुड़ें',

    'stats.players': 'कुल खिलाड़ी',
    'stats.uptime': 'अपटाइम',
    'stats.modes': 'गेम मोड',

    'shop.title': 'स्टोर',
    'shop.desc': 'सर्वर का समर्थन करें और विशेष भत्तों को अनलॉक करें।',
    'shop.all': 'सभी आइटम',
    'shop.search': 'उत्पाद खोजें...',
    'shop.categories': 'श्रेणियाँ',
  }
};

export function useTranslation() {
  const { language } = useStore();
  
  const t = (key: string, params?: Record<string, string | number>) => {
    // Default to english if the language isn't loaded correctly (e.g., initial state "en")
    const lang = language === 'en' ? 'english' : (language || 'english');
    const dict = translations[lang] || translations['english'];
    let text = dict[key] || translations['english'][key] || key;
    
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, String(v));
      });
    }
    
    return text;
  };
  
  return { t, language };
}
