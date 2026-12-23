import GuidePage,{generateGuideMetadata} from '../../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'ja');

export default function JaGuide(props){return <GuidePage {...props} locale="ja"/>}
