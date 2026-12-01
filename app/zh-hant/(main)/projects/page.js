import ProjectsPage,{projectsMetadata} from '../../../../components/pages/ProjectsPage';

export const metadata=projectsMetadata('zh-hant');

export default function ZhHantProjects(props){return <ProjectsPage {...props} locale="zh-hant"/>}
