import {editorialFields} from './project-editorial.js';

// [heading, fields, id, icon]. Other modules read only [, fields], so the order and
// grouping here only shape the admin project editor.
export const groups=[
 ['Basics',[['name','Project name','text',true],['displayName','Display name (optional)'],['title','Project headline'],['developer','Developer'],['type','Property type','select',['Condominium','Terrace house','Semi-detached']],['mode','Project category','select',['']]],'basics','building'],
 ['Location',[['location','Project location','text',true],['mapCoordinates','Project coordinates (latitude, longitude)']],'location','mapPin'],
 ['Development & construction',[['tenure','Tenure','select',['','Freehold','Leasehold']],['titleType','Title','select',['','Residential','Commercial','Commercial under HDA']],['construction','Construction status','select',['','Under construction','Completed']],['vp','Estimated VP (quarter)'],['totalUnits','Total units','number'],['towers','Towers','number'],['floors','Floors','range'],['unitsPerFloor','Units per floor','range'],['totalLifts','Total lifts','number'],['facilities','Key facilities']],'development','sliders'],
 ['Pricing & fees',[['price','Price range (RM)','range'],['maintenance','Maintenance fee (RM)','maintenance'],['sinkingFund','Sinking fund','sinkingFund']],'pricing','banknote'],
 ['Project video',[['videoUrl','Project video URL (YouTube, Vimeo or .mp4)','url']],'video','images'],
 ['Summary & sources',editorialFields,'summary','badgeCheck'],
];
