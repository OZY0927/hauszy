import SiteDocument,{siteMetadata} from '../../components/SiteDocument';

// Root layout for the English site (unprefixed URLs). Each other language has its own root layout in app/<locale>/.
export const metadata=siteMetadata('en');
export default function Layout({children}){return <SiteDocument locale="en">{children}</SiteDocument>}
