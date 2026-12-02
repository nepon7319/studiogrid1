import fs from 'node:fs';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'dist');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'app.js'),'utf8');
const required=['index.html','app.js','styles.css','modern.css','pro.css','atelier.css','welcome-motion.css','manifest.webmanifest','sw.js','icon.svg'];
const failures=[];
for(const file of required)if(!fs.existsSync(path.join(root,file)))failures.push(`missing file: ${file}`);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
const duplicateIds=ids.filter((id,index)=>ids.indexOf(id)!==index);
if(duplicateIds.length)failures.push(`duplicate ids: ${[...new Set(duplicateIds)].join(', ')}`);
const dynamicIds=new Set(['addEmployee','addExercise','advanceLead','bookCourse','cancelEmail','cancelMemberNo','courseAttendance','createFollowup','editCompany','messageTemplate','messageText','onlineAgb','onlineOrder','onlineSepa','openIntegrations','savePlan','saveSettings','sendLeadMessage','settingCreditor','settingDunning','settingFourEyes','settingSender','settingStudioName','sharePlan','submitCancel','submitWithdraw','withdrawConfirm']);
const references=[...js.matchAll(/getElementById\('([^']+)'\)/g)].map(match=>match[1]);
const missing=[...new Set(references.filter(id=>!ids.includes(id)&&!dynamicIds.has(id)))];
if(missing.length)failures.push(`missing DOM targets: ${missing.join(', ')}`);
if(!html.includes('manifest.webmanifest'))failures.push('manifest link missing');
if(!html.includes("serviceWorker.register")&&!html.includes("serviceWorker.getRegistrations"))failures.push('service worker lifecycle handling missing');
if(js.includes('lokale Demo-Aktion ausgeführt'))failures.push('generic demo button fallback must not ship');
const bareButtons=[...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)].filter(match=>{const attrs=match[1];return!(/\bid=|\bdata-|\btype=["']submit["']/.test(attrs)||/class=["'][^"']*(segmented|schedule-nav)/.test(attrs))});
const allowedBareLabels=new Set(['Heute','Woche','←','→','＋ Standort analysieren','Vergleich öffnen','Alle Kategorien ⌄','Senden','Workspace erstellen ↗','Sicher anmelden ↗','•••']);
const unexpectedBare=bareButtons.map(match=>match[2].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()).filter(label=>!allowedBareLabels.has(label));
if(unexpectedBare.length)failures.push(`unclassified buttons: ${unexpectedBare.join(', ')}`);
if(failures.length){console.error(failures.join('\n'));process.exit(1)}
console.log(`release-check passed: ${required.length} assets, ${ids.length} ids, ${references.length} DOM references`);
