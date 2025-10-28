import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const LanguageSwitcher = () => {
  const { i18n, t } = useTranslation();

  const languages = [
    { code: 'en', name: t('language.english'), flag: '🇬🇧' },
    { code: 'hi', name: t('language.hindi'), flag: '🇮🇳' },
    { code: 'mr', name: t('language.marathi'), flag: '🇮🇳' },
    { code: 'ta', name: t('language.tamil'), flag: '🇮🇳' },
    { code: 'te', name: t('language.telugu'), flag: '🇮🇳' },
    { code: 'gu', name: t('language.gujarati'), flag: '🇮🇳' },
  ];

  return (
    <Select value={i18n.language} onValueChange={(value) => i18n.changeLanguage(value)}>
      <SelectTrigger className="w-[180px] gap-2">
        <Languages className="w-4 h-4" />
        <SelectValue placeholder={t('language.select')} />
      </SelectTrigger>
      <SelectContent>
        {languages.map((lang) => (
          <SelectItem key={lang.code} value={lang.code}>
            <span className="flex items-center gap-2">
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default LanguageSwitcher;
