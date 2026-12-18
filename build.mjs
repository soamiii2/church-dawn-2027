import fs from 'node:fs';
const sources=['days','media'].map(name=>'const '+name+'='+fs.readFileSync('src/'+name+'.json','utf8')+';');
sources.push('const page='+JSON.stringify(fs.readFileSync('src/page.html','utf8'))+';');
for(const file of ['sections','handler'])sources.push(fs.readFileSync('src/'+file+'.mjs','utf8'));
fs.mkdirSync('lib',{recursive:true});
fs.writeFileSync('lib/site.mjs',sources.join('\n'));
