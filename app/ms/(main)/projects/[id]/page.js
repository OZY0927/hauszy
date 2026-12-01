import ProjectPage,{generateProjectMetadata} from '../../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'ms');

export default function MsProject(props){return <ProjectPage {...props} locale="ms"/>}
