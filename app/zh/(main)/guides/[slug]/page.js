import GuidePage,{generateGuideMetadata} from '../../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'zh');

export default function ZhGuide(props){return <GuidePage {...props} locale="zh"/>}
