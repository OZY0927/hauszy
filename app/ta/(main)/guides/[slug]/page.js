import GuidePage,{generateGuideMetadata} from '../../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'ta');

export default function TaGuide(props){return <GuidePage {...props} locale="ta"/>}
