import HomePage,{homeMetadata} from '../../../components/pages/HomePage';

// Each route under app/<locale>/ is a thin wrapper around the shared page in components/pages, given its locale.
export const metadata=homeMetadata('ja');

export default function JaHome(){return <HomePage locale="ja"/>}
