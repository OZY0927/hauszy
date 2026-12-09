import DeveloperPage,{generateDeveloperMetadata} from '../../../../../components/pages/DeveloperPage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateDeveloperMetadata(props,'zh-hant');

export default function ZhHantDeveloper(props){return <DeveloperPage {...props} locale="zh-hant"/>}
