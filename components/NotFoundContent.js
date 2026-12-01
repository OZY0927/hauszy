'use client';
import Image from 'next/image';
import Link from 'next/link';
import Icon from './Icon';
import {localizedHref} from '../lib/i18n';
import {useLocale} from '../lib/use-locale';
import styles from '../app/(en)/not-found.module.css';

// The root 404 also serves translated addresses (/zh/, /ko/), so its text follows the language in the URL.
export default function NotFoundContent() {
  const {locale,t}=useLocale();
  return (
    <main className={styles.scene} aria-labelledby="not-found-title">
      <div className={styles.topline}><span>{t('A LITTLE OFF THE MAP')}</span><span>{t('PENANG, MALAYSIA')}</span></div>
      <h1 id="not-found-title" className={styles.title}><span className={styles.code}>404</span><span className={styles.words}>{t('NOT FOUND')}</span></h1>
      <div className={styles.house}>
        <div className={styles.shadow} />
        <Image src="/images/heritage-house-3d.webp" alt={t('A Penang heritage shophouse with green shutters and a terracotta roof')} width={752} height={752} priority sizes="(max-width: 600px) 70vw, 340px" className={styles.houseImage} />
        <span className={styles.address}>{`${t('NO. 404')}  ·  ${t('ADDRESS UNKNOWN')}`}</span>
      </div>
      <div className={styles.copy}>
        <h2>{t('Right place. Wrong address.')}</h2>
        <p>{t('This page may have moved, or the link took a wrong turn. Let’s get you back to finding a place to call home.')}</p>
        <Link href={localizedHref('/',locale)} className={styles.home}>{t('Take me home')+' '}<Icon name="arrowRight" /></Link>
        <Link href={localizedHref('/projects',locale)} className={styles.explore}>{t('Or explore Penang projects')+' '}<Icon name="arrowUpRight" /></Link>
      </div>
      <div className={styles.bottomline}><span>{t('THERE’S STILL A PLACE FOR YOU HERE.')}</span><span>{t('LET’S FIND IT.')}</span></div>
    </main>
  );
}
