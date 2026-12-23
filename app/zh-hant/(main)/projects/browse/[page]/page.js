import ProjectsBrowsePage,{generateProjectsBrowseMetadata} from '../../../../../../components/pages/ProjectsBrowsePage';

export function generateStaticParams(){return []}

export const generateMetadata=props=>generateProjectsBrowseMetadata(props,'zh-hant');

export default function ZhHantCataloguePage(props){return <ProjectsBrowsePage {...props} locale="zh-hant"/>}
