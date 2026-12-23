import {Fragment,createElement} from 'react';

// Put elements (links, <strong>) into translated text: rich(translatedText,{link:<Link …/>}) for "Read our {link}."
// Each language can place {link} wherever its word order needs it.
export const rich=(text,nodes)=>String(text).split(/\{(\w+)\}/).map((part,i)=>i%2?createElement(Fragment,{key:i},nodes[part]):part);
