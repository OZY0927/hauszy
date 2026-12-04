'use client';
import {stillScroll} from '../lib/scroll-motion';
import {useEffect,useRef} from 'react';
export default function FooterFrame({children}){
 const root=useRef(null);
 useEffect(()=>{const el=root.current;if(!el||!('IntersectionObserver' in window)||stillScroll())return;el.classList.add('footer-animated');const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){el.classList.add('footer-revealed');observer.disconnect()}},{threshold:.08});observer.observe(el.querySelector('.footer-wordmark')||el);return()=>observer.disconnect()},[]);
 return <footer className="site-footer footer-editorial" ref={root}>{children}</footer>;
}
