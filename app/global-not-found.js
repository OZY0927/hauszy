import SiteDocument,{siteMetadata} from '../components/SiteDocument';
import NotFoundContent from '../components/NotFoundContent';

// Unmatched English addresses (the site has one root layout per language, so there is no single layout to compose a
// 404 from). Unknown addresses under a language prefix are caught by app/<locale>/[...missing] and get its own 404.
export const metadata={
 ...siteMetadata('en'),
 title:{absolute:'Page not found · Hauszy'},
 description:'This address could not be found. Return to Hauszy or explore Penang projects.',
 robots:{index:false,follow:false},
};
export default function GlobalNotFound(){return <SiteDocument locale="en"><NotFoundContent/></SiteDocument>}
