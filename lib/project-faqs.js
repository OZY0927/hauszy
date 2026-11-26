// Per-project frequently asked questions, shown as the FAQ drawer on the project page.
export const FAQ_LIMIT=12;
export const FAQ_LENGTHS={question:200,answer:1500,topic:24};

const text=value=>typeof value==='string'?value.trim():'';

// Validates the admin's rows: blank rows are dropped, half-filled rows are an error.
export function cleanFaqs(value){
 if(value==null)return [];
 if(!Array.isArray(value))throw Error('FAQs must be a list.');
 const rows=value.map(row=>{
  if(row===null||typeof row!=='object'||Array.isArray(row))throw Error('Each FAQ must have a question and an answer.');
  for(const key of Object.keys(FAQ_LENGTHS))if(row[key]!=null&&typeof row[key]!=='string')throw Error(`FAQ ${key} must be text.`);
  return {question:text(row.question),answer:text(row.answer),topic:text(row.topic)};
 }).filter(row=>row.question||row.answer||row.topic);
 if(rows.length>FAQ_LIMIT)throw Error(`Use up to ${FAQ_LIMIT} FAQs per project.`);
 for(const row of rows){
  if(!row.question||!row.answer)throw Error('Give each FAQ both a question and an answer.');
  for(const [key,limit] of Object.entries(FAQ_LENGTHS))if(row[key].length>limit)throw Error(`Keep each FAQ ${key} under ${limit} characters.`);
 }
 return rows.map(({topic,...row})=>topic?{...row,topic}:row);
}

// Public pages read stored data defensively: anything malformed is skipped, never thrown.
export function publicFaqs(value){
 if(!Array.isArray(value))return [];
 return value.filter(row=>row&&typeof row==='object'&&text(row.question)&&text(row.answer))
  .slice(0,FAQ_LIMIT)
  .map(row=>({question:text(row.question),answer:text(row.answer),topic:text(row.topic)||null}));
}
