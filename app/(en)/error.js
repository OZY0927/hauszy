'use client';
import Icon from '../../components/Icon';
import {useLocale} from '../../lib/use-locale';
export default function ErrorPage({reset}){const {t}=useLocale();return <main className="property-missing"><h1>{t('We couldn’t load this page.')}</h1><p>{t('Please check your connection and try again.')}</p><button className="search-btn" onClick={reset}><Icon name="refresh"/>{' '+t('Try again')}</button></main>}
