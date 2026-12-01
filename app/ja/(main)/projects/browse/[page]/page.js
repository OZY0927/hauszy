import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'ja');

export default function JaCataloguePage(props){return <ProjectsBrowsePage {...props} locale="ja"/>}
