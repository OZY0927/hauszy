import DeveloperPage,{generateDeveloperMetadata} from '../../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'th');

export default function ThDeveloper(props){return <DeveloperPage {...props} locale="th"/>}
