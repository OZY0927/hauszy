import ProjectPage,{generateProjectMetadata} from '../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'en');

export default function Project(props){return <ProjectPage {...props} locale="en"/>}
