import DevelopersPage,{developersMetadata} from '../../../../components/pages/DevelopersPage';

export const metadata=developersMetadata('ko');

export default function KoDevelopers(props){return <DevelopersPage {...props} locale="ko"/>}
