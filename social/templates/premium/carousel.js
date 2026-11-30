const {chromium}=require('playwright');const fs=require('fs');
const A=__dirname+'/';const OUT=__dirname+'/car4/';fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
const css=`@font-face{font-family:I;src:url(inter-latin-500-normal.woff2);font-weight:500}@font-face{font-family:I;src:url(inter-latin-700-normal.woff2);font-weight:700}
@font-face{font-family:I;src:url(inter-latin-800-normal.woff2);font-weight:800}@font-face{font-family:S;src:url(instrument-serif-latin-400-italic.woff2);font-style:italic}
:root{--ink:#0A0D14;--lime:#A4F51C;--or:#F26A1B;--cream:#F3EFE7}
html,body{margin:0;width:1080px;height:1350px;overflow:hidden;font-family:I,'Noto Color Emoji',sans-serif;-webkit-font-smoothing:antialiased}
body.ink{background:radial-gradient(900px 700px at 85% 0%,#A4F51C14,transparent 60%),radial-gradient(800px 600px at 0% 100%,#F26A1B12,transparent 60%),var(--ink);color:#F4F2EC}
body.lime{background:var(--lime);color:var(--ink)}body.or{background:var(--or);color:var(--ink)}body.cream{background:var(--cream);color:var(--ink)}
.grain{position:absolute;inset:0;opacity:.07;mix-blend-mode:overlay;pointer-events:none}
.top{position:absolute;top:84px;left:100px;right:100px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:21px;letter-spacing:5px}
.top .b{display:flex;align-items:center;gap:14px}.top img{width:38px}
.top .pg{font-family:S;font-style:italic;font-size:34px;letter-spacing:0;font-weight:400}
.w{position:absolute;left:100px;right:100px;top:200px;bottom:170px;display:flex;flex-direction:column;justify-content:center}
.kick{font-family:S;font-style:italic;font-size:58px;line-height:1.05;margin-bottom:26px;opacity:.9}
.lab{font-weight:700;font-size:22px;letter-spacing:6px;margin-bottom:30px;opacity:.7}
.h{font-weight:800;font-size:112px;line-height:.98;letter-spacing:-5px}
.h.m{font-size:96px;letter-spacing:-4px}.h.s{font-size:84px;letter-spacing:-3.5px}
.h i{font-family:S;font-style:italic;font-weight:400;letter-spacing:-1px;font-size:1.1em}
.ink .h i{color:var(--lime)}.cream .h i{color:var(--or)}.lime .h i{color:#0A0D14}.or .h i{color:#fff}.h i{white-space:nowrap}.or .h i{color:#fff}
.p{font-weight:500;font-size:38px;line-height:1.42;margin-top:40px;opacity:.78;max-width:820px}
.rule{height:2px;background:currentColor;opacity:.18;margin:44px 0 0}
.ls{margin-top:30px}.li{display:flex;align-items:baseline;gap:30px;padding:26px 0;border-bottom:2px solid;border-color:rgba(127,127,127,.25);font-weight:700;font-size:44px;letter-spacing:-1px}
.li .n{font-family:S;font-style:italic;font-weight:400;font-size:46px;opacity:.6;width:56px}.li .r{margin-left:auto;font-weight:500;font-size:32px;opacity:.65;letter-spacing:0}
.ink .li .n{color:var(--lime);opacity:1}
.bar{margin-top:56px;height:26px;border-radius:13px;background:rgba(255,255,255,.12);overflow:hidden}.bar i{display:block;height:100%;width:68%;background:var(--lime);border-radius:13px}
.bl{display:flex;justify-content:space-between;font-weight:700;font-size:30px;margin-top:20px;opacity:.85}
.ex{font-weight:700;font-size:18px;letter-spacing:5px;opacity:.45;margin-top:22px}
.swipe{position:absolute;bottom:86px;right:100px;font-family:S;font-style:italic;font-size:40px}
.cta{margin-top:44px;border-radius:30px;padding:38px 42px;background:var(--ink);color:#F4F2EC}
.ink .cta{background:#141925;border:1.5px solid #ffffff1f}
.cta .act{font-weight:800;font-size:44px;letter-spacing:-1px;line-height:1.15}.cta .act b{color:var(--lime)}
.cta .row{display:flex;gap:22px;margin-top:22px;font-weight:500;font-size:29px;line-height:1.4;opacity:.85}.cta .row span{font-weight:700;font-size:19px;letter-spacing:4px;color:var(--lime);width:150px;flex:none;padding-top:7px;opacity:1}`;
const grain=`<svg class="grain" width="1080" height="1350"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1 0"/></filter><rect width="100%" height="100%" filter="url(#g)"/></svg>`;
const cta=(act,why,now)=>`<div class="cta"><div class="act">${act}</div><div class="row"><span>WHY</span><div>${why}</div></div><div class="row"><span>WHY NOW</span><div>${now}</div></div></div>`;
const L=(items)=>`<div class="ls">${items.map((t,i)=>{const [a,r]=Array.isArray(t)?t:[t,''];return `<div class="li"><span class="n">0${i+1}</span>${a}${r?`<span class="r">${r}</span>`:''}</div>`}).join('')}</div>`;
const COACH=`DM us <b>"COACH"</b>. We set up your team this week: console, team code and a home challenge, ready to assign.`;
const POSTS={
 'C1-work-at-home':['FOR COACHES',[
  ['or',`<div class="kick">Every coach says it.</div><div class="h">"Work on it at home."</div><div class="p" style="opacity:1;font-weight:700;font-size:46px">Players nod. But...</div>`,1],
  ['ink',`<div class="h">You never <i>know</i> if it happened.</div><div class="p">No log. No proof. Just hope until the next practice.</div>`,1],
  ['lime',`<div class="lab">HERE'S THE FIX</div><div class="h s">Make home <i>visible.</i></div>${L(['Assign it once','They check it off','You see who did it'])}${cta(COACH,'Know who put in the work before you walk on the field.','Winter break is coming. Weeks with no practice. Set it up before, not after.')}`]]],
 'C2-165-hours':['FOR COACHES',[
  ['lime',`<div class="h">You get them <i>3 hours</i> a week.</div><div class="p" style="opacity:1;font-weight:700;font-size:46px">The other 165 decide how good they get.</div>`,1],
  ['ink',`<div class="h m">Practice teaches it. <i>Home builds it.</i></div>${cta(COACH,'You finally see what happens in the 165.','Winter break means weeks without practice. Make those hours count.')}`]]],
 'C3-7-day-challenge':['FOR COACHES',[
  ['cream',`<div class="kick">Coaches, steal this.</div><div class="h">The 7-day <i>at-home</i> challenge.</div><div class="p">3 tests. 2 minutes each. Beat your Day 1.</div>`,1],
  ['ink',`<div class="lab">THE TESTS</div><div class="h s">Count every rep.</div>${L([['Toe taps','2:00'],['Right-foot wall passes','2:00'],['Left-foot wall passes','2:00']])}`,1],
  ['lime',`<div class="lab">PICK YOUR DISTANCE</div><div class="h s">Same spot <i>all week.</i></div>${L([['5 ft from the wall','newer players'],['10 ft from the wall','sharper players']])}<div class="p">So the numbers actually mean something.</div>`,1],
  ['or',`<div class="lab">LOG IT</div><div class="h s">Beat <i>Day 1.</i></div>${L([['Day 1 · toe taps','142'],['Day 4 · toe taps','168'],['Day 7 · toe taps','191']])}<div class="ex">EXAMPLE</div>`,1],
  ['ink',`<div class="h m">Who went <i>7 for 7?</i></div>${cta(`DM us <b>"COACH"</b>. We'll load this challenge for your team this week.`,'You see every rep, every day, without chasing anyone.','Run it over winter break, when they need it most.')}`]]],
 'X1-500-touches':['FOR PLAYERS',[
  ['or',`<div class="kick">Players, steal this.</div><div class="h">500 touches. <i>10 minutes.</i></div>`,1],
  ['ink',`<div class="lab">THE ROUTINE · NO BREAKS</div>${L([['Toe taps','2:00'],['Bell touches','2:00'],['Inside-outside rolls','2:00'],['Sole rolls','2:00'],['Wall passes, R then L','2:00']])}`,1],
  ['lime',`<div class="h m">Every day = <i>3,500</i> a week.</div>${cta(`Log every session free at <b>streakfc.app</b>.`,'Your streak and touches stack up where you can see them.','Winter break. No practice. Your streak keeps going.')}`]]],
 'P1-new-boots':['FOR PARENTS',[
  ['lime',`<div class="kick">Parents, you've heard this.</div><div class="h">"I want <i>new boots.</i>"</div>`,1],
  ['ink',`<div class="h">What if they <i>earned</i> them?</div>`,1],
  ['or',`<div class="lab">IN THE APP</div><div class="h m">They pitch the reward. <i>You set the goal.</i></div>`,1],
  ['ink',`<div class="h s">Every session <i>fills the bar.</i></div><div class="bar"><i></i></div><div class="bl"><span>New boots 👟</span><span>68%</span></div><div class="ex">EXAMPLE</div><div class="p">You watch it climb. No reminders needed.</div>`,1],
  ['cream',`<div class="h m">Goal hit. Boots earned. <i>Zero nagging.</i></div>${cta(`Set up their reward free at <b>streakfc.app</b>.`,'They work for it. You stop asking.','Boots on the holiday list? Make them earn them by Christmas.')}`]]],
 'P2-new-ball':['FOR PARENTS',[
  ['or',`<div class="kick">Parents.</div><div class="h">Your kid wants the <i>new ball.</i></div>`,1],
  ['lime',`<div class="h" style="font-size:150px;letter-spacing:-7px"><i>2,500</i><br>touches first.</div>`,1],
  ['ink',`<div class="lab">THE CHALLENGE</div>${L(['Toe taps','Sole rolls','Wall passes','Juggles'])}<div class="p">Every touch logs in the app. You watch it add up.</div>`,1],
  ['cream',`<div class="h m">Make it the <i>winter break</i> challenge.</div>${cta(`Start free at <b>streakfc.app</b>. Tag the kid who needs this.`,'250 touches a day = the new ball in 10 days.','Break starts soon. Start the count today.')}`]]],
};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1350}});
for(const [k,[tag,sl]] of Object.entries(POSTS)){for(let i=0;i<sl.length;i++){const [bg,h,sw]=sl[i];
 fs.writeFileSync(A+'_c.html',`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${bg}">${grain}<div class="top"><div class="b"><img src="mark.png">STREAKFC · ${tag}</div><div class="pg">${String(i+1).padStart(2,'0')} / ${String(sl.length).padStart(2,'0')}</div></div><div class="w">${h}</div>${sw?'<div class="swipe">swipe →</div>':''}</body></html>`);
 await p.goto('file://'+A+'_c.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(120);
 await p.screenshot({path:`${OUT}${k}-${String(i+1).padStart(2,'0')}.png`});}}
fs.unlinkSync(A+'_c.html');await b.close();})();
