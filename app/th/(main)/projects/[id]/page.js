import ProjectPage,{generateProjectMetadata} from '../../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'th');

export default function ThProject(props){return <ProjectPage {...props} locale="th"/>}
