import AboutPage,{generateAboutMetadata} from '../../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('ta');

export default function TaAbout(props){return <AboutPage {...props} locale="ta"/>}
