import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import mr from './locales/mr.json';
import hi from './locales/hi.json';
import { getLocales } from 'react-native-localize';

const resources = {
    en: { translation: en },
    mr: { translation: mr },
    hi: { translation: hi },
};

// Detect device language
const deviceLanguage = getLocales()[0]?.languageCode;
const defaultLanguage = ['mr', 'hi', 'en'].includes(deviceLanguage) ? deviceLanguage : 'mr';

i18n
    .use(initReactI18next)
    .init({
        resources,
        lng: 'mr', // Force Marathi as default for Farmer First
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;
