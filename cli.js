'use strict';
const fs = require('node:fs');
const BK = require('./core');
const usage = 'Usage: node cli.js <validate|digest|merge> <backup.json> [YYYY-MM-DD|incoming.json] [--include-titles]';
function run(args) {
  const [command, file, extra, flag, ...rest] = args;
  if (!file || rest.length || !['validate','digest','merge'].includes(command)) throw Error(usage);
  function load(path) {
    const stat = fs.statSync(path);
    if (!stat.isFile() || stat.size > 12_000_000) throw Error('Expected a regular JSON file under 12 MB');
    const raw = fs.readFileSync(path,'utf8');
    if (Buffer.byteLength(raw,'utf8') > 12_000_000) throw Error('Backup too large');
    return BK.pack(BK.unpack(JSON.parse(raw)));
  }
  const backup = load(file);
  if (command === 'validate') {
    if (extra !== undefined) throw Error(usage);
    return {ok:true,version:1,items:backup.items.length};
  }
  if (command === 'digest') {
    if (!extra || (flag !== undefined && flag !== '--include-titles')) throw Error(usage);
    return BK.digest(backup,extra,{includeTitles:flag==='--include-titles'});
  }
  if (!extra || flag !== undefined) throw Error(usage);
  const result = BK.mergeBackups(backup,load(extra));
  if (!result.ok) throw Error('Conflicting record IDs: '+result.conflicts.join(', '));
  return result.backup;
}
if (require.main===module) {
  try { process.stdout.write(JSON.stringify(run(process.argv.slice(2)),null,2)+'\n'); }
  catch(e) { process.stderr.write('BK: '+e.message+'\n'); process.exitCode=1; }
}
module.exports = {run};
