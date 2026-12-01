/* n69.js - the "69" show, shared by index.html (the app) and gnar.html (the game). Plain script, no build step:
   <script src="n69.js">. Made Dec 1 2026 by moving the show out of index.html, where it was the block
   "69-DAY CELEBRATION (Nov 27 2026)". 3d.html does not load this file (Tanner: "Don't mess with 3D").

   WHAT IS IN HERE
   1. THE SHOW - about 23 seconds over the whole page: fireworks, a rude firework, explosions, four GIFs, then "69"
      and "NICE." written in sparks. A small X in the top right corner ends it at once (Tanner, Nov 30 2026: "Let's
      add a little x out to the show in the corner"); the Esc key does the same on a computer. It also ends by itself.
   2. THE NOV 28 2026 TAKEOVER (history: the countdown can not read 69 again) - on that day a phone that had not seen
      the show got only the countdown card with a "Nice." button. Home still asks this file for the countdown number
      (n69Big) and the button (n69Fresh / n69Btn); on every other day they give the plain Home.
   3. THE 69 LINKS (Dec 1 2026) - at the bottom of this file. A tap on a 69 that stands alone on a page plays the show.

   WHAT A PAGE CAN CALL
   - n69Show()    play the show now (the 69 links use it)
   - n69Start()   the Home door of Nov 28: plays only while the countdown reads 69, and marks the phone "has seen it"
   - n69On(), n69Fresh(), n69Btn(), n69Big()   the pieces Home draws with (index.html only)
   - n69Alone(text, i)   true when the "69" at position i of text stands alone (the tests use it)

   GOOD TO KNOW
   - The GIFs are NOT in the app. Each one loads straight from giphy.com, so it needs signal. With no signal the four
     frames stay black and the rest of the show still plays.
   - If the show ever hits an error it ends itself and uncovers the page, so a phone can never be locked out.
   - Nothing here reads or writes the trip data.
   - index.html has a guard: when this file did not load (an old offline copy), Home still draws its plain countdown.
   - The story, the rules and the tests are in 04-app-build\69-day-show-2026-11-27\ : CHANGES-69-day.md (the show)
     and CHANGES-69-links.md (the X, the 69 links and this file). */
var n69On, n69Fresh, n69Btn, n69Big, n69Start, n69Show;
(function(){
var N69_DAYS=69;   /* the countdown number that turns the gag on */

/* ---- the four pieces Home asks for ---- */
/* is today the day? (before the trip, and the countdown reads 69) */
n69On=function(){ try{ return !!D&&tripDayIdx()===-1&&daysUntilStart()===N69_DAYS; }catch(e){ return false; } };
/* has this phone not seen the show yet? Then Home shows "Nice." in place of "Route map". */
n69Fresh=function(){ if(!n69On())return false; try{ return localStorage.getItem('n69seen')!=='1'; }catch(e){ return true; } };
n69Btn=function(){ return '<button class="btn rmbtn" onclick="n69Start()">Nice.</button>'; };
/* the big countdown number. On the day it can be tapped (that replays the show); on other days it is the plain number. */
n69Big=function(){ var n=daysUntilStart();
  if(!n69On()){ gateOff(); return '<div class="big" style="margin:6px 0 2px">'+n+'</div>'; }
  warm(); if(n69Fresh())gateOn(); else gateOff();   /* Home is drawn first thing on every open, so this is where the takeover goes up */
  return '<div class="big" style="margin:6px 0 2px;display:inline-block;cursor:pointer" onclick="n69Start()">'+n+'</div>'; };

/* ---- colours: the four core brand colours plus cream, on solid ink ---- */
var CREAM='#FBF6EC', PINK='#FF4D9D', YEL='#FFC53D', TEAL='#1FC9B7', PUR='#8A4DEB', INK='#241E2C';
var CORE=[PINK,YEL,TEAL,PUR];

/* ---- the four real GIFs. id = the code at the end of the GIF's giphy.com address · asp = width divided by height.
   To swap one: open the GIF on giphy.com, copy the code at the end of its address, and measure its shape. ---- */
var GIFS=[{id:'3o6EhQcCZmb1dMg3ug',what:'Top Gun high five',asp:2.4},
          {id:'pHb82xtBPfqEg',what:'Predator handshake',asp:1.85},
          {id:'HlKS0Qbs2XNvO',what:'Stone Cold beer smash',asp:1.33},
          {id:'12m6YBQBVVPMK4',what:'Terminator thumbs up',asp:1.66}];
function gifUrl(g){ return 'https://media.giphy.com/media/'+g.id+'/giphy.gif'; }
/* fetch the GIFs as soon as Home is drawn on the day, so they are already on the phone when the show needs them */
var warmed=false;
function warm(){ if(warmed)return; warmed=true; try{ GIFS.forEach(function(g){ var im=new Image(); im.src=gifUrl(g); }); }catch(e){} }

/* ---- the stage: one solid ink layer over the whole app, built the first time the show runs.
   Inside it: a back drawing layer (sparks, which leave short trails), the GIF frames, and a front drawing
   layer (words, flashes). ---- */
var fx=null, wrap, cb, cf, b, f, gbox, GEL=[];
var W=0,H=0,DPR=1, running=false, t0=0, last=0, raf=0;
var P=[], RK=[], EM=[], RINGS=[], STARS=[], TILES=[], WORDS=[], Q=[], flash=0, shake=0;
/* ---- the looks of the takeover card and of the show, added to the page the first time either is needed.
   The card's numbers are copied from the real countdown card (phone size), so it looks the same on every screen. ---- */
function css(){ if(document.getElementById('n69css'))return;
  var st=document.createElement('style'); st.id='n69css';
  st.textContent='#n69gate{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9000;display:none;align-items:center;justify-content:center;background:#FAF3D7;padding:16px;box-sizing:border-box;touch-action:none}'
    +'#n69gate .c{position:relative;overflow:hidden;box-sizing:border-box;width:100%;max-width:420px;background:#241E2C;color:#FBF6EC;border-radius:14px;padding:14px 15px;font-family:var(--pr-font-app);text-align:left}'
    +'#n69gate .c::before{content:"";position:absolute;left:0;top:0;right:0;bottom:0;opacity:.17;pointer-events:none;background:repeating-linear-gradient(115deg,#FF4D9D 0 15px,transparent 15px 45px,#FFC53D 45px 60px,transparent 60px 90px,#1FC9B7 90px 105px,transparent 105px 135px)}'
    +'#n69gate .c>*{position:relative;z-index:1}'
    +'#n69gate .l{font-size:11.5px;opacity:.7;text-transform:uppercase;letter-spacing:.5px;font-weight:700}'
    +'#n69gate .n{font-family:var(--pr-font-app-display);font-size:46px;font-weight:400;letter-spacing:1px;line-height:1;text-shadow:3px 3px 0 #FF4D9D;margin:6px 0 2px}'
    +'#n69gate .s{font-size:13px;opacity:.85}'
    +'#n69gate button{display:inline-flex;align-items:center;margin-top:9px;background:#FBF6EC;color:#241E2C;border:1px solid #FBF6EC;border-radius:10px;font:600 12px var(--pr-font-app);padding:6px 11px;cursor:pointer}'
    +'#n69gate .st{height:5px;border-radius:3px;margin-top:12px;background:linear-gradient(90deg,#FF4D9D 0 25%,#FFC53D 25% 50%,#1FC9B7 50% 75%,#8A4DEB 75% 100%)}'
    +'#n69fx{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9999;display:none;opacity:0;transition:opacity .3s;background:#241E2C;overflow:hidden;touch-action:none}'
    +'#n69fx .w,#n69fx .g{position:absolute;left:0;top:0;right:0;bottom:0}#n69fx canvas{position:absolute;left:0;top:0;pointer-events:none}'
    +'#n69fx .gif{position:absolute;left:0;top:0;border:3px solid #FBF6EC;border-radius:14px;overflow:hidden;background:#000;opacity:0;pointer-events:none;transform-origin:50% 50%}'
    +'#n69fx .gif img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block}'
    +'#n69fx .x{position:absolute;top:calc(env(safe-area-inset-top) + 6px);right:6px;z-index:3;width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:none;border:0;margin:0;padding:0;color:#FBF6EC;font:400 20px/1 var(--pr-font-app);cursor:pointer}'
    +'#n69fx .x:active{opacity:.6}';
  document.head.appendChild(st); }
/* ---- the takeover: a page-coloured sheet over the whole app (tab bar included) with only the countdown card on it.
   gateOn() puts it up, gateOff() takes it down. While a show is running only the show itself may take it down. ---- */
var gate=null, HOME=false;   /* HOME: was this show started from the Home countdown card? Only then is Home drawn again after it. */
function gateOn(){ if(running)return; css();
  if(!gate){ gate=document.createElement('div'); gate.id='n69gate'; document.body.appendChild(gate); }
  gate.innerHTML='<div class="c"><div class="l">Countdown</div><div class="n">'+daysUntilStart()+'</div><div class="s">days until Banff \u00b7 first chair '+fmtShort(D.meta.firstChair||D.meta.start)+'</div><button onclick="n69Start()">Nice.</button><div class="st"></div></div>';
  gate.style.display='flex'; }
function gateOff(force){ if(gate&&(force||!running))gate.style.display='none'; }
function build(){ if(fx)return; css();
  fx=document.createElement('div'); fx.id='n69fx'; fx.innerHTML='<div class="w"><canvas></canvas><div class="g"></div><canvas></canvas></div><button class="x" type="button" aria-label="Close">\u2715</button>';
  document.body.appendChild(fx);
  /* the X in the corner ends the show at once (Tanner, Nov 30 2026: "a little x out to the show in the corner").
     The Esc key does the same on a computer. The X sits outside the layer that shakes, so it stays still. */
  fx.lastChild.onclick=function(e){ if(e&&e.stopPropagation)e.stopPropagation(); finish(); };
  document.addEventListener('keydown',function(e){ if(running&&(e.key==='Escape'||e.keyCode===27))finish(); });
  wrap=fx.firstChild; cb=wrap.children[0]; gbox=wrap.children[1]; cf=wrap.children[2]; b=cb.getContext('2d'); f=cf.getContext('2d');
  GIFS.forEach(function(g){ var d=document.createElement('div'); d.className='gif'; d.innerHTML='<img src="'+gifUrl(g)+'" alt="">'; gbox.appendChild(d); GEL.push(d); });
}
function size(){ var r=fx.getBoundingClientRect(); W=r.width; H=r.height; DPR=Math.min(window.devicePixelRatio||1,2);
  [cb,cf].forEach(function(c){ c.width=Math.round(W*DPR); c.height=Math.round(H*DPR); c.style.width=W+'px'; c.style.height=H+'px'; }); }

/* ---- small helpers ---- */
function rnd(a,c){ return a+Math.random()*(c-a); }
function pick(a){ return a[(Math.random()*a.length)|0]; }
function at(t,fn){ Q.push({t:t,fn:fn}); }                                          /* "at second t, do this" */
function vib(p){ try{ if(navigator.vibrate)navigator.vibrate(p); }catch(e){} }     /* phone buzz — Android only */
function eOut(p){ return 1-Math.pow(1-p,3); }
function eBack(p){ var c=1.9; return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2); }
function rr(c,x,y,w,h,r){ c.beginPath(); if(c.roundRect){ c.roundRect(x,y,w,h,r); return; }
  c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function clock(){ return (performance.now()-t0)/1000; }
function sortQ(){ Q.sort(function(a,c){ return a.t-c.t; }); }

/* ---- turn any drawing (a shape, or a word) into a list of dots.
   We draw it off-screen in white, then keep one dot every few pixels. edge=true keeps only the outline. ---- */
function dots(w,h,step,edge,draw){ var c=document.createElement('canvas'); c.width=w; c.height=h; var x=c.getContext('2d'); x.fillStyle='#fff'; draw(x,w,h);
  var d=x.getImageData(0,0,w,h).data, out=[];
  function on(px,py){ return px>=0&&py>=0&&px<w&&py<h&&d[(py*w+px)*4+3]>128; }
  for(var py=0;py<h;py+=step)for(var px=0;px<w;px+=step){ if(!on(px,py))continue;
    if(edge&&on(px-step,py)&&on(px+step,py)&&on(px,py-step)&&on(px,py+step))continue;
    out.push([px-w/2,py-h/2]); }
  return out; }
/* the rude one: two circles and a round-topped shaft, 220 x 320. Then the words 69 and NICE. in the app's display font. */
var DW=220, DH=320, DPTS=null, T69=null, TNICE=null;
function buildDots(){ if(DPTS)return;
  DPTS=dots(DW,DH,3,true,function(x,w,h){ x.beginPath(); x.arc(w/2-42,h-52,46,0,7); x.fill(); x.beginPath(); x.arc(w/2+42,h-52,46,0,7); x.fill(); rr(x,w/2-31,8,62,h-70,31); x.fill(); });
  T69=dots(440,280,6,false,function(x,w,h){ x.font='400 270px Righteous'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('69',w/2,h/2+14); });
  TNICE=dots(560,170,5,false,function(x,w,h){ x.font='400 150px Righteous'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('NICE.',w/2,h/2+8); });
}

/* ---- the things the show is made of ---- */
function spark(x,y,vx,vy,life,c,s,g){ P.push({k:0,x:x,y:y,vx:vx,vy:vy,life:life,max:life,c:c,s:s||2.4,g:g==null?170:g}); }
function burst(x,y,cols,n,pow,life){ for(var i=0;i<n;i++){ var a=rnd(0,6.283), v=pow*Math.pow(Math.random(),.45);
  spark(x,y,Math.cos(a)*v,Math.sin(a)*v,rnd(.7,1.3)*(life||1.2),pick(cols),rnd(1.8,3.2)); } }
/* a rocket climbs from the bottom, then does whatever it was told to do at the top */
function rocket(x,y,c,dur,done){ RK.push({x0:x+rnd(-40,40),y0:H+12,x1:x,y1:y,t:0,dur:dur,c:c,done:done}); }
function fire(x,y,c){ rocket(x,y,c,rnd(.5,.75),function(px,py){ burst(px,py,[c,c,CREAM],80,rnd(210,300)); vib(12); }); }
/* a shape made of dots: fly out from one point, hold the shape, then fall */
function shape(cx,cy,pts,k,rot,morph,hold,cols){ var cs=Math.cos(rot), sn=Math.sin(rot);
  for(var i=0;i<pts.length;i++){ var px=pts[i][0]*k, py=pts[i][1]*k;
    P.push({k:1,ox:cx,oy:cy,x:cx,y:cy,tx:cx+px*cs-py*sn,ty:cy+px*sn+py*cs,t:0,morph:morph*rnd(.75,1),hold:hold,c:pick(cols),s:rnd(2,3),tw:rnd(0,6.283)}); } }
/* a fountain: a steady spray of sparks from a point, in one direction */
function fountain(x,y,ax,ay,dur){ EM.push({x:x,y:y,ax:ax,ay:ay,t:0,dur:dur}); }
/* the rude firework, complete: rocket up, shape, fountain from the tip, one more burst on top */
function rude(cx,cy,hgt,rot,hold){ var k=hgt/DH;
  rocket(cx,cy,PINK,.8,function(x,y){ shape(x,y,DPTS,k,rot,.7,hold,[PINK,PINK,PINK,CREAM]); vib(50);
    var ax=Math.sin(rot), ay=-Math.cos(rot), tx=x+ax*hgt*.49, ty=y+ay*hgt*.49, T=clock();
    at(T+hold-.9,function(){ fountain(tx,ty,ax,ay,.9); vib([20,40,20,40,20]); });
    at(T+hold+.05,function(){ burst(tx+ax*hgt*.42,ty+ay*hgt*.42,[CREAM,YEL,CREAM],110,300); vib(40); }); sortQ(); }); }
/* an explosion. Only a BIG one flashes the whole screen, and big ones are never closer than a second apart
   (fast repeated full-screen flashes can be a problem for some people). */
function boom(x,y,big){ if(big)flash=.6; shake=big?16:9; RINGS.push({x:x,y:y,r:8,vr:big?950:700,life:.45,max:.45});
  STARS.push({x:x,y:y,r:big?92:62,life:.34,max:.34,rot:rnd(0,1)});
  burst(x,y,[YEL,CREAM,PINK],big?150:95,big?620:470,.8);
  WORDS.push({txt:big?'BOOM':pick(['BAM','POW','BOOM']),x:x,y:y,t:0,dur:.7,size:big?44:30,c:INK,sh:null,rot:rnd(-.25,.25)}); vib(big?[60,30,90]:[45]); }
function word(txt,x,y,size,dur,c,sh){ WORDS.push({txt:txt,x:x,y:y,t:0,dur:dur,size:size,c:c,sh:sh,rot:rnd(-.08,.08)}); }
/* pop one GIF onto the screen: which one, where (centre x,y), how wide, how tilted, for how long */
function gtile(i,x,y,w,rot,dur){ var el=GEL[i], h=w/GIFS[i].asp; el.style.width=w+'px'; el.style.height=h+'px';
  TILES.push({el:el,x:x,y:y,w:w,h:h,rot:rot,t:0,dur:dur}); burst(x,y,[YEL,CREAM,PINK],45,330,.6); shake=Math.max(shake,5); vib(18); }
function star(c,x,y,r,rot,fill){ c.save(); c.translate(x,y); c.rotate(rot); c.beginPath();
  for(var i=0;i<28;i++){ var a=i/28*6.283, q=(i%2)?r*.58:r; c.lineTo(Math.cos(a)*q,Math.sin(a)*q); } c.closePath();
  c.fillStyle=fill; c.fill(); c.lineWidth=3; c.strokeStyle=INK; c.stroke(); c.restore(); }

/* ---- the running order (seconds from the button press). W and H are the screen's width and height. ---- */
function plan(){ var cx=W/2;
  /* 1 · warm-up fireworks */
  [.3,.65,1.0,1.35,1.7,2.0].forEach(function(t){ at(t,function(){ fire(rnd(W*.14,W*.86),rnd(H*.14,H*.45),pick(CORE)); }); });
  /* 2 · the big rude one, centre */
  at(2.4,function(){ rude(cx,H*.47,Math.min(H*.46,W*1.0),0,3.3); });
  at(4.4,function(){ word('Nice.',cx,H*.84,46,1.9,CREAM,PINK); });
  /* 3 · explosions */
  at(6.9,function(){ boom(W*.28,H*.3); });
  at(7.2,function(){ boom(W*.74,H*.52); });
  at(7.5,function(){ boom(W*.42,H*.72,true); });
  /* 4 · two more, crossed */
  at(7.9,function(){ rude(W*.3,H*.42,Math.min(H*.3,W*.62),-.5,2.2); });
  at(8.15,function(){ rude(W*.7,H*.42,Math.min(H*.3,W*.62),.5,2.2); });
  [8.7,9.2,9.7].forEach(function(t){ at(t,function(){ fire(rnd(W*.2,W*.8),rnd(H*.6,H*.8),pick([YEL,TEAL,PUR])); }); });
  at(11.0,function(){ boom(cx,H*.42,true); });
  /* 5 · the real GIFs: high five, handshake, beer smash, thumbs up — they pile up and stay about 4 seconds */
  at(11.3,function(){ gtile(0,W*.5, H*.14,Math.min(W*.86,360),0,5.3); });
  at(11.9,function(){ gtile(1,W*.42,H*.36,Math.min(W*.74,310),-.05,4.7); });
  at(12.5,function(){ gtile(2,W*.62,H*.60,Math.min(W*.6,250),.07,4.1); });
  at(13.1,function(){ gtile(3,W*.44,H*.84,Math.min(W*.7,290),-.05,3.5); });
  [11.8,12.6,13.4,14.2,15.0,15.8].forEach(function(t,i){ at(t,function(){ fire(i%2?rnd(W*.05,W*.2):rnd(W*.8,W*.95),rnd(H*.1,H*.9),pick(CORE)); }); });
  /* 6 · finale: a barrage, then 69 and NICE. written in sparks, then everything blows up */
  for(var i=0;i<16;i++){ (function(i){ at(16.9+i*.14,function(){ fire(rnd(W*.08,W*.92),rnd(H*.1,H*.75),CORE[i%4]); }); })(i); }
  at(17.7,function(){ shape(cx,H*.34,T69,Math.min(W*.86/440,1.25),0,.8,3.4,[PINK,PINK,YEL,CREAM]); boom(cx,H*.34,true); });
  at(19.0,function(){ shape(cx,H*.62,TNICE,Math.min(W*.86/560,1.0),0,.7,2.2,[TEAL,TEAL,CREAM]); vib(40); });
  [19.5,19.9,20.3,20.7,21.1].forEach(function(t,i){ at(t,function(){ fire(rnd(W*.1,W*.9),rnd(H*.72,H*.9),CORE[i%4]); }); });
  at(21.3,function(){ boom(W*.25,H*.8); });
  at(21.5,function(){ boom(W*.75,H*.18); });
  at(21.7,function(){ boom(W*.7,H*.78); });
  at(21.9,function(){ boom(W*.3,H*.2); });
  at(22.1,function(){ boom(cx,H*.5,true); });
  /* 7 · back to Home */
  at(23.5,function(){ finish(); });
  sortQ();
}

/* ---- start and finish ---- */
/* Two doors, one show.
   n69Start() - the Home door: the "Nice." button and the big 69, only on the day the countdown reads 69. It marks
                the phone "has seen it", and Home is drawn again after the show.
   n69Show()  - the door for the 69 links (bottom of this file): any day, any page. It marks nothing.
   play() covers the page and runs the plan. */
n69Start=function(){ if(!n69On())return; play(true); };
n69Show=function(){ play(false); };
function play(home){ if(running)return; running=true; HOME=!!home;
  if(HOME){ try{ localStorage.setItem('n69seen','1'); }catch(e){} }
  build(); fx.style.display='block'; size();
  P=[];RK=[];EM=[];RINGS=[];STARS=[];TILES=[];WORDS=[];Q=[];flash=0;shake=0;
  b.setTransform(DPR,0,0,DPR,0,0); b.globalCompositeOperation='source-over'; b.globalAlpha=1; b.fillStyle=INK; b.fillRect(0,0,W,H);
  fx.offsetWidth; fx.style.opacity=1;
  setTimeout(function(){ gateOff(true); },400);   /* the show now covers the screen, so the takeover card can go */
  /* the words are drawn in the app's display font, so wait until the phone has it (it is already used on Home) */
  function go(){ try{ buildDots(); t0=last=performance.now(); plan(); raf=requestAnimationFrame(frame); }catch(e){ bail(); } }
  if(DPTS)go(); else if(document.fonts&&document.fonts.load)document.fonts.load('400 100px Righteous').then(go,go); else go(); };
/* The show ends by itself, or at once with the X in the corner (or Esc). A tap anywhere else does nothing.
   After a show from the Home door, Home is drawn again: the phone is now marked "has seen it", so the button is the
   normal "Route map". After a show from a 69 link the page under it is left as it was. */
function finish(){ if(!running)return; running=false; cancelAnimationFrame(raf); wrap.style.transform=''; fx.style.opacity=0; TILES=[];
  vib(0);   /* stop a buzz that is still going (Android) */
  gateOff(true);
  GEL.forEach(function(e){ e.style.opacity=0; });
  setTimeout(function(){ if(!running)fx.style.display='none'; },320);
  if(HOME){ try{ rHome(); }catch(e){} } }

/* the safety net: if anything in the show breaks, stop it and uncover the app (the phone is already marked "has seen it") */
function bail(){ running=false; try{ cancelAnimationFrame(raf); }catch(e){} try{ fx.style.opacity=0; fx.style.display='none'; }catch(e){} gateOff(true); if(HOME){ try{ rHome(); }catch(e){} } }
function frame(now){ try{ draw(now); }catch(e){ bail(); } }
/* ---- one picture of the show, about 60 times a second ---- */
function draw(now){ if(!running)return;
  var t=(now-t0)/1000, dt=Math.min(.05,(now-last)/1000), i, p; last=now;
  while(Q.length&&Q[0].t<=t){ Q.shift().fn(); if(!running)return; }

  /* fountains make sparks */
  for(i=EM.length-1;i>=0;i--){ var e=EM[i]; e.t+=dt; for(var n=0;n<5;n++){ var v=rnd(260,430), sp=rnd(-.22,.22), cs=Math.cos(sp), sn=Math.sin(sp);
      spark(e.x,e.y,(e.ax*cs-e.ay*sn)*v,(e.ax*sn+e.ay*cs)*v,rnd(.6,1.1),pick([CREAM,CREAM,YEL]),rnd(1.8,2.8),420); }
    if(e.t>=e.dur)EM.splice(i,1); }

  /* back layer: dim what was there (this is what makes the trails), then add light */
  b.setTransform(DPR,0,0,DPR,0,0); b.globalCompositeOperation='source-over'; b.globalAlpha=1; b.fillStyle='rgba(36,30,44,.26)'; b.fillRect(0,0,W,H);
  b.globalCompositeOperation='lighter';
  for(i=RK.length-1;i>=0;i--){ var r=RK[i]; r.t+=dt; var q=Math.min(1,r.t/r.dur), ee=1-(1-q)*(1-q), x=r.x0+(r.x1-r.x0)*ee, y=r.y0+(r.y1-r.y0)*ee;
    b.globalAlpha=1; b.fillStyle=CREAM; b.fillRect(x-1.5,y-1.5,3,3); spark(x,y,rnd(-18,18),rnd(20,70),.3,r.c,1.8,60);
    if(q>=1){ RK.splice(i,1); r.done(r.x1,r.y1); } }
  for(i=P.length-1;i>=0;i--){ p=P[i];
    if(p.k===1){ p.t+=dt;
      if(p.t<p.morph){ var m=eOut(p.t/p.morph); p.x=p.ox+(p.tx-p.ox)*m; p.y=p.oy+(p.ty-p.oy)*m; b.globalAlpha=1; }
      else if(p.t<p.morph+p.hold){ p.x=p.tx+Math.sin(t*7+p.tw)*.7; p.y=p.ty+Math.cos(t*6+p.tw)*.7; b.globalAlpha=.55+.45*Math.sin(t*11+p.tw*3); }
      else { p.k=0; p.vx=rnd(-30,30); p.vy=rnd(-20,50); p.life=p.max=rnd(.8,1.5); p.g=130; }
    } else { p.life-=dt; if(p.life<=0){ P[i]=P[P.length-1]; P.pop(); continue; }
      p.vx*=(1-1.6*dt); p.vy=p.vy*(1-1.6*dt)+p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; b.globalAlpha=Math.min(1,p.life/p.max*1.6); }
    b.fillStyle=p.c; b.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s); }

  /* front layer: wiped clean every frame */
  f.setTransform(DPR,0,0,DPR,0,0); f.clearRect(0,0,W,H);
  for(i=RINGS.length-1;i>=0;i--){ var g=RINGS[i]; g.life-=dt; g.r+=g.vr*dt; if(g.life<=0){ RINGS.splice(i,1); continue; }
    f.globalAlpha=g.life/g.max; f.strokeStyle=CREAM; f.lineWidth=5; f.beginPath(); f.arc(g.x,g.y,g.r,0,6.283); f.stroke(); }
  f.globalAlpha=1;
  for(i=STARS.length-1;i>=0;i--){ var s=STARS[i]; s.life-=dt; if(s.life<=0){ STARS.splice(i,1); continue; }
    var sp2=1-s.life/s.max; star(f,s.x,s.y,s.r*(.5+.6*eOut(sp2)),s.rot,YEL); }
  /* the GIF frames are moved by the page itself, not painted on a drawing layer */
  for(i=TILES.length-1;i>=0;i--){ var T=TILES[i]; T.t+=dt;
    if(T.t>=T.dur){ T.el.style.opacity=0; TILES.splice(i,1); continue; }
    var sc=T.t<.22?eBack(T.t/.22):(T.dur-T.t<.18?(T.dur-T.t)/.18:1);
    T.el.style.opacity=1; T.el.style.transform='translate('+(T.x-T.w/2).toFixed(1)+'px,'+(T.y-T.h/2).toFixed(1)+'px) rotate('+T.rot+'rad) scale('+sc.toFixed(3)+')'; }
  for(i=WORDS.length-1;i>=0;i--){ var w=WORDS[i]; w.t+=dt; if(w.t>=w.dur){ WORDS.splice(i,1); continue; }
    var ws=w.t<.16?eBack(w.t/.16):1; f.save(); f.translate(w.x,w.y); f.rotate(w.rot); f.scale(ws,ws); f.globalAlpha=Math.min(1,(w.dur-w.t)/.25);
    f.font='400 '+w.size+'px Righteous'; f.textAlign='center'; f.textBaseline='middle';
    if(w.sh){ f.fillStyle=w.sh; f.fillText(w.txt,w.size*.07,w.size*.07); } f.fillStyle=w.c; f.fillText(w.txt,0,0); f.restore(); }
  if(flash>.01){ f.globalAlpha=flash; f.fillStyle=CREAM; f.fillRect(0,0,W,H); f.globalAlpha=1; flash-=flash*9*dt; }
  if(shake>.4){ wrap.style.transform='translate('+rnd(-shake,shake).toFixed(1)+'px,'+rnd(-shake,shake).toFixed(1)+'px)'; shake-=shake*7*dt; } else if(wrap.style.transform){ wrap.style.transform=''; }
  raf=requestAnimationFrame(frame);
}
})();

/* ===================== 69 LINKS (Dec 1 2026) =====================
   Tanner, Nov 30 2026: "if something says 69, we want to celebrate it". A tap on a 69 that STANDS ALONE plays the show.
   The page is not changed in any way: there is no link, no colour, no underline. On every tap this code looks at the
   text under the finger. When the two digits under it are a 69 that stands alone, it starts the show and the tap does
   nothing else. A tap anywhere else in the same row works as before.

   "STANDS ALONE" - n69Alone(text, i):
     counts:          69 cm   C$69   69%   +69   -69   69th   #69   C$69.00 (only zeros after the point: still 69)
     does not count:  169  690           another digit touches it
                      0.69  69.5  1,069   a point or a comma joins it to more digits
                      5-69  2/69  4:69    a dash, a slash or a colon joins it to more digits (phone numbers, dates, times)
                      69.69.69.36         a version number
                      A69                 a letter in front of it (a booking code)
   NEVER, wherever it is:
     - a number in a text box (so a number that a person typed never counts);
     - anything inside a part of the page marked data-no69: the CAD/USD card and the Metric/Freedom card (their
       results too), and the version line on the More tab (five taps there turn admin on);
     - the show itself.
   HOW A TAP IS READ: a phone sends touchstart + touchend, a mouse sends click. A touch is a tap when the finger moved
   less than 10 px and lifted within 0.7 s (so a scroll is not a tap). The 69 must be in the text of the very element
   that was tapped, and the tap must land on the two digits (4 px of slack around them).
   TO SWITCH THE LINKS OFF: delete this block. The show and Home do not need it. */
var n69Alone;
(function(){
var JOIN='.,-/:';   /* the marks that join two numbers into one longer number */
var PAD=4;          /* slack around the two digits, in px */
function dig(c){ return c>='0'&&c<='9'; }
function ltr(c){ return (c>='A'&&c<='Z')||(c>='a'&&c<='z'); }
function joins(c){ return c!==''&&JOIN.indexOf(c)>=0; }

/* does the "69" at position i of the text s stand alone? (the rules are in the comment above) */
n69Alone=function(s,i){
  s=String(s); if(s.substr(i,2)!=='69')return false;
  var p=i>0?s.charAt(i-1):'', pp=i>1?s.charAt(i-2):'', n=s.charAt(i+2), j, q;
  if(dig(p)||ltr(p))return false;                    /* 169, A69 */
  if(joins(p)&&dig(pp))return false;                 /* 0.69  1,069  5-69 */
  if(dig(n))return false;                            /* 690 */
  if(joins(n)&&dig(s.charAt(i+3))){                  /* 69.5  69,000  69-70 ... */
    if(n!=='.')return false;
    j=i+3; while(s.charAt(j)==='0')j++;              /* ... but only zeros after a point is still 69: 69.00 */
    q=s.charAt(j);
    if(dig(q))return false;                          /* 69.05  69.50 */
    if(joins(q)&&dig(s.charAt(j+1)))return false;    /* 69.0.1 */
  }
  return true; };

/* is a stand-alone 69 drawn under the point x,y, in the text of the element el? */
function under(el,x,y){
  if(!el||el.nodeType!==1||!el.closest)return false;
  if(el.closest('[data-no69],input,textarea,select,option,[contenteditable],#n69fx,#n69gate'))return false;
  for(var nd=el.firstChild;nd;nd=nd.nextSibling){
    if(nd.nodeType!==3)continue;                     /* only the element's own text */
    var s=nd.nodeValue, i=s.indexOf('69');
    while(i>=0){
      if(n69Alone(s,i)){
        var r=document.createRange(); r.setStart(nd,i); r.setEnd(nd,i+2);
        var bs=r.getClientRects();                   /* where the two digits are on the screen */
        for(var k=0;k<bs.length;k++){ var b=bs[k]; if(x>=b.left-PAD&&x<=b.right+PAD&&y>=b.top-PAD&&y<=b.bottom+PAD)return true; }
      }
      i=s.indexOf('69',i+1);
    }
  }
  return false; }
function go(){ try{ if(typeof n69Show==='function')n69Show(); }catch(e){} }

var T=null;    /* where and when the finger went down */
var eat=0;     /* until this moment, swallow the click that some phones send after a touch we already used */
document.addEventListener('touchstart',function(e){ try{ var t=e.touches; T=(t&&t.length===1)?{x:t[0].clientX,y:t[0].clientY,at:Date.now()}:null; }catch(err){ T=null; } },{capture:true,passive:true});
document.addEventListener('touchend',function(e){ try{
  var s=T; T=null; if(!s)return;
  var c=e.changedTouches&&e.changedTouches[0]; if(!c)return;
  if(Math.abs(c.clientX-s.x)>10||Math.abs(c.clientY-s.y)>10||Date.now()-s.at>700)return;   /* a scroll or a long press, not a tap */
  if(!under(e.target,c.clientX,c.clientY))return;
  if(e.cancelable)e.preventDefault(); e.stopPropagation();   /* the tap is ours: the row under it does nothing */
  eat=Date.now()+700; go();
}catch(err){} },{capture:true,passive:false});
document.addEventListener('click',function(e){ try{
  var t=e.target;
  if(Date.now()<eat&&!(t&&t.closest&&t.closest('#n69fx'))){ e.preventDefault(); e.stopPropagation(); return; }
  if(!under(t,e.clientX,e.clientY))return;
  e.preventDefault(); e.stopPropagation(); go();
}catch(err){} },true);
})();
