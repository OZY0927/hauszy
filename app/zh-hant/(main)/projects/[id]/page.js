import ProjectPage,{generateProjectMetadata} from '../../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'zh-hant');

export default function ZhHantProject(props){return <ProjectPage {...props} locale="zh-hant"/>}
