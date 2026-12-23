import ProjectPage,{generateProjectMetadata} from '../../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'ta');

export default function TaProject(props){return <ProjectPage {...props} locale="ta"/>}
