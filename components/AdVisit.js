'use client';
import {useEffect} from 'react';
import {isAdVisit} from '../lib/ad-visit';
// Notes a Google Ads landing for this tab, so pages opened afterwards stay quiet too (see lib/ad-visit.js).
export default function AdVisit(){useEffect(()=>{isAdVisit()},[]);return null}
