/* رسم شهادة برنامج عبور على canvas — مشترك بين صفحة الشهادة ولوحة التحكم */
(function(){
const W=2000,H=1414;
const logoSrc={qu:'assets/qu.webp',ahliya:'assets/ahliya.webp',hrsd:'assets/hrsd.webp'};
const logos={};
function loadImg(src){return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
const sigs={};
async function ready(st){
  st=st||{};await Promise.all(['sign1_img','sign2_img','stamp_img'].map(async k=>{const v=st[k];if(v&&!sigs[v])sigs[v]=await loadImg(v)}));
  await Promise.all(Object.entries(logoSrc).map(async([k,v])=>{if(!logos[k])logos[k]=await loadImg(v)}));
  try{await Promise.all(['800 96px Alexandria','700 40px Alexandria','400 40px "IBM Plex Sans Arabic"','700 36px "IBM Plex Sans Arabic"'].map(f=>document.fonts.load(f)))}catch(e){}
}
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function wrap(ctx,text,maxW){const words=String(text||'').split(/\s+/);const lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);return lines}
function fitFont(ctx,text,weight,size,family,maxW){let s=size;do{ctx.font=`${weight} ${s}px ${family}`;s-=4}while(ctx.measureText(text).width>maxW&&s>40);}
function hijri(d){try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){return d.toLocaleDateString('ar')}}
function draw(cv,data){
  const st=data.settings||{};cv.width=W;cv.height=H;const c=cv.getContext('2d');
  c.direction='rtl';c.textAlign='center';c.textBaseline='alphabetic';
  // background
  c.fillStyle='#ffffff';c.fillRect(0,0,W,H);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f2f9fd');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillRect(40,40,W-80,H-80);
  // bridge art at bottom
  c.save();c.globalAlpha=.07;c.strokeStyle='#1d93d2';c.lineWidth=5;
  c.beginPath();c.moveTo(160,1250);c.lineTo(620,960);c.quadraticCurveTo(1000,1330,1380,960);c.lineTo(1840,1250);c.stroke();
  c.lineWidth=2.5;for(let x=640;x<1380;x+=30){const t=(x-620)/760,y=(1-t)*(1-t)*960+2*(1-t)*t*1330+t*t*960;c.beginPath();c.moveTo(x,y);c.lineTo(x,1250);c.stroke()}
  c.fillStyle='#0c3a57';c.fillRect(608,960,24,300);c.fillRect(1368,960,24,300);c.fillRect(120,1248,1760,14);c.restore();
  // frame
  c.strokeStyle='#0c3a57';c.lineWidth=14;c.strokeRect(40,40,W-80,H-80);
  c.strokeStyle='#c08a2e';c.lineWidth=3;c.strokeRect(72,72,W-144,H-144);
  // corner ornaments
  c.fillStyle='#c08a2e';[[72,72],[W-72,72],[72,H-72],[W-72,H-72]].forEach(([x,y])=>{c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillRect(-12,-12,24,24);c.restore()});
  // logos
  const row=[['qu',1560],['ahliya',1000],['hrsd',440]];
  row.forEach(([k,cx])=>{const im=logos[k];if(!im)return;const h=k==='ahliya'?150:110,w=im.width*h/im.height,mw=Math.min(w,380),mh=h*mw/w;c.drawImage(im,cx-mw/2,(k==='ahliya'?110:130)+(h-mh)/2,mw,mh)});
  // title
  c.fillStyle='#c08a2e';c.font='700 38px Alexandria, sans-serif';c.fillText('برنامج عبور من الثانوية إلى الجامعة',W/2,345);
  c.fillStyle='#0c3a57';c.font='800 104px Alexandria, sans-serif';c.fillText(st.cert_title||'شهادة حضور',W/2,468);
  c.fillStyle='#c08a2e';c.fillRect(W/2-90,500,180,6);
  // body
  c.fillStyle='#2b4a5e';c.font='400 42px "IBM Plex Sans Arabic", sans-serif';
  let y=585;wrap(c,st.cert_body||'',1500).forEach(l=>{c.fillText(l,W/2,y);y+=64});
  // name
  c.fillStyle='#1d93d2';fitFont(c,data.name||'','800',112,'Alexandria, sans-serif',1500);c.fillText(data.name||'',W/2,y+108);
  const nw=Math.min(1500,c.measureText(data.name||'').width+80);c.fillStyle='#c08a2e';c.fillRect(W/2-nw/2,y+138,nw,3);
  y+=215;
  c.fillStyle='#2b4a5e';c.font='400 42px "IBM Plex Sans Arabic", sans-serif';
  wrap(c,st.cert_body2||'',1500).forEach(l=>{c.fillText(l,W/2,y);y+=64});
  // date
  const dt=st.cert_date||(data.issued_at?'صدرت بتاريخ '+hijri(new Date(data.issued_at)):'');
  const B=Math.min(1100,Math.max(1050,y+40));
  // signatures: title, name, then the signature image above the line
  const S=[[st.sign1_title,st.sign1_name,st.sign1_img],[st.sign2_title,st.sign2_name,st.sign2_img]].filter(s=>s[0]||s[1]||s[2]);
  const xs=S.length===1?[W/2]:[1480,520];
  S.forEach(([t,n,img],i)=>{const x=xs[i];
    if(t){c.fillStyle='#0c3a57';c.font='700 36px "IBM Plex Sans Arabic", sans-serif';c.fillText(t,x,B)}
    if(n){c.fillStyle='#2b4a5e';c.font='500 36px "IBM Plex Sans Arabic", sans-serif';c.fillText(n,x,B+48)}
    const im=img&&sigs[img];if(im){const h=Math.min(95,im.height),w=im.width*h/im.height,mw=Math.min(w,380),mh=h*mw/w;c.drawImage(im,x-mw/2,B+150-mh,mw,mh)}
    c.strokeStyle='#9fbfd2';c.lineWidth=2;c.beginPath();c.moveTo(x-200,B+155);c.lineTo(x+200,B+155);c.stroke()});
  const sp=st.stamp_img&&sigs[st.stamp_img];if(sp){const s=Math.min(190,sp.height),w=sp.width*s/sp.height,cx=S.length===1?W/2-360:W/2,cy=B+75;c.save();c.translate(cx,cy);c.rotate(-0.12);c.globalAlpha=.9;c.drawImage(sp,-w/2,-s/2,w,s);c.restore()}
  // number
  c.textAlign='center';c.fillStyle='#4a6577';c.font='500 28px "IBM Plex Sans Arabic", sans-serif';
  c.fillText([data.cert_no?'رقم الشهادة: '+AR(data.cert_no):'',dt].filter(Boolean).join('   ·   '),W/2,1320);
}
window.OboorCert={ready,draw,W,H};
})();
