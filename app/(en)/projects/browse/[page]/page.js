import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'en');

export default function CataloguePage(props){return <ProjectsBrowsePage {...props} locale="en"/>}
