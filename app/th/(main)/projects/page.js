import ProjectsPage,{projectsMetadata} from '../../../../components/pages/ProjectsPage';

export const metadata=projectsMetadata('th');

export default function ThProjects(props){return <ProjectsPage {...props} locale="th"/>}
