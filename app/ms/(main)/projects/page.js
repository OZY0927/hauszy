import ProjectsPage,{projectsMetadata} from '../../../../components/pages/ProjectsPage';

export const metadata=projectsMetadata('ms');

export default function MsProjects(props){return <ProjectsPage {...props} locale="ms"/>}
