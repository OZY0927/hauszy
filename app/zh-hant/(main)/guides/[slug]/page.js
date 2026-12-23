import GuidePage,{generateGuideMetadata} from '../../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'zh-hant');

export default function ZhHantGuide(props){return <GuidePage {...props} locale="zh-hant"/>}
