/* 左右兩個人對話、漫畫對話框、選項。照 story.js 的定稿演，表情和場面照 cue.js */
const $=id=>document.getElementById(id),ST=window.STORY,CH=ST.chapters,EN=ST.endings,KEY='yikou.manga2',NUM=['序','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六'];
/* 跳著玩的時候，前面沒有選過的就用這一組 */
const DEF={姓:'姜',小名:'阿粟',貓:'醬油',慣:'數地磚',愛:'鹹粥',想:'去看海',衣:'月白色',怕:'不怕',看:'崔',c1:'羶味',麵:'1',橙:'匙',烈:'1',箏:'1',詔:'留',實:'1',面:'怕',橙二:'滿',醫:'實',棺:'一小包鹽',棋:1,帳:'1',滿:'1',餓:3,號:'匙',封:'令'};
let P={mus:1,auto:0},S={seg:0,picks:[],ip:0,starts:{0:{}},dead:[],ends:[],n:0,top:0,sur:'',nick:'',ver:3};
try{const x=JSON.parse(localStorage.getItem(KEY)||'{}');P={...P,...x.P};S={...S,...x.S};
  /* 劇本重寫過：舊的進度對不上新的句子，從頭開始；名字、開過的章節、走過的結局都留著 */
  if(x.S&&x.S.ver!=3){S.seg=0;S.picks=[];S.ip=0;S.end='';S.starts={0:{}}}S.ver=3}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({P,S}))}catch(e){}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 快轉到下一個選項：字直接出來，不等、不出聲 */
let skip=false;
const sfx=(n,g=1,r)=>skip?0:/^[a-z]/.test(n)?Snd.sting(n,.85*g,r):Snd.play(n,{g,rate:r});
let run=0,poke=null,typing=null,LOG=[],R=null;
const live=p=>{const me=run;return new Promise((r,x)=>p.then(v=>{if(me==run)r(v)}))};      // 換了一場以後，舊的那一場就停在原地
const wait=ms=>live(new Promise(r=>setTimeout(r,skip?Math.min(ms,8):CALM?Math.min(ms,240):ms)));
const tapped=()=>new Promise(r=>poke=r);
const shown=id=>!$(id).hidden;
const poked=()=>{Snd.wake();if(skip){skipped(false);return}if(shown('menu')||shown('end')||shown('dead')||shown('picks')||shown('load'))return;if(typing)return typing();if(poke){const f=poke;poke=null;f()}};
const img=u=>{const i=new Image();i.src=u;return i};

/* 舞台。st 是現在台上的樣子：誰在左、誰在右、誰退到右後方、各是什麼表情 */
const Stage=(()=>{
  const C={};let W=0,H=0,port=false;let st={L:1,A:null,B:null,ex:{},who:null,bg:'',air:''};
  const pc=(a,b)=>(a/b*100).toFixed(4)+'%';
  const make=k=>{if(C[k])return C[k];const c=CAST[k],d=el('div','ch out '+c.side),b=el('div','bd'),im=el('img');im.src=c.img;im.alt='';b.append(im);const f={};for(const n in c.face){const q=c.face[n],p=el('div',n=='眨'?'p k':'p'),i=el('img');i.src=c.sheet.src;i.alt='';i.style.cssText=`left:${pc(-q.sx,q.sw)};width:${pc(c.sheet.w,q.sw)};height:${pc(c.sheet.h,q.sh)}`;p.append(i);p.style.cssText=`left:${pc(q.x,c.w)};top:${pc(q.y,c.h)};width:${pc(q.w,c.w)};height:${pc(q.h,c.h)}`;b.append(p);f[n]=p}d.append(b);$('cast').append(d);C[k]={d,b,c,f,ex:'',slot:''};put();return C[k]};
  const drop=keep=>{for(const k in C)if(!keep.includes(base(k))){C[k].d.remove();delete C[k]}};
  const put=()=>{W=$('g').clientWidth||innerWidth;H=$('g').clientHeight||innerHeight;port=W<H*.86;const low=H<500,fs=port?Math.max(18,Math.min(23,W*.052)):Math.max(17,Math.min(30,H*.034)),s=document.documentElement.style;
    s.setProperty('--vh',H/100+'px');s.setProperty('--fs',fs+'px');s.setProperty('--big',Math.min(W*.15,H*.13)+'px');s.setProperty('--mf',(port?Math.max(19,Math.min(27,W*.058)):Math.max(18,Math.min(36,H*.042)))+'px');$('g').classList.toggle('wide',!port);s.setProperty('--pb',(port?H*.045+14:low?12:H*.045)+'px');for(const k in C)lay1(k)};
  /* 頭一樣大，眼睛的高度照身高排 */
  /* 穗穗一年一年長高 */
  const TALL={9:-.45,10:-.43,11:-.4,12:-.36,13:-.34,14:-.27,15:-.2},tall=(k,c)=>k=='曄'||k=='曄糖'?c.tall-.72:base(k)=='穗'?TALL[R&&R.seg]??-.16:c.tall;
  const lay1=k=>{const o=C[k],c=o.c,low=H<500,back=o.slot=='B',s=(port?Math.min(H*.245,W*.53):H*(low?.33:.305))*(back?.93:1),q=s*c.hz/c.hu,w=c.w*q,h=c.h*q,cx=c.side=='L'?(port?.275:.27):back?.905:(port?k=='淑'?.765:.725:.7),x=W*cx-w*c.cx,y=H*(port?.42:.35)-tall(k,c)*s-c.ey*q+(back?H*.012:0);o.d.style.cssText+=`;width:${w}px;height:${h}px;left:${x}px;top:${y}px`;o.m=[x+w*c.mouth[0],y+h*c.mouth[1]];pose(k)};
  /* 同一個人的不同衣服：2 朝服、3 中秋那天挑的、4 出宮以後的、5 娘娘的；名字後面加「夏」是暖天穿的 */
  const base=k=>k=='稚'?'穗':k[0];   // 稚：冷宮裡還沒有當皇帝的穗穗
  const own=k=>{let q=k;if(k=='穗'&&(st.bg=='cold'||st.bg=='snowroad')&&CAST.稚)return'稚';if(k=='穗'&&(st.bg=='bed'&&S.seg!=16||st.bg=='bed2')&&CAST.穗寢)return'穗寢';if(k=='穗'&&(st.bg=='tavern'||st.bg=='harbor')&&CAST.穗布)return'穗布';if(k=='妃'&&S.seg>=12&&CAST.妃將)return'妃將';if(k=='穗'&&st.hd=='裙'&&CAST.穗裙)return'穗裙';if(k=='帝'&&(st.hd=='便'||st.bg=='market'||st.bg=='cottage')&&CAST.帝便)return'帝便';if(k=='太'&&S.seg==16&&CAST.太白)return'太白';if(k=='曄'){const h=st.hd||'空';return CAST['曄'+h]?'曄'+h:k}if(k=='知'&&st.dr){const d=st.dr==3?{月白色:'白',石榴紅:'紅'}[val('衣')]:{2:'2',4:'便',5:'紅'}[st.dr];if(d&&CAST['知'+d])q='知'+d}return st.hot&&(st.hot==1||k=='帝')&&CAST[q+'夏']?q+'夏':q};
  const pose=k=>{const o=C[k],s=o.c.side=='L'?-1:1,cl=o.d.classList;o.d.style.transform=cl.contains('out')?(o.duck?'translate(0,46%)':`translate(${s*(o.was=='B'?12:26)}%,0)`):cl.contains('on')?'scale(1.012)':`translate(${s*1.2}%,.9%) scale(.975)`};
  const near=(k,ex)=>{const o=C[k],m=o.c.as||{};let e=ex,n=0;while(e&&!o.f[e]&&m[e]!=null&&n++<4)e=m[e];return o.f[e]?e:''};
  const face=(k,ex)=>{const o=C[k];if(!o)return;const e=near(k,ex);if(e==o.ex)return;if(o.f[o.ex])o.f[o.ex].classList.remove('s');if(o.f[e])o.f[e].classList.add('s');o.ex=e};
  const slot=(k,s)=>{const o=C[k];if(!o||o.slot==s)return;const was=o.slot;o.was=was;if(!was&&s){o.duck=false;o.slot=s;lay1(k);o.d.offsetWidth}o.slot=s;if(s){o.d.classList.remove('out');o.d.classList.toggle('bk',s=='B');lay1(k)}else{o.d.classList.add('out');o.d.classList.remove('on');pose(k)}};
  const paint=()=>{const on=[st.L?'知':0,st.A,st.B].filter(k=>k&&CAST[k]).map(own);for(const k of on)if(!C[k])make(k);const back=port?null:st.B;for(const k in C){const z=base(k);slot(k,!on.includes(k)?'':z=='知'?'L':z==st.A?'A':z==back?'B':'')}for(const k in C){const z=base(k);C[k].d.classList.toggle('on',z==st.who&&!!C[k].slot);face(k,st.ex[z]||'');pose(k)}};
  const bg=k=>{const o=$('bgs'),u=BG[k];if(!u||o.k==k)return;o.k=k;const old=[...o.children],i=el('img');i.onerror=()=>i.remove();i.src=u.src;i.alt='';if(u.at)i.style.objectPosition=u.at;if(port&&u.z){i.style.transformOrigin='50% 0';i.style.transform=`translateY(${-u.z[1]*100}%) scale(${u.z[0]})`;i.style.objectPosition=u.z[2]}if(u.flt)i.style.filter=u.flt;o.append(i);const go=()=>{i.offsetWidth;i.classList.add('s');setTimeout(()=>old.forEach(x=>x.remove()),760)};i.decode?i.decode().then(go,go):go();Air.set(u.air||'',u.p)};
  const blink=()=>{for(const k in C){const o=C[k],p=o.f.眨;if(p&&o.slot&&(o.ex==''||(o.c.open||[]).includes(o.ex))&&!document.hidden){p.classList.add('s');setTimeout(()=>p.classList.remove('s'),115)}}setTimeout(blink,2600+Math.random()*3400)};
  if(!CALM)setTimeout(blink,2500);addEventListener('resize',()=>{put();paint();Bal.draw();fitPick();fitMind()});
  return{make,drop,put,paint,bg,face,C,get port(){return port},get size(){return[W,H]},get st(){return st},set st(v){st=v},mouth:k=>{k=own(k);return C[k]&&C[k].slot?C[k].m:null},side:k=>CAST[k]?CAST[k].side:'',
    hop(k){k=own(k);const d=C[k]&&C[k].d;if(!d||CALM)return;d.classList.remove('hop');d.offsetWidth;d.classList.add('hop');setTimeout(()=>d.classList.remove('hop'),360)},duck(k){k=own(k);if(C[k])C[k].duck=true}}
})();
/* 台上的變化都寫在這裡，實際演和快轉共用同一套 */
const AKA={狗:'孩',箏:'妃',晏:'帝',容:'太',儀:'后',條:'穗',敵:'烈'},pic=k=>{const a=AKA[k]||k;return k=='敵'&&R&&R.v&&R.v.烈!='1'?(CAST.管?'管':null):CAST[a]?a:null};
const act={
  come(s,k){k=pic(k);if(!k||s.A==k)return;if(k=='知'){s.L=1;return}if(s.A)s.B=s.A;if(s.B==k)s.B=s.A;s.A=k;if(s.B==k)s.B=null},
  go(s,k){k=pic(k);if(k=='知'){s.L=0;return}if(s.A==k){s.A=s.B;s.B=null}else if(s.B==k)s.B=null;if(s.who==k)s.who=null},
  say(s,k,q){if(q&&q.off){s.who=null;return}if(k=='知'||k=='心'){s.L=1;s.who='知'}else{const a=pic(k);if(a){act.come(s,a);s.who=a}else s.who=null}},
  clear(s){s.A=s.B=s.who=null;s.ex={};s.hd=''},
  /* 一句的提示：表情、進出場、場景 */
  cue(s,q,k){if(!q)return;if(q.o)for(const[a,b]of q.o)s.ex[pic(a)||a]=b;if(q.go)for(const a of q.go)act.go(s,a);if(q.come)for(const a of q.come)act.come(s,a);if(q.L!=null)s.L=q.L;if(q.dr!=null)s.dr=q.dr;if(q.hd!=null)s.hd=q.hd;if(q.hot!=null)s.hot=q.hot;if(q.bg)s.bg=q.bg;if(q.amb!=null)s.amb=q.amb;if(q.p!==undefined)s.p=q.p;if(q.e&&k){const a=k=='心'?'知':pic(k);if(a)s.ex[a]=q.e}}};

/* 對話框：照字的大小畫一個，尾巴指著講話的人 */
const Bal=(()=>{
  let cur=null;const R=s=>()=>(s=s*16807%2147483647)/2147483647;
  const path=p=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z';
  const quad=(a,c,b,n)=>{const o=[];for(let i=1;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return o};
  const even=(p,st)=>{const o=[p[0]];let g=0;for(let i=1;i<p.length;i++){g+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(g>=st){o.push(p[i]);g=0}}return o};
  function round(a,b,tip,r,n){
    const N=1500,f1=r()*6,f2=r()*6;let p=[];for(let i=0;i<N;i++){const t=-Math.PI+i/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t),k=1+.007*Math.sin(3*t+f1)+.004*Math.sin(5*t+f2);p.push([a*k*Math.sign(c)*Math.abs(c)**(2/n),b*k*Math.sign(s)*Math.abs(s)**(2/n)])}
    p=even(p,3);if(!tip)return path(p);
    const hw=Math.min(12,a*.16),x0=Math.max(-a*.66,Math.min(a*.66,tip[0]*.62)),i0=p.findIndex(q=>q[1]<0&&q[0]>x0-hw),i1=p.findIndex((q,i)=>i>i0&&q[1]<0&&q[0]>x0+hw);if(i0<1||i1<0)return path(p);
    const A=p[i0-1],B=p[i1],T=tip,s=Math.sign(T[0]-x0)||1,k=s*Math.min(13,Math.abs(T[1]-A[1])*.16),c1=[(A[0]+T[0])/2-k,(A[1]+T[1])/2],c2=[(B[0]+T[0])/2-k,(B[1]+T[1])/2];
    return path([...p.slice(0,i0),...quad(A,c1,T,14),...quad(T,c2,B,14),...p.slice(i1+1)])}
  function box(a,b,r){const j=()=>(r()-.5)*3.4,p=[];for(const[x,y]of[[-a,-b],[a,-b],[a,b],[-a,b]])p.push([x+j(),y+j()]);return path(p)}
  function shout(a,b,tip,r){
    const M=Math.max(18,Math.round((a+b)/13)),p=[],E=(t,k,m)=>[a*k*Math.cos(t),b*m*Math.sin(t)],ta=tip?Math.atan2(tip[1]/b,tip[0]/a):9;let best=0,bd=9;
    for(let i=0;i<M;i++){const t=(i+.5)/M*Math.PI*2,d=Math.abs(Math.atan2(Math.sin(t-ta),Math.cos(t-ta)));if(d<bd){bd=d;best=i}}
    for(let i=0;i<M;i++){const t0=i/M*Math.PI*2,t=(i+.5+(r()-.5)*.4)/M*Math.PI*2,t1=(i+1)/M*Math.PI*2,k=.12+.15*r(),v0=E(t0,1.02,1.04),v1=E(t1,1.02,1.04),o=tip&&i==best?tip:E(t,1.02+k,1.04+k*1.7);p.push(...quad(v0,[v0[0]*.55+o[0]*.45,v0[1]*.62+o[1]*.38].map(z=>z*.985),o,6),...quad(o,[v1[0]*.55+o[0]*.45,v1[1]*.62+o[1]*.38],v1,6))}
    return path(p)}
  function cloud(a,b,r,fs){
    const n=Math.min(6.5,2.5+Math.max(0,a/b-1.7)*.7),q=[],N=900;for(let i=0;i<=N;i++){const t=i/N*Math.PI*2,c=Math.cos(t),s=Math.sin(t);q.push([a*Math.sign(c)*Math.abs(c)**(2/n),b*Math.sign(s)*Math.abs(s)**(2/n)])}
    const L=[0];for(let i=1;i<=N;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const K=Math.max(9,Math.round(L[N]/(fs*2.1))),cut=[];for(let i=0;i<K;i++)cut.push((i+(r()-.5)*.35)/K*L[N]);const at=d=>{d=(d+L[N])%L[N];let i=L.findIndex(x=>x>=d);return q[Math.max(0,i)]};
    let s='';for(let i=0;i<K;i++){const A=at(cut[i]),B=at(cut[(i+1)%K]),d=Math.hypot(A[0]-B[0],A[1]-B[1]);s+=(i?'':`M${A[0].toFixed(1)} ${A[1].toFixed(1)}`)+`A${(d*.56).toFixed(1)} ${(d*.56).toFixed(1)} 0 0 1 ${B[0].toFixed(1)} ${B[1].toFixed(1)}`}return s+'Z'}
  const FLAT={cap:1,rec:1,flour:1,note:1};
  function draw(){
    if(!cur||!shown('ui'))return;const{kind,k,seed}=cur,b=$('bal'),[W,H]=Stage.size,fs=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs')),flat=FLAT[kind],px=kind=='shout'?fs*1.75:flat?fs*1.05:fs*1.3,py=kind=='shout'?fs*1.35:flat?fs*.78:fs*.98;
    const mw=Math.min(W-26,fs*(flat?30:27)),fit=mw+'/'+fs;const bulge=(a,h,L)=>kind=='shout'?2:kind=='mind'?Math.min(6.5,2.5+Math.max(0,a/h-1.7)*.7):Math.min(7.5,2.7+Math.max(0,a/h-1.7)*.8+Math.max(0,L-4)*.35);b.style.padding=`${py}px ${px}px`;b.style.maxWidth=mw+'px';if(cur.fit!=fit&&TX){cur.fit=fit;b.style.minWidth='';const pitch=parseFloat(getComputedStyle($('tx')).lineHeight),lim=(L,a,m)=>{const h=L*pitch/2+py,n=bulge(a,h,L);return Array.from({length:L},(_,l)=>2*(a*(1-Math.min(.99,(Math.abs(l-(L-1)/2)*pitch+fs*.42)/h)**n)**(1/n)-m))};
      TX.wrap(mw-2*px,false,flat?null:L=>lim(L,mw/2,4));if(!flat){const r=TX.rows,L=r.length;let a=Math.max(...r)/2+px;while(a<mw/2&&lim(L,a,fs*.6).some((x,l)=>r[l]>x))a+=2;b.style.minWidth=Math.min(mw,2*a)+'px'}}
    const w=b.offsetWidth,h=b.offsetHeight,sd=cur.side;let sh=Math.max(0,Math.min((W-w)/2-16,W*(Stage.port?.075:.135)))*(sd=='L'?-1:sd=='R'?1:0);b.style.left=sh+'px';
    let r=b.getBoundingClientRect();const g=$('g').getBoundingClientRect(),u=$('bs').getBoundingClientRect();if(!Stage.port&&u.width&&r.top-fs*.7<u.bottom&&r.right>u.left-8){const d=Math.min(r.right-u.left+8,r.left-g.left-10);if(d>0){sh-=d;b.style.left=sh+'px';r=b.getBoundingClientRect()}}
    const cx=(W/2+sh),cy=r.bottom-g.top-h/2,m=kind=='cap'||kind=='rec'?null:cur.to||Stage.mouth(k);let tip=null;
    if(m&&!flat){const dx=m[0]-cx,dy=Math.min(-h/2-10,m[1]-cy),len=Math.min(Stage.port?62:96,Math.max(26,(-dy-h/2)*.6)),t=(h/2+len)/-dy;tip=[Math.max(-w*.62,Math.min(w*.62,dx*Math.min(1,t*1.05))),-h/2-len]}
    const q=R(seed),d=kind=='shout'?shout(w/2,h/2,tip,q):kind=='mind'?cloud(w/2,h/2,q,fs):flat?box(w/2,h/2,q):round(w/2,h/2,tip,q,bulge(w/2,h/2,TX?TX.rows.length:1)),tr=`translate(${w/2} ${h/2})`;let D=d;
    if(kind=='mind'&&tip)for(const[j,s]of[[.2,.42],[.56,.3],[.88,.2]]){const X=tip[0]*(.55+.45*j),Y=-h/2-fs*.45-(-tip[1]-h/2)*j,z=fs*s;D+=`M${X-z} ${Y}a${z} ${z*.86} 0 1 0 ${2*z} 0a${z} ${z*.86} 0 1 0 ${-2*z} 0Z`}
    const b0=$('b0'),b1=$('b1'),b2=$('b2');b0.setAttribute('d',D);b0.setAttribute('transform',`translate(${w/2+2.4} ${h/2+3.4})`);b1.setAttribute('d',D);b1.setAttribute('transform',tr);b2.setAttribute('d',d);b2.setAttribute('transform',tr);
    b1.setAttribute('fill',kind=='rec'?'#efe4cc':kind=='flour'?'#f7f3ea':kind=='note'?'#fbf6e6':'#fffdf7');b1.setAttribute('stroke-dasharray',kind=='soft'?'7 6':'none');b2.style.display=flat?'none':'';
    const t=$('who');t.hidden=!cur.tag;t.style.left=sd=='R'?'auto':Math.max(10,w*.07)+'px';t.style.right=sd=='R'?Math.max(10,w*.07)+'px':'auto';t.style.top=-fs*.62+'px'}
  return{draw,set(o){cur=o;$('bal').className=o.kind;$('who').firstChild.textContent=o.tag||'';const b=$('bal');b.style.animation='none';draw();b.offsetWidth;b.style.animation=''}}
})();
{const s=$('bal').querySelector('svg');s.insertAdjacentHTML('afterbegin','<defs><pattern id="dt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="1.5" fill="#cf5446"/></pattern><linearGradient id="fd" x1="0" y1="0" x2=".25" y2="1"><stop offset=".62" stop-color="#000"/><stop offset="1" stop-color="#777"/></linearGradient><mask id="mk" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#fd)"/></mask></defs>');$('b0').setAttribute('fill','#1f1815');$('b1').setAttribute('stroke','#1f1815');$('b1').setAttribute('stroke-width','2.7');$('b1').setAttribute('stroke-linejoin','round');$('b2').setAttribute('fill','url(#dt)');$('b2').setAttribute('mask','url(#mk)')}

/* 字：台詞和括號裡的動作排成同一段，只在停頓的地方換行，每一行差不多長。一句比一行還長，才在詞和詞中間換（BRK 裡用 | 標好的地方） */
const Flow=(()=>{
  const X=1e6,open=/[（「『《〈]/,shut=/[，。？！…、：；）」』》〉—]/,stop=/[。？！]/;
  /* 每個字後面換行要付多少代價，X 是不能換 */
  function price(c){
    const n=c.length,k=Array(n).fill(X),t=c.join('');let act=0,len=0,lead=true,from=0;
    for(const y of typeof BRK=='object'?BRK:[]){const x=y.includes('<')?sub(y):y,at=t.indexOf(x.replace(/\|/g,''));if(at>=0){let q=at-1;for(const z of x)if(z=='|')k[q]=14;else q++}}
    for(let i=0;i<n-1;i++){const a=c[i],b=c[i+1];if(a=='（'){const m=t.indexOf('）',i)-i;act=m<12?5:m<16?3:1}
      if(a=='…'){if(c[i-1]!='…')from=len;len=0}else if(shut.test(a)||open.test(a)||a=='　'){from=len;len=0}else{len++;lead=false}
      if(a!='…'&&(stop.test(a)||a=='）'))lead=true;
      if(open.test(a)||shut.test(b)&&!(b=='…'&&/[。？！）]/.test(a)))k[i]=X;
      else if(b=='（'||a=='）')k[i]=.4;
      else if(a=='　')k[i]=.3;
      else if(a=='…')k[i]=lead?X:.4;
      else if(stop.test(a))k[i]=act;
      else if(/[，、：；]/.test(a))k[i]=from&&t.slice(i-from,i)==t.slice(i+1,i+1+from)?6:from<3&&!act?(a=='、'?4:3.6):act||.6;
      else if(/[」』》〉]/.test(a))k[i]=stop.test(c[i-1])?.4:3;
      else if(b=='「')k[i]=2;
      if(a=='）')act=0}
    k[n-1]=0;return k}
  /* 把字放進 p，回傳一個一個的字，還有 wrap(一行的長度)：量每個字的位置，挑出最勻的換行法。shape(幾行) 會說每一行可以多長，因為對話框上下是圓的。直排（v）時句尾的標點可以掛出去。不得不拆開詞的時候回傳 true */
  return function(p,t){const c=[...t],n=c.length,cost=price(c),cs=[];let m=null;
    c.forEach((x,i)=>{const e=el('i',x=='（'?'L':x=='）'?'R':'',x);if(x=='（'){m=el('em');p.append(m)}e.act=!!m;(m||p).append(e);cs.push(e);if(x=='）')m=null});
    const is=(i,x)=>c[i]==x;let rows=[];
    function wrap(room,v,shape){
      p.querySelectorAll('br').forEach(b=>b.remove());cs.forEach(e=>e.classList.remove('h'));if(!n)return false;
      const b=$('bal'),z=v?1:b.getBoundingClientRect().width/b.offsetWidth||1,q=cs.map(e=>{const r=e.getBoundingClientRect();return v?[r.top,r.bottom,r.height]:[r.left/z,r.right/z,r.width/z]}),
        x0=q.map((r,i)=>r[0]+(is(i,'（')?r[2]*.41:0)),x1=q.map((r,i)=>r[1]-(is(i,'）')?r[2]*.23:is(i,'　')?r[2]:v&&'，。、'.includes(c[i])?r[2]*.6:0)),em=q[n-1][2];
      const solve=(k,shape)=>{const at=[0];for(let i=0;i<n;i++)if(k[i]<X)at.push(i+1);const m=at.length,full=at.map(i=>i>0&&k[i-1]==0),w=at.map((a,i)=>at.map((b,j)=>j>i?x1[b-1]-x0[a]:0)),T=new Set();
        for(let i=0;i<m;i++)for(let j=i+1;j<m&&w[i][j]<=room+2;j++)T.add(Math.ceil(w[i][j]/3)*3);
        let few=0;for(let i=0;i<m-1;few++){let j=i;while(j<m-1&&w[i][j+1]<=room+2)j++;if(j==i)return null;i=j}
        let best=null;for(let L=few;L<m;L++){if(best&&(best.c<=3*L||L>few+3))break;
          for(const t of T){if(t*L<w[0][m-1]*.93)continue;const lim=shape?shape(L):null;let f=Array(m).fill(Infinity);f[0]=0;const pv=[];
            for(let l=0;l<L;l++){const g=Array(m).fill(Infinity),v=[],cap=Math.min(t,room+2,lim?lim[l]:1e9);for(let j=l+1;j<m;j++)for(let i=j-1,mid=0;i>=l;i--){if(i<j-1&&full[i+1])mid=1.6;const x=w[i][j];if(x>cap)break;if(f[i]==Infinity)continue;
              const last=j==m-1,r=(cap-x)/cap,c=f[i]+3+(last?0:k[at[j]-1])+r*r*(last?4:6-l*.05)+(full[j]?0:mid)+(m>2&&x<em*2.6&&i?1.5:0);if(c<g[j]){g[j]=c;v[j]=i}}f=g;pv.push(v)}
            const c=f[m-1];if(c<Infinity&&(!best||c<best.c-1e-6)){const o=[];for(let j=m-1,l=L-1;l>0;l--){j=pv[l][j];o.push(at[j])}best={c,o}}}}
        return best};
      let g=solve(cost,shape)||shape&&solve(cost),torn=false;if(!g){torn=true;const k=cost.map((k,i)=>k<X?k:i<n-1&&!open.test(c[i])&&!shut.test(c[i+1])?40:X);g=solve(k,shape)||solve(k)}
      rows=[];if(g){g.o.sort((a,b)=>a-b);const e=[0,...g.o,n];for(let i=1;i<e.length;i++)rows.push(x1[e[i]-1]-x0[e[i-1]])}
      if(g)for(const i of g.o){if(is(i-1,'　'))cs[i-1].classList.add('h');cs[i-1].after(el('br'))}
      return torn}
    return{cs,wrap,get rows(){return rows}}}})();
let TX=null;
function type(cs){
  $('nx').hidden=true;return new Promise(r=>{let n=0,id;if(skip){cs.forEach(c=>c.classList.add('s'));return r()}const end=()=>{clearTimeout(id);cs.forEach(c=>c.classList.add('s'));typing=null;r()};typing=end;
    const go=()=>{if(n>=cs.length)return end();const c=cs[n++];c.classList.add('s');const h=c.textContent;id=setTimeout(go,CALM?4:h=='）'?150:c.act?12:h=='。'||h=='？'||h=='！'?140:h=='，'||h=='、'?90:h=='…'?65:28)};go()})}
const next=t=>{if(skip)return wait(26);const me=run;let id,n=0;const a=new Promise(y=>{id=setInterval(()=>{if(me!=run)return clearInterval(id);if(P.auto&&!shown('menu')&&!document.hidden&&(n+=100)>=850+t.length*75)y()},100)});return live(Promise.race([tapped(),a])).then(()=>{clearInterval(id);poke=null;Snd.sting('tick',.12)})};
const PITCH={知:1,妃:1.189,帝:.667,曄:.75,太:.89,相:.6,崔:.84,祿:.94,常:.7,秦:.63};
async function line(k,tag,t,o={}){
  $('ui').hidden=false;$('tx').replaceChildren();TX=Flow($('tx'),(o.cue?'（'+o.cue+'）':'')+t);const cs=TX.cs;$('say').textContent=(tag?tag+'：':'')+(o.cue?'（'+o.cue+'）':'')+t;LOG.push([tag||(o.kind=='mind'?'心裡':''),(o.cue?'（'+o.cue+'）':'')+t]);
  Bal.set({k,tag,kind:o.kind||'say',side:o.side??Stage.side(k),to:o.to,seed:1+(t.length*7919+t.charCodeAt(0))%99991});
  if(!skip)Snd.sting('pick',o.kind=='mind'||o.kind=='cap'?.09:.15,PITCH[k]||.9);await live(type(cs));$('nx').hidden=false;await next(t);$('nx').hidden=true}
/* 整頁的心裡話 */
let MD=[];
const fitMind=()=>{const m=$('mind'),p=m.querySelector('p');if(!m.classList.contains('s'))return;p.style.fontSize='';for(let z=parseFloat(getComputedStyle(p).fontSize);;){
  p.style.height='9999px';const g=getComputedStyle(p),room=p.clientHeight-parseFloat(g.paddingTop)-parseFloat(g.paddingBottom);p.style.height='';let torn=false;for(const f of MD)torn=f.wrap(room,true)||torn;
  if(z<=13||!(p.offsetWidth>m.clientWidth*(Stage.port?.94:.41)||torn&&z>17))return;p.style.fontSize=--z+'px'}};
async function page(t){$('ui').hidden=true;Snd.inside(true);const m=$('mind'),p=m.querySelector('p');p.replaceChildren();MD=t.match(/[^。？！]+[。？！]*/g).map(w=>{const q=el('span');p.append(q);return Flow(q,w)});const cs=MD.flatMap(f=>f.cs);LOG.push(['心裡',t]);$('say').textContent=t;m.classList.add('s');fitMind();sfx('bell',.32);await wait(420);await live(type(cs));await next(t);m.classList.remove('s');Snd.inside(false);await wait(260)}
function rush(){if(CALM)return;const g=$('rush');g.classList.remove('go');g.getBoundingClientRect();g.classList.add('go');shake()}
function shake(){if(!CALM)$('cam').animate([{transform:'translate(0,0)'},{transform:'translate(-7px,4px)'},{transform:'translate(6px,-5px)'},{transform:'translate(-3px,3px)'},{transform:'translate(0,0)'}],{duration:260})}
function boom(t,x=.5,y=.3,s=.8,r=-9){const o=$('boom');o&&o.remove();const e=el('div','',t),[W,H]=Stage.size;e.id='boom';e.setAttribute('aria-hidden','true');e.style.cssText=`left:${x*100}%;top:${y*100}%;font-size:${Math.min(W*.22,H*.2)*s}px;--r:${r}deg`;$('cam').append(e);setTimeout(()=>e.remove(),1200)}
/* 插進來的一格：panel('羊肉羹') 出現，panel('') 收走 */
let pan='';function panel(k){k=k||'';if(k==pan)return;pan=k;const p=$('pan');if(!k||!PIC[k]){p.classList.remove('s');return}p.firstChild.src=PIC[k];p.classList.add('s');sfx('布',.7)}
/* 選項 */
const skipped=v=>{if(skip==v)return;skip=v;$('g').classList.toggle('skip',v);if(v)poked_()};
const poked_=()=>{if(typing)return typing();if(poke){const f=poke;poke=null;f()}};
/* 手機橫著拿的時候很矮，對話框和選項放不下就把字縮一點，選完再放大回來 */
const fitPick=()=>{if(!shown('picks')||!shown('ui'))return;const e=document.documentElement.style,fs=()=>parseFloat(e.getPropertyValue('--fs')),w=$('who'),u=$('tools').getBoundingClientRect(),hit=q=>q.right>u.left-3&&q.top<u.bottom+3,
    bad=()=>$('bal').getBoundingClientRect().top-$('g').getBoundingClientRect().top-(w.hidden?0:fs()*.62)<5||hit($('tx').getBoundingClientRect())||!w.hidden&&hit(w.getBoundingClientRect());
  while(fs()>14.3&&bad()){e.setProperty('--fs',Math.max(14.2,fs()*.95)+'px');Bal.draw()}};
function pick(list,o={}){skipped(false);const p=$('picks');return live(new Promise(r=>{p.replaceChildren();const mk=el('small',o.key?'k':'',o.key?'這一步，會改變故事':'隨你的心意');mk.id='mk';p.append(mk);if(o.ask){const a=el('b','',o.ask);a.id='ask';p.append(a)}p.append(...list.map((t,i)=>{const b=el('button','pk');const f=o.face&&o.face[i]&&CAST[o.face[i]];if(f){b.classList.add('fc');const q=el('i'),m=el('img');m.src=f.img;m.alt='';const w=102/(f.hu*.86)*f.w;m.style.cssText=`width:${w}px;left:${51-f.fx*w}px;top:${35-(f.ey/f.h)*w*f.h/f.w}px`;q.append(m);b.append(q)}const sp=el('span');(t.match(/[^，。？！…、]+[，。？！…、」]*|[，。？！…、」]+/g)||[t]).forEach(w=>sp.append(el('u','',w)));b.append(sp);b.style.animationDelay=i*.06+'s';b.onclick=()=>{if(b.t)return;[...p.children].forEach(x=>x.t=1);b.classList.add('y');sfx('pick',.7,1.5);setTimeout(()=>{p.hidden=true;Stage.put();Bal.draw();$('tap').focus({preventScroll:true});r(i)},CALM?0:170)};return b}));p.hidden=false;$('ui').hidden=false;Bal.draw();fitPick()}))}
/* 換場：黑色斜條掃過去 */
async function wipe(f){if(CALM||skip){f();return wait(60)}const w=$('wipe');w.className='a';await wait(310);f();await wait(140);w.className='b';await wait(300)}
const place=t=>{const p=$('place');clearTimeout(p.id_);if(!t){p.hidden=true;return}p.textContent=t;p.hidden=false;p.classList.remove('off');p.id_=setTimeout(()=>p.classList.add('off'),5200)};
/* 章名 */
/* 毛筆字型裡沒有這幾個字，整個標題就改用楷體，不要一個標題兩種字 */
const BIG=(t,x)=>el(t,/[巹您摔曬歲烤說]/.test(x)?'kb':'',x);
async function card(no,name,date,im){const c=$('card'),t=el('div','tt'),i=el('img','im');i.onerror=()=>{i.onerror=null;i.src=COVER};i.src=im||COVER;i.alt='';if(no)t.append(el('span','',no));t.append(BIG('b',name));if(date)t.append(el('i','',date));c.replaceChildren(i,t);c.style.transition='none';c.classList.add('s');c.offsetWidth;c.style.transition='';skipped(false);sfx('bell',.5);await live(Promise.race([tapped(),new Promise(r=>setTimeout(r,CALM?300:2600))]));poke=null}

/* 空氣：廚房的火星熱氣、外面的雪、花瓣 */
const Air=(()=>{
  const c=$('air'),x=c.getContext('2d'),s=document.createElement('canvas');s.width=s.height=64;const y=s.getContext('2d'),g=y.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,214,.6)');g.addColorStop(1,'rgba(255,240,214,0)');y.fillStyle=g;y.fillRect(0,0,64,64);
  let W=1,H=1,kind='',at=[.17,.62],D=[],Q=[],last=0;const fit=()=>{W=c.width=Math.min(960,innerWidth);H=c.height=Math.round(W*innerHeight/innerWidth)};fit();addEventListener('resize',fit);const r=Math.random;
  const set=(k,p)=>{kind=k;at=p||[.17,.62];const n=k=='雪'?70:k=='花'?26:k=='葉'?16:k=='灶'||k=='燭'?26:k=='塵'?30:0;D=[...Array(n)].map(()=>({x:r(),y:r(),v:.012+r()*.03,r:1+r()*2.6,p:r()*9}));Q=k=='灶'||k=='煙'?[...Array(9)].map((_,i)=>({x:at[0]+(r()-.5)*.16,t:i/9,w:.1+r()*.1,p:r()*9})):[];x.clearRect(0,0,W,H)};
  const go=t=>{requestAnimationFrame(go);if(!kind||document.hidden||t-last<33||shown('title'))return;const d=Math.min(.1,(t-last)/1e3);last=t;x.clearRect(0,0,W,H);
    for(const q of Q){q.t+=d*.11;if(q.t>1){q.t=0;q.x=at[0]+(r()-.5)*.16}const z=W*q.w*(.5+q.t*1.3);x.globalAlpha=.3*Math.sin(Math.PI*q.t);x.drawImage(s,W*(q.x+Math.sin(q.p+q.t*4)*.02)-z/2,H*(at[1]-q.t*.36)-z/2,z,z)}
    if(kind=='雪'){x.fillStyle='#fff';for(const q of D){q.y+=(q.v*3+.05)*d;q.x+=Math.sin(t/1300+q.p)*.012*d-.012*d;if(q.y>1.02){q.y=-.02;q.x=r()}if(q.x<0)q.x+=1;x.globalAlpha=.75;x.beginPath();x.arc(W*q.x,H*q.y,q.r*(W/900+.5),0,7);x.fill()}}
    else if(kind=='花'||kind=='葉'){x.fillStyle=kind=='葉'?'#c9803c':'#f0b7ad';for(const q of D){q.y+=q.v*2*d;q.x+=(.02+Math.sin(t/900+q.p)*.02)*d;if(q.y>1.02){q.y=-.02;q.x=r()}if(q.x>1)q.x-=1;x.save();x.globalAlpha=.85;x.translate(W*q.x,H*q.y);x.rotate(t/900+q.p);x.scale(1,.45+.35*Math.sin(t/500+q.p));x.beginPath();kind=='葉'?(x.moveTo(-q.r*3.4,0),x.quadraticCurveTo(0,-q.r*2.6,q.r*3.4,0),x.quadraticCurveTo(0,q.r*2.6,-q.r*3.4,0)):x.ellipse(0,0,q.r*2.6,q.r*1.6,0,0,7);x.fill();x.restore()}}
    else for(const q of D){q.y-=q.v*d*(kind=='塵'?.3:1);if(q.y<-.02){q.y=1.02;q.x=r()}x.globalAlpha=(kind=='塵'?.2:.32)+.3*Math.sin(t/600+q.p);const z=q.r*5;x.drawImage(s,W*(q.x+Math.sin(t/2600+q.p)*.012)-z/2,H*q.y-z/2,z,z)}
    x.globalAlpha=1};if(!CALM)requestAnimationFrame(go);return{set}})();
{let h='';const r=(a,b)=>a+Math.random()*(b-a);for(let i=0;i<84;i++){const t=(i+r(-.4,.4))/84*Math.PI*2,w=r(.004,.017),q=r(35,47),X=(a,b)=>(50+b*Math.cos(a)).toFixed(2)+','+(50+b*Math.sin(a)).toFixed(2);h+=`<path d="M${X(t-w,92)}L${X(t+w,92)}L${X(t,q)}Z"/>`}$('rush').innerHTML=h;$('rush').setAttribute('fill','#1f1815')}

/* ───────── 照劇本演 ───────── */
const segName=s=>typeof s=='number'?(s?`第${NUM[s]}道`:'序'):s=='宵夜'?'番外':EN[s]?EN[s].kind:'';
const segTitle=s=>typeof s=='number'?CH[s].title:s;
const codeOf=s=>typeof s=='number'?CH[s].code:EN[s].code;
const ready=s=>typeof s=='number'?!!CUE[s]:s=='宵夜'?!!window.night:!!CUE[s];
const val=k=>R&&R.v[k]!=null?R.v[k]:DEF[k];
const ok=c=>!c||c.every(([k,o,x])=>{const a=R.v[k];if(o=='=')return x.includes(String(a));if(o=='!=')return !x.includes(String(a));const n=+(a||0);return o=='>='?n>=x:o=='<='?n<=x:o=='<'?n<x:n>x});
const sub=t=>t&&t.replace(/<(姓|小名|貓|慣|愛|想|忍|問|衣|他煮的|他說的)>/g,(_,k)=>k in ST.gift?ST.gift[k]:val(k));
const put=a=>{for(const x of a)R.v[x[0]]=x[1]=='+'?(+R.v[x[0]]||0)+1:x[2]};
const nameOf=k=>k=='知'?val('姓')+'知味':k=='敵'?(R.v.烈=='1'?'賀蘭烈':'老管家'):k=='他'?(ST.gift.他的名字||'他'):k=='登'?'登記太監':(ST.cast[k]||[k])[0];
const clone=o=>JSON.parse(JSON.stringify(o));
const SOFT=/小聲|低聲|壓低|聲音很低|湊過來|湊近|耳邊|悄悄/;
const loud=(t,e)=>/！/.test(t)&&(e=='驚'||e=='怒')||/^(……)?誰[？！]/.test(t);
/* 哪個地方放哪一首 */
const TUNE={yard:'雪',yard2:'雪',laundry:'朝',garden:'朝',east:'雪',east2:'朝',wall2:'雪',frost:'朝',frost2:'朝',study:'朝',gate:'朝',gate2:'朝',gate3:'雪',back4:'雪',queen:'朝',gold:'朝',gold2:'雪',lotus:'朝',feast:'朝',court:'朝',corridor:'朝',corridor2:'朝',corridor3:'雪',back2:'雪',archive:'朝',tent:'朝',wanan:'雪',wanan2:'雪',snowroad:'雪',mourn:'雪',cold:'雪',bed:'雪',bed2:'朝',frost3:'朝',frost4:'朝',study2:'朝',study3:'朝',queen2:'朝',queen3:'朝',feast2:'朝',roof:'雪'},tune=()=>{const s=Stage.st;Snd.tune(TUNE[s.bg]||'夜');Snd.dim(s.amb=='靜')};
const sync=()=>{const s=Stage.st;Stage.bg(s.bg);panel(s.p);Stage.paint();Snd.amb(s.amb||'靜');tune()};
/* 真的演一句 */
async function talk(k,t,cue,q){
  const s=Stage.st,e=q&&q.e;t=sub(t);cue=q&&q.hush?'':sub(cue);
  if(q&&q.w)await wait(q.w);if(q&&q.s)q.s.forEach(([n,at,g])=>setTimeout(()=>sfx(n,g||1),at||0));if(q&&q.b)boom(...q.b);if(q&&q.shake)shake();
  sync();if(k=='心'){if(q&&q.page)return page(t);Snd.inside(true);await line('知','',t,{kind:'mind',cue});Snd.inside(false);return}
  const a=q&&q.off?null:k=='知'?'知':pic(k),kind=ST.cast[k]&&ST.cast[k][2]=='n'?'flour':ST.cast[k]&&ST.cast[k][2]=='k'?'note':q&&q.kind?q.kind:loud(t,e)?'shout':cue&&SOFT.test(cue)?'soft':'say';
  if(a){Stage.hop(a);if(kind=='shout')rush();if(kind=='flour')sfx('寫粉')}
  const[W,H]=Stage.size;await line(a||k,nameOf(k),t,{kind,cue,side:a?undefined:'R',to:a?undefined:[W*1.04,H*.42]})}
async function tell(kind,t,q){const s=Stage.st;t=sub(t);if(q&&q.w)await wait(q.w);if(q&&q.s)q.s.forEach(([n,at,g])=>setTimeout(()=>sfx(n,g||1),at||0));if(q&&q.b)boom(...q.b);if(q&&q.shake)shake();s.who=null;sync();await line('',kind=='rec'?'宮冊':'',t.replace(/^宮冊：/,kind=='rec'?'':'宮冊：'),{kind,side:''})}

/* 走劇本。快轉的時候只算台上的樣子，不演 */
async function step(){
  for(;;){
    const c=R.code[R.ip];if(!c)return fin();const k=c[0],q=(R.cue||{})[R.ip],s=Stage.st,ff=R.ff;
    if(ff&&R.pi>=S.picks.length&&(k=='c'||k=='i'||(S.end?R.end&&R.ip>=R.to:R.ip>=(R.to||0)))){R.ff=false;resumeStage();continue}
    if(k=='p'||k=='q'){if(ok(c[2])&&!(q&&q.x)){act.cue(s,q);if(!ff){mark();await tell(k=='q'?'rec':'cap',c[1],q)}}else if(q&&!ok(c[2])){}R.ip++}
    else if(k=='t'){if(ok(c[4])){act.cue(s,q,c[1]);act.say(s,c[1],q);if(!ff){mark();await talk(c[1],c[2],c[3],q)}}R.ip++}
    else if(k=='h'){if(!ff){$('ui').hidden=true;await wipe(()=>{act.clear(s);s.p='';panel('');act.cue(s,q);Stage.bg(s.bg);if(s.L){}Stage.paint();place(c[1]?place0(c[1]):'')});Snd.amb(s.amb||'靜');tune();if(q&&q.s)q.s.forEach(([n,at,g])=>setTimeout(()=>sfx(n,g||1),at||0));await wait(520)}else{act.clear(s);s.p='';act.cue(s,q)}R.ip++}
    else if(k=='s'){put(c[1]);R.ip++}
    else if(k=='z')R.ip=ok(c[1])?R.ip+1:c[2];
    else if(k=='j')R.ip=c[1];
    else if(k=='i'){if(ff){named(c[1],S.picks[R.pi++]);R.ip++;continue}mark();const t=await ask(c[1]);S.picks.push(t);named(c[1],t);save();R.ip++;await said(c[1],t)}
    else if(k=='c'){
      if(c[1])R.snap={ip:R.ip,v:clone(R.v),used:clone(R.used),st:clone(s),p:ff?R.pi:S.picks.length};
      const u=R.used[R.ip]||[],L=c[3].map((o,i)=>i).filter(i=>!u.includes(i)&&ok(c[3][i][1]));let i;
      act.cue(s,q);if(ff)i=S.picks[R.pi++];else{mark();Stage.paint();const F=q&&q.f?L.map(i=>q.f[i]):null;i=L[await pick(L.map(i=>sub(c[3][i][0])),{ask:sub(c[2]),face:F,key:c[1]})];S.picks.push(i)}
      const o=c[3][i];if(o[4])(R.used[R.ip]??=[]).push(i);put(o[2]);R.ip=o[3];const w=q&&q.a&&q.a[i];if(!ff){save();await chose(o[0],w)}else{const m=o[0].includes('「');act.cue(s,w,m?'知':'');if(m)act.say(s,'知',w)}}
    else if(k=='d'){if(ff){R.ff=false}return dead(c)}
    else if(k=='e'){R.end=c[1];R.seg=c[1];R.code=EN[c[1]].code;R.cue=CUE[c[1]];R.ip=0;const nx={L:1,A:null,B:null,ex:{},who:null,bg:s.bg,p:'',dr:s.dr,hot:s.hot,amb:s.amb};act.cue(nx,(R.cue||{}).at);if(!R.ff){if(!R.cue)return soon();await load(c[1]);$('ui').hidden=true;Snd.inside(false);await card(EN[c[1]].kind,c[1],'');Stage.st=nx;$('card').classList.remove('s')}else Stage.st=nx}
  }}
const place0=t=>t.replace(/，/g,'　');
const mark=()=>{S.ip=R.ip;S.end=R.end||'';save()};
const resumeStage=()=>{const s=Stage.st;Stage.bg(s.bg);panel(s.p||'');Stage.paint();Snd.amb(s.amb||'靜');tune()};
const named=(k,t)=>{R.v[k=='sur'?'姓':'小名']=t;S[k]=t};
const said=async(k,t)=>{const s=Stage.st;act.say(s,k=='sur'?'知':'常');await talk(k=='sur'?'知':'常',k=='sur'?t+'。':t,'')};
/* 選的那一項：有引號的是台詞，沒有的是動作 */
async function chose(t,q){const m=t.match(/^([^「]*)「([^」]*)」$/),s=Stage.st;LOG.push(['你選了',sub(t)]);if(m){act.cue(s,q,'知');act.say(s,'知',q);await talk('知',m[2],m[1].replace(/[：。]$/,''),q)}else if(q){act.cue(s,q);if(q.s)q.s.forEach(([n,at,g])=>setTimeout(()=>sfx(n,g||1),at||0));$('ui').hidden=true;Stage.paint();panel(s.p);await wait(q.w||500)}}
/* 寫名字 */
function ask(k){skipped(false);return live(new Promise(r=>{
  const f=el('form'),l=el('label','',k=='sur'?'在名冊上寫下你的姓':'麵粉上的那個名字，是你的小名'),d=el('div'),i=el('input'),b=el('button','bt m');f.id='form';i.id=k;l.htmlFor=k;i.maxLength=k=='sur'?2:6;i.value=S[k]||DEF[k=='sur'?'姓':'小名'];i.autocomplete='off';b.append(el('span','','寫上去'));d.append(i,b);f.append(l,d);
  const p=$('picks');p.replaceChildren(f);p.hidden=false;$('ui').hidden=false;$('bal').style.visibility='';Bal.draw();fitPick();f.onsubmit=e=>{e.preventDefault();const t=i.value.trim()||DEF[k=='sur'?'姓':'小名'];i.blur();sfx('章');p.hidden=true;p.replaceChildren();Stage.put();Bal.draw();$('tap').focus({preventScroll:true});r(t)}}))}

/* 圖：每一段要用到的先載好 */
const DONE=new Set();
async function load(seg,quiet){const n=NEED[seg];if(!n)return;const u=[...n.bg.map(k=>BG[k].src),...n.pan.map(k=>PIC[k])];for(const k of n.who){const c=CAST[k];if(!c)continue;u.push(c.img,c.sheet.src)}
  const L=[...new Set(u)].filter(x=>x&&!DONE.has(x));if(!L.length)return;let k=0;const o=$('load');let t=quiet?0:setTimeout(()=>{o.hidden=false},350);const show=()=>{o.textContent='圖片載入中　'+Math.round(k/L.length*100)+'%'};show();
  await Promise.all(L.map(x=>{const i=img(x);return(i.decode?i.decode():new Promise((y,z)=>{i.onload=y;i.onerror=z})).then(()=>DONE.add(x)).catch(()=>0).then(()=>{k++;show()})}));clearTimeout(t);if(!quiet)o.hidden=true}
const halt=()=>{skipped(false);run++;typing=poke=null;for(const i of['end','menu','dead','picks','ui','load'])$(i).hidden=true;$('mind').classList.remove('s');$('card').classList.remove('s');panel('');Snd.inside(false);place('');Stage.put()};

/* 開始一段。cont＝接著上次的地方 */
async function open(seg,cont){
  halt();const me=run;$('title').hidden=true;LOG=[];
  if(seg=='宵夜'){S.side=S.seg==3&&!S.picks.length&&!S.ip?1:0;save();R={v:{...DEF,...(S.starts[2]||S.starts[1]||{})}};if(S.sur)R.v.姓=S.sur;Snd.tune('夜');Snd.dim(false);await load(seg);if(me!=run)return;Snd.music();await card('番外','宵夜','臘月初三，子時',PIC.麵);if(me!=run)return;$('card').classList.remove('s');Stage.drop(['知','妃','帝']);return window.night()}
  S.side=0;if(!cont){S.seg=seg;S.picks=[];S.ip=0;S.end=''}
  R={seg,code:codeOf(seg),cue:CUE[seg],ip:0,v:{...(S.starts[seg]||DEF)},used:{},ff:!!(cont&&(S.picks.length||S.ip)),pi:0,to:cont?S.ip:null,end:null};if(cont&&S.end)R.to=S.ip;
  Stage.drop(['知']);Stage.st={L:1,A:null,B:null,ex:{},who:null,bg:'',p:'',amb:''};act.cue(Stage.st,(R.cue||{}).at);if(Stage.st.bg==null)Stage.st.bg='';save();
  tune();await load(seg);if(cont&&S.end)await load(S.end);if(me!=run)return;Snd.music();
  if(!R.ff){const c=CH[seg];await card(segName(seg),c.title,c.date,PIC[DISH[seg]]);if(me!=run)return;Stage.bg(Stage.st.bg);Stage.paint();Snd.amb(Stage.st.amb||'靜');await wait(250);$('card').classList.remove('s');await wait(420)}
  if(typeof seg=='number'&&CH[seg+1]&&ready(seg+1))setTimeout(()=>load(seg+1,true),9000);
  try{await step()}catch(e){console.error(e)}}
/* 中途換到結局的進度，也要能接回去：先走完那一章，再走結局 */
function dead(c){
  skipped(false);if(!S.dead.includes(c[1]))S.dead.push(c[1]);S.n++;save();$('ui').hidden=true;panel('');Snd.amb('靜');Snd.dim(true);sfx('鼓',1);const o=$('dead'),f=el('div','fr'),b=el('button','bt m');b.append(el('span','','回到剛才'));f.append(el('small','','死局'),BIG('h2',c[1]),el('div','rc','宮冊：'+sub(c[2])),b);o.replaceChildren(f);o.hidden=false;
  b.onclick=()=>{const s=R.snap;run++;typing=poke=null;R.ip=s.ip;R.v=clone(s.v);R.used=clone(s.used);R.ff=false;Stage.st=clone(s.st);S.picks.length=s.p;S.ip=s.ip;save();o.hidden=true;resumeStage();$('tap').focus({preventScroll:true});step()};b.focus({preventScroll:true})}
const btn=(x,f,m)=>{const e=el('button','bt'+(m?' m':'')),i=el('span');e.append(i);const s=()=>i.textContent=typeof x=='function'?x():x;s();e.onclick=()=>{f();s()};return e};
function close_(h,p,...bs){const o=$('end'),f=el('div','fr'),b=el('div','row');b.append(...bs);f.append(el('h2','',h),...(p?[].concat(p).map(x=>typeof x=='string'?el('p','',x):x):[]),b);o.replaceChildren(f);o.hidden=false;o.scrollTop=0;(b.querySelector('.m')||b.firstChild).focus({preventScroll:true})}
function soon(){$('ui').hidden=true;close_('這裡還沒有畫好',`這一條會走到${EN[R.end]?EN[R.end].kind:'結局'}〈${R.end}〉，之後補上。`,btn('回到目錄',()=>index(),1))}
function fin(){
  skipped(false);$('ui').hidden=true;panel('');sfx('end',.65);const s=R.seg;
  if(R.end){if(!S.ends.includes(R.end))S.ends.push(R.end);save();return book()}
  const n=s+1;S.starts[n]=clone(R.v);S.top=Math.max(S.top,n);
  if(ready(n)){S.seg=n;S.picks=[];S.ip=0;save();const y=s==2&&ready('宵夜');close_(`${segName(s)}　完`,y?'那天半夜，有人來敲御膳房的門。':`接下來是${n==9?'下部，':''}${segName(n)}〈${CH[n].title}〉。`,...(y?[btn('番外　宵夜',()=>open('宵夜'),1)]:[]),btn(`${segName(n)}　${CH[n].title}`,()=>open(n),!y),btn('目錄',index))}
  else{save();const x=s==2&&ready('宵夜')?[btn('番外　宵夜',()=>open('宵夜'))]:[];close_(`${segName(s)}　完`,`${segName(n)}〈${CH[n]?CH[n].title:''}〉還在畫，畫好會直接更新在這一頁。`,...x,btn('目錄',index,1))}}
/* 番外演完 */
async function finish(){S.side=0;save();$('ui').hidden=true;Stage.st.who=null;Stage.paint();sfx('end',.65);await wait(900);const n=Math.max(1,typeof S.seg=='number'?S.seg:1);close_('宵夜　完','那個翻過來的墊子，後來一直跟著你。',...(ready(n)&&n>1?[btn(`${segName(n)}　${CH[n].title}`,()=>open(n,!!(S.picks.length||S.ip)),1)]:[]),btn('目錄',index,!(ready(n)&&n>1)))}
/* 結局的宮冊 */
function book(){const v=R.v,e=EN[R.end],n=k=>+(v[k]||0),rows=[['入宮時，問怕不怕死',v.怕],['小名',v.小名],['緊張的時候',v.慣],['養貓一隻，名',v.貓],['還嚐得到的時候，最愛',v.愛],['中秋那天，穿',v.衣],[`跟${R.end=='娘娘千歲'?'陛下':R.end=='沒有放鹽'?'穆晏':'先帝'}的暗號，剛剛好是`,{匙:'湯匙倒扣在碗邊',敲:'敲兩下桌子',眨:'眨一下左眼'}[v.號]],['要是能出宮，想',v.想],['給先帝帶上路的',/娘娘千歲|沒有放鹽/.test(R.end)?null:v.棺],['有人問吃飽沒，老實說還沒',n('餓')+' 次'],['死過',S.n+' 次'],['貓',R.end=='吃飽沒'?'不知去向':'無恙']];
  const d=el('dl','kv');rows.filter(r=>r[1]!=null).forEach(r=>d.append(el('dt','',r[0]),el('dd','',r[1])));
  /* 走到結局以後，這一章從頭算起，才能去走別的結局 */
  const h=/娘娘千歲|沒有放鹽/.test(R.end)?8:16;S.seg=h;S.picks=[];S.ip=0;S.end='';save();
  close_(`宮冊　${val('姓')}氏知味`,[`〈${R.end}〉，${e.kind}`,d],btn(`再走一次${segName(h)}`,()=>open(h),1),btn('目錄',index))}

/* 選單、目錄 */
function sheet(...kids){const o=$('menu'),w=el('div','fr');w.append(...kids);o.replaceChildren(w);o.hidden=false;o.scrollTop=0;const b=w.querySelector('button');b&&b.focus({preventScroll:true})}
const shut=()=>{$('menu').hidden=true;if(shown('title'))$('go1').focus({preventScroll:true});else(shown('end')?$('end').querySelector('button'):shown('dead')?$('dead').querySelector('button'):$('tap')).focus({preventScroll:true})};
function menu(){
  const r=el('div','row');r.append(btn('繼續',shut,1),btn(()=>'音樂：'+(P.mus?'開':'關'),()=>{P.mus=P.mus?0:1;Snd.musicOn=!!P.mus;Snd.music();save()}),btn(()=>'自動播放：'+(P.auto?'開':'關'),()=>{P.auto=P.auto?0:1;save()}),btn('目錄',index));if(R&&!shown('title')&&!shown('end')&&!shown('dead')&&!shown('picks'))r.insertBefore(btn('快轉到下一個選項',()=>{shut();skipped(true)}),r.children[1]);if(R&&R.seg!=null&&!shown('title')&&typeof R.seg=='number'&&!R.end)r.append(btn('這一章重來',()=>open(R.seg)));r.append(btn('免費素材',credits));
  const g=el('div');g.id='logs';g.tabIndex=0;LOG.slice(-90).forEach(([a,t])=>{const p=el('p');if(a)p.append(el('b','',a+'：'));t.split(/(（[^）]*）)/).forEach(x=>p.append(x[0]=='（'?el('em','',x):x));g.append(p)});
  sheet(el('h2','','選單'),r,...(LOG.length?[el('p','','剛剛說過的話'),g]:[]));g.scrollTop=9e9}
const DEADS=CH.flatMap(c=>c.code.filter(x=>x[0]=='d').map(x=>x[1])).filter((x,i,a)=>a.indexOf(x)==i);
let wiping=0;
function index(){
  const top=Math.max(S.top,typeof S.seg=='number'?S.seg:0),cell=(s,im,nm,on)=>{const b=el('button','dsh'),i=el('img');i.src=im||COVER;i.alt='';b.append(i,el('span','',nm));b.disabled=!on;if(s===S.seg&&on)b.classList.add('now');b.onclick=()=>s===S.seg&&(S.picks.length||S.ip)?open(s,true):open(s);return b};
  const g=(a)=>{const d=el('div','dishes');d.append(...a);return d},one=c=>cell(c.n,PIC[DISH[c.n]],`${segName(c.n)}　${c.title}`,ready(c.n)&&(c.n<=top||P.all)),up=CH.filter(c=>c.n<9&&ready(c.n)).map(one);if(ready('宵夜'))up.splice(3,0,cell('宵夜',PIC.麵,'番外　宵夜',top>2||P.all));const dn=CH.filter(c=>c.n>8&&ready(c.n)).map(one),wait_=CH.filter(c=>!ready(c.n));
  const li=(a,h)=>{const u=el('ul','li');a.forEach(x=>{const y=h.includes(x);u.append(el('li',y?'':'no',y?x:'？？？'))});return u};
  const w=btn(()=>wiping?'再按一次，清掉全部進度':'從頭來過',()=>{if(!wiping){wiping=1;setTimeout(()=>wiping=0,4000);return}wiping=0;S={...S,seg:0,picks:[],ip:0,end:'',starts:{0:{}},n:0,top:0,dead:[],ends:[]};save();index()});
  sheet(el('h2','','目錄'),el('p','','上部　試膳篇'),g(up),...(dn.length?[el('p','','下部　掌鼎篇'),g(dn)]:[]),...(wait_.length?[el('p','',`${segName(wait_[0].n)}〈${wait_[0].title}〉以後的章節還在畫。`)]:[]),
    ...(S.ends.length||S.top>7?[el('p','',`結局 ${S.ends.length} / ${Object.keys(EN).length}`),li(Object.keys(EN),S.ends)]:[]),...(S.dead.length?[el('p','',`死局 ${DEADS.filter(x=>S.dead.includes(x)).length} / ${DEADS.length}`),li(DEADS.filter(x=>S.dead.includes(x)),S.dead)]:[]),(()=>{const r=el('div','row');r.append(btn('關上',()=>{if(shown('end')||shown('dead')||!shown('title')&&R)shut();else shut()}),btn(()=>P.all?'只開玩過的章節':'打開全部章節',()=>{P.all=P.all?0:1;save();index()}),w);return r})())}
function credits(){
  const u=el('ul','src');for(const[n,by,lic,use,url]of CREDITS){const l=el('li'),a=el('a','','看來源');a.href=url;a.target='_blank';a.rel='noopener';l.append(n,el('br'),by+'，'+lic+'。'+use+' ',a);u.append(l)}
  const b=el('div','row');b.append(btn('好',shut));sheet(el('h2','','免費素材'),u,b)}
/* 開關 */
const soundLabel=()=>{$('bs').setAttribute('aria-label',Snd.on?'聲音：開':'聲音：關');$('bs').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1f1815" d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/>'+(Snd.on?'<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.6a7.6 7.6 0 0 1 0 10.8"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>'};
const begin=snd=>{if(snd){Snd.musicOn=!!P.mus;Snd.start();Snd.warm()}soundLabel();if(S.side&&ready('宵夜'))return open('宵夜');const g=S.seg,c=typeof g=='number'&&(S.picks.length||S.ip);open(ready(g)?g:0,!!c&&ready(g))};
$('tap').onclick=poked;$('bs').onclick=()=>{if(Snd.ready)Snd.set(!Snd.on);else{Snd.start();Snd.warm();Snd.musicOn=!!P.mus;Snd.music()}soundLabel()};$('bm').onclick=()=>shown('menu')?shut():menu();$('go1').onclick=()=>begin(1);$('go2').onclick=()=>begin(0);$('go3').onclick=index;
addEventListener('keydown',e=>{
  if(e.target.tagName=='INPUT')return;if(e.key=='Escape'){if(shown('menu'))shut();else if(!shown('title')&&!shown('end')&&!shown('dead'))menu();return}
  const n=+e.key;if(n>=1&&n<=6&&shown('picks')){const b=$('picks').querySelectorAll('.pk')[n-1];b&&b.click();return}
  if((e.key==' '||e.key=='ArrowRight'||e.key=='Enter')&&(document.activeElement==document.body||document.activeElement==$('tap'))){e.preventDefault();if(!e.repeat)poked()}});
addEventListener('scroll',e=>{const t=e.target==document?document.scrollingElement:e.target;if(t&&(t==document.scrollingElement||t.id=='g')){t.scrollTop=0;t.scrollLeft=0}},true);
document.addEventListener('visibilitychange',()=>document.hidden?Snd.sleep():Snd.wake());
/* 封面 */
(()=>{
  const q=c=>$('title').querySelector(c),low=Math.max(S.top,typeof S.seg=='number'?S.seg:0)>8&&CAST.知2&&CAST.曄&&CAST.后,TC=(low?[CAST.曄空?'曄空':'曄','后','知2']:['帝','妃','知']).map((k,n)=>{const i=el('img','tc');i.src=CAST[k].img;i.alt='';q('.cs').append(i);return[k,i,'帝妃知'[n]]});if(low)q('h2').textContent='掌鼎篇';q('.art').src=COVER;$('mind').querySelector('img').src=FLOWER;Stage.put();
  const T=()=>{const[W,H]=Stage.size,p=Stage.port,i=q('.in'),h=q('h1'),U=p?Math.min(H*.25,W*.5):Math.min(H*.36,W*.235);
    for(const[k,e,r]of TC){const c=CAST[k],[x,y,z]=(p?{知:[.5,.655,1.1],妃:[.8,.485,.88],帝:[.2,.465,.9]}:{知:[.635,.42,1.12],妃:[.87,.36,.98],帝:[.4,.33,1.02]})[r],g=U*z*c.hz/c.hu,w=c.w*g;e.style.cssText=`width:${w}px;height:${c.h*g}px;left:${W*x-w*c.cx}px;top:${H*y-c.ey*g}px`}
    const F=f=>{h.style.fontSize=f+'px';q('h2').style.fontSize=f*(p?.27:.25)+'px';q('.row').style.marginTop=p?'0':f*.34+'px';q('h2').style.marginTop=f*.16+'px'};let f=p?Math.min(W*.215,H*.13):Math.min(H*.175,W*.12);F(f);
    if(p){i.style.cssText=`left:0;right:0;top:${H*.055}px;bottom:${H*.05+6}px;justify-items:center;grid-template-rows:auto auto 1fr`;q('.row').style.cssText+=';align-self:end;justify-content:center'}else{i.style.cssText=`left:5.5%;top:${H*.07}px`;q('.row').style.alignSelf='';q('.row').style.justifyContent='';for(let n=0;n<14&&i.offsetTop+i.offsetHeight>H-14;n++)F(f*=.96)}};T();addEventListener('resize',T);soundLabel();
  const all=[...document.images].filter(i=>i.getAttribute('src')),n=all.length;let k=0;const stp=()=>{k++;if(k<n)$('go1').firstChild.textContent='圖片載入中 '+Math.round(k/n*100)+'%'};
  Promise.all([['Line','御膳房'],['Line2','嚐'],['Mind','御膳房'],['Dot','，。'],['Brush','一口'],['Hand','活著']].map(([f,t])=>document.fonts.load('24px '+f,t).catch(()=>0)).concat(all.map(i=>(i.decode?i.decode():new Promise((y,z)=>{i.onload=y;i.onerror=z})).then(stp)))).then(()=>{$('go1').firstChild.textContent=S.seg||S.picks.length||S.ip?'接著玩':'開始';$('go1').disabled=false;$('go2').hidden=$('go3').hidden=false;window.YK={Stage,open,poked,S,get R(){return R},get log(){return LOG}}}).catch(()=>{$('go1').firstChild.textContent='圖沒有載入，請重新整理'})
})();
