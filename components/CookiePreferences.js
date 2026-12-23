'use client';
import {useLocale} from '../lib/use-locale';
export default function CookiePreferences(){const {t}=useLocale();return <button type="button" className="cookie-preferences-link" onClick={()=>window.dispatchEvent(new Event('hauszy-open-consent'))}>{t('Change cookie preferences')}</button>}
