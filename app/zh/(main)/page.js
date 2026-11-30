import HomePage,{homeMetadata} from '../../../components/pages/HomePage';

// Each app/zh/... route is a thin wrapper around the shared page in components/pages, rendered with locale="zh".
export const metadata=homeMetadata('zh');

export default function ZhHome(){return <HomePage locale="zh"/>}
