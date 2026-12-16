// Weekly MSA challenge leaderboard story (1080x1920). Kids show as their jersey avatar + first initial + XP. No names.
// Usage: node board.js rows.json out.png "Week 1" [index.html path]
// rows.json = output of sfc_org_challenge_rows (array of {nickname, avatar, has_avatar, color, week_xp, days}), plus {ends:"YYYY-MM-DD"} optional via env ENDS
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,rowsPath,out,label='This week',appPath=path.join(__dirname,'../../index.html')]=process.argv;
const rows=JSON.parse(fs.readFileSync(rowsPath,'utf8')).filter(r=>+r.week_xp>0).sort((a,b)=>b.week_xp-a.week_xp||b.days-a.days);
const total=JSON.parse(fs.readFileSync(rowsPath,'utf8')).length;
const ends=process.env.ENDS||'2027-01-04';
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 // borrow the app's own jersey renderer so avatars match what kids see
 await p.setContent(`<script>${(fs.readFileSync(appPath,'utf8').match(/const KITS = \{[\s\S]*?\n\};/)||[''])[0]}</script>`).catch(()=>{});
 const app=fs.readFileSync(appPath,'utf8');
 const grab=n=>{const i=app.indexOf(n);let d=0,j=app.indexOf('{',i);for(let k=j;k<app.length;k++){if(app[k]==='{')d++;else if(app[k]==='}'){d--;if(!d)return app.slice(i,k+1)+(app[k+1]===';'?';':'');}}};
 const code=['function safeCol','function esc(','const KITS','function jerseySVG','function kitCfg','function seasonKit('].map(n=>app.includes(n)?grab(n):'').join('\n');
 const svgs=await p.evaluate(({code,rows})=>{try{(0,eval)(code+';window.__J=jerseySVG;window.__K=kitCfg;');}catch(e){window.__ERR=String(e);}
   const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
   return rows.map(r=>{try{if(r.has_avatar&&r.avatar&&window.__J)return window.__J(window.__K(r.avatar));}catch(e){}return null;});},{code,rows:rows.slice(0,8)});console.error(await p.evaluate(()=>window.__ERR||'jersey ok'));
 const col=c=>/^#[0-9a-fA-F]{3,8}$/.test(c||'')?c:'#2de0ea';
 const left=Math.max(0,Math.round((new Date(ends+'T12:00')-new Date(new Date().toLocaleDateString('en-CA',{timeZone:'America/Phoenix'})+'T12:00'))/864e5));
 const li=rows.slice(0,8).map((r,i)=>{const ini=((r.nickname||'?').trim()[0]||'?').toUpperCase();
   const av=svgs[i]?`<div class="av j">${svgs[i]}</div>`:`<div class="av" style="background:${col(r.color)}">${ini}</div>`;
   return `<div class="row${i<3?' lead':''}"><div class="rk">${i===0?'👑':i+1}</div>${av}<div class="ini">${ini}.</div><div class="d">${r.days} day${r.days==1?'':'s'}</div><div class="xp">${(+r.week_xp).toLocaleString()}<span>XP</span></div></div>`;}).join('');
 const F=f=>'file://'+path.join(__dirname,f);
 const html=`<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:I;src:url(${F('inter-latin-700-normal.woff2')});font-weight:700}@font-face{font-family:I;src:url(${F('inter-latin-800-normal.woff2')});font-weight:800}@font-face{font-family:I;src:url(${F('inter-latin-500-normal.woff2')});font-weight:500}@font-face{font-family:S;src:url(${F('instrument-serif-latin-400-italic.woff2')});font-style:italic}
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:I,'Noto Color Emoji',sans-serif;color:#F4F2EC;background:radial-gradient(1000px 800px at 90% 5%,#0caab555,transparent 60%),radial-gradient(900px 700px at 0% 100%,#A4F51C14,transparent 60%),#052c2d}
.top{position:absolute;top:270px;left:90px;right:90px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:21px;letter-spacing:5px}.top img{height:44px}.top .x{opacity:.6}
.h{position:absolute;top:350px;left:90px;right:90px}.k{font-family:S;font-style:italic;font-size:54px;opacity:.9}.t{font-weight:800;font-size:96px;letter-spacing:-4px;line-height:.98;margin-top:10px}.t i{font-family:S;font-weight:400;color:#2de0ea;letter-spacing:-1px}
.sub{font-weight:500;font-size:30px;opacity:.75;margin-top:18px}
.list{position:absolute;top:690px;left:90px;right:90px}
.row{display:flex;align-items:center;gap:22px;height:78px;padding:0 24px;margin-bottom:10px;border-radius:22px;background:#ffffff0b;border:1.5px solid #ffffff14}.row.lead{background:#2de0ea14;border-color:#2de0ea44}
.rk{width:52px;text-align:center;font-weight:800;font-size:30px;opacity:.85}.av{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:28px;color:#052c2d;overflow:hidden}.av.j{background:#0b1220}.av svg{width:50px;height:50px}
.ini{font-weight:800;font-size:38px;width:70px}.d{font-weight:500;font-size:24px;opacity:.6;flex:1}.xp{font-weight:800;font-size:38px;letter-spacing:-1px}.xp span{font-size:18px;letter-spacing:3px;opacity:.6;margin-left:8px}
.empty{font-weight:700;font-size:44px;text-align:center;margin-top:120px;opacity:.85}
.foot{position:absolute;bottom:360px;left:90px;right:90px;font-weight:700;font-size:28px;line-height:1.4;opacity:.85}.foot b{color:#facc15}
</style></head><body><div class="top"><img src="${F('mark.png')}">STREAKFC <span class="x">×</span> <img src="${F('msa-shield.png')}"> MSA</div>
<div class="h"><div class="k">${label}.</div><div class="t">Winter Break <i>Leaderboard</i></div><div class="sub">${rows.length} of ${total} players on the board · ${left ? left+' day'+(left===1?'':'s')+' left' : 'final day'}</div></div>
<div class="list">${li||'<div class="empty">The board is wide open.<br>First session takes the lead.</div>'}</div>
<div class="foot">Find your jersey. 🎁 <b>Most XP on Jan 4 wins a prize from Coach James.</b><br>Log every session in StreakFC.</div></body></html>`;
 await p.setViewportSize({width:1080,height:1920});const tmp=path.join(__dirname,'_board.html');fs.writeFileSync(tmp,html);await p.goto('file://'+tmp,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
 await p.screenshot({path:out});fs.unlinkSync(tmp);await b.close();console.log('wrote',out,'rows',rows.length);})();
