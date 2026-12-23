import ProjectPage,{generateProjectMetadata} from '../../../../../components/pages/ProjectPage';

export async function generateStaticParams(){return []}
export const generateMetadata=props=>generateProjectMetadata(props,'ko');

export default function KoProject(props){return <ProjectPage {...props} locale="ko"/>}
