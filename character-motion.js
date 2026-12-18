/* Pika Park remaster v6: cached presentation layer, no game-state writes. */
(()=>{
'use strict';
const chars={"0":{"name":"피츄","desc":"큰 귀가 팔랑이고 작은 발로 빠르게 깡충깡충","anchor":0.55,"eyes":[[224,254,31,33],[343,253,31,33]],"mouth":[283,273,19,12],"ink":"#211814","zones":[[0.26,0.16,0.18,0.2,"ear"],[0.73,0.15,0.18,0.2,"ear"],[0.21,0.85,0.15,0.15,"tail"]],"eyeColors":["#fceb60","#fceb60"],"mouthColor":"#fcea5f"},"1":{"name":"라이츄","desc":"긴 번개꼬리가 한 박자 늦게 휘어지고 묵직한 착지","anchor":0.45,"eyes":[[176,269,27,29],[281,269,27,29]],"mouth":[231,280,17,10],"ink":"#211814","zones":[[0.88,0.55,0.18,0.24,"tail"],[0.17,0.79,0.15,0.14,"tail"],[0.6,0.35,0.12,0.16,"ear"]],"eyeColors":["#ffb252","#ffb252"],"mouthColor":"#ffb251"},"2":{"name":"플러시","desc":"큰 귀와 플러스 꼬리가 경쾌하게 튀며 응원","anchor":0.51,"eyes":[[208,264,31,33],[328,264,31,33]],"mouth":[267,275,18,10],"ink":"#211814","zones":[[0.31,0.18,0.18,0.21,"ear"],[0.74,0.19,0.18,0.18,"ear"],[0.14,0.81,0.13,0.16,"tail"]],"eyeColors":["#fcedbd","#fcedbd"],"mouthColor":"#fcedbd"},"3":{"name":"파치리스","desc":"커다란 꼬리가 탄성 있게 출렁이고 착지 때 늦게 따라옴","anchor":0.68,"eyes":[[294,294,27,30],[401,294,27,30]],"mouth":[349,306,18,10],"ink":"#211814","zones":[[0.26,0.4,0.28,0.35,"tail"]],"eyeColors":["#ffffff","#ffffff"],"mouthColor":"#ffffff"},"4":{"name":"피카츄","desc":"번개꼬리와 귀, 앞발의 탄성 움직임","anchor":0.66},"5":{"name":"알로라 라이츄","desc":"꼬리 서핑 · 이동 중 둥실 부양, 점프 시 보드가 기울어짐","anchor":0.51,"eyes":[[213,213,27,30],[317,213,27,30]],"mouth":[265,225,21,10],"color":"#f1ad54","ink":"#235d8c","eyeColors":["#f2af57","#f2af57"],"mouthColor":"#f3af57"},"6":{"name":"마이농","desc":"차분한 리듬, 긴 귀와 마이너스 꼬리 움직임","anchor":0.51,"eyes":[[202,260,31,33],[321,260,31,33]],"mouth":[260,273,18,11],"ink":"#211814","zones":[[0.29,0.18,0.17,0.21,"ear"],[0.75,0.2,0.18,0.18,"ear"],[0.15,0.82,0.13,0.15,"tail"]],"eyeColors":["#fcedbe","#fcedbe"],"mouthColor":"#fcedbe"},"7":{"name":"에몽가","desc":"점프와 클리어 때 활공막을 부드럽게 펼치고 착지 시 접음 · 잘림 방지","anchor":0.6,"eyes":[[243,238,30,34],[365,238,32,34]],"mouth":[304,246,22,11],"color":"#ffffff","ink":"#15151a","zones":[[0.29,0.72,0.16,0.2,"wing"],[0.86,0.72,0.16,0.2,"wing"]],"eyeColors":["#ffffff","#ffffff"],"mouthColor":"#ffffff"},"8":{"name":"데덴네","desc":"긴 꼬리 끝이 휘청하고 점프·클리어 때 꼬리를 높이 올림","anchor":0.44,"eyes":[[167,281,28,31],[273,279,28,31]],"mouth":[220,292,18,11],"ink":"#211814","zones":[[0.84,0.65,0.19,0.22,"tail"],[0.15,0.83,0.19,0.12,"tail"]],"eyeColors":["#ffb63a","#ffb63a"],"mouthColor":"#ffb63a"},"9":{"name":"토게데마루","desc":"점프 준비 때 몸을 움츠리고 공처럼 회전한 뒤 착지","anchor":0.5,"eyes":[[199,323,30,32],[316,323,30,32]],"mouth":[256,335,23,12],"color":"#ffffff","ink":"#151515","eyeColors":["#ffffff","#ffffff"],"mouthColor":"#ffffff"},"10":{"name":"모르페코 (배부른 모양)","desc":"힘쓰는 순간 배고픈 모양으로 전환, 평소에는 말랑통통","anchor":0.5,"eyes":[[191,220,33,36],[321,220,33,36]],"mouth":[256,233,20,11],"ink":"#211814","zones":[[0.18,0.17,0.14,0.19,"ear"],[0.72,0.17,0.15,0.19,"ear"]],"eyeColors":["#f2ec92","#f3eb92"],"mouthColor":"#f3ec92"},"11":{"name":"모르페코 (배고픈 모양)","desc":"씩씩거리는 기본, 클리어 때 잠깐 배부른 모양으로 전환","anchor":0.5,"eyes":[[190,224,33,33],[320,224,33,33]],"mouth":[256,232,17,11],"ink":"#211814","zones":[[0.18,0.17,0.14,0.18,"ear"],[0.72,0.17,0.14,0.18,"ear"]],"eyeColors":["#7d488c","#7e488c"],"mouthColor":"#7d488c"},"12":{"name":"빠모","desc":"작고 재빠른 깡충과 통통한 앞발 움직임","anchor":0.56,"eyes":[[220,240,34,37],[358,240,34,37]],"mouth":[288,254,20,11],"ink":"#211814","zones":[[0.28,0.17,0.14,0.18,"ear"],[0.77,0.17,0.14,0.18,"ear"],[0.37,0.73,0.13,0.17,"arm"],[0.76,0.73,0.13,0.17,"arm"],[0.12,0.78,0.13,0.16,"tail"]],"eyeColors":["#ff9827","#ff9827"],"mouthColor":"#fee7af"},"13":{"name":"빠모트","desc":"앞발을 내밀고 힘주며, 클리어 때 팔을 흔듦","anchor":0.57,"eyes":[[228,235,31,34],[348,235,31,34]],"mouth":[288,249,20,11],"ink":"#211814","zones":[[0.23,0.23,0.14,0.17,"ear"],[0.78,0.21,0.14,0.17,"ear"],[0.29,0.72,0.13,0.16,"arm"],[0.84,0.72,0.13,0.16,"arm"],[0.14,0.8,0.14,0.16,"tail"]],"eyeColors":["#ffc24e","#ffc24f"],"mouthColor":"#fae9ba"},"14":{"name":"빠르모트","desc":"풍성한 머리털·가슴털이 흔들리고 큰 앞발로 환호","anchor":0.55,"eyes":[[220,235,30,33],[328,235,30,33]],"mouth":[274,249,19,10],"ink":"#211814","zones":[[0.52,0.19,0.17,0.2,"ear"],[0.54,0.61,0.21,0.16,"fur"],[0.25,0.66,0.14,0.19,"arm"],[0.87,0.66,0.14,0.19,"arm"],[0.12,0.81,0.13,0.14,"tail"]],"eyeColors":["#ffb027","#ffaf26"],"mouthColor":"#fce8b9"}};
let charId=4, activeId=4,img=null;const bank={},imgs={};
const faces=['normal','blink','happy','strain','surprised','dizzy'].map(x=>[x]);const faceMode='auto';
const S=64, src=document.createElement('canvas'),dst=document.createElement('canvas');src.width=src.height=dst.width=dst.height=S;const sc=src.getContext('2d',{willReadFrequently:true}),dc=dst.getContext('2d');let raw=null,output=dc.createImageData(S,S), layers={};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function buildFaces(){
  if(activeId!==4){buildOtherFaces();return;}
  sc.clearRect(0,0,S,S);
  sc.drawImage(img,0,0,S,S);raw=sc.getImageData(0,0,S,S).data;layers.normal=raw;
  const c=document.createElement('canvas');c.width=c.height=512;const f=c.getContext('2d');
  const ink='#231307',yellow='#ffd94b';
  function path(draw,fill,stroke,width=7){f.beginPath();draw(f);if(fill){f.fillStyle=fill;f.fill()}if(stroke){f.strokeStyle=stroke;f.lineWidth=width;f.lineCap='round';f.lineJoin='round';f.stroke()}}
  function ellipse(x,y,rx,ry,color){path(p=>p.ellipse(x,y,rx,ry,0,0,Math.PI*2),color)}
  function eraseEye(x,y){f.save();f.beginPath();f.ellipse(x,y,34,36,0,0,Math.PI*2);f.clip();f.fillStyle=yellow;f.fillRect(x-36,y-38,72,76);
    // Preserve the cheek colors at the lower outer edge of each eye patch.
    ellipse(236,280,23,25,'#ff5025');ellipse(426,276,23,24,'#ff5025');f.restore();}
  function eraseMouth(){f.fillStyle=yellow;f.fillRect(306,244,49,25)}
  function eye(x,y,kind){if(kind==='blink'){path(p=>{p.moveTo(x-23,y+3);p.quadraticCurveTo(x,y+14,x+23,y+3)},null,ink,8)}
    else if(kind==='happy'){path(p=>{p.moveTo(x-22,y+10);p.quadraticCurveTo(x,y-19,x+22,y+10)},null,ink,9)}
    else if(kind==='strain'){path(p=>{p.moveTo(x-20,y-14);p.lineTo(x+17,y);p.lineTo(x-20,y+14)},null,ink,9)}
    else if(kind==='dizzy'){path(p=>{p.moveTo(x-15,y-15);p.lineTo(x+15,y+15);p.moveTo(x+15,y-15);p.lineTo(x-15,y+15)},null,ink,9)}
    else if(kind==='surprised'){ellipse(x,y,28,32,ink);ellipse(x-4,y-10,15,11,'#fff');ellipse(x-2,y+13,7,7,'#95664c')}
  }
  for(const [k] of faces){if(k==='auto'||k==='normal')continue;f.clearRect(0,0,512,512);f.drawImage(img,0,0,512,512);
    {eraseEye(270,243);eraseEye(392,243);eye(270,243,k);f.save();f.translate(784,0);f.scale(-1,1);eye(392,243,k);f.restore();}
    // 웃음·힘주기·눈 감기는 원본의 작은 ω자 입 유지.
    if(k!=='blink'&&k!=='happy'&&k!=='strain'){eraseMouth();
      if(k==='surprised'){ellipse(331,265,13,17,ink);ellipse(331,272,8,6,'#ed8276')}
      if(k==='dizzy'){path(p=>{p.moveTo(310,258);p.lineTo(320,251);p.lineTo(331,260);p.lineTo(342,251);p.lineTo(352,258)},null,ink,6)}
    }
    sc.clearRect(0,0,S,S);sc.drawImage(c,0,0,S,S);layers[k]=sc.getImageData(0,0,S,S).data;
  }
}
function buildOtherFaces(){
  sc.clearRect(0,0,S,S);sc.drawImage(img,0,0,S,S);raw=sc.getImageData(0,0,S,S).data;layers.normal=raw;
  const c=document.createElement('canvas');c.width=c.height=512;const f=c.getContext('2d');const cfg=chars[activeId],ink=cfg.ink;
  function ellipse(x,y,rx,ry,color){f.beginPath();f.ellipse(x,y,rx,ry,0,0,Math.PI*2);f.fillStyle=color;f.fill()}
  function stroke(draw,w=8){f.beginPath();draw(f);f.strokeStyle=ink;f.lineWidth=w;f.lineCap='round';f.lineJoin='round';f.stroke()}
  for(const [k] of faces){if(k==='auto'||k==='normal')continue;f.clearRect(0,0,512,512);f.drawImage(img,0,0,512,512);
    if(activeId===11 && !['dizzy','blink'].includes(k)){layers[k]=raw;continue;}
    for(let i=0;i<2;i++){let [x,y,rx,ry]=cfg.eyes[i];
      if(k==='surprised'){ // retain distinctive iris, enlarge highlight; expression mainly changes mouth
        continue;
      }
      // Clip replacement to eye area: keep original cheek and surrounding markings.
      f.save();f.beginPath();f.ellipse(x,y,rx,ry,0,0,Math.PI*2);f.clip();f.fillStyle=cfg.eyeColors[i];f.fillRect(x-rx,y-ry,2*rx,2*ry);f.restore();
      const w=rx*.68,h=ry*.40;
      if(k==='blink')stroke(p=>{p.moveTo(x-w,y+3);p.quadraticCurveTo(x,y+h,x+w,y+3)});
      if(k==='happy')stroke(p=>{p.moveTo(x-w,y+8);p.quadraticCurveTo(x,y-h*1.8,x+w,y+8)});
      if(k==='strain'){const dir=i===0?1:-1;stroke(p=>{p.moveTo(x-w*dir,y-h);p.lineTo(x+w*.85*dir,y);p.lineTo(x-w*dir,y+h)})}
      if(k==='dizzy')stroke(p=>{p.moveTo(x-h,y-h);p.lineTo(x+h,y+h);p.moveTo(x+h,y-h);p.lineTo(x-h,y+h)});
    }
    if(k==='surprised'||k==='dizzy'){const [x,y,w,h]=cfg.mouth;ellipse(x,y,w,h,cfg.mouthColor);if(k==='surprised'){ellipse(x,y+3,10,13,'#302016');ellipse(x,y+8,6,4,'#ef887e')}else stroke(p=>{p.moveTo(x-13,y+2);p.lineTo(x-7,y-3);p.lineTo(x,y+4);p.lineTo(x+7,y-3);p.lineTo(x+13,y+2)},5)}
    sc.clearRect(0,0,S,S);sc.drawImage(c,0,0,S,S);layers[k]=sc.getImageData(0,0,S,S).data;
  }
}
function prepare(id){if(bank[id])return true;const im=imgs[id];if(!im||!im.complete||!im.naturalWidth)return false;activeId=id;img=im;layers={};buildFaces();bank[id]={raw,layers};return true;}
function useArt(id){if(!prepare(id))return false;activeId=id;img=imgs[id];raw=bank[id].raw;layers=bank[id].layers;return true;}
function formFor(k,t){if(charId===11&&k==='clear'&&t>.36&&t<1.75)return 10;return charId;}
function expression(k,t){if(faceMode!=='auto')return faceMode;if(k==='idle')return t>2.46&&t<2.63?'blink':'normal';if(k==='walk')return t%1.9>1.7?'blink':'normal';if(k==='jump')return t<.2?'strain':t<.45?'surprised':t<1.02?'happy':t<1.25?'blink':'normal';if(k==='push')return t>.22&&t<2.5?'strain':'normal';if(k==='key')return t<.32?'normal':'happy';if(k==='clear')return 'happy';if(k==='die')return t<.25?'surprised':t<1.55?'dizzy':'normal';return 'normal'}
// Runtime-only local deformation of the supplied sprite. Facial layer is selected independently.
function deform(ear,tail,arm,face){if(!raw)return img;let base=layers[face]||raw,o=output.data;if(chars[activeId].zones){ear=clamp(ear,-.035,.035);tail=clamp(tail,-.045,.045);arm=clamp(arm,-.04,.04);}for(let y=0;y<S;y++){const Y=y/(S-1);for(let x=0;x<S;x++){const X=x/(S-1),ew=(1-sm(.25,.43,Y))*sm(.24,.43,X),tw=(1-sm(.26,.47,X))*sm(.37,.50,Y),left= Math.exp(-(((X-.37)/.075)**2+((Y-.70)/.11)**2)),right=Math.exp(-(((X-.92)/.075)**2+((Y-.70)/.11)**2));let xx=x-ear*ew*(.95-Y)*S,yy=y-tail*tw*S+arm*(left+right)*S;
if(activeId===5){const board=sm(.70,.86,Y);xx=x-ear*(1-sm(.20,.36,Y))*S;yy=y-tail*board*(X-.50)*S;}
if(activeId===9){const top=1-sm(.25,.42,Y);xx=x-ear*top*S;yy=y+tail*top*S;}
if(chars[activeId].zones){xx=x;yy=y;for(const [cx,cy,rx,ry,kind] of chars[activeId].zones){const w=Math.exp(-2*(((X-cx)/rx)**2+((Y-cy)/ry)**2));if(kind==='ear'){xx-=ear*w*S*(cx<.5?-1:1);yy-=ear*w*S*.35;}else if(kind==='tail'){yy-=tail*w*S;xx-=tail*w*S*.22*(cx<.5?-1:1);}else if(kind==='wing'){xx-=clamp(arm,-.025,.025)*w*S*(cx<.5?-1:1);yy+=clamp(arm,-.025,.025)*w*S*.20;}else if(kind==='arm'){yy+=arm*w*S;xx-=arm*w*S*.22*(cx<.5?-1:1);}else if(kind==='fur'){xx-=ear*w*S*.6;yy-=tail*w*S*.25;}}}
let p=(y*S+x)*4;if(xx<0||yy<0||xx>=S-1||yy>=S-1){o[p]=o[p+1]=o[p+2]=o[p+3]=0;continue}let x0=xx|0,y0=yy|0,fx=xx-x0,fy=yy-y0,i=(y0*S+x0)*4;for(let c=0;c<4;c++)o[p+c]=base[i+c]*(1-fx)*(1-fy)+base[i+4+c]*fx*(1-fy)+base[i+S*4+c]*(1-fx)*fy+base[i+S*4+4+c]*fx*fy;}}dc.putImageData(output,0,0);return dst}
const floor=405, TAU=Math.PI*2;
function pose(k,t){let p={x:480,y:0,sx:1,sy:1,r:0,face:1,arm:0,ear:Math.sin(t*3)*.008,tail:Math.sin(t*3+1)*.012,a:1};
if(k==='idle'){p.sx=1+.012*Math.sin(t*2.5);p.sy=1-.017*Math.sin(t*2.5)}
if(k==='walk'){let q=t/1.9,leg=Math.sin(q*Math.PI);p.x=480-235*Math.cos(q*Math.PI);p.face=leg>=0?1:-1;p.y=Math.abs(Math.sin(t*12))*10;p.r=Math.sin(t*12)*.06+.07;p.sx=1+.025*Math.sin(t*12);p.sy=1-.025*Math.sin(t*12);p.tail=Math.sin(t*12-1)*.025;p.ear=Math.sin(t*12)*.018}
if(k==='jump'){if(t<.20){let a=Math.sin(t/.20*Math.PI/2);p.sx=1+.15*a;p.sy=1-.18*a}else if(t<1.02){let q=(t-.20)/.82;p.y=165*4*q*(1-q);p.sy=1+.12*Math.sin(q*Math.PI);p.sx=1-.07*Math.sin(q*Math.PI);p.r=-.08*Math.sin(q*Math.PI);p.ear=-.02*Math.sin(q*Math.PI);p.tail=.07*Math.sin(q*Math.PI);p.arm=.052*Math.sin(q*Math.PI)}else if(t<1.30){let a=Math.sin((t-1.02)/.28*Math.PI);p.sx=1+.19*a;p.sy=1-.22*a;p.tail=-.027*a}}
if(k==='push'){let a=sm(.10,.35,t)*(1-sm(2.3,2.65,t));p.x=355+46*sm(.4,2.2,t);p.r=(.15+.025*Math.sin(t*29))*a;p.sx=1-.06*a;p.sy=1+.04*a;p.tail=.025*Math.sin(t*22)*a;p.ear=.015*Math.sin(t*17)*a;p.arm=.035*a}
if(k==='key'){let q=clamp((t-.32)/.6,0,1);p.y=58*Math.sin(q*Math.PI);p.sy=1+.10*Math.sin(q*Math.PI);p.tail=.02*Math.sin(t*12)}
if(k==='clear'){let q=clamp((t-.2)/1.5,0,1);p.y=98*Math.abs(Math.sin(q*Math.PI*2));p.r=.11*Math.sin(q*TAU*2);p.sy=1+.08*Math.abs(Math.sin(q*Math.PI*2));p.ear=.022*Math.sin(t*14);p.tail=.045*Math.sin(t*14);p.arm=.055*Math.abs(Math.sin(q*Math.PI*2))}
if(k==='die'){let q=clamp((t-.16)/1.1,0,1);p.y=75*Math.sin(q*Math.PI)-240*q*q;p.r=TAU*q*.8;p.a=1-sm(.45,.95,q);if(t>1.55){p.a=sm(1.55,1.95,t);p.y=0;p.r=0}}return p}
function specialPose(k,t,p){if(charId===4)return p;

if(charId===5){if(k==='idle'||k==='walk'||k==='push'){p.y+=4+3*Math.sin(t*5);p.r=k==='push'?.10:p.face*(k==='walk'?.09:.035)*Math.sin(t*4);p.sx=1;p.sy=1;p.tail=.09*Math.sin(t*5);p.ear=.006*Math.sin(t*4)}if(k==='jump'){p.tail=.10*Math.sin(t*5);p.r=.12*Math.sin(t*4);p.arm=0}if(k==='clear'){p.r=.15*Math.sin(t*8);p.tail=.12*Math.sin(t*8)}}
if(charId===7){if(k==='jump'){const a=sm(.20,.40,t)*(1-sm(.93,1.14,t));p.arm=.022*a;p.tail=.018*Math.sin(t*9);p.sx+=.08*a;p.r=-.08*a;}else if(k==='clear'){p.arm=.022*Math.abs(Math.sin(t*6));p.sx+=.06*Math.abs(Math.sin(t*6));}else if(k==='push'){p.arm=-.018;}}
if(charId===9){if(k==='jump'){const q=clamp((t-.20)/.82,0,1),a=sm(.04,.20,t)*(1-sm(.91,1.15,t));p.sx=1+.07*a;p.sy=1-.13*a;p.tail=-.10*a;p.r=TAU*q;p.arm=0;}else if(k==='walk'){p.r=.17*Math.sin(t*11);p.tail=.025*Math.sin(t*11)}else if(k==='push'){p.sy=.91;p.sx=1.08;p.r=.12;p.tail=-.05} }

if(charId===0){p.ear*=1.65;if(k==='walk'){p.y=Math.abs(Math.sin(t*17))*11;p.ear=.028*Math.sin(t*17)}if(k==='jump')p.ear=.033*Math.sin(t*9);if(k==='clear'){p.y=75*Math.abs(Math.sin(t*9));p.ear=.032*Math.sin(t*13)}}
if(charId===1){p.tail*=1.7;if(k==='walk'){p.y*=.55;p.r*=.55;p.tail=.043*Math.sin(t*9-1.1)}if(k==='jump')p.tail=.040*Math.sin((t-.2)*5);if(k==='clear')p.tail=.046*Math.sin(t*8)}
if(charId===2||charId===6){const fast=charId===2?15:9;p.ear*=1.4;if(k==='walk'){p.y=Math.abs(Math.sin(t*fast))*(charId===2?12:7);p.ear=.024*Math.sin(t*fast);p.tail=.025*Math.sin(t*fast-1)}if(k==='clear'){p.y=(charId===2?85:65)*Math.abs(Math.sin(t*(charId===2?8:6)));p.ear=.027*Math.sin(t*fast)}}
if(charId===3){p.tail*=1.75;if(k==='walk')p.tail=.045*Math.sin(t*9-.9);if(k==='jump')p.tail=.045*Math.sin(t*5-1.2);if(k==='clear')p.tail=.05*Math.sin(t*7);if(k==='push')p.tail=-.025;}
if(charId===8){p.tail*=1.5;if(k==='walk')p.tail=.033*Math.sin(t*12-.7);if(k==='jump')p.tail=.044*Math.sin(t*5);if(k==='clear')p.tail=.044*Math.sin(t*10)}
if(charId===10){p.sx+=.018*Math.sin(t*6);p.sy-=.018*Math.sin(t*6);if(k==='walk')p.y*=.8;}
if(charId===11){if(k==='idle'){p.x+=1.4*Math.sin(t*25);p.sy+=.012*Math.sin(t*15)}if(k==='walk')p.r+=.035*Math.sin(t*17);if(k==='push')p.r+=.026*Math.sin(t*34);}
if(charId===12){p.ear*=1.35;if(k==='walk'){p.y=10*Math.abs(Math.sin(t*16));p.arm=.023*Math.sin(t*16)}if(k==='clear')p.arm=.035*Math.abs(Math.sin(t*9));}
if(charId===13){if(k==='push')p.arm=.042*sm(.1,.4,t)*(1-sm(2.3,2.65,t));if(k==='jump'||k==='clear')p.arm*=1.15;}
if(charId===14){p.ear*=1.6;if(k==='walk'){p.y*=.7;p.ear=.025*Math.sin(t*10)}if(k==='clear'){p.arm=.042*Math.abs(Math.sin(t*8));p.ear=.027*Math.sin(t*8)}}
return p}
// Gameplay rendering only: keep physics, coordinates and networking untouched.
const CACHE_MAX=192, frameCache=new Map(), faceCache=new Map(), states=new WeakMap();
let frameTime=-1,budget=0,disabled=false;
function fail(err){if(!disabled)console.warn("Pika Park remaster fallback:",err);disabled=true;}
function canvas(){const c=document.createElement('canvas');c.width=c.height=S;return c;}
function begin(t){if(t!==frameTime){frameTime=t;budget=3;fxFrame(t);}}
// Dedicated pose art; independent of the original idle/expression atlas.
const motionAnchors={"c0_jump":0.499,"c1_jump":0.4803,"c2_jump":0.5,"c3_jump":0.6441,"c4_jump":0.5073,"c5_jump":0.5075,"c6_jump":0.5072,"c7_jump":0.499,"c8_jump":0.448,"c9_jump":0.499,"c10_jump":0.499,"c11_jump":0.499,"c12_jump":0.5512,"c13_jump":0.5558,"c14_jump":0.5425,"c1_push":0.4643,"c4_push":0.4643,"c14_push":0.4903,"c2_clear":0.5,"c6_clear":0.5071,"c12_run":0.5686,"c12_run2":0.5686,"c5_run":0.5338,"c1_mega":0.54,"c1_mega_jump":0.52,"c9_run":0.5,"c9_run2":0.5},motionImgs={};
// Calibrate displayed body size instead of fitting the entire silhouette. Original art is retained.
const motionScale={"c0_jump":1.02,"c1_jump":1.08,"c2_jump":1.07,"c3_jump":1.08,"c5_jump":1.03,"c6_jump":1,"c7_jump":1.2,"c8_jump":0.95,"c9_jump":1.04,"c10_jump":1.02,"c11_jump":1.02,"c12_jump":1.28,"c13_jump":1.2,"c14_jump":1.06,"c2_clear":1.06,"c6_clear":1.02,"c12_run":1.32,"c12_run2":1.32,"c5_run":1.05,"c1_mega":1.5,"c1_mega_jump":1.6,"c9_run":1.1,"c9_run2":1.1},motionRaster={};
function matchedMotion(key,im){if(motionRaster[key])return motionRaster[key];const c=document.createElement('canvas');c.width=c.height=Math.round(S*motionScale[key]);const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.drawImage(im,0,0,c.width,c.height);motionRaster[key]=c;return c;}
function loadMotions(){for(const key of Object.keys(motionScale)){const im=new Image();motionImgs[key]=im;im.src='characters/motion/'+key+'.png?v='+(MOTION_NEW.includes(key)?'rm20':'rm7');}loadExtras();}
function motionArt(id,k,t){
  let key=null;
  if(megaNow&&id===1)key=(k==='jump'&&t>=.20&&t<1.02)?'c1_mega_jump':'c1_mega';
  else if(k==='jump'&&id!==4&&t>=.20&&t<1.02)key='c'+id+'_jump';
  else if(k==='clear')key=(id===2||id===6)?'c'+id+'_clear':(id===7?'c7_jump':null);
  else if(k==='walk'&&id===5)key='c5_run';
  else if(k==='walk'&&id===12)key=(Math.floor(t*10)%2===0?'c12_run':'c12_run2');
  else if(k==='walk'&&id===9)key=(Math.floor(t*14)%2===0?'c9_run':'c9_run2');
  const im=key&&motionImgs[key];return im&&im.complete&&im.naturalWidth?{art:matchedMotion(key,im),anchor:motionAnchors[key],scale:motionScale[key]}:null;
}
function init(images){loadMotions();for(let i=0;i<images.length;i++){imgs[i]=images[i];}let i=0;const next=()=>{if(i>=images.length)return;const id=i++;const warm=()=>{if(!disabled)try{prepare(id);}catch(e){fail(e);}};if(images[id].complete&&images[id].naturalWidth)warm();else images[id].addEventListener('load',warm,{once:true});if(window.requestIdleCallback)window.requestIdleCallback(next,{timeout:500});else setTimeout(next,40);};if(window.requestIdleCallback)window.requestIdleCallback(next,{timeout:500});else setTimeout(next,40);}
function faceArt(id,face){const key=id+':'+face;if(faceCache.has(key))return faceCache.get(key);const c=canvas(),ctx=c.getContext('2d');ctx.putImageData(new ImageData(layers[face]||raw,S,S),0,0);faceCache.set(key,c);return c;}
function artFor(id,p,face){if(!useArt(id))return null;const q=v=>Math.round(v/.02),a=q(p.ear),b=q(p.tail),c=q(p.arm),key=[id,face,a,b,c].join(':');if(frameCache.has(key)){const im=frameCache.get(key);frameCache.delete(key);frameCache.set(key,im);return im;}if((!a&&!b&&!c)||budget<=0)return faceArt(id,face);budget--;const im=canvas();im.getContext('2d').drawImage(deform(a*.02,b*.02,c*.02,face),0,0);frameCache.set(key,im);if(frameCache.size>CACHE_MAX)frameCache.delete(frameCache.keys().next().value);return im;}
function drawAt(g,id,k,phase,x,y,f,visualBob=0){charId=id;let p=specialPose(k,phase,pose(k,phase));let form=formNow!=null?formNow:formFor(k,phase);if(!imgs[form]||!imgs[form].naturalWidth)form=id;let e=form===11&&k!=='die'?'normal':expression(k,phase);if(k==='die')e=form===11?'dizzy':phase<.25?'surprised':'dizzy';if(faceNow&&k!=='die')e=faceNow;const dedicated=motionArt(form,k,phase);const art=dedicated?dedicated.art:artFor(form,p,e);if(!art)return false;const size=38/(445/512)*(dedicated?dedicated.scale:form===4?1.10:1)*(FORM_SCALE[form]||1),anchor=dedicated?dedicated.anchor:chars[form].anchor;if(dedicated){p.sx=1+(p.sx-1)*.30;p.sy=1+(p.sy-1)*.30;if(k==='walk'&&(form===12||form===9)){p.r*=.35;p.sx=1;p.sy=1;}if(k==='jump'&&form===7){p.sx=1;p.sy=1;}}if(k==='push'){p.r*=.55;p.sx=1+(p.sx-1)*.45;p.sy=1+(p.sy-1)*.45;}g.save();try{g.translate(x,y-visualBob);g.scale(f<0?-1:1,1);if(k==='jump'&&id===9&&Math.abs(p.r)>.3){g.translate(0,-size*.43);g.rotate(p.r);g.translate(0,size*.43);}else g.rotate(k==='die'?Math.sin(phase*13)*.11:p.r);g.scale(p.sx,p.sy);g.drawImage(art,-size*anchor,-size*496/512,size,size);return true;}finally{g.restore();}}
// ===== 피카츄 전기 연출 v2 (rm11) — 그림만 그림: 게임 상태·물리·DB는 건드리지 않음 =====
// 화면 전체 번쩍임은 없음(캐릭터 주변에서만). 번개 모양은 시간으로 정해져 같은 장면이면 모두 같게 보임.
// 불꽃 알갱이는 피카츄마다 최대 70개, 한 번에 묶어서 그림(크롬북 부담 줄이기).
function star(g,x,y,r,alpha){g.save();g.globalAlpha=alpha;g.fillStyle='#ffde37';g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.27,y-r*.27);g.lineTo(x+r,y);g.lineTo(x+r*.27,y+r*.27);g.lineTo(x,y+r);g.lineTo(x-r*.27,y+r*.27);g.lineTo(x-r,y);g.lineTo(x-r*.27,y-r*.27);g.closePath();g.fill();g.fillStyle='#fff8cc';g.fillRect(x-.7,y-.7,1.4,1.4);g.restore();}
const fxStates=new WeakMap();
// LOD 2 = 전부, 1 = 가볍게(잔상·앞 번개·알갱이 줄임), 0 = 아주 가볍게(빛·볼 전기·착지 고리만), -1 = 끔(아주 느린 컴퓨터)
// 1.5초마다 화면 속도를 보고 느리면(평균 21ms 넘음 = 48fps 아래) 한 단계 내리고, 빠르면(17.6ms 아래) 한 단계 올림
let LOD=2,lodWant=2,emaFt=16,lastFrame=0,lodAt=0,pikaPrev=0,pikaNow=0;
function fxFrame(t){if(t===lastFrame)return;const d=t-lastFrame;lastFrame=t;if(d>0&&d<250)emaFt+=(d-emaFt)*.05;
  pikaPrev=pikaNow;pikaNow=0;
  if(t-lodAt>1500){lodAt=t;if(emaFt>21&&lodWant>-1)lodWant--;else if(emaFt<17.6&&lodWant<2)lodWant++;}
  LOD=Math.min(lodWant,pikaPrev>=6?0:pikaPrev>=3?1:2);if(window.PP_FX_LOD!=null)LOD=window.PP_FX_LOD;} // PP_FX_LOD: 검사용 고정
const fxMax=()=>LOD>1?70:LOD>0?35:0;
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
function boltPts(x1,y1,x2,y2,seed,jag){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,n=Math.max(3,Math.round(L/8)),pts=[[x1,y1]];for(let i=1;i<n;i++){const q=i/n,off=(hash(seed+i*3.7)-.5)*2*jag*(.35+.65*Math.sin(q*Math.PI));pts.push([x1+dx*q+nx*off,y1+dy*q+ny*off]);}pts.push([x2,y2]);return pts;}
// 지그재그 번개: 미리 그려 둔 번개 그림(짧은 것·긴 것 × 6모양 × 가지 있/없)을 늘이고 돌려서 찍음
// → 선을 매번 여러 겹 긋는 것보다 훨씬 가벼움(크롬북 그래픽 부담 줄이기, rm11b)
const boltSpr={};
const BOLT_PAL={y:[['#ffcc33',8,.35],['#7a4100',4.4,1],['#ffe23d',2.4,1],['#ffffff',1,1]],k:[['#6b2fb3',8,.4],['#07030c',4.6,.95],['#3b1766',2.6,1],['#c9a2ff',1,1]],r:[['#ff7a7a',7,.3],['#8a1020',4,.85],['#ff4d5e',2.4,1],['#ffffff',1,1]],b:[['#7cc2ff',7,.3],['#103f8a',4,.85],['#45a0ff',2.4,1],['#ffffff',1,1]]};
function boltSprite(long,v,br,pal='y'){
  const key=(long?'L':'S')+v+(br?'b':'')+pal;if(boltSpr[key])return boltSpr[key];
  const W=long?132:56,H=long?44:30,pad=6,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const seed=v*37+(long?500:11),jag=long?10:6,lists=[boltPts(pad,H/2,W-pad,H/2,seed,jag)];
  if(br){const m=lists[0];for(let b=0;b<2;b++){const p=m[1+Math.floor(hash(seed+b*9.1)*(m.length-2))],a=(b?1:-1)*(.55+hash(seed+b*2.2)*.6),len=(W-2*pad)*(.22+hash(seed+b*2.9)*.15);lists.push(boltPts(p[0],p[1],p[0]+Math.cos(a)*len,p[1]+Math.sin(a)*len,seed+b*17+3,jag*.5));}}
  x.lineCap='round';x.lineJoin='round';
  for(const [col,lw,al] of BOLT_PAL[pal]||BOLT_PAL.y)lists.forEach((pts,k)=>{x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.globalAlpha=al;x.strokeStyle=col;x.lineWidth=k?lw*.6:lw;x.stroke();});
  return boltSpr[key]={c,pad,len:W-2*pad};
}
function bolt(g,x1,y1,x2,y2,seed,jag,w,alpha,branches=0,pal='y'){
  if(alpha<=.02)return;const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<2)return;
  const sp=boltSprite(L>48,Math.floor(hash(seed)*6),branches>0&&LOD>0,pal),sx=L/sp.len,sy=clamp(w/2.0,.7,2.3);
  const al=g.globalAlpha;g.save();g.translate(x1,y1);g.rotate(Math.atan2(dy,dx));g.scale(sx,sy);g.globalAlpha=al*Math.min(1,alpha);g.drawImage(sp.c,-sp.pad,-sp.c.height/2);g.restore();
}
let glowImg=null;
function glow(g,x,y,r,a){if(a<=.01||r<=1)return;if(!glowImg){glowImg=document.createElement('canvas');glowImg.width=glowImg.height=96;const c=glowImg.getContext('2d'),gr=c.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,'rgba(255,252,215,.95)');gr.addColorStop(.35,'rgba(255,226,90,.55)');gr.addColorStop(1,'rgba(255,200,40,0)');c.fillStyle=gr;c.fillRect(0,0,96,96);}
  const al=g.globalAlpha;g.globalAlpha=al*Math.min(1,a);g.drawImage(glowImg,x-r,y-r,2*r,2*r);g.globalAlpha=al;}
function ringE(g,x,y,rx,ry,a,w=2.5){if(a<=.02)return;g.save();g.globalAlpha=a;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.lineWidth=w+2;g.strokeStyle='rgba(184,106,0,.8)';g.stroke();g.lineWidth=w;g.strokeStyle='#ffe23d';g.stroke();g.restore();}
// 불꽃 알갱이 (spark = 짧은 빛줄기, dot = 떠오르는 빛방울, star = 반짝이)
function emit(s,n,x,y,o){if(LOD<1)return;for(let i=0;i<n;i++){if(s.parts.length>=fxMax())s.parts.shift();const a=(o.a??-Math.PI/2)+(Math.random()-.5)*(o.spread??TAU),sp=(o.sp??120)*(.45+Math.random()*.8);s.parts.push({x:x+(Math.random()-.5)*(o.jx||0),y:y+(Math.random()-.5)*(o.jy||0),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0,max:(o.life??.45)*(.6+Math.random()*.7),kind:o.kind||'spark',grav:o.grav??380});}}
function stepParts(s,dt){const P=s.parts;let j=0;for(let i=0;i<P.length;i++){const p=P[i];p.life+=dt;if(p.life>=p.max)continue;p.vy+=p.grav*dt;p.vx*=1-1.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;P[j++]=p;}P.length=j;}
function drawParts(g,s){
  const P=s.parts;if(!P.length)return;g.save();g.lineCap='round';
  for(let pass=0;pass<3;pass++){
    const inPass=p=>{const q=p.life/p.max;return (q<.33?0:q<.66?1:2)===pass;};
    g.beginPath();let any=false;
    for(const p of P)if(p.kind==='spark'&&inPass(p)){any=true;g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);}
    if(any){const a=[1,.7,.35][pass];g.globalAlpha=a*.75;g.strokeStyle='#c27400';g.lineWidth=3.6;g.stroke();g.globalAlpha=a;g.strokeStyle='#ffd23a';g.lineWidth=2.4;g.stroke();g.strokeStyle='#fffbe0';g.lineWidth=1;g.stroke();}
    g.beginPath();any=false;
    for(const p of P)if(p.kind==='dot'&&inPass(p)){any=true;g.moveTo(p.x+2.3,p.y);g.arc(p.x,p.y,2.3,0,TAU);}
    if(any){g.globalAlpha=[.95,.6,.3][pass];g.fillStyle='#ffe866';g.fill();}
  }
  g.restore();
  for(const p of P)if(p.kind==='star'){const q=p.life/p.max;star(g,p.x,p.y,4.2*(1-q*.5),1-q);}
}
// 피카츄마다 움직임을 지켜보며 뛰기·착지·열쇠·클리어 순간을 알아냄
function fxState(P,G,t,x,y){
  let s=fxStates.get(P);
  if(!s){s={parts:[],trail:[],lastT:t,x,y,vx:0,anim:P.anim,airT:-1e9,took:true,takeT:-1e9,takeX:x,takeY:y,landT:-1e9,landX:x,landY:y,pow:1,keyT:-1e9,hadKey:G.st.key===P.id,run:G.run,clearT:-1e9,acc:0,trailT:0};fxStates.set(P,s);}
  const dt=Math.min(.05,Math.max(0,(t-s.lastT)/1000));s.lastT=t;
  const warp=Math.hypot(x-s.x,y-s.y)>90; // 다시 하기 등으로 순간이동
  s.vx=dt&&!warp?(x-s.x)/dt:0;s.x=x;s.y=y;if(warp)s.trail.length=0;
  if(s.run!==G.run){s.run=G.run;s.trail.length=0;s.landT=s.takeT=-1e9;if(G.st.why==='clear')s.clearT=t;}
  const hasKey=G.st.key===P.id;
  if(hasKey&&!s.hadKey){s.keyT=t;emit(s,LOD>1?24:10,x,y-22,{sp:280,life:.6,grav:200});emit(s,8,x,y-22,{sp:150,life:.9,kind:'star',grav:60});}
  s.hadKey=hasKey;
  if(P.anim===2&&s.anim!==2){s.airT=t;s.takeX=x;s.takeY=y;s.took=false;}
  if(P.anim===2&&!s.took){if(y<s.takeY-3){s.took=true;s.takeT=t;emit(s,16,s.takeX,s.takeY-2,{a:Math.PI/2,spread:Math.PI*1.3,sp:240,life:.4});}else if(t-s.airT>220)s.took=true;}
  if(P.anim!==2&&s.anim===2){const air=(t-s.airT)/1000;s.landT=t;s.landX=x;s.landY=y;s.pow=clamp(.8+air*.8,.8,1.6);emit(s,Math.round((LOD>1?14:6)*s.pow),x,y-2,{a:-Math.PI/2,spread:Math.PI*1.1,sp:250*s.pow,life:.45});}
  s.anim=P.anim;
  const run=P.anim!==2&&Math.abs(s.vx)>40,rate=(P.anim===2?36:run?28:5)*(LOD>1?1:LOD>0?.5:0);
  s.acc+=rate*dt;
  while(s.acc>=1){s.acc--;
    if(P.anim===2)emit(s,1,x,y-20,{sp:90,life:.5,jx:22,jy:24,grav:120,kind:Math.random()<.35?'dot':'spark'});
    else if(run)emit(s,1,x-Math.sign(s.vx)*10,y-3,{a:s.vx>0?-2.6:-.55,spread:.9,sp:160,life:.35});
    else emit(s,1,x,y-24,{a:-Math.PI/2,spread:1.2,sp:35,life:.9,grav:-20,kind:'dot',jx:26,jy:16});
  }
  if(LOD>1&&(P.anim===2||Math.abs(s.vx)>110)&&t-s.trailT>40){s.trailT=t;s.trail.push({x,y,t,f:P.f});}
  while(s.trail.length&&(LOD<2||t-s.trail[0].t>200||s.trail.length>4))s.trail.shift();
  stepParts(s,dt);return s;
}
// 하늘에서 내리꽂는 벼락 (열쇠 잡을 때·맵 클리어)
function strike(g,x,y,t,q,p){const a=1-q,cy=y-22,sd=Math.floor(t/40),top=y-300;glow(g,x,cy,90*p*(.6+.4*a),.75*a);bolt(g,x+20*(hash(sd)-.5),top,x,cy-4,sd,18,4.2*p,a,3);if(LOD>0)bolt(g,x-30,top+20,x-4,cy-8,sd+99,14,2.2*p,a*.7,1);ringE(g,x,y-1,(16+60*q)*p,(5+14*q)*p,a,3.4);}
// 캐릭터 뒤에 그리는 것: 오라·잔상·뛰기/착지 충격파·주변 번개·벼락
function pikaBack(g,P,s,x,y,k,phase,t){
  const cy=y-22,air=P.anim===2,pulse=.5+.5*Math.sin(t/160);
  glow(g,x,cy,(air?56:40)+pulse*6,air?.95:.55+.2*pulse);
  if(s.trail.length){g.save();for(let i=0;i<s.trail.length;i++){const tr=s.trail[i],a=(1-(t-tr.t)/200)*.34*(i+1)/s.trail.length;if(a<=.02)continue;g.globalAlpha=a;drawAt(g,P.char,k,phase,tr.x,tr.y,tr.f,0);}g.restore();}
  const tk=(t-s.takeT)/1000;
  if(tk>=0&&tk<.35){const q=tk/.35,sd=Math.floor(t/45);ringE(g,s.takeX,s.takeY-1,10+42*q,3+9*q,1-q,3);if(LOD>0)bolt(g,s.takeX-7,s.takeY,x,cy+6,sd,6,2.4,(1-q)*.9);if(LOD>0)bolt(g,s.takeX+7,s.takeY,x,cy+6,sd+50,6,2,(1-q)*.7);}
  const ld=(t-s.landT)/1000;
  if(ld>=0&&ld<.55){const q=ld/.55,p=s.pow,sd=Math.floor(t/50),lx=s.landX,ly=s.landY;
    glow(g,lx,ly-6,(40+30*q)*p,(1-q)*.6);ringE(g,lx,ly-1,(10+62*q)*p,(3+12*q)*p,1-q,3.2);if(LOD>0)ringE(g,lx,ly-1,(6+44*q)*p,(2+8*q)*p,(1-q)*.75,2);
    for(const d of [-1,1])bolt(g,lx,ly-2,lx+d*(24+70*q)*p,ly-2-hash(sd+d)*6,sd+d*7,5,2.4,(1-q)*.95,1);
    if(LOD>0)for(let i=0;i<4;i+=LOD>1?1:2){const a=-Math.PI/2+(i-1.5)*.55,r=(18+26*q)*p;bolt(g,lx,ly-4,lx+Math.cos(a)*r,ly-4+Math.sin(a)*r,sd+i*31,4,1.6,(1-q)*.8);}}
  if(air&&LOD>0){const sd=Math.floor(t/60),n=LOD>1?3:2;for(let i=0;i<n;i++){const a=t/260+i*TAU/n;bolt(g,x+Math.cos(a)*34,cy+Math.sin(a)*29,x+Math.cos(a+1.3)*34,cy+Math.sin(a+1.3)*29,sd+i*13,7,2,.85);}}
  if(!air&&LOD>0&&Math.abs(s.vx)>40){const sd=Math.floor(t/55),d=s.vx>0?-1:1;bolt(g,x+d*6,y-2,x+d*42,y-3,sd,4,1.8,.8);}
  const kt=(t-s.keyT)/1000;if(kt>=0&&kt<.5)strike(g,x,y,t,kt/.5,1);
  const ct=(t-s.clearT)/1000;if(ct>=0&&ct<1.5)strike(g,x+(Math.floor(ct/.5)%2?12:-12),y,t,(ct%.5)/.5,.9);
}
// 캐릭터 앞에 그리는 것: 볼 전기·앞쪽 번개·밀 때 불꽃·알갱이
function pikaFront(g,P,s,x,y,t,pushing){
  const cy=y-20,air=P.anim===2,f=P.f<0?-1:1,sd=Math.floor(t/55);
  if(air||pushing||(t%1400)<350){const a=air?.95:.8;bolt(g,x+f*8,cy,x+f*23,cy-4+6*hash(sd),sd,4,1.6,a);bolt(g,x-f*10,cy,x-f*24,cy-6+6*hash(sd+3),sd+5,4,1.4,a*.8);}
  if(air&&LOD>1){const sd2=Math.floor(t/70);for(let i=0;i<2;i++){const a=-t/300+i*Math.PI;bolt(g,x+Math.cos(a)*42,cy+Math.sin(a)*33,x+Math.cos(a+.9)*42,cy+Math.sin(a+.9)*33,sd2+i*29,5,1.8,.8);}}
  if(pushing)bolt(g,x+f*12,cy+4,x+f*30,cy+2,sd,5,2.4,.95,1);
  drawParts(g,s);
}
// 클리어 창의 작은 축하 그림용 (상태 없이 시간만으로)
function pikaCele(g,x,y,t,front){const cy=y-22,sd=Math.floor(t/60);if(!front){glow(g,x,cy,40,.6);for(let i=0;i<3;i++){const a=t/240+i*TAU/3;bolt(g,x+Math.cos(a)*24,cy+Math.sin(a)*20,x+Math.cos(a+1.3)*24,cy+Math.sin(a+1.3)*20,sd+i*11,5,1.6,.85);}}else for(let i=0;i<6;i++){const a=-t/400+i*TAU/6;star(g,x+Math.cos(a)*30,cy+Math.sin(a)*22,3,.85);}}
function state(P,G,t,pushing,x,y){let m=states.get(P);if(!m){m={run:G.run,anim:P.anim,changed:t,land:-1e9,event:null,eventAt:t,key:G.st.key===P.id,strong:P.char===4&&P.anim===2};states.set(P,m);}if(m.run!==G.run){m.run=G.run;m.event=G.st.why==='clear'?'clear':G.st.why==='die'?'die':null;m.eventAt=t;m.changed=t;m.land=-1e9;m.anim=P.anim;m.key=false;m.strong=P.char===4&&P.anim===2;}if(m.anim!==P.anim){if(P.anim===2&&m.anim!==2)takeoff(P,m,t,x,y);if(m.anim===2&&P.anim!==2)m.land=t;if(P.anim===2&&P.char===4){m.strong=true;m.land=-1e9;}m.anim=P.anim;m.changed=t;}const hasKey=G.st.key===P.id;if(hasKey&&!m.key){m.event='key';m.eventAt=t;if(P.char===0&&m.pichuStage!==G.stage){m.pichuStage=G.stage;startEvo(m,0,4,t);}}m.key=hasKey;const elapsed=(t-m.changed)/1000,ev=(t-m.eventAt)/1000;let k='idle',phase=((t+(P.slot||0)*317)%2800)/1000,bob=0;
if(P.anim===2){k='jump';phase=.20+Math.min(.81,elapsed*1.38);}
else if(pushing){k='push';phase=.65+((t%800)/1000);}
else if(t-m.land<180){k='jump';phase=1.02+(t-m.land)/1000;}
else if(m.event==='die'&&ev<.65){k='die';phase=.18+ev;}
else if(m.event==='clear'&&ev<1.15&&!P.dir){k='clear';phase=.20+ev;}
else if(m.event==='key'&&ev<.75){k='key';phase=.32+ev;}
else if(P.anim===1||P.dir&&Math.abs(P.dx||0)>.1){k='walk';phase=((t+(P.slot||0)*43)%3800)/1000;}
if(k==='walk'||k==='idle'||k==='clear'||k==='key'){charId=P.char;let p=specialPose(k,phase,pose(k,phase));bob=Math.min(4,Math.max(0,p.y/18));}return {k,phase,bob,strong:m.strong,landing:(t-m.land)/1000,event:m.event,ev};}
function draw(g,P,G,t,pushing,x,y){if(disabled)return false;try{begin(t);if(P.char==null||!chars[P.char])return false;const {k,phase,bob}=state(P,G,t,pushing,x,y);const m=states.get(P),form=formOf(P,m,G,t,x,k),evo=m.evoAt!=null&&t-m.evoAt<EVO_MS,mega=isMega(P,m,t),sparky=(form===4&&!evo)||mega;let s=null;if(sparky){pikaNow++;}
megaNow=mega;formNow=form!==P.char?form:null;
if(sparky&&LOD>=0){try{s=fxState(P,G,t,x,y-bob);if(mega&&s.megaSeen!==m.megaAt){s.megaSeen=m.megaAt;emit(s,LOD>1?26:12,x,y-24,{sp:300,life:.7,grav:150});emit(s,10,x,y-24,{sp:170,life:1,kind:'star',grav:40});}if(pushing&&Math.random()<.5)emit(s,1,x+(P.f<0?-1:1)*16,y-14,{a:(P.f<0?Math.PI:0)-.4,spread:1.6,sp:160,life:.3});if(mega)evoBack(g,x,y-bob,(t-m.megaAt)/1000,t);pikaBack(g,P,s,x,y-bob,k,phase,t);}catch(e){s=null;console.warn('pika fx',e);}}
let ex={lift:0,dash:false};const fxOn=window.PP_FX_LOD!==-1;   // 선생님이 '효과 끄기'를 누르면 특징 효과 그리지 않음
if(fxOn)try{ex=extraBack(g,P,m,G,x,y-bob,t,k,pushing)||ex;}catch(e){console.warn('char fx',e);}
if(fxOn)try{if(P.char===10)morpekoBack(g,m,x,y-bob,t);if(P.char===2)pairBack(g,P,m,G,x,y-bob,t);if(m.evoAt!=null)evoGlow(g,m,x,y-bob,t);}catch(e){console.warn('char fx',e);}
if(fxOn&&P.char===9&&k==='walk')try{speedLines(g,x,y-bob,P.f<0?-1:1,t);}catch(e){}
let ok;
if(P.char===9&&(k==='walk'||k==='jump'&&P.anim===2||ex.dash)&&spinArt())ok=drawSpin(g,x,y-bob-ex.lift,P.f<0?-1:1,ex.dash?t*1.8:t,k==='walk'&&!ex.dash);
else if(evo)ok=drawEvo(g,P,m,k,phase,x,y,bob,t);
else ok=drawAt(g,P.char,k,phase,x,y,P.f,bob+ex.lift);
megaNow=false;formNow=null;faceNow=null;
if(ok&&s){try{pikaFront(g,P,s,x,y-bob,t,pushing);}catch(e){console.warn('pika fx',e);}}
if(ok&&fxOn)try{if(P.char===3)followFinger(g,m,k,x,y-bob,t);if(P.char===10)morpekoFront(g,m,x,y-bob,t);if(P.char===2)pairFront(g,P,m,G,x,y-bob,t);extraFront(g,P,m,G,x,y-bob-ex.lift,t,k);}catch(e){console.warn('char fx',e);}
return ok;}catch(e){megaNow=false;formNow=null;faceNow=null;fail(e);return false;}}
// ===== rm21: 진화·변신 이스터에그 — 그림만 (게임 상태·물리·DB는 안 건드림) =====
// 피츄: 열쇠를 잡으면 피카츄로 진화(그 맵 동안) / 빠모: 걸은 만큼 빠모트 → 빠르모트 / 모르페코: 배고픔 게이지가 다 닳으면 검은 전기 펑! 배고픈 모양
// 플러시·마이농: 꼭 붙어 2.5초 있으면 플러스 마이너스 콤비
let formNow=null;
const EVO_MS=1700,HANGRY_MS=20000,PAMO_STEPS=[[130*32,14],[50*32,13]];   // 걸은 거리(칸): 50칸 빠모트, 130칸 빠르모트
const FORM_SCALE={12:.8,13:.95,14:1.15};   // 빠모는 작게, 진화할수록 커짐
function startEvo(m,from,to,t){m.evoAt=t;m.evoFrom=from;m.evoTo=to;}
function formOf(P,m,G,t,x,k){
  const dt=Math.min(.1,Math.max(0,(t-(m.ft||t))/1000));m.ft=t;m.dt=dt;
  const moved=m.px==null?0:Math.abs(x-m.px);m.px=x;m.idleT=k==='idle'?(m.idleT||0)+dt:0;
  if(P.char===0)return m.pichuStage===G.stage?4:0;
  if(P.char===12){if(moved<90&&(k==='walk'||k==='jump'))m.dist=(m.dist||0)+moved;let f=12;for(const [d,id] of PAMO_STEPS)if((m.dist||0)>=d){f=id;break;}if(m.pamo==null)m.pamo=12;if(f!==m.pamo){startEvo(m,m.pamo,f,t);m.pamo=f;}return f;}
  if(P.char===10){if(m.hunger==null)m.hunger=1;
    if(m.hangryAt!=null){if(t-m.hangryAt<HANGRY_MS)return 11;m.hangryAt=null;m.hunger=1;m.fullAt=t;}
    m.hunger-=dt*(k==='walk'||k==='jump'?1/24:1/90);if(m.hunger<=0){m.hunger=0;m.hangryAt=t;return 11;}return 10;}
  return P.char;
}
// 진화 그림: 하얀 실루엣이 옛 모습 ↔ 새 모습으로 점점 빨리 바뀌다가 반짝!
let silC=null;
function drawEvo(g,P,m,k,phase,x,y,bob,t){
  const q=(t-m.evoAt)/EVO_MS,sw=Math.floor(q*q*16)%2===0,form=q>.92?m.evoTo:(sw?m.evoFrom:m.evoTo),white=q<.06?q/.06:q>.92?Math.max(0,1-(q-.92)/.08):1;
  if(!silC){silC=document.createElement('canvas');silC.width=silC.height=256;}
  const c=silC.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,256,256);c.globalCompositeOperation='source-over';c.setTransform(2,0,0,2,0,0);
  formNow=form!==P.char?form:null;const ok=drawAt(c,P.char,k,phase,64,112,P.f,bob);formNow=null;if(!ok)return false;
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.globalAlpha=white;c.fillStyle='#ffffff';c.fillRect(0,0,256,256);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  g.drawImage(silC,x-64,y-112,128,128);return true;
}
function evoGlow(g,m,x,y,t){const e=(t-m.evoAt)/1000;if(e<0||e>EVO_MS/1000+.9)return;const cy=y-24;
  if(e<EVO_MS/1000){const q=e/(EVO_MS/1000);cglow(g,'w',x,cy,46+18*Math.sin(t/60),.55+.35*q);for(let i=0;i<6;i++){const a=t/300+i*TAU/6,r=40*(1-q)+8;star(g,x+Math.cos(a)*r,cy+Math.sin(a)*r*.8,3.5,.9);}}
  else{const q=(e-EVO_MS/1000)/.9,a=1-q;cglow(g,'w',x,cy,60+60*q,a);ringE(g,x,cy,20+70*q,20+70*q,a*.8,2.5);for(let i=0;i<10;i++){const an=i*TAU/10+.3,r=20+80*q;star(g,x+Math.cos(an)*r,cy+Math.sin(an)*r,4.5*(1-q*.4),a);}}}
// 색 있는 빛 (w 하양, k 검보라, p 분홍)
const cglowImg={},CGLOW={w:['rgba(255,255,255,.95)','rgba(230,245,255,.55)','rgba(200,230,255,0)'],k:['rgba(20,5,35,.9)','rgba(70,20,120,.55)','rgba(60,10,100,0)'],p:['rgba(255,235,245,.9)','rgba(255,120,180,.45)','rgba(255,90,160,0)'],v:['rgba(245,230,255,.9)','rgba(160,100,255,.5)','rgba(130,70,255,0)']};
function cglow(g,kind,x,y,r,a){if(a<=.01||r<=1)return;let im=cglowImg[kind];if(!im){im=cglowImg[kind]=document.createElement('canvas');im.width=im.height=96;const c=im.getContext('2d'),gr=c.createRadialGradient(48,48,0,48,48,48),C=CGLOW[kind];gr.addColorStop(0,C[0]);gr.addColorStop(.4,C[1]);gr.addColorStop(1,C[2]);c.fillStyle=gr;c.fillRect(0,0,96,96);}const al=g.globalAlpha;g.globalAlpha=al*Math.min(1,a);g.drawImage(im,x-r,y-r,2*r,2*r);g.globalAlpha=al;}
// 모르페코: 배고픔이 다 닳으면 검은 전기 오라가 퐉! / 배고픈 동안 검은 전기 지직 / 다시 배부르면 반짝
function morpekoBack(g,m,x,y,t){const cy=y-22;
  if(m.hangryAt!=null){const e=(t-m.hangryAt)/1000;
    if(e<1.4){const q=e/1.4,a=1-q*q,sd=Math.floor(t/45);cglow(g,'k',x,cy,(70+150*q),a*.95);ringE2(g,x,cy,24+130*q,18+90*q,a,'#2a0d4a','#a46cff',4);ringE2(g,x,y-1,16+120*q,5+22*q,a,'#2a0d4a','#a46cff',3);
      const n=LOD>0?12:6;for(let i=0;i<n;i++){const an=i*TAU/n+hash(i)*.4,r1=14+20*q,r2=40+140*q*(.7+.5*hash(i*3+sd));bolt(g,x+Math.cos(an)*r1,cy+Math.sin(an)*r1*.8,x+Math.cos(an)*r2,cy+Math.sin(an)*r2*.8,sd+i*7,9,3.4,a,1,'k');}}
    else{cglow(g,'k',x,cy,40+4*Math.sin(t/120),.55);if((t%900)<260){const sd=Math.floor(t/60);for(let i=0;i<2;i++){const an=t/300+i*Math.PI;bolt(g,x+Math.cos(an)*14,cy+Math.sin(an)*12,x+Math.cos(an)*34,cy+Math.sin(an)*28,sd+i*9,5,2,.9,0,'k');}}}}
  if(m.fullAt!=null){const e=(t-m.fullAt)/1000;if(e<.9){const q=e/.9;glow(g,x,cy,40+30*q,1-q);for(let i=0;i<6;i++){const an=i*TAU/6,r=14+34*q;star(g,x+Math.cos(an)*r,cy+Math.sin(an)*r,4,1-q);}}}}
function morpekoFront(g,m,x,y,t){const w=30,h=6,bx=x-w/2,by=y-78;let v,col;
  if(m.hangryAt!=null){v=Math.min(1,(t-m.hangryAt)/HANGRY_MS);col='#8b4fe0';}else{v=Math.max(0,m.hunger==null?1:m.hunger);col=v>.5?'#4fcf5a':v>.25?'#ffc93a':'#ff5145';if(v<.15&&Math.floor(t/150)%2)col='#ffffff';}
  g.save();g.fillStyle='rgba(20,16,40,.8)';rr(g,bx-1.5,by-1.5,w+3,h+3,4);g.fill();g.fillStyle=col;if(v>0){rr(g,bx,by,w*v,h,3);g.fill();}
  g.font='bold 9px sans-serif';g.textAlign='right';g.textBaseline='middle';g.fillText(m.hangryAt!=null?'😠':'🍙',bx-3,by+h/2);g.restore();}
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function ringE2(g,x,y,rx,ry,a,c1,c2,w){if(a<=.02)return;g.save();g.globalAlpha=a;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.lineWidth=w+2;g.strokeStyle=c1;g.stroke();g.lineWidth=w;g.strokeStyle=c2;g.stroke();g.restore();}
// 플러시(+)·마이농(-): 꼭 붙어 있으면 빨강·파랑 전기가 이어지고, 2.5초가 되면 하트 펑! 그 뒤로 둘 다 분홍 빛
const PAIR_T=1.0;
function partnerOf(P,G){let best=null;for(const Q of Object.values(G.players)){if(Q===P||Q.char!==6||Q.inDoor)continue;const dx=Q.x-P.x,dy=Q.y-P.y;if(Math.abs(dx)<42&&Math.abs(dy)<28&&(!best||Math.abs(dx)<Math.abs(best.x-P.x)))best=Q;}return best;}
function pairStep(P,m,G,t){const dt=Math.min(.1,Math.max(0,(t-(m.pt||t))/1000));m.pt=t;const Q=P.inDoor?null:partnerOf(P,G);if(Q){m.pairT=(m.pairT||0)+dt;m.pairQ=Q;if(m.pairT>=PAIR_T&&!m.paired){m.paired=true;m.pairBoom=t;}}else{m.pairT=Math.max(0,(m.pairT||0)-dt*1.2);if(m.pairT<=0){m.paired=false;m.pairQ=null;}}return m.pairQ;}
function pairBack(g,P,m,G,x,y,t){const Q=pairStep(P,m,G,t);if(!Q||!m.pairT)return;const qx=x+(Q.x-P.x),qy=y+(Q.y-P.y),mx=(x+qx)/2,my=(y+qy)/2-22;
  if(m.paired)cglow(g,'p',mx,my,58+6*Math.sin(t/150),.75);else cglow(g,'p',mx,my,30*Math.min(1,m.pairT/PAIR_T)+10,.5*Math.min(1,m.pairT/PAIR_T));}
function heart(g,x,y,s,col,a){if(a<=.02)return;g.save();g.globalAlpha=a;g.translate(x,y);g.scale(s/10,s/10);g.beginPath();g.moveTo(0,4);g.bezierCurveTo(-10,-3,-5,-11,0,-5);g.bezierCurveTo(5,-11,10,-3,0,4);g.closePath();g.fillStyle=col;g.fill();g.lineWidth=1.6;g.strokeStyle='#5a1430';g.stroke();g.restore();}
function sign(g,x,y,plus,a){if(a<=.02)return;g.save();g.globalAlpha=a;g.beginPath();g.arc(x,y,6.5,0,TAU);g.fillStyle=plus?'#ff4d5e':'#3d8bff';g.fill();g.lineWidth=1.6;g.strokeStyle='#1f1b3d';g.stroke();g.strokeStyle='#fff';g.lineWidth=2.2;g.beginPath();g.moveTo(x-3.4,y);g.lineTo(x+3.4,y);if(plus){g.moveTo(x,y-3.4);g.lineTo(x,y+3.4);}g.stroke();g.restore();}
function pairFront(g,P,m,G,x,y,t){const Q=m.pairQ;if(!Q||!m.pairT)return;const qx=x+(Q.x-P.x),qy=y+(Q.y-P.y),mx=(x+qx)/2,my=(y+qy)/2-22,k=Math.min(1,m.pairT/PAIR_T),sd=Math.floor(t/55);
  if(k>.02){bolt(g,x,y-22,mx,my,sd,5,1.8,k,0,'r');bolt(g,qx,qy-22,mx,my,sd+31,5,1.8,k,0,'b');}
  if(!m.paired){for(let i=0;i<3;i++)if(k>i/3)star(g,mx+(i-1)*9,my-20-4*Math.sin(t/120+i),3,.9);return;}
  const e=(t-m.pairBoom)/1000;
  if(e<1){const q=e,a=1-q;ringE2(g,mx,my,16+80*q,12+60*q,a,'#b8326a','#ffd0e4',3);for(let i=0;i<8;i++){const an=i*TAU/8,r=12+70*q;heart(g,mx+Math.cos(an)*r,my+Math.sin(an)*r*.8,9*(1-q*.3),i%2?'#ff5d8f':'#ff9ec0',a);}}
  for(let i=0;i<4;i++){const ph=((t/1400)+i*.25)%1,side=i%2===0;sign(g,(side?x:qx)+Math.sin(t/300+i)*5,(side?y:qy)-40-ph*30,side,(1-ph)*.95);}
  {const ph=(t/1100)%1;heart(g,mx+Math.sin(t/250)*6,my-16-ph*26,8,'#ff5d8f',1-ph);}
}
// ===== rm19: 라이츄 메가진화 · 파치리스 날따름/용성군 · 토게데마루 달리기 — 그림만 (게임 상태·물리·DB는 안 건드림) =====
const MOTION_NEW=['c1_mega','c1_mega_jump','c9_run','c9_run2'];
const MEGA_MS=10000;            // 메가진화 유지 시간
let megaNow=false;
const extraImgs={},extraRaster={};
function loadExtras(){for(const k of ['c9_spin','c3_follow','c3_meteor']){const im=new Image();extraImgs[k]=im;im.onload=()=>{if(k==='c3_meteor')extra(k,160);};im.src='characters/motion/'+k+'.png?v=rm19';}}
function extra(k,size){const im=extraImgs[k];if(!im||!im.complete||!im.naturalWidth)return null;if(!size)return im;const key=k+size;if(!extraRaster[key]){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.drawImage(im,0,0,size,size);extraRaster[key]=c;}return extraRaster[key];}
const spinArt=()=>extra('c9_spin',128);
function isMega(P,m,t){if(P.char!==1||!m||m.megaAt==null)return false;const e=t-m.megaAt;if(e<0||e>=MEGA_MS)return false;if(e>MEGA_MS-900)return Math.floor(e/110)%2===0;   // 끝날 때 깜빡깜빡
  return true;}
// 뛰어오를 때마다: 라이츄는 5번째에 메가진화, 파치리스는 20%로 용성군
function takeoff(P,m,t,x,y){
  m.jt=t;
  if(P.char===0&&!(window.PP&&m.pichuStage===window.PP.G.stage)){m.pj=(m.pj||0)+1;if(m.pj%4===0)m.zapAt=t+250;}
  if(P.char===1){if(m.megaAt!=null&&t-m.megaAt<MEGA_MS)return;m.jn=(m.jn||0)+1;if(m.jn>=5){m.jn=0;m.megaAt=t;}}
  else if(P.char===3&&x!=null){m.jn=(m.jn||0)+1;if(hash(hash((P.slot||0)*7.31+m.jn*.618)*1000+m.jn)<.2)dropMeteor(x,y,P.f<0?-1:1,t);}
}
// 메가진화 순간: 하늘에서 벼락 + 커지는 빛 고리
function evoBack(g,x,y,e,t){if(e>1.1)return;const q=e/1.1,a=1-q;glow(g,x,y-24,(70+50*q),.9*a);ringE(g,x,y-24,26+70*q,26+70*q,a*.8,3);ringE(g,x,y-1,14+60*q,4+14*q,a,3);if(e<.5)strike(g,x,y,t,e/.5,1.25);}
// 파치리스: 걸을 때 머리 위에 '날 따라와!' 손가락
function followFinger(g,m,k,x,y,t){const want=k==='walk'?1:0;m.fa=(m.fa||0)+(want-(m.fa||0))*.15;if(m.fa<.03)return;const im=extra('c3_follow',64);if(!im)return;const sz=28*(.7+.3*m.fa);g.save();g.globalAlpha*=m.fa;g.translate(x,y-88+Math.sin(t/170)*2.5);g.rotate(Math.sin(t/260)*.14);g.drawImage(im,-sz/2,-sz/2,sz,sz);g.restore();}
// 파치리스: 용성군 (아주 큰 유성 하나 + 작은 유성 둘)
const meteors=[],FALL=.7,BOOM=1.0;
function dropMeteor(x,y,f,t){meteors.push({x:x+f*60,y,f,t0:t,s:.6},{x:x+f*120,y,f,t0:t+200,s:.3},{x:x-f*10,y,f,t0:t+360,s:.25});while(meteors.length>12)meteors.shift();}
let pglowImg=null;
function pglow(g,x,y,r,a){if(a<=.01||r<=1)return;if(!pglowImg){pglowImg=document.createElement('canvas');pglowImg.width=pglowImg.height=96;const c=pglowImg.getContext('2d'),gr=c.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,'rgba(255,236,200,.95)');gr.addColorStop(.3,'rgba(255,140,60,.6)');gr.addColorStop(.65,'rgba(150,70,200,.35)');gr.addColorStop(1,'rgba(120,40,180,0)');c.fillStyle=gr;c.fillRect(0,0,96,96);}const al=g.globalAlpha;g.globalAlpha=al*Math.min(1,a);g.drawImage(pglowImg,x-r,y-r,2*r,2*r);g.globalAlpha=al;}
function drawMeteor(g,M,e){
  const s=M.s,f=M.f,D=440*s;
  if(e<FALL){const q=e/FALL,qq=q*q,cx=M.x-f*D*(1-qq),cy=M.y-18*s-D*(1-qq);
    g.save();g.globalAlpha=.2+.35*q;g.fillStyle='#2a0f3d';g.beginPath();g.ellipse(M.x,M.y-1,(12+40*q)*s,(3+8*q)*s,0,0,TAU);g.fill();g.restore();
    pglow(g,cx,cy,90*s,.7);
    const im=extra('c3_meteor',160);if(im){const W=320*s;g.save();g.translate(cx,cy);g.scale(f,1);g.drawImage(im,-W*.72,-W*.75,W,W);g.restore();}
    return;}
  const q=(e-FALL)/BOOM,a=1-q;if(q>=1)return;
  pglow(g,M.x,M.y-20*s,(80+120*q)*s,a);
  g.save();g.lineWidth=5*s+1;
  g.globalAlpha=a;g.strokeStyle='#7b3fc4';g.beginPath();g.ellipse(M.x,M.y-2,(20+150*q)*s,(6+34*q)*s,0,0,TAU);g.stroke();
  g.lineWidth=3*s+1;g.strokeStyle='#ff9a3c';g.beginPath();g.ellipse(M.x,M.y-2,(14+110*q)*s,(4+24*q)*s,0,0,TAU);g.stroke();
  // 튀는 바위 조각
  const n=LOD>0?8:4;for(let i=0;i<n;i++){const an=-Math.PI*(.12+.76*hash(i*3.1+M.t0)),v=(170+170*hash(i*7.3+M.t0))*s,tt=e-FALL,px=M.x+Math.cos(an)*v*tt,py=M.y-6+Math.sin(an)*v*tt+520*tt*tt,r=(3+4*hash(i*1.7))*s+1.5;
    g.globalAlpha=Math.min(1,a*1.6);g.fillStyle=i%3?'#6b3aa8':'#ff8a3d';g.strokeStyle='#1b0d2b';g.lineWidth=1.5;g.beginPath();g.arc(px,py,r,0,TAU);g.fill();g.stroke();}
  // 연기
  for(let i=0;i<3;i++){const px=M.x+(i-1)*22*s*(.6+q),py=M.y-10*s-40*q*s*(1+hash(i)),r=(14+22*q)*s*(.7+.5*hash(i*5.5));g.globalAlpha=a*.45;g.fillStyle=i%2?'#b9a6d6':'#d8cfe8';g.beginPath();g.arc(px,py,r,0,TAU);g.fill();}
  g.restore();
}
function top(g,t){if(disabled||!meteors.length)return;if(window.PP_FX_LOD===-1){meteors.length=0;return;}try{for(let i=meteors.length-1;i>=0;i--){const M=meteors[i],e=(t-M.t0)/1000;if(e>FALL+BOOM){meteors.splice(i,1);continue;}}for(const M of meteors){const e=(t-M.t0)/1000;if(e>=0)drawMeteor(g,M,e);}}catch(e){console.warn('meteor fx',e);}}
// 토게데마루: 달릴 때 뒤로 날리는 속도선과 먼지
function speedLines(g,x,y,f,t){g.save();g.lineCap='round';for(let i=0;i<4;i++){const ph=((t/110)+i*.29)%1,yy=y-7-i*8+(i%2)*2,x1=x-f*(14+ph*26),len=12+14*(1-ph);g.globalAlpha=(1-ph)*.9;g.strokeStyle='rgba(60,66,80,.55)';g.lineWidth=3.4;g.beginPath();g.moveTo(x1,yy);g.lineTo(x1-f*len,yy);g.stroke();g.strokeStyle='#ffffff';g.lineWidth=1.8;g.stroke();}
  for(let i=0;i<2;i++){const ph=((t/230)+i*.5)%1;g.globalAlpha=(1-ph)*.55;g.fillStyle='#e6e1d8';g.beginPath();g.arc(x-f*(10+ph*22),y-3-ph*6,3+ph*5,0,TAU);g.fill();}
  g.restore();}
// 토게데마루: 걷거나 점프할 때 몸을 공처럼 말아 굴러감
function drawSpin(g,x,y,f,t,roll){const im=spinArt();if(!im)return false;const sz=36,cy=y-19,a=roll?x/16:f*t/1000*15;   // 걸을 땐 바닥을 따라 데굴데굴, 공중에선 빙글빙글
  g.save();g.lineCap='round';if(!roll)for(let i=0;i<2;i++){const b=-a+i*Math.PI;g.strokeStyle='rgba(60,66,80,.45)';g.lineWidth=3.2;g.beginPath();g.arc(x,cy,22,b,b+1.3*f,f<0);g.stroke();g.strokeStyle='#ffffff';g.lineWidth=1.6;g.stroke();}
  g.translate(x,cy);g.rotate(a);g.drawImage(im,-sz/2,-sz/2,sz,sz);g.restore();return true;}
function celebrate(g,players,t,w,h){if(disabled)return;try{begin(t);g.clearRect(0,0,w,h);const list=Object.values(players).sort((a,b)=>a.slot-b.slot);list.forEach((P,i)=>{if(P.char==null||!chars[P.char])return;const phase=.2+((t/1000+i*.17)%1.5);const x=w*(i+1)/(list.length+1),y=h-8,bob=Math.abs(Math.sin(phase*4.2))*8;if(P.char===4)pikaCele(g,x,y-bob,t,false);drawAt(g,P.char,'clear',phase,x,y,1,bob);if(P.char===4)pikaCele(g,x,y-bob,t,true);});}catch(e){fail(e);}}
// ===== rm22: 데덴네·토게데마루·알로라 라이츄·에몽가 이스터에그 — 그림만 =====
let faceNow=null;
const PPK=()=>(window.PP&&window.PP.KEYS)||{};
function isSparky(Q,G,t){if(Q.char===4)return true;const mq=states.get(Q);if(!mq)return false;if(Q.char===0&&mq.pichuStage===G.stage)return true;return isMega(Q,mq,t);}
function myCtl(P,G){return !!P.local&&(G.mode!=='solo'||G.local[G.active]===P.id);}
function popText(g,txt,x,y,a,col,size){if(a<=.02)return;g.save();g.globalAlpha=Math.min(1,a);g.font=`bold ${size||12}px Galmuri, sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineWidth=4.5;g.lineJoin='round';g.strokeStyle='#fff';g.strokeText(txt,x,y);g.fillStyle=col||'#ff5d8f';g.fillText(txt,x,y);g.restore();}
function zzz(g,x,y,t){for(let i=0;i<3;i++){const ph=((t/1700)+i/3)%1;popText(g,'Z',x+10+ph*20+Math.sin(t/300+i)*4,y-40-ph*34,Math.min(1,(1-ph)*1.6),'#3d5bff',14+ph*12);}}
function others(P,G){return Object.values(G.players).filter(Q=>Q!==P&&!Q.inDoor);}
function onPad(P,G,x,y){const lv=G.lv;if(!lv)return null;for(const b of lv.btns.concat(lv.togs))if(Math.abs(x-(b.x+b.w/2))<16&&Math.abs(y-b.y)<8)return b;return null;}
function napFace(m,t){if(m.idleT>10){m.napped=true;return 'blink';}if(m.napped){m.napped=false;m.wakeAt=t;}if(m.wakeAt!=null&&t-m.wakeAt<650)return 'surprised';return null;}
function extraBack(g,P,m,G,x,y,t,k,pushing){
  const dt=m.dt||0,cy=y-20,f=P.f<0?-1:1,out={lift:0,dash:false};
  const vy=m.py5==null||!dt?0:(y-m.py5)/dt;m.py5=y;m.vy=(m.vy||0)+(vy-(m.vy||0))*.3;
  if(P.char===8){                                   // 데덴네
    const lv=G.lv,key=lv&&lv.key;
    if(key&&!G.st.key&&!G.st.open){const d=Math.hypot(x-(key.x+10),cy-(key.y+10)),R=12*32;if(d<R){const s=1-d/R,per=1100-800*s,ph=(t%per)/per;glow(g,x,y-44,18+22*s,.45+.5*s);for(let i=0;i<2;i++){const q=(ph+i/2)%1;g.save();g.globalAlpha=(1-q)*(.5+.5*s);g.strokeStyle='#ffd23f';g.lineWidth=3;g.beginPath();g.arc(x,y-44,8+q*(26+20*s),0,TAU);g.stroke();g.restore();}if(ph<.35){const sd=Math.floor(t/60);bolt(g,x-6,y-34,x-20,y-62-10*s,sd,5,2.2+1.5*s,1,1);bolt(g,x+6,y-34,x+20,y-62-10*s,sd+9,5,2.2+1.5*s,1,1);}m.radar=s;}else m.radar=0;}else m.radar=0;
    const pad=onPad(P,G,x,y);if(pad&&k==='idle'){m.munch=(m.munch||0)+dt;const sd=Math.floor(t/70),a=Math.min(1,m.munch*2);glow(g,x,cy,40+10*Math.sin(t/90),.9*a);for(let i=0;i<3;i++)bolt(g,pad.x+pad.w/2+(i-1)*9,pad.y+2,x+(i-1)*7,cy+2,sd+i*5,5,2.6,a,1);for(let i=0;i<4;i++){const an=t/220+i*TAU/4;star(g,x+Math.cos(an)*22,cy-6+Math.sin(an)*14,4,a);}}else m.munch=0;
    faceNow=napFace(m,t);if(m.munch>.3)faceNow='happy';
  }
  else if(P.char===9){                              // 토게데마루
    let src=null,best=7*32;for(const Q of others(P,G))if(isSparky(Q,G,t)){const d=Math.hypot(Q.x-P.x,Q.y-P.y);if(d<best){best=d;src=Q;}}
    const ph=(t+(P.slot||0)*137)%1600;if(src&&ph<340){const sx=x+(src.x-P.x),sy=y+(src.y-P.y)-22,sd=Math.floor(t/45);bolt(g,sx,sy,x,cy-12,sd,9,3,1,2);bolt(g,sx,sy,x,cy-12,sd+17,6,1.6,.8);m.chargeAt=t;}
    if(m.chargeAt!=null&&t-m.chargeAt<1500){const q=(t-m.chargeAt)/1500,sd=Math.floor(t/55);glow(g,x,cy,34,.8*(1-q));for(let i=0;i<3;i++){const an=t/200+i*TAU/3;bolt(g,x+Math.cos(an)*12,cy+Math.sin(an)*10,x+Math.cos(an)*26,cy+Math.sin(an)*22,sd+i*7,4,1.4,1-q);}}
    const hold=myCtl(P,G)&&PPK().ArrowDown&&(k==='idle'||m.dashing);
    if(hold){m.dashT=(m.dashT||0)+dt;out.dash=true;m.dashing=true;const a=Math.min(1,m.dashT);for(let i=0;i<3;i++){const ph2=((t/160)+i/3)%1;g.save();g.globalAlpha=(1-ph2)*.7;g.fillStyle='#e6e1d8';g.beginPath();g.arc(x-f*(12+ph2*24),y-3-ph2*8,3+ph2*6*a,0,TAU);g.fill();g.restore();}if(m.dashT>.4&&Math.floor(t/120)%2)star(g,x+f*14,cy-16,3.5,a);}
    else{if(m.dashing&&m.dashT>.35)m.dashRel=t;m.dashing=false;m.dashT=0;}
    if(k==='walk'){for(const Q of others(P,G)){const dx=Q.x-P.x;if(Math.abs(dx)<27&&Math.abs(Q.y-P.y)<16&&Math.sign(dx)===f&&t-(m.pinAt||-1e9)>800){m.pinAt=t;m.pinDx=dx/2;}}}
    const pq=(t-(m.pinAt||-1e9))/1000;if(pq<.35)out.lift=10*Math.sin(Math.PI*pq/.35);
  }
  else if(P.char===5){                              // 알로라 라이츄
    if(P.anim===2){(m.surf||(m.surf=[])).push({x,y,t});}
    if(m.surf){while(m.surf.length&&t-m.surf[0].t>320)m.surf.shift();if(m.surf.length>1){g.save();g.lineCap='round';for(let i=1;i<m.surf.length;i++){const a=m.surf[i-1],b=m.surf[i],q=1-(t-b.t)/320;g.globalAlpha=q*.8;g.strokeStyle='#b07cff';g.lineWidth=7*q+1;g.beginPath();g.moveTo(a.x,a.y-2);g.lineTo(b.x,b.y-2);g.stroke();g.strokeStyle='#ffffff';g.lineWidth=2*q;g.stroke();}g.restore();}}
    if(P.anim===2){cglow(g,'v',x,y-2,22,.7);g.save();g.strokeStyle='#8a4fff';g.lineWidth=2.5;g.globalAlpha=.85;g.beginPath();g.ellipse(x,y-1,16,4,0,0,TAU);g.stroke();g.restore();}
    if(pushing){let bx=null,bd=60;for(const b of G.boxes||[]){const cx2=b.x+b.w/2,d=(cx2-(x))*f;if(d>0&&d<bd&&Math.abs((b.y+b.h)-y)<40){bd=d;bx=b;}}
      if(bx){const w=bx.w,h=bx.h,wob=Math.sin(t/120)*1.5;cglow(g,'v',bx.x+w/2,bx.y+h/2,Math.max(w,h)*.9,.8);g.save();g.strokeStyle='#a66cff';g.lineWidth=3;g.globalAlpha=.9;rr(g,bx.x-3+wob,bx.y-3,w+6,h+6,6);g.stroke();g.restore();for(let i=0;i<4;i++){const an=t/260+i*TAU/4;star(g,bx.x+w/2+Math.cos(an)*(w/2+8),bx.y+h/2+Math.sin(an)*(h/2+6),3,.9);}cglow(g,'v',x+f*8,cy-4,14,.8);}}
    if(m.idleT>6){out.lift=14+4*Math.sin(t/420);cglow(g,'v',x,y-12,34,.85);g.save();g.globalAlpha=.55+.2*Math.sin(t/300);g.strokeStyle='#a66cff';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y-2,18,4,0,0,TAU);g.stroke();g.restore();faceNow='blink';}
  }
  else if(P.char===0&&m.zapAt!=null){             // 피츄: 4번 뛸 때마다 자기 전기에 찌릿(피츄는 아직 전기를 잘 못 다뤄요)
    const e=(t-m.zapAt)/1000;if(e>=0&&e<.7){const sd=Math.floor(t/40),a=1-e/.7;glow(g,x,cy,34,.8*a);for(let i=0;i<5;i++){const an=i*TAU/5+t/90;bolt(g,x+Math.cos(an)*6,cy+Math.sin(an)*6,x+Math.cos(an)*30,cy+Math.sin(an)*26,sd+i*7,6,2.4,a);}faceNow='surprised';}
  }
  else if(P.char===12){                             // 빠모 가족: 발바닥 전기 · 친구가 넘어지면 응원(빠르모트는 하트)
    if(m.lastRun!==G.run){if(m.lastRun!=null&&G.st.why==='die')m.cheerAt=t;m.lastRun=G.run;}
    if(k==='walk'&&(t%300)<70){const sd=Math.floor(t/70);bolt(g,x-6,y-2,x-16,y-8,sd,3,1.3,.9);bolt(g,x+6,y-2,x+16,y-8,sd+3,3,1.3,.9);}
    if(m.pamo===13&&pushing){const sd=Math.floor(t/50);bolt(g,x+f*10,cy,x+f*30,cy-2,sd,5,2.4,1,1);}
    if(m.cheerAt!=null&&t-m.cheerAt<1600){const e=(t-m.cheerAt)/1600;glow(g,x,cy,40+20*e,.8*(1-e));}
  }
  else if(P.char===7){                              // 에몽가
    if(P.anim===2&&m.vy>40){g.save();g.lineCap='round';for(let i=0;i<3;i++){const ph=((t/180)+i/3)%1,yy=y-30+i*9;g.globalAlpha=1-ph;const wx=()=>{g.beginPath();g.moveTo(x-f*(16+ph*20),yy);g.quadraticCurveTo(x-f*(30+ph*26),yy-8,x-f*(48+ph*34),yy-2);g.stroke();};g.strokeStyle='#5aa9e6';g.lineWidth=6;wx();g.strokeStyle='#ffffff';g.lineWidth=3;wx();}g.restore();if(Math.floor(t/140)%3===0)star(g,x-f*20,y-12,2.5,.8);}
    const on=P.anim!==2&&others(P,G).find(Q=>Math.abs(Q.x-P.x)<20&&Math.abs((P.y+24)-Q.y)<5);
    m.rideQ=on||null;if(on){m.rideT=(m.rideT||0)+dt;}else m.rideT=0;
  }
  return out;
}
function extraFront(g,P,m,G,x,y,t,k){
  const cy=y-20;
  if(P.char===1&&!isMega(P,m,t)&&m.jn&&m.jt!=null&&t-m.jt<1800){         // 라이츄: 메가진화까지 남은 점프(⚡ 5칸)
    const a=Math.min(1,(1800-(t-m.jt))/400);g.save();g.globalAlpha=a;for(let i=0;i<5;i++){const px=x-24+i*12,py=y-70,on=i<m.jn;g.fillStyle=on?'#ffd23f':'rgba(255,255,255,.7)';g.strokeStyle='#7a4100';g.lineWidth=2;g.beginPath();g.moveTo(px+1,py-6);g.lineTo(px-4,py+1);g.lineTo(px,py+1);g.lineTo(px-2,py+7);g.lineTo(px+4,py-1);g.lineTo(px,py-1);g.closePath();g.fill();g.stroke();}g.restore();
    if(m.jn===4)popText(g,'한 번 더!',x,y-86,a*(.7+.3*Math.sin(t/90)),'#e5484d',13);}
  if(P.char===0&&m.zapAt!=null){const e=(t-m.zapAt)/1000;if(e>=0&&e<.7)popText(g,'찌릿!',x+30,y-40-e*16,1-e/.7,'#e5a000',16);}
  if((P.char===2||P.char===6)&&m.idleT>1.5&&!m.paired){const plus=P.char===2,ph=(t%1600)/1600;g.save();g.translate(x+(plus?-18:18)+Math.sin(t/200)*3,y-46-ph*24);g.scale(1.5,1.5);sign(g,0,0,plus,Math.min(1,(1-ph)*1.5));g.restore();if((t%1600)<500)popText(g,plus?'영차!':'힘내!',x+(plus?14:-14),y-34,1,plus?'#e5484d':'#3d8bff',12);}
  if(P.char===12&&m.cheerAt!=null){const e=(t-m.cheerAt)/1000;if(e>=0&&e<1.6){const msg=m.pamo===14?'기운 내!':m.pamo===13?'힘내!':'냥!';popText(g,msg,x,y-62-e*10,Math.min(1,(1.6-e)*2),'#ff7a00',m.pamo===14?17:14);if(m.pamo===14)for(let i=0;i<5;i++){const an=i*TAU/5+t/400,r=20+30*e;heart(g,x+Math.cos(an)*r,cy+Math.sin(an)*r*.7,5,'#ff5d8f',1-e/1.6);}}}
  if(P.char===8){if(m.radar>.6)popText(g,m.radar>.85?'!!':'!',x,y-80,.7+.3*Math.sin(t/90),'#ff7a00',22);if(faceNow==='blink'||m.idleT>10)zzz(g,x,y,t);if(m.wakeAt!=null&&t-m.wakeAt<650)popText(g,'!',x,y-58,1-(t-m.wakeAt)/650,'#e5484d',16);if(m.munch>.3)popText(g,'냠냠',x+20,y-50-((t%900)/900)*8,1-((t%900)/900)*.6,'#c27400',16);}
  else if(P.char===9){const pq=(t-(m.pinAt||-1e9))/1000;if(pq<.7){const a=1-pq/.7,px=x+(m.pinDx||0);for(let i=0;i<6;i++){const an=i*TAU/6,r=8+26*pq;star(g,px+Math.cos(an)*r,cy+Math.sin(an)*r,3.5,a);}popText(g,'띠용!',px,y-50-pq*20,a,'#ff9f1c',13);}
    const dq=(t-(m.dashRel||-1e9))/1000;if(dq<.6)popText(g,'슝!',x,y-50-dq*16,1-dq/.6,'#3d8bff',14);}
  else if(P.char===5){if(m.idleT>6){const ph=(t%4000)/1000;if(ph<1.4){popText(g,'🥞',x+(P.f<0?-20:20),y-40-ph*12,Math.min(1,(1.4-ph)*2),'#000',26);if(ph>.5)popText(g,'냠냠',x,y-66,1-(ph-.5)/.9,'#8a4fff',15);}}}
  else if(P.char===7){const Q=m.rideQ;if(Q&&m.rideT>.3){const qx=x+(Q.x-P.x),qy=y+(Q.y-P.y),ph=(t+(P.slot||0)*91)%1200;if(ph<300){const sd=Math.floor(t/50);bolt(g,x,y-6,qx,qy+4,sd,5,2,1,1);popText(g,'!',qx+12,qy-6,1,'#e5484d',15);}popText(g,'헤헤',x+16,y-44,.6+.4*Math.sin(t/150),'#2a8f40',11);}}
}

window.PPMotion={init,begin,draw,celebrate,top,_lod:()=>LOD,_meteors:meteors,_state:P=>states.get(P)};   // _로 시작하는 것은 시험용
})();
