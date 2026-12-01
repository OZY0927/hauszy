import {notFound} from 'next/navigation';

// Unknown addresses under this language: a real 404 rendered in the language by ../not-found.js. This route sits outside
// the (main) group on purpose: (main)/loading.js would start streaming a 200 response before notFound() could set 404.
export default function ZhHantMissing(){notFound()}
