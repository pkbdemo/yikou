/* 現場的聲音。灶火、風雪、碗、貓打呼都是開場那一刻算出來的；音樂和樂器聲是 snd 資料夾裡的檔案。 */
function Foley(R){
  const N=s=>Math.max(1,Math.round(s*R)),Z=s=>new Float32Array(N(s)),rn=(a=1,b=0)=>b+(a-b)*Math.random(),PI2=Math.PI*2;
  /* 濾波器（RBJ） */
  const bq=(type,q=.7)=>{let x1=0,x2=0,y1=0,y2=0,b0,b1,b2,a1,a2,lf=-1;return(x,f)=>{if(Math.abs(f-lf)>.5){lf=f;const w=PI2*Math.min(f,R*.47)/R,c=Math.cos(w),al=Math.sin(w)/(2*q),a0=1+al;if(type=='lp'){b0=b2=(1-c)/2;b1=1-c}else if(type=='hp'){b0=b2=(1+c)/2;b1=-1-c}else{b0=al;b1=0;b2=-al}b0/=a0;b1/=a0;b2/=a0;a1=-2*c/a0;a2=(1-al)/a0}const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}};
  const pinker=()=>{let a=0,b=0,c=0;return()=>{const w=Math.random()*2-1;a=.99765*a+w*.099046;b=.963*b+w*.2965164;c=.57*c+w*1.0526913;return(a+b+c+w*.1848)*.16}};
  const white=()=>Math.random()*2-1;
  /* 一段有形狀的噪音 */
  const hiss=(o,t,d,g,type,q,f,env,src=white)=>{const F=bq(type,q),i0=N(t),n=N(d);for(let i=0;i<n&&i0+i<o.length;i++){const k=i/n;o[i0+i]+=F(src(),typeof f=='function'?f(k):f)*g*env(k,i/R)}};
  /* 一組會衰減的振動 */
  const modes=(o,t,g,f0,rat,amp,t60,split=0)=>{const i0=N(t);rat.forEach((r,m)=>{for(const s of split?[1-split/2,1+split/2]:[1]){const f=f0*r*s;if(f>R*.45)continue;const w=PI2*f/R,k=Math.exp(-6.9/(t60[m]*R)),n=Math.min(o.length-i0,N(t60[m]*1.1)),ph=rn(PI2);let e=g*amp[m]*(split?.6:1);for(let i=0;i<n;i++){o[i0+i]+=Math.sin(w*i+ph)*e*Math.min(1,i/14);e*=k}}})};
  const thud=(o,t,g,f1,f2,d,h=[1,.5,.28,.12])=>{const i0=N(t),n=N(d);let p=0;for(let i=0;i<n&&i0+i<o.length;i++){const k=i/n;p+=PI2*(f2+(f1-f2)*Math.exp(-k*6))/R;let s=0;h.forEach((a,j)=>s+=a*Math.sin(p*(j+1)));o[i0+i]+=s*g*Math.min(1,i/60)*Math.exp(-k*5.2)*(1-k)}};
  const blip=(o,t,g,f1,f2,d)=>{const i0=N(t),n=N(d);let p=0;for(let i=0;i<n&&i0+i<o.length;i++){const k=i/n;p+=PI2*(f1+(f2-f1)*k)/R;o[i0+i]+=Math.sin(p)*g*Math.sin(Math.PI*Math.min(1,k*4)/2)*Math.pow(1-k,2)}};
  const hump=k=>Math.sin(Math.PI*k),fall=p=>k=>Math.pow(1-k,p);
  const RING=[1,2.83,5.42,8.77],BOWL=[1,2.32,4.25,6.63];
  const pop=(o,t,g)=>{const f=rn(5200,1300),n=N(rn(.012,.002)),F=bq('bp',1.6),i0=N(t);for(let i=0;i<n*4&&i0+i<o.length;i++)o[i0+i]+=F(i<n?white()*(1-i/n):0,f)*g*3};
  const clink=(o,t,g,f=1900,d=.32)=>{modes(o,t,g*.5,f,BOWL,[1,.62,.34,.16],[d,d*.62,d*.36,d*.2],.008);hiss(o,t,.006,g*.9,'hp',.7,3000,fall(2))};
  const wood=(o,t,g,f=210,d=.1)=>{modes(o,t,g*.6,f,[1,1.9,2.9,4.4],[1,.7,.4,.22],[d,d*.8,d*.6,d*.4]);hiss(o,t,.012,g*.7,'bp',.8,900,fall(2))};
  const S={
    布(){const o=Z(.5);const h=[rn(.3,.1),rn(.62,.4),rn(.9,.7)];hiss(o,0,.44,.42,'bp',.7,k=>1200+900*k,k=>hump(k)*h.reduce((a,c)=>a+Math.exp(-(((k-c)*9)**2)),.12),pinker());return o},
    匙(){const o=Z(.7);clink(o,0,.24,2300,.16);for(let i=0;i<5;i++)blip(o,.09+i*rn(.055,.03),rn(.16,.07),rn(720,420),rn(1250,820),rn(.06,.035));hiss(o,.08,.2,.09,'bp',.8,1200,hump);clink(o,.42,.14,2500,.12);return o},
    簾(){const o=Z(1.5);wood(o,.0,.26,300,.07);hiss(o,.02,.62,.95,'bp',.6,k=>380+900*hump(k),k=>hump(Math.pow(k,.7)),pinker());wood(o,.5,.16,340,.06);hiss(o,.2,1.25,.6,'bp',1.3,k=>420+360*hump(k),hump,pinker());return o},
    步雪(){const o=Z(1.15);for(const t of[.02,.56]){for(let i=0;i<46;i++)pop(o,t+.17*Math.random(),rn(.2,.03));hiss(o,t,.19,.4,'bp',.8,k=>2400-1200*k,k=>hump(Math.sqrt(k)));thud(o,t,.2,120,70,.1)}return o},
    步(){const o=Z(1.5);for(const[t,g]of[[0,1],[.42,.85],[.86,.95]]){thud(o,t,.24*g,170,96,.1,[1,.8,.6,.4,.25]);hiss(o,t,.028,.6*g,'bp',.9,1100,fall(2));hiss(o,t+.05,.13,.09*g,'bp',.7,1900,hump)}return o},
    放碗(){const o=Z(.6);wood(o,0,.42,200,.1);clink(o,.002,.3,1650,.26);return o},
    吃麵(){const o=Z(.8);clink(o,0,.24,2500,.12);hiss(o,.12,.2,.07,'bp',1,1700,hump);clink(o,.44,.2,2300,.13);clink(o,.52,.12,2900,.1);return o},
    推碗(){const o=Z(.75);hiss(o,0,.46,.4,'bp',1.1,k=>620+260*k,(k,t)=>hump(Math.pow(k,.7))*(.6+.4*Math.sin(t*190)),pinker());clink(o,.46,.22,1750,.22);return o},
    柴裂(){const o=Z(.9);modes(o,0,.4,760,[1,1.7,2.6,4.1],[1,.8,.6,.4],[.05,.04,.03,.02]);hiss(o,0,.016,1.1,'bp',.7,2400,fall(1.5));for(let i=0;i<16;i++)pop(o,.03+.75*Math.pow(Math.random(),1.8),rn(.36,.05));return o},
    寫粉(){const o=Z(.26),r=rn(74,48);hiss(o,0,.24,.42,'bp',1,rn(3300,2300),(k,t)=>hump(Math.pow(k,.6))*(.45+.55*Math.abs(Math.sin(t*r*3))));return o},
    倒羹(){const o=Z(1.75);for(let i=0;i<72;i++){const t=.04+1.3*Math.pow(Math.random(),.9);blip(o,t,rn(.15,.04)*(1-t*.45),rn(620,320)*(1+t*.35),rn(1100,640)*(1+t*.35),rn(.075,.025))}hiss(o,0,1.4,.3,'bp',.8,k=>700+520*k,k=>Math.min(1,k*14)*Math.pow(1-k,.8),pinker());clink(o,1.5,.18,900,.2);return o},
    嚼(){const o=Z(.2);hiss(o,0,.13,1.5,'bp',.9,k=>820-380*k,(k,t)=>hump(Math.sqrt(k))*(.55+.45*Math.sin(t*390)));return o},
    鹽罐(){const o=Z(.9);clink(o,0,.2,2150,.2);hiss(o,.03,.12,.12,'bp',2.2,k=>3300+700*k,(k,t)=>hump(k)*(.4+.6*Math.abs(Math.sin(t*300))));hiss(o,.34,.09,.1,'hp',.8,5200,hump);clink(o,.56,.34,1980,.26);return o},
    嗝(){const o=Z(.34),F=bq('lp',.8);blip(o,0,.6,330,560,.075);thud(o,0,.4,210,140,.07);blip(o,.07,.16,520,300,.09);for(let i=0;i<o.length;i++)o[i]=F(o[i],1500);return o},
    切(){const o=Z(.85);for(let i=0;i<6;i++){const t=.01+i*.115+rn(.012);wood(o,t,rn(.34,.24),rn(190,165),.055);hiss(o,t-.004<0?0:t-.004,.03,.2,'bp',1,rn(3400,2700),fall(1.6))}return o},
    下鍋(){const o=Z(1.1);hiss(o,0,.5,.34,'bp',.8,k=>900+900*k,k=>Math.min(1,k*16)*Math.pow(1-k,1.4),pinker());for(let i=0;i<34;i++){const t=rn(.75);blip(o,t,rn(.2,.05)*(1-t),rn(620,300),rn(1100,640),rn(.075,.03))}return o},
    打蛋(){const o=Z(.8);clink(o,0,.3,1900,.08);for(let i=0;i<7;i++)pop(o,.01+rn(.05),rn(.5,.2));blip(o,.3,.4,520,300,.09);hiss(o,.31,.22,.16,'bp',.8,900,fall(1.4),pinker());return o},
    紙(){const o=Z(.16);hiss(o,0,.13,.5,'bp',.8,k=>2600+1800*k,(k,t)=>hump(k)*(.5+.5*Math.sin(t*240)));return o},
    筷(){const o=Z(.4);clink(o,0,.42,3100,.12);clink(o,.075,.26,3400,.1);return o},
    夾(){const o=Z(.5);clink(o,0,.32,2700,.14);hiss(o,.1,.16,.12,'bp',1,1500,hump);clink(o,.3,.16,3300,.08);return o},
    嚥(){const o=Z(.42);thud(o,.02,.34,250,120,.17,[1,.6,.3]);hiss(o,.0,.02,.5,'bp',2,900,hump);hiss(o,.19,.022,.42,'bp',2,1250,hump);return o},
    點香(){const o=Z(1.7);hiss(o,0,.34,.5,'bp',.7,k=>2200+2600*k,k=>Math.pow(k,.3)*Math.pow(1-k,1.3));for(let i=0;i<9;i++)pop(o,rn(.4,.02),rn(.24,.06));hiss(o,.12,.85,.5,'lp',.8,420,(k,t)=>hump(k)*(.65+.35*Math.sin(t*61+2*Math.sin(t*17))));hiss(o,1.12,.42,.2,'bp',.7,k=>1500-700*k,k=>hump(Math.sqrt(k)));return o},
    香落(){const o=Z(.3);hiss(o,0,.05,.16,'bp',1,2600,fall(2));hiss(o,.07,.12,.08,'bp',.8,1700,fall(2));return o},
    剝橘(){const o=Z(1.25);let t=.02;for(let i=0;i<7;i++){const d=rn(.15,.07);for(let k=0;k<d*170;k++)pop(o,t+rn(d),rn(.17,.03));hiss(o,t,d,.16,'bp',1.1,rn(3600,2300),hump);t+=d+rn(.1,.02)}return o},
    心跳(){const o=Z(.6),h=[.8,.9,.8,.66,.5,.36,.24];thud(o,0,.3,96,62,.2,h);thud(o,.21,.21,110,72,.16,h);hiss(o,0,.05,.25,'lp',.8,520,fall(2),pinker());return o},
    掀蓋(){const o=Z(1.25);clink(o,0,.24,1500,.2);hiss(o,.02,.2,.2,'bp',2.4,k=>3000+900*k,(k,t)=>hump(k)*(.4+.6*Math.abs(Math.sin(t*310))));clink(o,.24,.34,1260,.5);wood(o,.62,.3,190,.09);clink(o,.62,.36,1120,.34);hiss(o,.24,.8,.05,'hp',.7,3800,k=>hump(Math.pow(k,.5)));return o},
    叮(){const o=Z(2.6);let t=0,dt=.19,g=.5;for(let i=0;i<9;i++){const v=i?[rn(1,.5),rn(.9,.3),rn(.6,.2),rn(.35,.1)]:[1,.72,.42,.2],l=i<2?1:.55;modes(o,t,g*.42,1180,RING,v,[2.1*l,1.25*l,.62*l,.3*l],.029);hiss(o,t,.004,g,'hp',.7,4200,fall(2));if(!i)thud(o,t,.12,260,150,.05);t+=dt;dt*=.68;g*=.6}return o},
    鐲輕(){const o=Z(1.1);modes(o,0,.1,1180,RING,[.6,.8,.5,.3],[1,.7,.4,.2],.029);hiss(o,0,.003,.14,'hp',.7,4200,fall(2));return o},
    托盤(){const o=Z(.75);wood(o,0,.34,240,.08);let t=.012;for(let i=0;i<8;i++){clink(o,t,rn(.34,.1)*(1-i/10),rn(2700,1700),rn(.16,.07));t+=rn(.075,.025)}return o},
    潑火(){const o=Z(3.2);for(let i=0;i<26;i++)blip(o,rn(.28),rn(.2,.06),rn(900,380),rn(1500,700),rn(.06,.02));hiss(o,0,.26,.7,'bp',.6,1300,fall(1.6),pinker());hiss(o,.1,2.5,.34,'hp',.7,k=>5200-2200*k,k=>Math.min(1,k*22)*Math.pow(1-k,2.2));for(let i=0;i<46;i++)pop(o,.12+1.9*Math.pow(Math.random(),1.6),rn(.42,.06));hiss(o,.24,2.3,1.5,'lp',.9,k=>340+1700*Math.exp(-(((k-.24)*5)**2)),(k,t)=>Math.exp(-(((k-.24)*4.2)**2))*(.78+.22*Math.sin(t*57+3*Math.sin(t*13))),pinker());thud(o,.3,.42,120,52,1.1,[1,.6,.4,.24]);return o},
    跪(){const o=Z(.6),h=[1,.8,.6,.42,.28];thud(o,0,.36,140,80,.14,h);hiss(o,0,.04,.5,'bp',.8,650,fall(2));thud(o,.13,.26,150,88,.12,h);hiss(o,.05,.36,.24,'bp',.7,1500,hump,pinker());return o},
    門(){const o=Z(1.1);thud(o,0,.5,170,72,.28,[1,.9,.8,.6,.42,.3,.2]);modes(o,0,.5,196,[1,1.62,2.6,3.9,5.7],[1,.9,.8,.6,.4],[.26,.22,.17,.12,.08]);hiss(o,0,.075,1.5,'bp',.6,1050,fall(2.2));for(const t of[.13,.21,.27,.31])wood(o,t,.26,rn(460,330),.05);hiss(o,.05,.9,.4,'bp',1,k=>500+300*hump(k),fall(1.5),pinker());return o},
    更(){const o=Z(3.6),F=bq('lp',.7);for(const[t,g]of[[0,1],[1.15,.9],[1.62,.95]]){modes(o,t,.34*g,640,[1,2.3,3.9],[1,.55,.25],[.13,.08,.05]);hiss(o,t,.012,.3*g,'bp',1,1500,fall(2))}modes(o,0,.05,196,[1,1.52,1.98,2.44,3.1,4.2],[1,.7,.6,.4,.3,.2],[2.4,2,1.6,1.2,.9,.6],.006);for(let i=0;i<o.length;i++)o[i]=F(o[i],2100);return o},
    抹粉(){const o=Z(.8);hiss(o,0,.7,.5,'bp',.7,k=>900+1000*hump(k),(k,t)=>hump(k)*(.75+.25*Math.sin(t*140)),pinker());return o},
    揉麵(){const o=Z(.5);thud(o,0,.3,160,90,.17,[1,.7,.5,.34,.2]);hiss(o,0,.09,.5,'lp',.8,700,fall(1.6),pinker());hiss(o,.12,.26,.14,'bp',.9,700,hump,pinker());return o},
    木(){const o=Z(.6);hiss(o,0,.3,.3,'bp',1.4,k=>800+500*k,(k,t)=>hump(k)*(.6+.4*Math.sin(t*150)),pinker());wood(o,.36,.2,520,.06);return o},
    磚(){const o=Z(1.7);for(let i=0;i<12;i++){modes(o,i*.095,.17,1150+i*24,[1,2.1,3.4],[1,.5,.25],[.045,.03,.02]);}modes(o,1.3,.34,560,[1,2.1,3.4],[1,.6,.3],[.11,.07,.04]);hiss(o,1.3,.01,.3,'bp',1,1300,fall(2));return o},
    鼓(){const o=Z(1.9);thud(o,0,.4,124,70,1.4,[1,.8,.62,.44,.3,.2]);hiss(o,0,.05,.6,'bp',.7,520,fall(2));return o},
    章(){const o=Z(.4);thud(o,0,.5,170,86,.12);hiss(o,0,.03,.4,'bp',.8,1100,fall(2));hiss(o,.12,.14,.12,'bp',.9,3000,hump);return o},
    鳥(){const o=Z(1.6);for(const[t,f]of[[0,3100],[.16,3500],[.5,2900],[.62,3300],[.74,3000]]){blip(o,t,.2,f,f*1.35,.09);blip(o,t+.05,.12,f*1.3,f*.95,.08)}return o},
    杯(){const o=Z(1);clink(o,0,.34,3300,.5);clink(o,.03,.12,4100,.3);return o},
    棋(){const o=Z(.4);wood(o,0,.3,520,.05);clink(o,.001,.2,2600,.09);return o},
    馬(){const o=Z(1.8);[0,.13,.3,.5,.63,.8,1,1.13,1.3].forEach(t=>{thud(o,t,.22,190,90,.09,[1,.8,.5,.3]);hiss(o,t,.03,.4,'bp',.9,900,fall(2))});return o},
    刀(){const o=Z(1.3);hiss(o,0,.42,.4,'bp',2.2,k=>2600+3200*k,k=>hump(k));modes(o,.3,.16,2350,[1,1.52,2.31,3.4],[1,.7,.5,.3],[.9,.7,.5,.3],.004);return o},
    雷(){const o=Z(2.4);thud(o,0,.5,90,42,1.9,[1,.8,.6,.5,.4]);hiss(o,0,1.8,.8,'lp',.7,k=>700-480*k,k=>Math.pow(1-k,1.4),pinker());return o},
    碎(){const o=Z(1.1);clink(o,0,.5,1700,.2);for(let i=0;i<14;i++)clink(o,.02+.5*Math.random()**1.7,rn(.3,.06),rn(4300,1900),rn(.2,.05));hiss(o,0,.05,.9,'hp',.7,2600,fall(2));return o},
    咳(){const o=Z(.9);for(const[t,g]of[[0,1],[.34,.75]]){hiss(o,t,.17,1.3*g,'bp',1,k=>900-300*k,k=>Math.pow(1-k,1.2),pinker());thud(o,t,.16*g,210,120,.12,[1,.6,.3])}return o},
    風(){const o=Z(2.2);hiss(o,0,2,.5,'bp',1.2,k=>420+380*Math.sin(Math.PI*k),k=>hump(k),pinker());return o},
    咚(){const o=Z(.9);thud(o,0,.42,150,86,.16,[1,.7,.45,.28]);wood(o,.002,.34,300,.08);clink(o,.004,.2,1900,.16);return o},
    撕(){const o=Z(.75);hiss(o,0,.62,.8,'bp',.8,k=>1900+1700*k,(k,t)=>hump(k)*(.35+.65*Math.random()));for(let i=0;i<40;i++)pop(o,rn(.58),rn(.24,.05));return o}
  };
  const tidy=(o,p)=>{const H=bq('hp',.7);let m=0;for(let i=0;i<o.length;i++){o[i]=H(o[i],45);m=Math.max(m,Math.abs(o[i]))}const k=p/(m||1),e=N(.02);for(let i=0;i<o.length;i++)o[i]*=k*Math.min(1,(o.length-1-i)/e);return o};
  for(const k in S){const f=S[k];S[k]=()=>tidy(f(),.86)}
  /* 會循環的底噪，頭尾接起來 */
  const loop=(sec,x,fn)=>{const n=N(sec),f=N(x),b=new Float32Array(n+f),o=new Float32Array(n);fn(b);const H=bq('hp',.7),K=bq('hp',.7);for(let i=0;i<b.length;i++)b[i]=K(H(b[i],150),150);let e=0;for(let i=0;i<n;i++){o[i]=i<f?b[i]*Math.sqrt(i/f)+b[n+i]*Math.sqrt(1-i/f):b[i];e+=o[i]*o[i]}const g=.05/Math.sqrt(e/n);for(let i=0;i<n;i++)o[i]=Math.max(-.95,Math.min(.95,o[i]*g));return o};
  const lfo=(a)=>{const p=a.map(()=>rn(PI2));return t=>a.reduce((s,[f,g],i)=>s+g*Math.sin(PI2*f*t+p[i]),0)};
  const L={
    風(){return loop(17,2.5,b=>{const p=pinker(),A=bq('bp',1.1),B=bq('bp',9),f=lfo([[.071,150],[.19,70],[.43,26]]),g=lfo([[.06,.3],[.17,.2],[.51,.07]]),h=lfo([[.09,140],[.31,60]]);for(let i=0;i<b.length;i+=1){const t=i/R,x=p(),k=Math.max(.12,.55+g(t));b[i]=A(x,(i&31)?A.f:(A.f=430+f(t)))*k*1.1+B(x,(i&31)?B.f:(B.f=860+h(t)))*k*k*.5}})},
    灶(){return loop(13,1,b=>{const p=pinker(),A=bq('lp',.8),B=bq('bp',.8),g=lfo([[.9,.14],[3.1,.14],[6.7,.12],[9.3,.08]]);for(let i=0;i<b.length;i++){const x=p(),k=.75+g(i/R);b[i]=A(x,640)*k*1.2+B(x,1500)*.22*k}for(let i=0;i<120;i++)pop(b,rn(13),rn(.09,.012))})},
    滾(){return loop(7,.5,b=>{for(let i=0;i<150;i++){const f=rn(620,240);blip(b,rn(7.3),rn(.12,.02),f,f*rn(1.9,1.3),rn(.085,.03))}hiss(b,0,7.5,.07,'bp',.8,900,()=>1,pinker())})},
    呼嚕(){return loop(3.8,.2,b=>{const F=bq('bp',1.2),H=bq('bp',2);let e=0;for(let i=0;i<b.length;i++){const t=i/R,c=(t%1.9)/1.9,a=c<.47?Math.sin(Math.PI*c/.47):.8*Math.sin(Math.PI*(c-.5)/.5)*(c>.5),r=c<.5?27:23.5;if((t*r)%1<r/R)e=1;e*=Math.exp(-1/(R*.007));const x=white()*e*Math.max(0,a);b[i]=F(x,310)*.9+H(x,150)*.9}})},
    炭(){return loop(11,1,b=>{const p=pinker(),A=bq('lp',.7),B=bq('bp',.8),g=lfo([[.7,.12],[1.9,.1],[4.3,.08]]);for(let i=0;i<b.length;i++){const x=p();b[i]=A(x,520)*(.8+g(i/R))*.9+B(x,1900)*.16}for(let i=0;i<40;i++)pop(b,rn(11),rn(.05,.012))})},
    蟲(){return loop(9,1,b=>{for(const[f,r,t0,g]of[[4300,4.1,0,.09],[4750,5.3,.3,.06],[3900,2.7,1.1,.05]])for(let t=t0;t<9.6;t+=r*.5+rn(.5))for(let k=0;k<4;k++)blip(b,t+k*.055,g,f,f*1.01,.04);const p=pinker();for(let i=0;i<b.length;i++)b[i]+=p()*.02})},
    市(){return loop(12,2,b=>{const p=pinker(),A=bq('bp',2.2),B=bq('bp',2),C=bq('bp',3),g=lfo([[.31,.3],[.83,.25],[1.7,.2],[2.9,.15]]),h=lfo([[.47,.3],[1.3,.25],[3.3,.2]]);for(let i=0;i<b.length;i++){const t=i/R,x=p();b[i]=A(x,420)*Math.max(0,.5+g(t))+B(x,760)*Math.max(0,.45+h(t))+C(x,1500)*Math.max(0,.2+g(t+3)*.6)*.5}})},
    海(){return loop(16,3,b=>{const p=pinker(),A=bq('lp',.7),B=bq('hp',.7);for(let i=0;i<b.length;i++){const t=i/R,x=p(),k=Math.pow(Math.max(0,Math.sin(Math.PI*2*t/8)),1.6),j=Math.pow(Math.max(0,Math.sin(Math.PI*2*(t/8-.13))),2.4);b[i]=A(x,420)*(.35+.9*k)+B(x,1900)*.4*j}})},
    雀(){return loop(14,1,b=>{for(let i=0;i<17;i++){const t=rn(13.5),f=rn(4200,2600),n=2+Math.random()*4|0;for(let k=0;k<n;k++)blip(b,t+k*.1,rn(.12,.03),f,f*rn(1.4,.8),.07)}const p=pinker();for(let i=0;i<b.length;i++)b[i]+=p()*.03})}
  };
  return{S,L,pop,Z,rn};
}
/* 播放：環境聲、單次聲、音樂、心裡的聲音（把外面蒙起來） */
const Snd=(()=>{
  let A,F,bus,amb,mus,lp,rev,tr=null,tun='夜',on=false,cur='',nodes=[],timers=[],work=null;const B={},need={},wait={};
  const mk=(x,r)=>{const b=A.createBuffer(1,x.length,r);b.copyToChannel(x,0);return b};
  const buf=n=>B[n]||(B[n]=mk(F.S[n](),A.sampleRate));
  const brew=()=>{const end=()=>{work=null;for(const k in need){const f=need[k];delete need[k];f()}};try{work=new Worker('sound.js');work.onmessage=e=>{const{n,x,r}=e.data;if(!n){work.terminate();return end()}if(!B[n])B[n]=mk(x,r);if(need[n]){const f=need[n];delete need[n];f()}};work.onerror=end;work.postMessage(A.sampleRate)}catch(e){work=null}};
  const LV={布:.24,匙:.6,簾:.5,步雪:.56,步:.8,放碗:.85,吃麵:.75,推碗:.7,柴裂:1.1,寫粉:.36,倒羹:.55,嚼:.4,鹽罐:.75,嗝:.7,切:.8,下鍋:.6,打蛋:.7,紙:0.08,筷:0.55,夾:0.46,嚥:0.58,點香:0.32,香落:0.18,剝橘:0.34,心跳:1.34,掀蓋:0.68,叮:0.78,鐲輕:0.27,托盤:0.96,潑火:1.35,跪:1.23,門:1.45,更:0.55,抹粉:0.26,揉麵:0.61,木:0.7,磚:0.81,鼓:1.26,章:1.45,鳥:0.3,杯:0.6,棋:0.7,馬:0.8,刀:0.6,雷:0.9,碎:0.8,咳:0.7};
  const PAN={簾:.5,步雪:.6,步:.4,柴裂:-.4,鹽罐:.35,嗝:.3,點香:.3,潑火:-.3,倒羹:-.2,門:.35};
  const file=(n,then)=>{if(B['f'+n])return then(B['f'+n]);if(wait[n])return wait[n].push(then);wait[n]=[then];fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((y,z)=>{const p=A.decodeAudioData(b,y,z);p&&p.catch&&p.catch(()=>0)})).then(b=>{B['f'+n]=b;wait[n].forEach(f=>f(b));delete wait[n]}).catch(()=>delete wait[n])};
  const ir=(s,c)=>{const n=A.sampleRate*s|0,b=A.createBuffer(2,n,A.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const k=i/n;y+=((Math.random()*2-1)-y)*(c+(1-c)*(1-k)*.5);d[i]=y*Math.pow(1-k,3.2)*(i<A.sampleRate*.012?i/(A.sampleRate*.012):1)}}return b};
  const go=(b,{g=1,rate=1,pan=0,at=0,loop=false,to=bus,wet=.18}={})=>{const s=A.createBufferSource(),v=A.createGain();s.buffer=b;s.loop=loop;s.playbackRate.value=rate;v.gain.value=g;let e=v;if(pan&&A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=pan;v.connect(p);e=p}s.connect(v);e.connect(to);if(wet&&to===bus){const w=A.createGain();w.gain.value=wet;e.connect(w);w.connect(rev)}s.start(A.currentTime+at);return{s,v}};
  const crack=(lv,den,pan)=>{const pops=[...Array(12)].map(()=>{const o=F.Z(.06);F.pop(o,.001,.5);if(Math.random()<.3)F.pop(o,.01+Math.random()*.02,.35);return mk(o,A.sampleRate)});const id=setInterval(()=>{if(!on||document.hidden)return;let t=0;while((t+=-Math.log(Math.random())/den)<.5)go(pops[Math.random()*12|0],{g:lv*Math.pow(Math.random(),2.4)*1.6,rate:.7+Math.random()*.9,pan,at:t,to:amb})},500);timers.push(id)};
  const bed=(n,g,pan=0)=>{const me=cur;if(!B['L'+n]&&work){const o=need['L'+n];need['L'+n]=()=>{o&&o();if(cur==me)bed(n,g,pan)};return}const b=B['L'+n]||(B['L'+n]=mk(Foley(24000).L[n](),24000));const x=go(b,{loop:true,to:amb,g:0,pan});x.v.gain.setTargetAtTime(g,A.currentTime,.9);nodes.push(x)};
  const clear=()=>{timers.forEach(clearInterval);timers=[];nodes.forEach(x=>{x.v.gain.setTargetAtTime(0,A.currentTime,.35);x.s.stop(A.currentTime+2)});nodes=[]};
  const AMB={廚(){bed('灶',.34,-.35);bed('滾',.15,-.4);bed('風',.17,.4);bed('呼嚕',.2,-.3);crack(.2,3.6,-.4)},廚暖(){bed('灶',.34,-.35);bed('滾',.15,-.4);bed('呼嚕',.2,-.3);bed('蟲',.35,.4);crack(.18,3,-.4)},殿(){bed('風',.24,-.35);bed('炭',.32,-.25);crack(.16,2.2,-.35)},夜(){bed('風',.46,0)},雪(){bed('風',.6,.1)},屋(){bed('炭',.26,-.2);bed('風',.1,.4);crack(.1,1.6,-.3)},夏(){bed('蟲',.55,.2)},鳥(){bed('雀',.5,.2);bed('風',.08,0)},宴(){bed('市',.26,0)},朝(){bed('風',.1,0)},市(){bed('市',.5,0);bed('雀',.15,.3)},帳(){bed('風',.5,.2);bed('炭',.4,-.3);crack(.24,3,-.3)},海(){bed('海',.7,0)},靜(){}};
  /* 音檔前後各多錄了半秒，所以循環點不管落在哪裡都接得起來 */
  const TUNES={夜:['song',103.78378684807257,1],雪:['snow',132.41378684807256,1.12],朝:['court',98.46154195011339,1.02]};
  return{
    get on(){return on},get ready(){return!!A},get tap(){return[A,bus]},musicOn:true,
    start(){if(A)return this.set(true);try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
      A=new(window.AudioContext||window.webkitAudioContext)();F=Foley(A.sampleRate);const c=A.createDynamicsCompressor();c.threshold.value=-9;c.ratio.value=4;c.attack.value=.004;c.release.value=.22;c.connect(A.destination);
      bus=A.createGain();bus.gain.value=0;bus.connect(c);rev=A.createConvolver();rev.buffer=ir(.7,.25);rev.connect(bus);lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=18000;lp.Q.value=.4;amb=A.createGain();amb.connect(lp);mus=A.createGain();mus.gain.value=0;mus.connect(lp);lp.connect(bus);A.resume&&A.resume();brew();this.set(true);if(cur){const n=cur;cur='';this.amb(n)}},
    set(v){on=v;if(!A)return;if(v&&A.state!='running')A.resume();bus.gain.cancelScheduledValues(A.currentTime);bus.gain.setTargetAtTime(v?1.12:0,A.currentTime,.06)},
    wake(){if(A&&on&&A.state!='running')A.resume()},
    sleep(){if(A&&A.state=='running')A.suspend()},
    amb(n){if(n==cur)return;cur=n;if(!A)return;clear();(AMB[n]||AMB.靜)()},
    /* 音樂：三首，跟著場景換。要用到才下載，換掉的那首淡出以後就放掉 */
    tune(n){if(!TUNES[n]||n==tun)return;tun=n;if(tr&&this.musicOn)this.music(this.mg)},
    music(g=.36){if(!A)return;const lv=(this.musicOn?g:0)*(this.dm?.42:1),me=tun,[f,len,k]=TUNES[me];this.mg=g;mus.gain.cancelScheduledValues(A.currentTime);mus.gain.setTargetAtTime(lv,A.currentTime,.8);if(!lv||tr&&tr.n==me)return;
      const old=tr,v=A.createGain(),now={n:me,v,s:null};tr=now;v.gain.value=0;v.connect(mus);if(old){old.v.gain.setTargetAtTime(0,A.currentTime,.55);setTimeout(()=>{if(old.s)try{old.s.stop()}catch(e){}old.v.disconnect();if(!tr||tr.n!=old.n)delete B['f'+TUNES[old.n][0]]},3200)}
      file(f,b=>{if(tr!=now)return;const s=now.s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.25;s.loopEnd=Math.min(b.duration,.25+len);s.connect(v);s.start(A.currentTime+.05,.5);v.gain.setTargetAtTime(k,A.currentTime,old?.9:.3)})},
    /* 安靜的場面，音樂退到後面 */
    dim(v){if(!A||this.dm==v)return;this.dm=v;mus.gain.cancelScheduledValues(A.currentTime);mus.gain.setTargetAtTime((this.musicOn?this.mg||.36:0)*(v?.42:1),A.currentTime,.9)},
    inside(v){if(!A)return;const t=A.currentTime;lp.frequency.cancelScheduledValues(t);lp.frequency.setTargetAtTime(v?760:18000,t,v?.16:.25);amb.gain.setTargetAtTime(v?.5:1,t,.2)},
    play(n,o={}){if(!A||!on||!F.S[n])return;return go(buf(n),{g:(LV[n]||.5)*(o.g||1),rate:o.rate||(/寫粉|嚼|步|布|切/.test(n)?.94+Math.random()*.12:1),pan:PAN[n]||0,at:o.at||0})},
    sting(n,g=.5,rate=1){if(!A||!on)return;file(n,b=>go(b,{g,rate,wet:0}))},
    warm(){if(A)['pick','tick','knock','bell','end'].forEach(n=>file(n,()=>0))}
  }})();
if(typeof module!='undefined')module.exports={Foley};
/* 這個檔案也是背景工作：先算馬上要用的，再算其他的 */
if(typeof document=='undefined'&&typeof importScripts=='function')onmessage=e=>{
  const R=e.data,F=Foley(R),G=Foley(24000),out=(n,x,r)=>postMessage({n,x,r},[x.buffer]);
  ['風','炭','灶','呼嚕','滾'].forEach(k=>out('L'+k,G.L[k](),24000));Object.keys(F.S).forEach(k=>out(k,F.S[k](),R));['蟲','雀','市','海'].forEach(k=>out('L'+k,G.L[k](),24000));postMessage({})};
