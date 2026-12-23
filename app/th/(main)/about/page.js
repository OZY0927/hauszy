import AboutPage,{generateAboutMetadata} from '../../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('th');

export default function ThAbout(props){return <AboutPage {...props} locale="th"/>}
