import {usePathname} from 'next/navigation';
import {localeFromPath,translator} from './i18n.js';

// Client components read the language from the URL, so the server-rendered HTML for /zh/ or /ko/ pages is already translated.
export function useLocale(){
 const locale=localeFromPath(usePathname());
 return {locale,t:translator(locale)};
}
