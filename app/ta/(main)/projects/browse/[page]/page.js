import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'ta');

export default function TaCataloguePage(props){return <ProjectsBrowsePage {...props} locale="ta"/>}
