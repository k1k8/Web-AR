// Run from any directory: node apply-v204.cjs "path/to/Web-AR"
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(process.argv[2] || process.cwd());
const configPath='js/ticket-config.js';
const config = fs.readFileSync(path.join(__dirname, configPath),'utf8');
const changes = {
  'js/ticket.js': [["+'/functions/v1/gorakujou-issue'", "+'/functions/v1/'+encodeURIComponent(cfg.issueFunction || 'super-processor')"]],
  'js/launch.js': [['ticket.js?v=197','ticket.js?v=204']],
  'index.html': [['js/ticket-config.js?v=200','js/ticket-config.js?v=204'],['js/launch.js?v=206','js/launch.js?v=207']]
};
const staged = [];
try {
 const old = fs.readFileSync(path.join(root,configPath),'utf8');
 if(!old.includes('gorakujou-2026') || !old.includes('aywcprmjmryxxuvpvzxv.supabase.co') || old.includes('demo:true')) throw Error('Not the expected production config.');
 staged.push([configPath,config]);
 for(const [file,replacements] of Object.entries(changes)){
  let source=fs.readFileSync(path.join(root,file),'utf8');
  for(const [from,to] of replacements){
   if(source.includes(to) && !source.includes(from)) continue;
   if(source.split(from).length!==2) throw Error('Unexpected version or ambiguous match: '+file+' / '+from);
   source=source.replace(from,to);
  }
  staged.push([file,source]);
 }
 for(const [file,source] of staged){const dest=path.join(root,file); if(!fs.existsSync(dest+'.v204-backup'))fs.copyFileSync(dest,dest+'.v204-backup'); fs.writeFileSync(dest,source,'utf8');console.log('Updated: '+file);}
 console.log('Done. Check the site key against Cloudflare; upload only the four changed files, not backups.');
} catch(e){console.error(e.message);process.exitCode=1;}
