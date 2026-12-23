import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'th');

export default function ThCataloguePage(props){return <ProjectsBrowsePage {...props} locale="th"/>}
