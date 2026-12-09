import DevelopersPage,{developersMetadata} from '../../../components/pages/DevelopersPage';

export const metadata=developersMetadata('en');

export default function Developers(props){return <DevelopersPage {...props} locale="en"/>}
