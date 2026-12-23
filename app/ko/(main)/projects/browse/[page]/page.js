import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'ko');

export default function KoCataloguePage(props){return <ProjectsBrowsePage {...props} locale="ko"/>}
