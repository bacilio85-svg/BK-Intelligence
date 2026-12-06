'use strict';
(function(){
const B=globalThis.BKBriefing, $=id=>document.getElementById(id);
let items=globalThis.BKDemo, demo=true, hidden=new Set(), helpful=new Set();
function el(tag,text,parent){const n=document.createElement(tag);n.textContent=text;if(parent)parent.append(n);return n;}
for(const t of B.topics){const label=el('label','',$('topics'));label.className='topic';const cb=document.createElement('input');cb.type='checkbox';cb.value=t;cb.checked=true;label.append(cb,document.createTextNode(t));}
function message(text,error=false){$('status').textContent=text;$('status').className=error?'error':'';}
function render(){
$('cards').replaceChildren();
try{
const interests=[...$('topics').querySelectorAll('input:checked')].map(x=>x.value);
const result=B.select(items,{date:$('date').value,minutes:Number($('minutes').value),maxAgeDays:Number($('age').value),interests,hidden:[...hidden]});
message(result.updates.length+' updates · estimated '+result.estimatedSeconds+' of '+result.budgetSeconds+' seconds · '+Object.entries(result.counts).map(([k,v])=>k+': '+v).join(' · '));
if(!result.updates.length)el('p','No eligible updates. Adjust your interests, date or budget.',$('cards'));
for(const x of result.updates){
const card=el('article','',$('cards'));
el('p',x.topic+' · '+x.published+' · ~'+x.seconds+'s',card).className='meta';
el('h2',x.title,card);el('p',demo?'Fictional example':x.evidence,card).className='notice';
for(const [label,value] of [['Reported claim',x.fact],['Interpretation',x.interpretation],['Optional action',x.action]])if(value){const p=el('p','',card);el('strong',label+': ',p);p.append(document.createTextNode(value));}
const p=el('p','Source: '+x.source+' — ',card);
if(demo)p.append(document.createTextNode(x.url));else{const a=el('a','Open supplied source',p);a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';}
el('p','Ranking: '+x.score+' (supplied importance '+x.importance+'/5; recency and interest order)',card).className='meta';
const useful=el('button','Useful',card);useful.type='button';useful.setAttribute('aria-pressed',String(helpful.has(x.event)));useful.addEventListener('click',()=>{if(helpful.has(x.event))helpful.delete(x.event);else helpful.add(x.event);useful.setAttribute('aria-pressed',String(helpful.has(x.event)));});
const hide=el('button','Hide update',card);hide.type='button';hide.addEventListener('click',()=>{hidden.add(x.event);render();$('status').setAttribute('tabindex','-1');$('status').focus();});
}
}catch(e){message(e.message,true);}
}
$('settings').addEventListener('submit',e=>{e.preventDefault();render();});
function reset(){items=globalThis.BKDemo;demo=true;hidden.clear();helpful.clear();$('import').value='';$('date').value='2026-12-06';$('minutes').value='5';$('age').value='3';for(const cb of $('topics').querySelectorAll('input'))cb.checked=true;$('mode').textContent='Fictional demo — no live news, AI or independent verification.';render();}
let generation=0;$('reset').addEventListener('click',()=>{generation++;reset();});
$('import').addEventListener('change',async()=>{const n=++generation,f=$('import').files[0];if(!f)return;try{if(f.size>2000000)throw Error('File exceeds 2 MB');const data=JSON.parse(await f.text());if(n!==generation)return;if(!Array.isArray(data)||data.length>1000)throw Error('Expected a JSON array of up to 1000 updates');items=data;demo=false;hidden.clear();helpful.clear();$('date').value=new Date().toISOString().slice(0,10);$('mode').textContent='Imported claims — neither publication metadata nor content independently verified.';render();}catch(e){if(n===generation)message('Import rejected; previous data unchanged: '+e.message,true);}});
reset();
})();
