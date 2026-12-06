/* MIT - deterministic, local-only intelligence selection. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BKBriefing=api;})(globalThis,function(){
'use strict';
const topics=Object.freeze(['AI & technology','Architecture & design','Finance & markets','Business & opportunities','Culture & media','Lifestyle','Science']);
const day=86400000;
function date(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;}
function field(s,max,optional=false){if(optional&&s===undefined)return '';if(typeof s!=='string'||s.length>max||(!optional&&!s.trim())||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(s))throw Error('Invalid text field');return s.trim();}
function canonical(s){const u=new URL(field(s,2000));if(u.protocol!=='https:'||u.username||u.password)throw Error('HTTPS source without credentials required');u.hash='';for(const k of [...u.searchParams.keys()])if(/^utm_/i.test(k)||/^(fbclid|gclid|msclkid)$/i.test(k))u.searchParams.delete(k);u.searchParams.sort();return u.href;}
function normalize(s){return s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
function seconds(x){const words=[x.title,x.fact,x.interpretation,x.action,x.source,x.topic,x.published].join(' ').match(/[\p{L}\p{N}]+/gu)||[];return Math.max(30,Math.ceil(words.length/180*60)+15);}
function clean(x){
if(!x||!topics.includes(x.topic)||!date(x.published)||!Number.isInteger(x.importance)||x.importance<1||x.importance>5)throw Error('Invalid topic, date or importance');
const event=field(x.event,100);if(!/^[a-zA-Z0-9_-]+$/.test(event))throw Error('Invalid event ID');
const item={event,topic:x.topic,published:x.published,importance:x.importance,title:field(x.title,180),fact:field(x.fact,500),interpretation:field(x.interpretation,400),action:field(x.action,240,true),source:field(x.source,100),url:canonical(x.url),evidence:'Supplied claim; not independently verified'};
item.seconds=seconds(item);return item;
}
function select(items,c){
if(!Array.isArray(items)||items.length>1000||!c||!date(c.date)||!Array.isArray(c.interests)||!c.interests.length||c.interests.some(t=>!topics.includes(t))||new Set(c.interests).size!==c.interests.length)throw Error('Invalid input or briefing preferences');
const {minutes=5,maxAgeDays=3,hidden=[]}=c;
if(!Number.isInteger(minutes)||minutes<1||minutes>10||!Number.isInteger(maxAgeDays)||maxAgeDays<0||maxAgeDays>30||!Array.isArray(hidden)||hidden.length>1000||hidden.some(x=>typeof x!=='string'||x.length>100))throw Error('Invalid limits');
const counts={invalid:0,stale:0,future:0,unwanted:0,hidden:0,duplicate:0,budget:0}, rows=[], muted=new Set(hidden);
for(const raw of items){let x;try{x=clean(raw);}catch{counts.invalid++;continue;}
const age=(Date.parse(c.date)-Date.parse(x.published))/day;
if(age<0){counts.future++;continue;}if(age>maxAgeDays){counts.stale++;continue;}
const index=c.interests.indexOf(x.topic);if(index<0){counts.unwanted++;continue;}if(muted.has(x.event)){counts.hidden++;continue;}
rows.push({...x,score:x.importance*10+Math.max(0,7-age)*2+(topics.length-index)*2,ageDays:age});
}
const cmp=(a,b)=>a<b?-1:a>b?1:0;
rows.sort((a,b)=>b.score-a.score||cmp(b.published,a.published)||cmp(a.event,b.event)||cmp(a.url,b.url)||cmp(JSON.stringify(a),JSON.stringify(b)));
const selected=[],events=new Set(),urls=new Set(),titles=new Set();let used=0;
for(const x of rows){const title=normalize(x.title);if(events.has(x.event)||urls.has(x.url)||(title&&titles.has(title))){counts.duplicate++;continue;}if(used+x.seconds>minutes*60){counts.budget++;continue;}events.add(x.event);urls.add(x.url);titles.add(title);used+=x.seconds;selected.push(x);}
return {date:c.date,budgetSeconds:minutes*60,estimatedSeconds:used,counts,updates:selected};
}
return Object.freeze({topics,select,canonical,seconds});
});
