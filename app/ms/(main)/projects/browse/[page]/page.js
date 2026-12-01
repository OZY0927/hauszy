import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'ms');

export default function MsCataloguePage(props){return <ProjectsBrowsePage {...props} locale="ms"/>}
