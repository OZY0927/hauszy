'use client';
import {useRef} from 'react';
// A finger swipe counts once it travels 40px sideways and clearly more sideways than up or down: left = next (1), right = previous (-1).
export function swipeDirection(dx,dy,threshold=40){return Math.abs(dx)>=threshold&&Math.abs(dx)>Math.abs(dy)*1.2?(dx<0?1:-1):0}
// Touch handlers for a surface that should page on sideways swipes; vertical drags are left to the page scroll.
export function useSwipe(onSwipe){const start=useRef(null),callback=useRef(onSwipe);callback.current=onSwipe;return{onTouchStart:event=>{const touch=event.touches.length===1?event.touches[0]:null;start.current=touch&&[touch.clientX,touch.clientY]},onTouchEnd:event=>{const from=start.current,touch=event.changedTouches[0];start.current=null;if(!from||!touch)return;const direction=swipeDirection(touch.clientX-from[0],touch.clientY-from[1]);if(direction)callback.current(direction)},onTouchCancel:()=>{start.current=null}}}
