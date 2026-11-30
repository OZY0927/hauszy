import ProjectsPage,{projectsMetadata} from '../../../../components/pages/ProjectsPage';

export const metadata=projectsMetadata('zh');

export default function ZhProjects(props){return <ProjectsPage {...props} locale="zh"/>}
