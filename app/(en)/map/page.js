import MapPage,{mapMetadata} from '../../../components/pages/MapPage';

export const metadata=mapMetadata('en');

export default function Map(props){return <MapPage {...props} locale="en"/>}
