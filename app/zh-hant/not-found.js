import NotFoundContent from '../../components/NotFoundContent';
import {localize} from '../../lib/i18n';

export const metadata={...localize({title:'Page not found',description:'This address could not be found. Return to Hauszy or explore Penang projects.'},'zh-hant'),robots:{index:false,follow:false}};
export default function NotFound(){return <NotFoundContent/>}
