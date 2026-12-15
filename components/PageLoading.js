'use client';
import ProjectLoading from './ProjectLoading';
import {useLocale} from '../lib/use-locale';

// The 3D landmark loader for pages without a loading screen of their own (app/(en)/loading.js, shared by every
// language, so the language comes from the URL). The tree is preloaded in <head> (SiteDocument), so it is ready at once.
// The Hauszy logo is kept for a visitor's first arrival (SiteIntro).
export default function PageLoading({navigation=false,revealing=false}){
 const {locale}=useLocale();
 return <ProjectLoading locale={locale} icon="tree" label="Loading page" navigation={navigation} revealing={revealing}/>;
}
