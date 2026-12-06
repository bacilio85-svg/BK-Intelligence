/* BK Intelligence — local dashboard core, v0.2.0 */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BK = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const modules = ['Architecture', 'Trading', 'Media', 'Radar', 'Life', 'Automation'];
  const priorities = ['High', 'Normal', 'Low'];
  const statuses = ['Open', 'In progress', 'Done'];
  function clean(item) {
    if (!item || typeof item !== 'object') throw Error('Invalid record');
    const {id, module, title, priority, status, due = '', notes = '', link = ''} = item;
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw Error('Invalid ID');
    if (!modules.includes(module) || !priorities.includes(priority) || !statuses.includes(status)) throw Error('Invalid module, priority or status');
    if (typeof title !== 'string' || !title.trim() || title.length > 200) throw Error('Title required (max 200 characters)');
    if (typeof notes !== 'string' || notes.length > 4000) throw Error('Notes too long');
    if (typeof due !== 'string' || (due && (!/^\d{4}-\d{2}-\d{2}$/.test(due) || Number.isNaN(Date.parse(due)) || new Date(due).toISOString().slice(0,10) !== due))) throw Error('Invalid date');
    if (typeof link !== 'string' || link.length > 2000) throw Error('Invalid link');
    if (link) { let url; try { url = new URL(link); } catch { throw Error('Use a full HTTPS or HTTP link'); } if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw Error('Use a public HTTP(S) URL without credentials'); }
    return {id, module, title: title.trim(), priority, status, due, notes, link};
  }
  function unpack(input) {
    if (!input || input.version !== 1 || !Array.isArray(input.items) || input.items.length > 2000) throw Error('Invalid or unsupported backup');
    const items = input.items.map(clean);
    if (new Set(items.map(x => x.id)).size !== items.length) throw Error('Duplicate record IDs');
    return items;
  }
  function pack(items) { return {version:1, items:unpack({version:1,items})}; }
  function validDate(value) {
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  }
  // Urgent overdue work first; then priority, due date and stable record ID.
  function triage(input, today) {
    if (!validDate(today)) throw Error('Expected an ISO calendar date');
    const items = unpack(input);
    const rank = x => x.due && x.due < today ? 0 : x.due === today ? 1 : 2;
    const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;
    return items.filter(x => x.status !== 'Done').sort((a,b) => rank(a)-rank(b) || priorities.indexOf(a.priority)-priorities.indexOf(b.priority) || compare(a.due || '9999-12-31',b.due || '9999-12-31') || compare(a.id,b.id));
  }
  // Aggregate-only mode deliberately excludes every user-supplied text field.
  function digest(input, today, options = {}) {
    const queue = triage(input,today);
    const items = unpack(input);
    const counts = xs => ({open:xs.length,overdue:xs.filter(x=>x.due && x.due<today).length,dueToday:xs.filter(x=>x.due===today).length,high:xs.filter(x=>x.priority==='High').length});
    const report = {version:1,date:today, totals:{...counts(queue),done:items.length-queue.length},modules:modules.map(module=>({module,...counts(queue.filter(x=>x.module===module))}))};
    if (options.includeTitles === true) report.queue = queue.map(({module,title,priority,status,due})=>({module,title,priority,status,due}));
    return report;
  }
  function mergeBackups(current, incoming) {
    const a=unpack(current), b=unpack(incoming), seen=new Map(a.map(x=>[x.id,x]));
    let added=0, unchanged=0; const conflicts=[];
    for (const x of b) {
      if (!seen.has(x.id)) { seen.set(x.id,x); added++; }
      else if (JSON.stringify(seen.get(x.id))===JSON.stringify(x)) unchanged++;
      else conflicts.push(x.id);
    }
    if (conflicts.length) return {ok:false,conflicts,added:0,unchanged,backup:pack(a)};
    return {ok:true,conflicts:[],added,unchanged,backup:pack([...seen.values()])};
  }
  function summarize(items, today) {
    const pending = items.filter(x => x.status !== 'Done');
    const overdue = pending.filter(x => x.due && x.due < today);
    const dueToday = pending.filter(x => x.due === today);
    const high = pending.filter(x => x.priority === 'High');
    const order = [...pending].sort((a,b) => priorities.indexOf(a.priority)-priorities.indexOf(b.priority) || (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31') || a.title.localeCompare(b.title));
    return {open:pending.length, overdue, dueToday, high, order, done:items.length-pending.length};
  }
  function safeTitle(s) { return s.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g,' ').replace(/[\\`*_{}\[\]<>#|!~]/g,'\\$&'); }
  function briefing(items,today) {
    const s = summarize(items,today);
    return ['# BK Intelligence — Daily Briefing',today, '', `Open: ${s.open} | Overdue: ${s.overdue.length} | Due today: ${s.dueToday.length} | High priority: ${s.high.length} | Done: ${s.done}`, ...modules.flatMap(m => ['', `## BK ${m}`, ...(s.order.filter(x => x.module === m).map(x => `- [${x.priority}] ${safeTitle(x.title)} (${x.status}${x.due ? ', due '+x.due : ''}${x.due && x.due < today ? ', OVERDUE' : ''})`) || []) , ...(s.order.some(x => x.module===m)?[]:['- No open items'])])].join('\n');
  }
  return {modules, priorities, statuses, clean, unpack, pack, summarize, briefing, triage, digest, mergeBackups};
});
