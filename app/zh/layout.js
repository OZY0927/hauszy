import SiteDocument,{siteMetadata} from '../../components/SiteDocument';

// Root layout for the Simplified Chinese site: the server sends <html lang="zh-Hans-MY"> for every /zh/ page.
export const metadata=siteMetadata('zh');
export default function Layout({children}){return <SiteDocument locale="zh">{children}</SiteDocument>}
