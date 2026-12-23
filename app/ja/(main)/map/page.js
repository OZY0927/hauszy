import MapPage,{mapMetadata} from '../../../../components/pages/MapPage';

export const metadata=mapMetadata('ja');

export default function JaMap(props){return <MapPage {...props} locale="ja"/>}
