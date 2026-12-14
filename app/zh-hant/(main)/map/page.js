import MapPage,{mapMetadata} from '../../../../components/pages/MapPage';

export const metadata=mapMetadata('zh-hant');

export default function ZhHantMap(props){return <MapPage {...props} locale="zh-hant"/>}
