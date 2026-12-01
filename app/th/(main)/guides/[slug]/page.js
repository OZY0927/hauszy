import GuidePage,{generateGuideMetadata} from '../../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'th');

export default function ThGuide(props){return <GuidePage {...props} locale="th"/>}
