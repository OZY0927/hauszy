import {usePathname} from 'next/navigation';
import {localeFromPath,translator} from './i18n.js';

// Client components read the language from the URL, so the server-rendered HTML for /zh/ pages is already in Chinese.
export function useLocale(){
 const locale=localeFromPath(usePathname());
 return {locale,t:translator(locale)};
}
