import MapPage,{mapMetadata} from '../../../../components/pages/MapPage';

export const metadata=mapMetadata('zh');

export default function ZhMap(props){return <MapPage {...props} locale="zh"/>}
