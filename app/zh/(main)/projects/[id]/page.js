import ProjectPage,{generateProjectMetadata} from '../../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'zh');

export default function ZhProject(props){return <ProjectPage {...props} locale="zh"/>}
