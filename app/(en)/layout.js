import SiteDocument,{siteMetadata} from '../../components/SiteDocument';

// Root layout for the English site (unprefixed URLs). app/zh/layout.js is the Chinese root layout.
export const metadata=siteMetadata('en');
export default function Layout({children}){return <SiteDocument locale="en">{children}</SiteDocument>}
