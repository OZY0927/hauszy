'use client';
import {useState} from 'react';
import Image from 'next/image';
import {isOptimizedImage} from '../lib/media';
import {IMAGE_UNAVAILABLE_PORTRAIT} from '../lib/project';
import PreviewImage from './PreviewImage';
import {useLocale} from '../lib/use-locale';

const SIZES='(max-width: 800px) 100vw, (max-width: 1280px) 33vw, 400px';
// A project's cover photo, or the "Image unavailable" artwork when there is none or it cannot load.
// `priority` marks the first cards on screen: they load straight away instead of lazily, as they are usually the
// largest thing the visitor sees first.
export default function CardPhoto({src,alt,priority=false}){
 const {t}=useLocale(),[failedSrc,setFailedSrc]=useState(null);
 const available=src&&src!==failedSrc,loading=priority?{loading:'eager',fetchPriority:'high'}:{loading:'lazy'};
 if(available&&!isOptimizedImage(src))return <PreviewImage key={src} src={src} alt={alt} sizes={SIZES} {...loading} onError={()=>setFailedSrc(src)}/>;
 if(available)return <Image src={src} alt={alt} fill sizes={SIZES} {...(priority?loading:{})} onError={()=>setFailedSrc(src)}/>;
 return <img src={IMAGE_UNAVAILABLE_PORTRAIT} alt={t('Image unavailable for {name}',{name:alt||t('this project')})} loading="lazy" decoding="async"/>;
}
