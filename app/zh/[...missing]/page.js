import {notFound} from 'next/navigation';

// Unknown /zh/ addresses: a real 404 rendered in Chinese by app/zh/not-found.js. This route sits outside the
// (main) group on purpose: (main)/loading.js would start streaming a 200 response before notFound() could set 404.
export default function ZhMissing(){notFound()}
