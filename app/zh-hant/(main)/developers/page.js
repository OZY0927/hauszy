import DevelopersPage,{developersMetadata} from '../../../../components/pages/DevelopersPage';

export const metadata=developersMetadata('zh-hant');

export default function ZhHantDevelopers(props){return <DevelopersPage {...props} locale="zh-hant"/>}
