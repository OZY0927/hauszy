import AboutPage,{generateAboutMetadata} from '../../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('ko');

export default function KoAbout(props){return <AboutPage {...props} locale="ko"/>}
