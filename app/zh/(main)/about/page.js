import AboutPage,{generateAboutMetadata} from '../../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('zh');

export default function ZhAbout(props){return <AboutPage {...props} locale="zh"/>}
