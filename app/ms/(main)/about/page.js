import AboutPage,{generateAboutMetadata} from '../../../../components/pages/AboutPage';

export const generateMetadata=()=>generateAboutMetadata('ms');

export default function MsAbout(props){return <AboutPage {...props} locale="ms"/>}
