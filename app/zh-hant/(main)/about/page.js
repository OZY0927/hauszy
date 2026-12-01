import AboutPage,{generateAboutMetadata} from '../../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('zh-hant');

export default function ZhHantAbout(props){return <AboutPage {...props} locale="zh-hant"/>}
