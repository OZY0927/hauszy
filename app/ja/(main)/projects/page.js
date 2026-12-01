import ProjectsPage,{projectsMetadata} from '../../../../components/pages/ProjectsPage';

export const metadata=projectsMetadata('ja');

export default function JaProjects(props){return <ProjectsPage {...props} locale="ja"/>}
