import ProjectsPage,{projectsMetadata} from '../../../../components/pages/ProjectsPage';

export const metadata=projectsMetadata('ta');

export default function TaProjects(props){return <ProjectsPage {...props} locale="ta"/>}
