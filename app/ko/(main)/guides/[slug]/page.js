import GuidePage,{generateGuideMetadata} from '../../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'ko');

export default function KoGuide(props){return <GuidePage {...props} locale="ko"/>}
