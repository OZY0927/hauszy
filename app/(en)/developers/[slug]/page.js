import DeveloperPage,{generateDeveloperMetadata} from '../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'en');

export default function Developer(props){return <DeveloperPage {...props} locale="en"/>}
