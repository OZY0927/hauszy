import HomePage,{homeMetadata} from '../../../components/pages/HomePage';

// Each route under app/<locale>/ is a thin wrapper around the shared page in components/pages, given its locale.
export const metadata=homeMetadata('zh');

export default function ZhHome(){return <HomePage locale="zh"/>}
