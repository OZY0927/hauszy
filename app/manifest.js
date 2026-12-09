// Web app manifest (/manifest.webmanifest): the name, icons and colours browsers and search engines show for the site
// when it is saved to a home screen or listed as an app-like result.
export default function manifest(){
 return {
  name:'Hauszy — Penang Property & New Launches',
  short_name:'Hauszy',
  description:'Penang property projects, buyer guides and buying calculators.',
  start_url:'/',
  scope:'/',
  display:'browser',
  lang:'en-MY',
  categories:['business','lifestyle'],
  background_color:'#FCF8F2',
  theme_color:'#FCF8F2',
  icons:[
   {src:'/icon.svg',sizes:'any',type:'image/svg+xml'},
   {src:'/apple-icon.png',sizes:'180x180',type:'image/png'},
  ],
 };
}
