import DeveloperPage,{generateDeveloperMetadata} from '../../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'ja');

export default function JaDeveloper(props){return <DeveloperPage {...props} locale="ja"/>}
