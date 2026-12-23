import DeveloperPage,{generateDeveloperMetadata} from '../../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'ta');

export default function TaDeveloper(props){return <DeveloperPage {...props} locale="ta"/>}
