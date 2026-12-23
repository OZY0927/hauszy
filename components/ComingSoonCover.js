'use client';
import {useLocale} from '../lib/use-locale';

// The dark cover over a coming soon project's card or list photo (lib/listing-display.js), with "Coming soon" across the
// middle: the project is listed but can't be opened yet. A project that is also a mystery shows this too, like any other.
export default function ComingSoonCover(){
 const {t}=useLocale();
 return <div className="coming-soon-cover"><span>{t('Coming soon')}</span></div>;
}
