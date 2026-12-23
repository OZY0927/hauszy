import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'zh');

export default function ZhCataloguePage(props){return <ProjectsBrowsePage {...props} locale="zh"/>}
