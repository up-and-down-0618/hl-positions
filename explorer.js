'use strict';
const $ = id => document.getElementById(id);
const markets = Object.keys(sample.markets).sort(), fmt = n => n.toLocaleString("en-US");
const pct = (x,y) => (x*100/y).toFixed(2).replace(/\.00$/,"")+"%";
const when = i => new Date(sample.start+i*300000).toISOString();
const time = i => when(i).slice(8,10)+' Dec '+when(i).slice(11,16);
const valid = r => r!=null && r[2]!=null && r[3]!=null;
const match = r => valid(r) && r[3]>0 && r[2]<0;
let symbol='BTC', rows=sample.hot.BTC, cursor=287, page=0, req=0, bounds;
const text = (id,v) => {$(id).textContent=v};
const highlight = () => {
  let r=rows[cursor];
  const ratio = n => n==null?'—':(n>0?'+':'')+(n*100).toFixed(1)+'%';
  text('clock',time(cursor)+' UTC');
  text('br',ratio(r?.[3]));text('ex',ratio(r?.[2]));
  text('readout',r?fmt(r[0])+' addresses':'No row');
  $('scrub').value=cursor;
  $('scrub').setAttribute('aria-valuetext',time(cursor)+' UTC, breadth '+ratio(r?.[3])+', imbalance '+ratio(r?.[2]));
  if(!bounds)return;
  const {x,y,top,bottom}=bounds;
  const xPos=x(cursor);
  $('guide').setAttribute('d','M'+xPos+','+top+'V'+bottom);
  for(const v of [3,2]){
    let dot=$('dot'+v);
    dot.setAttribute('visibility',r?.[v]!=null?'visible':'hidden');
    dot.setAttribute('cx',xPos);dot.setAttribute('cy',y(r?.[v]||0));
  }
};
function plot(){
  const el=$('plot'),W=el.clientWidth,H=el.clientHeight;
  if(!W||!H)return;
  const left=45,right=W-15,top=14,bottom=H-29;
  const mag=Math.max(...rows.flatMap(r=>r?[Math.abs(r[2]||0),Math.abs(r[3]||0)]:[0]));
  const ceiling=[.1,.2,.4,.6,.8,1].find(c=>c>=mag)||1;
  const x=i=>+(left+(right-left)*i/287).toFixed(2);
  const y=v=>+(top+(bottom-top)*(ceiling-v)/(2*ceiling)).toFixed(2);
  bounds={x,y,top,bottom,left,right};
  el.setAttribute('viewBox','0 0 '+W+' '+H);
  const parts=[];
  const label=(a,b,t,anchor)=>'<text x="'+a+'" y="'+b+'" fill="#596a84" font-family="Consolas,monospace" font-size="12" text-anchor="'+anchor+'">'+t+'</text>';
  for(let k=2;k>=-2;k--){
    const v=ceiling*k/2;
    parts.push('<path d="M'+left+','+y(v)+'H'+right+'" stroke="'+(k?'#dfe5ef':'#91a1bc')+'" />', label(left-8,y(v)+4,Math.round(v*100)+'%','end'));
  }
  const ticks=W<470?[0,96,192,287]:[0,48,96,144,192,240,287];
  for(let k of ticks){
    parts.push('<path d="M'+x(k)+','+top+'V'+bottom+'" stroke="#dfe5ef" stroke-dasharray="3,4"/>',label(x(k),bottom+21,when(k).slice(11,16),k===0?'start':k===287?'end':'middle'));
  }
  for (const [v,color] of [[3,'#234bd4'],[2,'#d75b14']]){
    let d='', dots='';
    rows.forEach((r,i)=>{
      if(r?.[v]==null)return;
      const isolated=rows[i-1]?.[v]==null && rows[i+1]?.[v]==null;
      if(isolated)dots+='<circle r="2.1" cx="'+x(i)+'" cy="'+y(r[v])+'" fill="'+color+'"/>';
      d+=(rows[i-1]?.[v]==null?'M':'L')+x(i)+','+y(r[v]);
    });
    parts.push('<path stroke="'+color+'" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none" d="'+d+'"/>',dots);
  }
  parts.push('<path id="guide" stroke="#516585" stroke-dasharray="4,3"/>');
  for (let v of [3,2])parts.push('<circle id="dot'+v+'" r="4.5" stroke="white" stroke-width="2" fill="'+(v===3?'#234bd4':'#d75b14')+'"/>');
  if(!mag&&!rows.some(valid))parts.push(label(W/2,H/2-15,'No paired readings','middle'));
  el.innerHTML=parts.join('');highlight();
}
function showRows(){
  const selected=rows.map((r,i)=>[r,i]).filter(([r])=>r&&(!$('only').checked||r.includes(null)));
  const start=page*6, batch=selected.slice(start,start+6);
  const out=$('records');out.replaceChildren();
  for(const [r,i] of batch){
    const tr=out.insertRow();
    for (let val of [time(i),symbol,...r,when(i).slice(0,10),sample.start+i*300000]){
      const cell=tr.insertCell();cell.textContent=val??'—';if(val==null)cell.className='blank';
    }
  }
  text('offset',selected.length?(start+1)+'–'+(start+batch.length)+' of '+selected.length+' rows':'No matching rows');
  $('prev').disabled=page===0;$('next').disabled=start+6>=selected.length;
}
function display(){
  const [present,usable,,archive]=sample.markets[symbol];
  const paired=rows.filter(valid).length,hits=rows.filter(match).length;
  const opposite=rows.filter(r=>valid(r)&&r[3]<0&&r[2]>0).length;
  $('market').value=symbol;$('archmarket').value=symbol;
  let common=false;
  for(const btn of $('quick').children){const yes=btn.textContent===symbol;if(yes)common=true;btn.setAttribute('aria-pressed',String(yes))}
  text('marketLabel',common?'All 179 markets':symbol);text('archlabel',symbol);
  $('marketTitle').firstChild.textContent=symbol+' ';
  text('based',symbol+' / 24-HOUR SAMPLE');
  $('score').innerHTML=hits+' <small>/ '+paired+'</small>';
  text('explain',paired?'At '+hits+' of '+paired+' comparable closes, more addresses were long while shorts held more entry exposure.':'No closes have both measures in this sample.');
  $('strip').innerHTML=rows.map(r=>'<span style="background:'+(!valid(r)?'#9aa9bc':match(r)?'#234bd4':'#e4ebfd')+'"></span>').join('');
  text('present',present+' / 288');text('miss',pct(288-usable,288));text('full',pct(archive,7858));
  text('coverage',symbol+' has '+fmt(archive)+' imbalance readings across 7,858 observed closes ('+pct(archive,7858)+').');
  $('meter').style.width=(archive*100/7858)+'%';
  text('increment','The archive adds '+fmt(archive-usable)+' usable readings beyond the '+fmt(usable)+' in the free sample. '+fmt(7858-archive)+' observed closes lack this value for '+symbol+'.');
  text('selectedMarket',symbol);
  text('cmd','python analyze.py '+symbol);
  text('result',symbol+' | '+paired+' valid pairs out of 288 five-minute closes\n'+(288-present)+' absent rows, '+(present-paired)+' rows with an unavailable metric\nMore long addresses, greater short entry exposure: '+hits+'\nMore short addresses, greater long entry exposure: '+opposite);
  page=0;cursor=rows.findLastIndex?rows.findLastIndex(valid):287;if(cursor<0)cursor=287;
  showRows();plot();
}
async function select(s){
  const id=++req;
  if(!markets.includes(s))s='BTC';
  $('problem').hidden=true;
  try{
    if(!sample.hot[s]){
      text('marketLabel','Loading…');
      const res=await fetch('series/'+sample.markets[s][4]+'.json');
      if(!res.ok)throw Error();
      const result=await res.json();
      if(!Array.isArray(result)||result.length!==288)throw Error();
      sample.hot[s]=result;
    }
    if(id!==req)return;
    symbol=s;rows=sample.hot[s];display();
    const url=new URL(location.href);
    if(location.hostname==='htmlpreview.github.io') {
      url.hash=symbol==='BTC'?'':'market-'+encodeURIComponent(symbol);
    } else if(symbol==='BTC')url.searchParams.delete('symbol');else url.searchParams.set('symbol',symbol);
    if(location.protocol.startsWith('http'))history.replaceState(null,'',url);
  }catch(e){
    if(id!==req)return;
    display();$('problem').hidden=false;text('problem','Could not load '+s+'. Still showing '+symbol+'. Try again or download the CSV.');
  }
}
for(let id of ['market','archmarket']){
  for(let s of markets)$(id).append(new Option(s,s));
  $(id).onchange=e=>select(e.target.value);
}
for(let btn of $('quick').children)btn.onclick=()=>select(btn.textContent);
$('scrub').oninput=e=>{cursor=+e.target.value;highlight()};
function point(e){
  if(!bounds)return;
  const px=e.clientX-$('plot').getBoundingClientRect().left;
  cursor=Math.min(287,Math.max(0,Math.round(287*(px-bounds.left)/(bounds.right-bounds.left))));highlight();
}
$('scrub').addEventListener('pointermove',point);
$('scrub').addEventListener('pointerdown',e=>{e.preventDefault();$('scrub').focus({preventScroll:true});point(e)});
const tr=$('headers').insertRow();
for(let h of ['Close (UTC)','symbol',...sample.fields.slice(3).map(f=>f[0]),'utc_date','bucket_end_ms']){
  const cell=document.createElement('th');cell.textContent=h;tr.append(cell);
}
for(let [j,f] of sample.fields.entries()){
  const tr=$('fields').insertRow();
  for(let val of [f[0],f[1],pct(51367-sample.counts[j],51367),f[2]])tr.insertCell().textContent=val;
}
function fields(on){
  $('fieldsTab').setAttribute('aria-pressed',String(on));$('rowsTab').setAttribute('aria-pressed',String(!on));
  $('guideWrap').hidden=!on;$('rowsWrap').hidden=on;
}
$('fieldsTab').onclick=()=>fields(true);$('rowsTab').onclick=()=>fields(false);
$('only').onchange=()=>{page=0;showRows()};
$('prev').onclick=()=>{page--;showRows()};$('next').onclick=()=>{page++;showRows()};
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('cmd').textContent);text('copy','Copied')}
  catch{const range=document.createRange();range.selectNodeContents($('cmd'));window.getSelection().removeAllRanges();window.getSelection().addRange(range);text('copy','Command selected')}
  setTimeout(()=>text('copy','Copy command'),2200);
};
new ResizeObserver(plot).observe($('graph'));
display();
// Preview hosts rewrite relative links to the repository origin. Use local
// blobs for cross-origin download buttons so browsers can keep the filename.
for (const a of document.querySelectorAll('a[download]')) {
  const url=new URL(a.href);
  if(url.origin===location.origin||url.hostname!=='raw.githubusercontent.com')continue;
  a.addEventListener('click',async e=>{
    e.preventDefault();
    if(a.getAttribute('aria-busy')==='true')return;
    a.setAttribute('aria-busy','true');
    try {
      const res=await fetch(url.href,{credentials:'omit'});
      if(!res.ok)throw Error();
      const file=URL.createObjectURL(await res.blob());
      const visitor=document.createElement('a');
      visitor.download=url.pathname.split('/').pop();visitor.href=file;
      document.body.append(visitor);visitor.click();visitor.remove();
      setTimeout(()=>URL.revokeObjectURL(file),30000);
    }catch{location.assign(url.href)}
    finally{a.removeAttribute('aria-busy')}
  });
}
const query=location.hash.startsWith('#market-')?decodeURIComponent(location.hash.slice(8)):new URLSearchParams(location.search).get('symbol');
if(query)select(markets.find(s=>s.toUpperCase()===query.toUpperCase())||'BTC');
