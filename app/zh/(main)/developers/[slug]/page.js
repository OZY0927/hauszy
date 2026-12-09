import DeveloperPage,{generateDeveloperMetadata} from '../../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'zh');

export default function ZhDeveloper(props){return <DeveloperPage {...props} locale="zh"/>}
