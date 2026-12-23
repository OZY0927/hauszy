import DeveloperPage,{generateDeveloperMetadata} from '../../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'ms');

export default function MsDeveloper(props){return <DeveloperPage {...props} locale="ms"/>}
