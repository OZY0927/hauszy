import AboutPage,{generateAboutMetadata} from '../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('en');

export default function About(props){return <AboutPage {...props} locale="en"/>}
