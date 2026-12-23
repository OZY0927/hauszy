import AboutPage,{generateAboutMetadata} from '../../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('ja');

export default function JaAbout(props){return <AboutPage {...props} locale="ja"/>}
