'use strict';
const {URL}=require('node:url');
const categories=['AI & technology','Architecture & design','Business & markets','Media & culture','Lifestyle','Science'];
function selectUpdates(items, config) {
  function iso(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;}
  function str(s,n){if(typeof s!=='string'||!s.trim()||s.length>n)throw Error('Invalid text field');return s.trim();}
  if(!config||!iso(config.date)||!Array.isArray(config.interests)||!config.interests.length||config.interests.some(x=>!categories.includes(x))||new Set(config.interests).size!==config.interests.length)throw Error('Invalid briefing settings');
  const {date,interests,minutes=5,maxAgeDays=3}=config;
  if(!Number.isInteger(minutes)||minutes<1||minutes>30||!Number.isInteger(maxAgeDays)||maxAgeDays<0||maxAgeDays>30||!Array.isArray(items)||items.length>1000)throw Error('Invalid briefing limits');
  const eligible=[];let excluded=0;
  for(const x of items){
    if(!x||!categories.includes(x.category)||!iso(x.published)||!Number.isInteger(x.minutes)||x.minutes<1||x.minutes>30)throw Error('Invalid update');
    const event=str(x.event,100),title=str(x.title,200),changed=str(x.changed,600),why=str(x.why,600),source=str(x.source,100),url=new URL(str(x.url,2000));
    if(url.protocol!=='https:'||url.username||url.password)throw Error('Expected HTTPS source URL without credentials');
    url.hash='';
    const age=(Date.parse(date)-Date.parse(x.published))/86400000;
    if(age<0||age>maxAgeDays||!interests.includes(x.category)){excluded++;continue;}
    eligible.push({event,title,category:x.category,published:x.published,minutes:x.minutes,changed,why,source,url:url.href,evidence:'supplied; not independently verified'});
  }
  const cmp=(a,b)=>a<b?-1:a>b?1:0;
  eligible.sort((a,b)=>interests.indexOf(a.category)-interests.indexOf(b.category)||cmp(b.published,a.published)||cmp(a.event,b.event)||cmp(a.url,b.url));
  const selected=[],events=new Set(),urls=new Set();let used=0;
  for(const x of eligible){
    if(events.has(x.event)||urls.has(x.url)||used+x.minutes>minutes){excluded++;continue;}
    events.add(x.event);urls.add(x.url);used+=x.minutes;selected.push(x);
  }
  return {date,minutesBudget:minutes,estimatedMinutes:used,excluded,updates:selected};
}
module.exports={selectUpdates};
