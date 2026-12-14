import MapPage,{mapMetadata} from '../../../../components/pages/MapPage';

export const metadata=mapMetadata('ko');

export default function KoMap(props){return <MapPage {...props} locale="ko"/>}
