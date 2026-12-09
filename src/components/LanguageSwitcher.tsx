"use client"

import { useParams } from 'next/navigation';
import { useRouter, usePathname } from '@/i18n/routing';

const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
];

export default function LanguageSwitcher() {
    const params = useParams();
    const router = useRouter();
    const pathname = usePathname();
    const currentLocale = params.locale as string;

    const handleLanguageChange = (locale: string) => {
        router.replace(pathname, { locale });
    };

    return (
        <div className="relative inline-block">
            <select
                value={currentLocale}
                onChange={(e) => handleLanguageChange(e.target.value)}
                aria-label="Language"
                className="field mono !w-auto !py-1.5 !pl-2.5 !text-xs uppercase"
            >
                {languages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                        {lang.flag} {lang.name}
                    </option>
                ))}
            </select>
        </div>
    );
}

