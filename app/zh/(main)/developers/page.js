import DevelopersPage,{developersMetadata} from '../../../../components/pages/DevelopersPage';

export const metadata=developersMetadata('zh');

export default function ZhDevelopers(props){return <DevelopersPage {...props} locale="zh"/>}
