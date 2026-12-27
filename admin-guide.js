/* "How do I…?" step-by-step guide and practice mode for the admin.
   The guide only points and explains: the person always makes the tap. While a step is showing, taps outside the marked place are ignored.
   Practice mode (window.GPR) answers every admin request from this file, so nothing reaches the server, a customer or an invoice number. It ends on reload. */
(function(){
'use strict';
const S=document.createElement('style');S.textContent=`
.gd-ov{position:fixed;inset:0;z-index:9700;background:#fbf6ec;overflow:auto;padding:16px 14px 40px}.gd-in{max-width:560px;margin:0 auto}
.gd-j{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:#fff;border:1.5px solid #eadfc9;border-radius:14px;padding:12px;margin-top:9px;font:inherit;color:#3b2416;cursor:pointer}
.gd-j i{font-style:normal;font-size:25px;width:32px;text-align:center}.gd-j span{flex:1;min-width:0}.gd-j b{display:block;font-size:16px}.gd-j small{color:#6b5a4c;font-size:13px}.gd-j em{font-style:normal;color:#257c4a;font-weight:800;font-size:13px;white-space:nowrap}
.gd-hole{position:fixed;z-index:9710;border-radius:14px;border:3px solid #ffc93c;box-shadow:0 0 0 200vmax rgba(30,18,10,.6);pointer-events:none;transition:left .15s,top .15s,width .15s,height .15s}
.gd-c{position:fixed;z-index:9720;left:12px;right:12px;max-width:440px;margin:0 auto;background:#fff;border-radius:16px;padding:14px 16px;font-size:15px;line-height:1.4;color:#3b2416;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.gd-c .k{font-size:12px;font-weight:800;letter-spacing:.05em;color:#b4532a}.gd-c h3{margin:3px 0;font-size:18.5px;line-height:1.25}.gd-w{background:#fff1e0;border-radius:10px;padding:8px 11px;margin-top:9px;font-size:14px;font-weight:700}
.gd-f{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px}.gd-f div{display:flex;gap:8px}.gd-x{background:none;border:0;color:#6b5a4c;font:inherit;padding:8px 0;cursor:pointer;text-decoration:underline}
.gd-c.no{animation:gdno .3s}@keyframes gdno{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}@media (prefers-reduced-motion:reduce){.gd-c.no{animation:none}.gd-hole{transition:none}}
.gd-pb{position:fixed;left:0;right:0;top:0;z-index:9690;background:#174a80;color:#fff;font-size:13.5px;font-weight:700;display:flex;justify-content:center;align-items:center;gap:12px;padding:calc(6px + env(safe-area-inset-top)) 10px 6px}.gd-pb button{border:0;border-radius:8px;background:#ffc93c;color:#17324d;font:inherit;font-weight:800;padding:5px 11px;cursor:pointer}body.gd-pr{padding-top:40px}body.gd-pr .ocrd[open]{top:38px}body.gd-pr #poOv{top:38px!important}body.gd-pr .wcv{top:38px!important;height:calc(100vh - 38px)!important;height:calc(100dvh - 38px)!important}
.gd-open{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:#e8f0fb;border:1.5px solid #b9cdee;border-radius:14px;padding:12px 14px;margin:0 0 12px;font:inherit;color:#17324d;cursor:pointer}.gd-open i{font-style:normal;font-size:23px}.gd-open b{display:block;font-size:15.5px}.gd-open small{font-size:13px;color:#3f5a75}`;
document.head.appendChild(S);
const vis=e=>!!e&&e.isConnected&&e.offsetWidth>0&&e.offsetHeight>0&&getComputedStyle(e).visibility!=='hidden';
const f=s=>()=>[...document.querySelectorAll(s)].find(vis)||null;
const OPEN='details.ocrd[open] ',cur=()=>f('details.ocrd[open]')(),ord=()=>G.oid?(D.orders||[]).find(o=>o.id===G.oid):null,sec=k=>()=>{const e=f('#poIn '+k)();return e?e.closest('#poIn>div'):null};
const openStep=t=>({q:()=>f('#panel')(),big:1,t:t,x:'Read the name, the cake and the time on the cards. Tap the one you need.',m:'No orders are showing. Tap “All” at the top of the list, or stop the guide.',until:()=>{const c=cur();if(c)G.oid=c.dataset.id;return !!c}});
const tabStep=(k,n)=>({q:f('[data-tab="'+k+'"]'),t:'Tap “'+n+'”',x:'This opens the '+n+' page.',until:()=>tab===k,skip:()=>tab===k&&!cur()&&!(k==='wa'&&WS.thr)});
const J=[
{id:'bake',i:'🍰',t:'What do I bake today?',s:'See the list for any day',st:[
 tabStep('cal','Calendar'),
 {q:()=>f('.cl-g')(),big:1,t:'Tap the day',x:'Today has a mark around it. A red dot means there is work to do, green means it is done.',until:()=>!!(CAL.sel&&(CAL.gd=CAL.sel)&&G.tap)},
 {q:()=>f('.cl-bk')(),t:'This is what to make',x:'It adds up every order for that day. Cancelled and delivered orders are left out.',m:'There is nothing to make on this day. Go back and pick another day.',next:1},
 {q:()=>f('#panel details.ocrd')(),t:'The orders are below',x:'Tap an order any time to see its cake message, notes and delivery time.',m:'There are no orders on this day.',next:1}]},
{id:'start',i:'👩‍🍳',t:'I started baking',s:'Mark an order as Baking',st:[
 tabStep('orders','Orders'),openStep('Tap the order you are baking'),
 {q:f(OPEN+'.ofacts'),t:'Check the cake',x:'Match the cake, size and time with what you are making. Look for a 📝 note lower down too.',next:1},
 {q:f(OPEN+'details[data-k^="st|"]>summary'),t:'Tap “All steps”',x:'It opens the list of steps for this order.',until:()=>vis(document.querySelector(OPEN+'details[data-k^="st|"][open]'))},
 {q:f(OPEN+'details[data-k^="st|"] [data-bake]'),t:'Tap “Baking”',x:'Everyone will see that this order is being baked. Nothing is sent to the customer.',m:'The Baking step cannot be tapped. This order is already baking, already ready, or not paid yet.',until:()=>D.bk&&D.bk.has&&D.bk.has(G.oid)}]},
{id:'ready',i:'✅',t:'The cake is ready',s:'Tells the customer on WhatsApp',st:[
 tabStep('orders','Orders'),openStep('Tap the order that is ready'),
 {q:f(OPEN+'.ofacts'),t:'Check it is the right order',x:'Match the name, the cake and the time with the cake in front of you.',next:1},
 {q:f(OPEN+'.nsbox [data-s="Ready"]'),t:'Tap the Ready button',x:'Tap it only when the cake is packed.',w:'This sends the customer a WhatsApp message straight away.',m:'There is no Ready button here. The order is already marked ready, or it is not paid yet. Please ask before going on.',until:()=>{const o=ord();return !!o&&(o.status==='Ready'||o.status==='Delivered')}}]},
{id:'done',i:'🚚',t:'The order is delivered',s:'Sends the thank-you message',st:[
 tabStep('orders','Orders'),openStep('Tap the order that was delivered'),
 {q:f(OPEN+'.ofacts'),t:'Check it is the right order',x:'Be sure the customer has the cake in hand.',next:1},
 {q:f(OPEN+'.nsbox [data-s="Delivered"]'),t:'Tap the Delivered button',x:'It asks you once more. Tap OK if the customer has the cake.',w:'This sends a thank-you and a Google review request to the customer.',m:'There is no Delivered button here. Mark the order ready first, or check that it is paid.',until:()=>{const o=ord();return !!o&&o.status==='Delivered'}}]},
{id:'phone',i:'📞',t:'Take a phone order',s:'Customer, cake, date and price',st:[
 {go:()=>{if(tab!=='porder')goTab('porder')},q:f('[data-po-open]'),t:'Tap “New manual order”',x:'You can always find this page under More, then Manual order.',until:()=>!!PO.open},
 {q:sec('[data-pof="phone"]'),t:'Who is ordering?',x:'Type the mobile number and name. For a repeat customer, search the name and tap it.',next:1,need:()=>PO.f.phone&&PO.f.name?'':'Fill in the mobile number and the name first.'},
 {q:sec('[data-pof-mode]'),t:'Pickup, Porter or we deliver?',x:'Choose one, then the date and time. For delivery, type the full address with the pin code.',next:1,need:()=>!PO.f.date?'Choose the date first.':PO.f.mode==='Delivery'&&!String(PO.f.address||'').trim()?'Type the delivery address first.':''},
 {q:sec('[data-poadd]'),t:'Add what they ordered',x:'Choose the cake, flavour and size, then tap the Add button. Do it again for each item.',next:1,need:()=>PO.it.length||PO.ex.length?'':'Tap the Add button so the item shows in the list.'},
 {q:sec('[data-pof="msg"],#poIn [data-pof="notes"]'),t:'Message and notes',x:'Type the words for the cake and anything the kitchen must know. Read the spelling back to the customer.',next:1},
 {q:f('#poIn [data-posave]'),t:'Say the total, then save',x:'Tell the customer the amount on this button. Tap it when they agree.',m:'Scroll down to the Save button.',until:()=>!!PO.done},
 {q:f('#poIn [data-poshare]'),t:'Send the estimate',x:'This button opens the estimate so you can check it and send it on WhatsApp. The order is booked once they pay in full.',next:1}]},
{id:'date',i:'📅',t:'Change the date or time',s:'For an order already placed',st:[
 tabStep('orders','Orders'),openStep('Tap the order to change'),
 {q:f(OPEN+'[data-odt]'),t:'Tap “Change date & time”',x:'A small box opens.',m:'This order cannot be moved. It is delivered or cancelled.',until:()=>!!document.getElementById('odtOv')},
 {q:()=>f('#odtOv>div')(),t:'Choose, then tap Save',x:'Pick the new date and time. Check that the kitchen is free that day.',w:'The customer is not told by itself. Message or call after this.',until:()=>!document.getElementById('odtOv')&&G.tap}]},
{id:'reply',i:'💬',t:'Reply to a customer',s:'From the WhatsApp page',st:[
 tabStep('wa','WhatsApp'),
 {q:()=>f('#panel')(),big:1,t:'Tap the chat',x:'“Reply” in the list means that customer is waiting for an answer.',until:()=>!!(WS.thr&&D.wThr)},
 {q:f('#wTxt'),t:'Type your answer',x:'Keep it short and kind. If you are not sure about a price or a refund, ask before you answer.',m:'This customer last wrote more than 24 hours ago, so WhatsApp does not allow a typed reply. Please call instead.',next:1,need:()=>{const e=document.getElementById('wTxt');return e&&e.value.trim()?'':'Type your message first.'}},
 {q:f('#wReply'),t:'Tap send ➤',x:'Read it once more first.',w:'This goes to the customer straight away.',until:()=>!!(D.wThr&&D.wThr.msgs&&D.wThr.msgs.length>G.n)}]}];
const G={j:null,k:0,oid:'',tap:0,n:0,el:null,scr:0,tm:0,wait:0};
const doneGet=()=>{try{return JSON.parse(localStorage.getItem('cb_guide_done')||'[]')||[]}catch(_){return []}},doneAdd=id=>{try{const a=doneGet();if(!a.includes(id)){a.push(id);localStorage.setItem('cb_guide_done',JSON.stringify(a))}}catch(_){}};
const rm=()=>document.querySelectorAll('.gd-hole,.gd-c').forEach(x=>x.remove());
function stop(){clearInterval(G.tm);G.j=null;G.el=null;rm()}
function list(){stop();closeList();const dn=doneGet(),o=document.createElement('div');o.className='gd-ov';o.id='gdL';
  o.innerHTML=`<div class="gd-in"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:24px">How do I…?</h2><button class="btn ol sm" data-gd="close">Close</button></div><div style="color:#6b5a4c;font-size:14.5px;margin-top:3px">Tap what you want to do. The guide shows each step, and you make every tap.</div>${J.map(j=>`<button class="gd-j" data-gd="go" data-id="${j.id}"><i>${j.i}</i><span><b>${j.t}</b><small>${j.s}</small></span><em>${dn.includes(j.id)?'✓ Done once':''}</em></button>`).join('')}
  ${window.GPR?`<button class="gd-j" data-gd="exit" style="background:#fff1e0;border-color:#e6a24a;margin-top:18px"><i>🏁</i><span><b>Leave practice</b><small>Go back to the real orders</small></span></button>`:`<button class="gd-j" data-gd="practice" style="background:#e8f0fb;border-color:#b9cdee;margin-top:18px"><i>🎓</i><span><b>Practice first</b><small>Pretend orders. Nothing goes to a customer.</small></span></button>`}</div>`;document.body.appendChild(o)}
const closeList=()=>{const o=document.getElementById('gdL');if(o)o.remove()};
function start(id){const j=J.find(x=>x.id===id);if(!j)return;closeList();const ms=document.getElementById('moreSheet');if(ms)ms.classList.add('hide');if(id!=='phone'&&PO.open){PO.open=0;poRender()}
  document.querySelectorAll('details.ocrd[open]').forEach(d=>{d.open=false;if(D.oopen)delete D.oopen[d.dataset.id]});if(id==='reply'){WS.thr=null;D.wThr=null;WS.sub='inbox'}if(id==='bake')CAL.sel='';if(id==='phone'){PO.open=0;PO.done=null;poRender()}
  if(tab==='orders'&&['start','ready','done','date'].includes(id)){q='';filt='active'}render();
  G.j=j;G.oid='';clearInterval(G.tm);show(0);G.tm=setInterval(tick,200)}
function show(k){if(!G.j)return;const st=G.j.st;if(k>=st.length){fin();return}G.k=k;G.tap=0;G.scr=0;G.el=null;G.wait=Date.now();G.n=D.wThr&&D.wThr.msgs?D.wThr.msgs.length:0;const s=st[k];if(s.go)s.go();if(s.skip&&s.skip()){show(k+1);return}
  rm();const c=document.createElement('div');c.className='gd-c';c.setAttribute('role','dialog');c.setAttribute('aria-live','polite');document.body.appendChild(c);card(s,true);tick()}
function card(s,found){const c=document.querySelector('.gd-c');if(!c)return;const key=G.k+'|'+found;if(c.dataset.k===key)return;c.dataset.k=key;
  c.innerHTML=`<div class="k">${G.j.t.toUpperCase()} · STEP ${G.k+1} OF ${G.j.st.length}</div><h3>${found?s.t:'Nothing to tap here'}</h3><div>${found?s.x:(s.m||'This is not on the screen right now. Go back one step, or stop the guide.')}</div>${found&&s.w?`<div class="gd-w">⚠️ ${window.GPR?'In real work: '+s.w.charAt(0).toLowerCase()+s.w.slice(1):s.w}</div>`:''}<div class="gd-w gd-n" style="display:none;background:#fbe4e1;color:#8c1d18"></div><div class="gd-f"><button class="gd-x" data-gd="stop">Stop guide</button><div>${G.k?'<button class="btn ol sm" data-gd="back">Back</button>':''}${found&&s.next?'<button class="btn sm" data-gd="next" style="background:#257c4a">Next</button>':''}</div></div>`}
function tick(){if(!G.j)return;const s=G.j.st[G.k];if(s.until&&s.until()){show(G.k+1);return}
  const e=s.q(),c=document.querySelector('.gd-c');if(!c)return;let h=document.querySelector('.gd-hole');G.el=e;
  if(!e){if(h)h.remove();if(Date.now()-G.wait>1500)card(s,false);c.style.top='auto';c.style.bottom='90px';return}
  G.wait=Date.now();card(s,true);if(!G.scr){G.scr=1;e.scrollIntoView({block:s.big?'nearest':'center',behavior:'instant'});}
  if(!h){h=document.createElement('div');h.className='gd-hole';document.body.appendChild(h)}
  const r=e.getBoundingClientRect(),H=innerHeight,ch=c.offsetHeight,t=Math.max(4,r.top-6),b=Math.min(H-4,r.bottom+6);h.style.left=Math.max(2,r.left-6)+'px';h.style.width=Math.min(innerWidth-4,r.width+12)+'px';h.style.top=t+'px';h.style.height=Math.max(0,b-t)+'px';
  const up=t-ch-10,dn=b+10;if(dn+ch<H-6){c.style.top=dn+'px';c.style.bottom='auto'}else if(up>46){c.style.top=up+'px';c.style.bottom='auto'}else{c.style.top='auto';c.style.bottom='12px'}}
function fin(){const j=G.j;clearInterval(G.tm);doneAdd(j.id);rm();G.j=null;G.el=null;const c=document.createElement('div');c.className='gd-c';c.style.bottom='90px';c.setAttribute('role','dialog');c.innerHTML=`<div class="k">${j.t.toUpperCase()}</div><h3>🎉 Done, well done!</h3><div>${window.GPR?'That was practice. Nothing was sent. Try it once more, or pick another job.':'You did it. You can open this guide again any time from Home.'}</div><div class="gd-f"><button class="gd-x" data-gd="fin">Close</button><div><button class="btn ol sm" data-gd="go" data-id="${j.id}">Do it again</button><button class="btn sm" data-gd="list" style="background:#257c4a">More jobs</button></div></div>`;document.body.appendChild(c)}
const shake=m=>{const c=document.querySelector('.gd-c');if(!c)return;c.classList.remove('no');void c.offsetWidth;c.classList.add('no');if(m){const n=c.querySelector('.gd-n');if(n){n.textContent=m;n.style.display='block'}}};
/* runs before every other click handler on the page */
window.addEventListener('click',e=>{const T=e.target;if(!(T instanceof Element))return;const g=T.closest('[data-gd]');
  if(g){e.preventDefault();e.stopImmediatePropagation();const a=g.dataset.gd;
    if(a==='list')list();else if(a==='close')closeList();else if(a==='go'){rm();start(g.dataset.id)}else if(a==='stop'){stop();toast('Guide stopped')}else if(a==='fin')rm();
    else if(a==='back'){let k=G.k-1;const st=G.j.st;while(k>0&&((st[k].skip&&st[k].skip())||(st[k].until&&st[k].big&&cur())))k--;if(st[k].until&&st[k].big)G.tap=0;if(k<=1&&cur()){const d=cur();d.open=false;if(D.oopen)delete D.oopen[d.dataset.id];G.oid=''}if(G.j.id==='bake'&&k<=1)CAL.sel='';show(k)}
    else if(a==='next'){const s=G.j.st[G.k],m=s.need?s.need():'';if(m)shake(m);else show(G.k+1)}
    else if(a==='practice')practice();else if(a==='exit'){location.reload()}return}
  if(window.GPR){const l=T.closest('a[href^="tel:"],a[href*="wa.me"],a[href*="whatsapp"]');if(l){e.preventDefault();e.stopImmediatePropagation();toast('Practice: calls and WhatsApp links are off');return}}
  if(!G.j||T.closest('.gd-c'))return;
  if(G.el&&!G.el.contains(T)){e.preventDefault();e.stopImmediatePropagation();shake();return}
  if(!G.el){e.preventDefault();e.stopImmediatePropagation();shake();return}
  G.tap=1},true);
addEventListener('scroll',()=>{if(G.j)tick()},{passive:true,capture:true});addEventListener('resize',()=>{if(G.j)tick()});addEventListener('keydown',e=>{if(e.key==='Escape'&&G.j)stop()});

/* ---------- practice mode ---------- */
let P=null;const day=n=>ymd(new Date(Date.now()+n*864e5));
function mk(id,name,ph,lines,sub,st,d,tm,mode,notes){const g=Math.round(sub*.05);return{id,placed:'Practice order',placedMs:Date.now()-36e5,status:st,name,phone:ph,date:day(d),time:tm,split:null,mode,address:mode==='Delivery'?'12, Practice Road, Yelahanka, Bengaluru 560064':'',lines,total:sub+g,toConfirm:false,notes:notes||'',photos:[],email:'',mailTo:'',subtotal:sub,discount:0,gst:g,gstRate:5,paid:st==='New'?null:{k:'full',amt:sub+g,at:Date.now()},later:false,stc:0,plReq:0,inv:null,own:0,noGst:0,pno:'',gstIncl:0,billAt:0,advAsk:0,ptok:'',payClaim:null,pays:[],xpay:[],oinv:null,cxn:null,from:''}}
async function practice(){closeList();stop();toast('Opening practice…');
  if(!D.pr){try{await loadPrices()}catch(_){}}   // the real menu is only read, so phone orders show real prices
  P={n:4,bk:[],orders:[mk('PR-001','Practice Asha','9000000001',['Truffle Cake · 1 kg – ₹1350'],1350,'Advance received',0,'5:00 PM','Delivery','Cake message: Happy Birthday'),mk('PR-002','Practice Ravi','9000000002',['Pineapple Cake (Cream cheese) · 1 kg – ₹1500'],1500,'Ready',0,'6:00 PM','Pickup',''),mk('PR-003','Practice Meena','9000000003',['Blueberry Muffins · 6 pcs – ₹600'],600,'Advance received',1,'12:00 PM','Pickup','No nuts please')],
   chat:{phone:'919000000001',name:'Practice Asha',msgs:[{id:'p1',dir:'in',kind:'text',body:'Hi, is my cake on time for 5 PM today?',t:Date.now()-6e5,status:''}]}};
  window.GPR=1;document.body.classList.add('gd-pr');const b=document.createElement('div');b.className='gd-pb';b.innerHTML='<span>🎓 PRACTICE · nothing is sent or saved</span><button data-gd="exit">Leave</button>';document.body.appendChild(b);
  Object.assign(D,{orders:P.orders,bk:new Set(),wInb:null,wThr:null,waUn:1,gst:null,msc:{},oopen:{},vis:null,live:null,crm:null,stock:null,off:null,wAds:null,wOpt:null});D.wa=Object.assign({hasVerify:1,hasSecret:1},D.wa||{},{on:true});WS.thr=null;WS.sub='inbox';q='';filt='active';CAL.sel='';PO.open=0;PO.done=null;
  if(tab!=='home')goTab('home');else render();list()}
const cp=x=>JSON.parse(JSON.stringify(x)),byDay=d=>P.orders.filter(o=>o.date===d&&!['Cancelled','Delivered'].includes(o.status));
/* background counters on Home have no practice answer: leave them waiting, so Home does not keep asking */
const HOLD=/^admin_(live|visits|site_get|site|kitchen|kit|mkt|marketing|trends)/;
window.gprApi=async function(p){if(HOLD.test(String(p&&p.action||'')))return new Promise(()=>{});await new Promise(r=>setTimeout(r,120));const a=String(p&&p.action||''),o=P.orders.find(x=>x.id===(p&&p.id)),no={ok:false,error:'This is switched off in practice'};
  if(a==='admin_orders')return{ok:true,orders:cp(P.orders),statuses:['New','Confirmed','Advance received','Ready','Delivered','Cancelled'],mails:{},now:Date.now()};
  if(a==='admin_wa_kds_get')return{ok:true,ids:P.bk.slice()};
  if(a==='admin_wa_kds_set'&&o){P.bk=P.bk.filter(x=>x!==o.id);if(p.on)P.bk.push(o.id);return{ok:true,ids:P.bk.slice()}}
  if(a==='admin_status'&&o){o.status=p.status;return{ok:true,status:p.status,mailed:false}}
  if(a==='admin_wa_paid'&&o){o.paid={k:'full',amt:o.total,at:Date.now()};o.status='Advance received';return{ok:true,paid:o.paid,status:o.status,inv:null}}
  if(a==='admin_order_date'&&o){o.date=p.date;o.time=p.time;return{ok:true,date:p.date,time:p.time}}
  if(a==='admin_order_fix'&&o){o.name=p.name;o.address=p.address;if(p.msg!==undefined)o.notes=p.msg?'Cake message: '+p.msg:'';return{ok:true,name:o.name,phone:o.phone,address:o.address,notes:o.notes}}
  if(a==='admin_bake'){const m={};byDay(p.date).forEach(x=>x.lines.forEach(l=>{const n=l.replace(/ – ₹\d+$/,'');m[n]=(m[n]||0)+1}));return{ok:true,date:p.date,rows:Object.keys(m).map(n=>({name:n,qty:m[n]})),orders:byDay(p.date).map(x=>({id:x.id,name:x.name,mode:x.mode,status:x.status,time:x.time,cake:true,other:false}))}}
  if(a==='admin_order_create'){const T=poTotals(),L=PO.it.map(x=>{const l=poLine(x);return l.n+' · '+l.s+' – ₹'+l.a}).concat(PO.ex.map(x=>x.desc+' – ₹'+x.amount)),n=mk('PR-00'+P.n++,p.name,String(p.phone).replace(/\D/g,'').slice(-10),L,T.sub,'New',0,p.time,p.mode,'Phone order. '+(p.notes||''));Object.assign(n,{date:p.date,address:p.address||'',discount:T.disc,gst:T.g,total:T.tot,own:p.own?1:0});P.orders.unshift(n);return{ok:true,id:n.id,total:n.total,gst:n.gst}}
  if(a==='admin_wa_unread')return{ok:true,n:P.chat.msgs[P.chat.msgs.length-1].dir==='in'?1:0,latest:0};
  if(a==='admin_wa_inbox'){const m=P.chat.msgs[P.chat.msgs.length-1];return{ok:true,list:[{phone:P.chat.phone,name:P.chat.name,last:m.body,dir:m.dir,kind:'text',t:m.t,waiting:m.dir==='in',blocked:false,n:P.chat.msgs.length}]}}
  if(a==='admin_wa_thread')return{ok:true,phone:P.chat.phone,name:P.chat.name,open:true,msgs:cp(P.chat.msgs)};
  if(a==='admin_wa_reply'){P.chat.msgs.push({id:'p'+Date.now(),dir:'out',kind:'text',body:String(p.text||''),t:Date.now(),status:'read'});return{ok:true}}
  if(a==='admin_wa_get')return Object.assign({ok:true},D.wa);
  if(a==='admin_terms_get')return{ok:true,terms:null};
  return no};
window.gdHome=()=>`<button class="gd-open" data-gd="list"><i>🧭</i><span><b>How do I…?</b><small>Step-by-step help, with practice orders</small></span></button>`;
try{if(typeof tab!=='undefined'&&tab==='home'&&tok&&loaded)render()}catch(_){}
})();
