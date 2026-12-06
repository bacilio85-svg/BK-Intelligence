const test=require('node:test');const assert=require('node:assert/strict');const {selectUpdates}=require('../radar');
const a={event:'demo',title:'Fictional technology launch',category:'AI & technology',published:'2026-12-06',minutes:2,changed:'Synthetic example.',why:'Illustrates potential relevance.',source:'Example',url:'https://example.com/demo'};
const c={date:'2026-12-06',interests:['AI & technology','Lifestyle'],minutes:3};
test('source and explicit verification limitation retained',()=>{const d=selectUpdates([a],c);assert.equal(d.updates[0].url,a.url);assert.match(d.updates[0].evidence,/not independently verified/);});
test('same event and repeated URL excluded',()=>{assert.equal(selectUpdates([a,{...a,url:'https://example.com/other'}],{...c,minutes:10}).updates.length,1);assert.equal(selectUpdates([a,{...a,event:'other',url:a.url+'#part'}],{...c,minutes:10}).updates.length,1);});
test('reading budget enforced',()=>assert.equal(selectUpdates([a,{...a,event:'other',url:'https://example.com/other'}],c).estimatedMinutes,2));
test('stale, future and unwanted topics excluded',()=>assert.equal(selectUpdates([{...a,published:'2026-11-01'},{...a,published:'2026-12-07'},{...a,category:'Science'}],c).updates.length,0));
test('invalid dates and unsafe links rejected',()=>{assert.throws(()=>selectUpdates([{...a,published:'2026-02-30'}],c));assert.throws(()=>selectUpdates([{...a,url:'javascript:alert(1)'}],c));});
test('preferred category ranks before later interest',()=>{const lifestyle={...a,category:'Lifestyle',event:'life',url:'https://example.com/life'};assert.equal(selectUpdates([lifestyle,a],c).updates[0].category,'AI & technology');});
