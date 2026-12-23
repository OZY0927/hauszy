// Smaller WebP copies of the large photos and 3D artwork in /public, stored beside each one as "<name>-<width>.webp"
// by scripts/build-image-sizes.mjs. Browsers pick the smallest copy that fills the image's displayed size, so a phone
// no longer downloads a 2200px hero. Add an image here and re-run the script to give it copies.
const PHOTO=[640,1024],ART=[400];
export const STATIC_IMAGE_WIDTHS={
 '/penang/skyline.jpg':[768,1280,1920],
 ...Object.fromEntries(['bridge-sunrise.webp','colonial-corner.webp','george-town-lanterns.webp','coast.jpg','hill-canopy.webp','hills.jpg','heritage.jpg','kek-lok-si.webp','semiconductor-cleanroom.webp','tropical-beach.webp','vintage-rickshaw.webp'].map(f=>['/penang/'+f,PHOTO])),
 ...Object.fromEntries(['chinese-temple-3d','floating-mosque-3d','heritage-house-3d','hindu-temple-3d','kek-lok-si-3d','komtar-3d-v3','penang-bridge-3d','penang-church-3d','penang-dishes-3d','penang-trishaw-3d','penang-hill-3d-v2','wall-art-3d-v2','nyonya-notice-3d-terracotta'].map(f=>[`/images/${f}.webp`,ART])),
 '/images/pinang-tree-3d.webp':[400,768],
 '/images/penang-flag-only-3d.webp':[400,768]
};
// The srcset for a static image: its smaller copies, then the original at its full width (or undefined when it has none).
const FULL_WIDTH={'/penang/skyline.jpg':2200,'/images/pinang-tree-3d.webp':1254,'/images/penang-flag-only-3d.webp':1536,'/images/nyonya-notice-3d-terracotta.webp':720,'/penang/coast.jpg':1600,'/penang/hills.jpg':1600,'/penang/heritage.jpg':1600,'/penang/hill-canopy.webp':1584,'/penang/kek-lok-si.webp':1536,'/penang/semiconductor-cleanroom.webp':1536,'/penang/vintage-rickshaw.webp':1402,'/penang/tropical-beach.webp':1254,'/penang/bridge-sunrise.webp':1122,'/penang/colonial-corner.webp':1085,'/penang/george-town-lanterns.webp':1085};
export const staticFullWidth=src=>FULL_WIDTH[src]||768;
export const staticSrcSet=src=>{const widths=STATIC_IMAGE_WIDTHS[src];return widths?[...widths.map(w=>`${src.replace(/\.(webp|jpe?g|png)$/,`-${w}.webp`)} ${w}w`),`${src} ${staticFullWidth(src)}w`].join(", "):undefined};
// The smallest copy of a static image at least `width` px wide, or the original when it has none that large.
export const staticCopy=(src,width)=>{const w=STATIC_IMAGE_WIDTHS[src]?.find(w=>w>=width);return w?src.replace(/\.(webp|jpe?g|png)$/,`-${w}.webp`):src};
