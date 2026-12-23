import GuidePage,{generateGuideMetadata} from '../../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'ms');

export default function MsGuide(props){return <GuidePage {...props} locale="ms"/>}
