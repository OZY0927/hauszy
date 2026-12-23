import ProjectsPage,{projectsMetadata} from '../../../../components/pages/ProjectsPage';

export const metadata=projectsMetadata('ko');

export default function KoProjects(props){return <ProjectsPage {...props} locale="ko"/>}
