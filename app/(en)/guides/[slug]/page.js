import GuidePage,{generateGuideMetadata} from '../../../../components/pages/GuidePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateGuideMetadata(props,'en');

export default function Guide(props){return <GuidePage {...props} locale="en"/>}
