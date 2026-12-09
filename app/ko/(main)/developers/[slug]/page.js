import DeveloperPage,{generateDeveloperMetadata} from '../../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'ko');

export default function KoDeveloper(props){return <DeveloperPage {...props} locale="ko"/>}
