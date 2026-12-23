import TermsPage,{termsMetadata} from '../../../components/pages/TermsPage';
export const metadata=termsMetadata('en');
export default function Terms(props){return <TermsPage {...props} locale="en"/>}
