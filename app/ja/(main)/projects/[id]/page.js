import ProjectPage,{generateProjectMetadata} from '../../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'ja');

export default function JaProject(props){return <ProjectPage {...props} locale="ja"/>}
