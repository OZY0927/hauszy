import SiteDocument,{siteMetadata} from '../components/SiteDocument';
import NotFoundContent from '../components/NotFoundContent';

// Unmatched addresses outside /zh/ (the site has two root layouts, so there is no single layout to compose a 404
// from). Unknown /zh/ addresses are caught by app/zh/[...missing] and get the Chinese 404 inside the Chinese layout.
export const metadata={
 ...siteMetadata('en'),
 title:{absolute:'Page not found · Hauszy'},
 description:'This address could not be found. Return to Hauszy or explore Penang projects.',
 robots:{index:false,follow:false},
};
export default function GlobalNotFound(){return <SiteDocument locale="en"><NotFoundContent/></SiteDocument>}
