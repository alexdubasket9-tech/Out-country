// DESSINS : tout est en pixel art dessiné par le code.
const PIX = (() => {
const rng=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296));
const R=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x|0,y|0,w|0,h|0)};
const F={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'75557',P:'75744',Q:'75571',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'71747',3:'71717',4:'55711',5:'74717',6:'74757',7:'71111',8:'75757',9:'75717','+':'02720','/':'11244','.':'00002','!':'22202','-':'00700','>':'42124','?':'71202'};
const T=(c,s,x,y,f,k=1)=>{for(const ch of s){const g=F[ch];if(g)for(let r=0;r<5;r++)for(let b=0;b<3;b++)if(+g[r]&4>>b)R(c,x+b*k,y+r*k,k,k,f);x+=4*k}};
const H={
hood:['...oooooo...','..ohhhhhho..','.ohhhhhhhho.','.ohhoooohho.','.ohosssssho.','.ohsessesho.','.ohssssssho.','..ohssssho..'],
hair:['...oooooo...','..ohhhhhho..','.ohhhhhhhho.','.ohhhhhhhho.','.ohhsssshho.','.ohsessesho.','.osssssssso.','..osssssso..'],
helm:['...rrrrrr...','..orrrrrro..','..ohhhhhho..','.ohhhhhhhho.','.ohhhhhhhho.','.ohoehheoho.','.ohhohhohho.','..ohhoohho..'],
alien:['.o........o.','..o......o..','..oooooooo..','.osssssssso.','osseesseesso','osseesseesso','.osssssssso.','..osssssso..'],
snow:['.....ww.....','...oooooo...','..ohhhhhho..','.ohhhhhhhho.','.owwwwwwwwo.','.ossessesso.','.orrrrrrrro.','..orrrrrro..']};
const B=['..occcccco..','.occcccccco.','.occdccdcco.','.osoccccoso.','..occcccco..','..oddddddo..','..odd..ddo..','..ooo..ooo..'];
const Rb=['..occcccco..','.occcccccco.','.occcddccco.','.osoccccoso.','.occcddccco.','.occcddccco.','occcccccccco','oooooooooooo'];
const BL=['............','...oooooo...','..occcccco..','.occcccccco.','.oceeccceco.','.oceeccceco.','.occcccccco.','occcooooccco','occcccccccco','oooooooooooo'];
const S=(c,rows,x,y,p,k=1)=>rows.forEach((r,j)=>[...r].forEach((q,i)=>{const f=p[q];if(f)R(c,x+i*k,y+j*k,k,k,f)}));
const heart=(c,x,y,f)=>{R(c,x,y+1,7,3,f);R(c,x+1,y,2,1,f);R(c,x+4,y,2,1,f);R(c,x+1,y+4,5,1,f);R(c,x+2,y+5,3,1,f);R(c,x+3,y+6,1,1,f);R(c,x+1,y+1,1,1,'#fff')};
const star=(c,x,y,f)=>{R(c,x+3,y,1,7,f);R(c,x,y+2,7,1,f);R(c,x+1,y+3,5,2,f);R(c,x+1,y+5,2,2,f);R(c,x+4,y+5,2,2,f)};
const soul=(c,x,y,f='#8ff3ee')=>{R(c,x+3,y,2,2,f);R(c,x+2,y+2,4,2,f);R(c,x+1,y+4,6,4,f);R(c,x+2,y+8,4,1,f);R(c,x+3,y+5,2,3,'#fff')};
const tree=(c,x,y,a='#1f7a4d',b='#35a865')=>{R(c,x+6,y+15,4,6,'#5a3522');R(c,x+3,y,10,3,a);R(c,x,y+3,16,10,a);R(c,x+2,y+13,12,3,a);R(c,x+3,y+2,7,4,b);R(c,x+2,y+6,5,3,b)};
const col=(c,x,y,h,f='#efe6cf',d='#bfae8c')=>{R(c,x-2,y,13,3,f);R(c,x,y+3,9,h-6,f);R(c,x+2,y+3,1,h-6,d);R(c,x+5,y+3,1,h-6,d);R(c,x+8,y+3,1,h-6,d);R(c,x-2,y+h-3,13,3,f)};
const stars=(c,W,Hh,n,s)=>{const r=rng(s);for(let i=0;i<n;i++)R(c,r()*W,r()*Hh,1,1,i%5?'#8f8be0':'#fff')};
const bio=(c,n,x,y,w,h)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const g=y+h*.66|0,m=x+w/2|0;
 if(n==0){R(c,x,y,w,h,'#6cc7ee');R(c,x,g-6,w,6,'#2f8fc9');R(c,x,g,w,h,'#e3c98a');for(let i=0;i<6;i++)R(c,m-18+i*3,g-22-i,36-i*6,1,'#fff6dd');R(c,m-18,g-21,36,3,'#d4c19a');for(const q of[-16,-4,8])col(c,m+q,g-18,20);R(c,m-20,g+2,40,3,'#fff6dd')}
 if(n==1){R(c,x,y,w,h,'#f59a6b');R(c,x,y,w,h*.3,'#e4707a');[[-26,30,14],[-10,42,13],[5,26,12],[18,36,14]].forEach(([q,k,z],i)=>{R(c,m+q,g-k+4,z,k,i&1?'#33406e':'#46558c');for(let a=0;a<k-6;a+=5)for(let b=2;b<z-3;b+=4)R(c,m+q+b,g-k+7+a,2,2,(a+b+i)%3?'#ffd84a':'#28325a')});R(c,x,g+4,w,h,'#4b4b5e');for(let q=0;q<w;q+=10)R(c,x+q,g+10,5,1,'#fff')}
 if(n==2){R(c,x,y,w,h,'#2b1050');stars(c,300,g,60,9);R(c,m+4,y+5,16,14,'#f08a3c');R(c,m+2,y+8,20,8,'#f08a3c');R(c,m-3,y+11,30,2,'#ffd8a0');R(c,x,g,w,h,'#c2408f');for(const[q,k]of[[-22,16],[-8,10],[14,20]]){R(c,m+q+3,g-k,3,k+3,'#6bd6e3');R(c,m+q-1,g-k-4,11,5,'#8fe36b');R(c,m+q+1,g-k-6,7,2,'#8fe36b');R(c,m+q+1,g-k-3,2,2,'#fff')}R(c,m-14,g+6,12,3,'#8a2768');R(c,m+8,g+9,9,2,'#8a2768')}
 if(n==3){R(c,x,y,w,h,'#9db4cc');[[-24,28,13],[-6,38,14],[14,22,12]].forEach(([q,k,z])=>{R(c,m+q,g-k+4,z,k,'#56687e');R(c,m+q,g-k+4,z/2,2,'#fff');R(c,m+q+z/2,g-k+9,z/2+1,2,'#fff');R(c,m+q+z/2,g-k,z,9,'#9db4cc');for(let a=8;a<k-4;a+=6)R(c,m+q+3,g-k+8+a,3,3,'#2c3848')});R(c,x,g+2,w,h,'#f3f8ff');R(c,m-20,g+7,16,2,'#c4d6ea');R(c,m+6,g+5,14,2,'#c4d6ea');const r=rng(4);for(let i=0;i<w*h/60;i++)R(c,x+r()*w,y+r()*h,1,1,'#fff')}
 c.restore()};

// ---------- personnages ----------
const mk=(w,h,f)=>{const v=document.createElement('canvas');v.width=w;v.height=h;f(v.getContext('2d'));return v};
const memo={};
const cache=(k,f)=>memo[k]||(memo[k]=f());
const HERO={cle:'hero',robe:true,tete:'hood',arme:'faux',p:{h:'#5b3fc4',c:'#4a31a8',d:'#ff4f8b',s:'#f6c9a0'}};
// Pendant une attaque, la petite faux quitte sa main : la grande faux spectrale prend le relais.
const HERO_FRAPPE={...HERO,cle:'heroF',arme:''};
const frameRows=(tete,robe,dir,fr)=>{
  let hd=H[tete].slice(), bd=(robe?Rb:B).slice();
  if(dir==='u')hd=hd.map((r,j)=>j>1&&j<7?r.replace(/[se]/g,'h'):r);
  if(dir==='r')hd=hd.map(r=>r.includes('e')&&tete!=='helm'?r.replace('sessesh','ssesesh').replace('sesse','ssese'):r);
  if(fr&&!robe){bd[6]=fr==1?'..odd..oo...':'...oo..ddo..';bd[7]=fr==1?'..ooo.......':'.......ooo..'}
  if(fr&&robe){bd[7]=fr==1?'.ooooooooooo':'ooooooooooo.'}
  return [...hd,...bd];
};
const weapon=(c,a)=>{const o='#17133a';
  if(a==='faux'){R(c,17,3,1,17,'#8a5a3c');R(c,13,2,5,1,'#e8eefc');R(c,12,3,3,1,'#e8eefc');R(c,12,4,1,1,'#aab4d4')}
  if(a==='lance'){R(c,17,3,1,17,'#8a5a3c');R(c,16,2,3,2,'#e8eefc');R(c,17,1,1,1,'#e8eefc');R(c,2,12,5,6,'#e5484d');R(c,3,13,3,4,'#ffd84a')}
  if(a==='arc'){R(c,16,8,1,1,'#8a5a3c');R(c,17,9,1,8,'#8a5a3c');R(c,16,17,1,1,'#8a5a3c');R(c,15,8,1,10,'#fff')}
  if(a==='baton'){R(c,17,5,1,15,'#8a5a3c');R(c,16,4,2,2,'#ffd84a')}
  if(a==='dague'){R(c,16,13,1,3,'#8a5a3c');R(c,16,9,1,4,'#e8eefc')}
  if(a==='lyre'){R(c,14,10,1,6,'#ffd84a');R(c,18,10,1,6,'#ffd84a');R(c,14,16,5,1,'#ffd84a');R(c,16,11,1,5,'#fff')}
  if(a==='marteau'){R(c,17,6,1,13,'#8a5a3c');R(c,14,4,6,4,o);R(c,15,5,4,2,'#aab4d4')}
  if(a==='orbe'){R(c,15,9,4,4,'#8ff3ee');R(c,16,10,1,1,'#fff');R(c,16,8,2,1,'#8ff3ee');R(c,16,13,2,1,'#8ff3ee')}
};
// Toile de 20 x 22, pieds vers (10, 20).
const person=(d,key,dir,fr,aura)=>cache(['p',key,dir,fr,aura].join(),()=>mk(20,22,c=>{
  const base=dir==='l'?'r':dir;
  if(dir==='l'){c.translate(20,0);c.scale(-1,1)}
  const draw=(q)=>{S(q,frameRows(d.tete,d.robe,base,fr),4,4,{o:'#17133a',e:'#17133a',...d.p})};
  if(aura){const t=mk(20,22,draw);const x=t.getContext('2d');x.globalCompositeOperation='source-in';R(x,0,0,20,22,aura);
    for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(t,i,j)}
  if(base==='u'){weapon(c,d.arme);draw(c)}else{draw(c);weapon(c,d.arme)}
}));
// Le Réveil : 0 = il lève les mains, 1 = à genoux, la main posée au sol. Toile de 28 x 26, pieds en (14, 23).
const rite=(q,flip)=>cache(['rite',q,!!flip].join(),()=>mk(28,26,c=>{if(flip){c.translate(28,0);c.scale(-1,1)}
  const p={o:'#17133a',e:q?'#8ff3ee':'#17133a',...HERO.p};
  R(c,4,4,1,19,'#8a5a3c');R(c,0,3,5,1,'#e8eefc');R(c,-1,4,3,1,'#e8eefc');
  if(!q){S(c,[...H.hood,...Rb],8,6,p);for(const x of[6,20]){R(c,x-1,5,4,10,p.o);R(c,x,6,2,8,p.c);R(c,x,4,2,3,p.s)}R(c,11,0,6,5,'#5fe0d8');R(c,12,1,4,3,'#fff');return}
  const bas=['..occcccco....','.occcccccco...','.occdccdccco..','occccccccccco.','occccccccccccco','ooooooooooooooo'];
  S(c,bas,6,18,p);S(c,H.hood,9,11,p);
  R(c,18,17,5,4,p.o);R(c,18,18,4,2,p.c);R(c,21,19,4,4,p.o);R(c,21,20,2,2,p.c);R(c,22,21,3,2,p.s)}));
// Main de squelette qui sort de terre.
const MAIN=['w.w.w','w.w.w','wwwww','.www.','.www.','..w..','..w..','..w..'];
const mainOs=(c,x,y,h)=>S(c,MAIN.slice(0,h),x-2,y-h,{w:'#dffcff'});
const white=(img,k,col='#fff')=>cache('w'+k+col,()=>mk(img.width,img.height,c=>{c.drawImage(img,0,0);c.globalCompositeOperation='source-in';R(c,0,0,99,99,col)}));

// Rotation au pixel près (aucun flou) autour du point (px, py). L'image tournée est centrée dans une toile de 72 x 72.
const TOURS=48;
const rot=(key,img,px,py,angle,flip)=>{const n=((Math.round(angle/6.2832*TOURS)%TOURS)+TOURS)%TOURS;
  return cache(['rot',key,n,!!flip].join(),()=>mk(72,72,c=>{const w=img.width,h=img.height,src=img.getContext('2d').getImageData(0,0,w,h).data,out=c.createImageData(72,72),a=n/TOURS*6.2832,co=Math.cos(a),si=Math.sin(a);
    for(let y=0;y<72;y++)for(let x=0;x<72;x++){const dx=x-36,dy=y-36,u=Math.round(co*dx+si*dy+px),v=Math.round((flip?-1:1)*(co*dy-si*dx)+py);if(u<0||v<0||u>=w||v>=h)continue;const i=(u+v*w)*4,j=(x+y*72)*4;for(let k=0;k<4;k++)out.data[j+k]=src[i+k]}
    c.putImageData(out,0,0)}))};
// Entoure un dessin d'un contour sombre d'un pixel.
const cerne=(w,h,o,f)=>mk(w,h,c=>{const t=mk(w,h,f),n=mk(w,h,q=>{q.drawImage(t,0,0);q.globalCompositeOperation='source-in';R(q,0,0,w,h,o)});for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(n,i,j);c.drawImage(t,0,0)});

// La grande faux : manche le long de l'axe x, lame qui part vers le bas. Main du héros en (2, 6).
const FAUX=cerne(32,24,'#17133a',c=>{R(c,3,5,22,2,'#8a5a3c');R(c,3,5,22,1,'#b98a6a');R(c,8,5,2,2,'#ffd84a');R(c,21,4,3,4,'#5b3fc4');
  for(let y=4;y<22;y++)for(let x=5;x<31;x++){const e=Math.hypot(x-15,y-6),i=Math.hypot(x-11.5,y-4.5);if(e<=14&&i>13)R(c,x,y,1,1,e>12.6?'#fff':i<14?'#8f7ff0':'#dfe6ff')}});
const faux=(angle,flip)=>rot('faux',FAUX,2,6,angle,flip);
// La hache du Minotaure. Main en (3, 9).
const HACHE=cerne(36,19,'#1a0a10',c=>{R(c,2,8,30,2,'#8a5a3c');R(c,2,8,30,1,'#b98a6a');R(c,25,5,5,9,'#8fa0c4');for(const m of[0,1])for(let i=0;i<5;i++)R(c,24-i/2,m?13-0+i*.8:5-i*.8,7+i,1,i>3?'#fff':'#cfd8ee')});
const hache=(angle,flip)=>rot('hache',HACHE,3,9,angle,flip);

// ---------- ennemis de la Grèce antique ----------
// Toile de 36 x 36, pieds en (18, 32), tournés vers la droite.
// pose : 0 et 1 = marche, 2 = prépare son coup, 3 = frappe.
const miroir=r=>r.map(q=>[...q].reverse().join(''));
const SPA={tete:['...rrrrr....','..rroooooo..','.rrobbbbbbo.','.robbbbbbbo.','.robbwwwwwo.','.robbwewweo.','..obbwwwwwo.','...oowowoo..'],
  corps:['...owwwwo...','..owoooowo..','..owwwwwwo..','..owoooowo..','...owwwwo...','..orrrrrro..'],
  jambes:[['...owoowo...','...owoowo...','..owwoowwo..'],['..owo..owo..','.owo....owo.','.owwo...owwo']]};
const SAT={tete:['.kk....kk...','.kkoooookk..','..ommmmmmo..','.osmmssmmso.','..ossesseo..','..ossssnso..','...obbbbo...','....obbo....'],
  corps:['..osssssso..','.osossssoso.','.osossssoso.','..ommmmmmo..'],
  jambes:[['..ommmmmmo..','..ommoommo..','...omoomo...','..okko.okko.'],['..ommmmmmo..','.ommo..ommo.','.omo....omo.','okko....okko']]};
const HAR={tete:['...oooooo...','..ohhhhhho..','.ohhhhssso..','.ohhhseseo..','.ohhsssssyy.','.ohhosssoo..'],
  corps:['..ohcccco...','.o.ocdcdco..','...occcccoo.','...ocdcdco..','....occco...','....oyoyo...','...yy.yy....'],
  aile:['oo........','owoo......','owwwoo....','odwwwwoo..','.odwwwwwo.','.oodwwwwwo','...oodwwwo','.....ooooo']};
const CEN={cheval:['.oo..ooooooooo....','ommoobbbbbbbbboo..','ommobbbbbbbbbbbbo.','ommobbbbbbbbbbbbo.','omo.obbbbbbbbbbbo.','.o..obbbooooobbbo.'],
  pattes:[['....obo.obo.oboobo','....obo.obo.oboobo','....oko.oko.okooko'],['...obo..oboobo.obo','..obo..obo.obo..obo','..oko..oko.oko..oko']],
  homme:['..ooooo..','.ohhhhho.','.ohhssso.','.ohseseo.','.ohsssso.','..ohhho..','.osssssso','osssssso.','.osssss..','.osssss..']};
const GOR={cheveux:[['.g..g..g..g.','..g.gggg.g..','.gggggggggg.'],['g..g....g..g','.g.gggggg.g.','.gggggggggg.'],['g.g.g..g.g.g','g.g.gggg.g.g','.gggggggggg.']],
  tete:['g.gssssssg.g','..gseesees..','.ggsseessgg.','...sssess...'],
  corps:['..oocccoo...','.occcccccco.','.socddddcos.','..occcccco..'],
  queue:['..ottuutto..','.ottuuuutto.','otttttttttoo','ottuuuuuuttt','.ooooooooooo']};
const CYC={tete:['...ooooooo...','..osssssssoo.','.osssssssssso','.ossswwwwwsso','.osswwweewsso','.osswwweewsso','.ossswwwwwsso','.ossssssssso.','.ossoooooosso','.osswoowoosso','..ossssssso..'],
  corps:['..ooosssssssoo..','.osssssssssssso.','osssssssssssssso','ossosssssssososo','ossosssssssososo','osso.ossssso.oso','.oo.ommmmmmmo.o.','....ommlmmlmo...','....ommmmmmmo...'],
  jambes:[['....osso.osso...','....osso.osso...','...ossso.ossso..'],['...osso...osso..','..osso.....osso.','..ossso....ossso']]};
const JAR=['...occcco...','...occcco...','.oooccccooo.','.o.occcco.o.','.oocccccc oo.'.replace(' ',''),'.occccccccc.','ohhhhhhhhhho','occeeccceeco','occeHccceHco','ohhhhhhhhhho','.occcccccco.','..occcccco..','...occcco...','..oooooooo..'];
const GUEULE=[['..oo........','.obbo.......','.obbbooo....','obbblllboo..','obbbeelbbbo.','obbbbbbbbbno','obbbbbbbbboo','.obbbowowoo.','..obbbbbo...','...ooooo....'],
  ['..oo........','.obbo.oooo..','.obbbblllbo.','obbbbeelbbno','obbbbbbbbboo','obbbbowowo..','obbborrrr...','.obbbrrwow..','..obbbbbbbo.','...ooooooo..']];
const ENN={
  spartoi:(c,q)=>{const p={o:'#241a2e',r:'#e5484d',b:'#d99a3c',w:'#f4eeda',e:'#e5484d'},x=[12,12,10,14][q],y=q==1?14:15;
    if(q==2){R(c,8,6,2,2,'#8a5a3c');for(let i=0;i<9;i++)R(c,9-i*.4,7-i*.0+i*-.7,2,2,'#e8eefc');R(c,9,8,3,6,'#f4eeda')}
    S(c,SPA.jambes[q&1],12,29,p);S(c,SPA.corps,x,y+8,p);S(c,SPA.tete,x,y,p);
    if(q<2){R(c,x+11,y+3,2,8,'#e8eefc');R(c,x+10,y+11,4,1,'#8a5a3c');R(c,x+11,y+12,2,2,'#8a5a3c')}
    if(q==3){R(c,x+9,y+9,5,2,'#f4eeda');R(c,x+13,y+8,1,4,'#8a5a3c');R(c,x+14,y+9,8,2,'#e8eefc');R(c,x+14,y+9,8,1,'#fff')}
    R(c,x-1,y+8,6,7,p.o);R(c,x-2,y+9,8,5,p.o);R(c,x-1,y+9,6,5,p.b);R(c,x,y+10,4,3,p.r);R(c,x+1,y+11,2,1,'#ffd84a')},
  satyre:(c,q)=>{const p={o:'#2a1410',k:'#e8dcc0',m:'#8a4f2c',s:'#d99a6c',e:'#17133a',b:'#5a2f18',n:'#b5542a'};const[tx,ty,cx,cy]=[[12,16,12,24],[12,15,12,23],[9,15,11,24],[18,20,15,24]][q];
    S(c,SAT.jambes[q&1],12,28,p);S(c,SAT.corps,cx,cy,p);S(c,SAT.tete,tx,ty,p)},
  harpie:(c,q)=>{const p={o:'#1d1436',h:'#7b2d8e',s:'#e8c6b0',e:'#e5484d',c:'#4f7fb0',d:'#8fc4e8',w:'#5f9ad0',y:'#ffd84a'},haut=q==0||q==2,ar=haut?HAR.aile:[...HAR.aile].reverse(),y=q==3?14:12,ay=haut?y-1:y+6;
    const rp={...p,d:'#37598a'};S(c,ar,3,ay,rp);S(c,miroir(ar),23,ay,rp);S(c,HAR.corps,12,y+6,p);S(c,HAR.tete,12+(q==3?2:0),y,p);
    if(q==3){for(const x of[14,19,24]){R(c,x,y+12,2,4,p.y);R(c,x+1,y+15,2,2,'#fff')}}},
  centaure:(c,q)=>{const p={o:'#24140e',b:'#a5673c',m:'#3a2216',k:'#33334a',s:'#e0a878',h:'#5a3522',e:'#17133a'},dy=q==1?-1:0;
    S(c,CEN.pattes[q&1],6,29,p);S(c,CEN.cheval,6,23+dy,p);const x=q==2?16:17,y=14+dy;S(c,CEN.homme,x,y,p);
    const bx=q==3?29:27;for(const[i,j]of[[0,0],[1,1],[2,2],[2,3],[2,4],[2,5],[2,6],[2,7],[1,8],[0,9]])R(c,bx+i,y+3+j,1,1,'#ffd84a');
    if(q==2){for(let i=0;i<5;i++){R(c,bx-i,y+3+i,1,1,'#fff');R(c,bx-i,y+12-i,1,1,'#fff')}R(c,bx-5,y+7,11,1,'#fff');R(c,bx+5,y+6,2,3,'#e8eefc')}else R(c,bx,y+4,1,8,'#fff');
    R(c,x+7,y+7,bx-x-6,2,p.s)},
  gorgone:(c,q)=>{const p={o:'#17133a',g:'#4fae3c',s:'#b9e08a',e:q==2?'#ffd84a':q==3?'#fff':'#e5484d',c:'#a3234f',d:'#ffd84a',t:'#3f9a5f',u:'#c6e88a'},y=q==2?12:q==3?14:q==1?14:13;
    R(c,13,y+9,9,28-y-7,p.o);R(c,14,y+9,7,28-y-7,p.t);R(c,16,y+11,3,28-y-10,p.u);S(c,GOR.queue,q==1?13:12,28,p);S(c,GOR.corps,12,y+7+(q==2?1:0),p);S(c,[...GOR.cheveux[q==3?2:q],...GOR.tete],12,y,p);
    if(q>1){R(c,10,y+5,2,5,p.s);R(c,24,y+5,2,5,p.s);R(c,11,y+9,3,2,p.s);R(c,22,y+9,3,2,p.s)}},
  cyclope:(c,q)=>{const p={o:'#1c1426',s:'#c98a72',w:'#fff',e:'#2673b8',m:'#6b4a2e',l:'#c9a865'},x=[10,10,8,12][q],y=q==1?8:q==3?11:9;
    const club=(a,b,w,h)=>{R(c,a-1,b-1,w+2,h+2,p.o);R(c,a,b,w,h,'#8a5a3c');R(c,a+1,b+1,1,Math.max(1,h-3),'#b98a6a');R(c,a+w-2,b+h/2,1,1,'#e8eefc')};
    if(q==2){club(1,1,6,12);R(c,4,13,3,9,p.o);R(c,5,13,1,8,'#8a5a3c')}
    S(c,CYC.jambes[q&1],10,29,p);S(c,CYC.corps,x-1,y+11,p);S(c,CYC.tete,x+1,y,p);
    if(q<2){club(x+14,y+3,5,11);R(c,x+15,y+14,3,6,'#8a5a3c');R(c,x+13,y+16,4,3,p.s)}
    if(q==3){R(c,x+12,y+15,6,3,p.s);club(x+16,y+14,8,6)}},
  jarre:(c,q)=>{const p={o:'#3a1608',c:'#d9702e',h:'#2b1408',e:q>1?'#ff5ad0':'#ffd84a',H:'#fff'},x=[12,12,11,14][q],y=q==1?17:q==2?18:18;
    if(q>1){for(const[a,b,w,h]of q==2?[[3,-5,6,6],[2,-3,3,3],[8,-7,2,2]]:[[2,-8,8,9],[7,-12,7,7],[12,-9,5,5],[0,-6,3,4]])R(c,x+a,y+b,w,h,'#7b2d8e');for(const[a,b,w,h]of q==2?[[5,-4,2,2]]:[[4,-7,4,5],[9,-10,3,3]])R(c,x+a,y+b,w,h,'#d58af2');if(q==3){R(c,x+9,y-10,1,2,'#fff');R(c,x+12,y-10,1,2,'#fff')}}
    S(c,JAR,x,y,p);for(let i=0;i<10;i+=3){R(c,x+1+i,y+6,2,1,'#ffd84a');R(c,x+1+i,y+9,2,1,'#ffd84a')}
    const ly=q<2?y-2:q==2?y-9:y-11,lx=q==3?x-4:x+2;R(c,lx,ly,8,3,p.o);R(c,lx+1,ly,6,2,'#f08a3c');R(c,lx+3,ly-1,2,1,p.o)},
  cerbere:(c,q)=>{const p={o:'#0e0a18',b:'#4a3a5e',l:'#7a6796',e:'#ffd84a',n:'#e5484d',w:'#fff',r:'#e5484d'},x=[0,0,-1,1][q],y=q==1?17:18,k=[0,1,2,1][q];
    for(const[a,b]of q&1?[[4,-1],[9,1],[15,-1],[20,1]]:[[5,0],[9,0],[16,0],[20,0]]){R(c,x+a-1+b,y+8,5,7,p.o);R(c,x+a+b,y+8,3,6,p.b);R(c,x+a+b+1,y+13,3,1,'#fff')}
    R(c,x+4,y+2,20,9,p.o);R(c,x+6,y+1,17,11,p.o);R(c,x+5,y+3,18,7,p.b);R(c,x+7,y+2,16,2,p.l);R(c,x+9,y+10,5,1,p.o);
    R(c,x+2,y-1-k,3,6+k,p.o);R(c,x,y-4-k,4,4,p.o);R(c,x+3,y-1-k,1,5+k,'#4fae3c');R(c,x+1,y-3-k,2,2,'#4fae3c');R(c,x+1,y-3-k,1,1,'#ffd84a');
    const h=GUEULE[q==3?1:0],hx=x+19;R(c,x+14,y-3,9,8,p.o);R(c,x+15,y-3,7,8,p.b);R(c,x+15,y+1,8,2,'#e5484d');R(c,x+17,y+1,1,2,p.e);R(c,x+20,y+1,1,2,p.e);
    S(c,h,hx-8,y-11+(q==2?-1:0),p);S(c,h,hx+(q==3?3:2),y-6,p);S(c,h,hx-3+(q==3?2:0),y+3,p)},
};
const enemy=(t,q,flip)=>cache(['e',t,q,!!flip].join(),()=>mk(36,36,c=>{if(flip){c.translate(36,0);c.scale(-1,1)}ENN[t](c,q)}));
// Le Minotaure, sans sa hache (elle bouge à part). tete = de combien il baisse la tête pour charger.
const boss=(fr,rage,tete=0)=>cache(['boss',fr,rage,tete].join(),()=>mk(40,44,c=>{const o='#1a0a10',b=rage?'#a8341f':'#7a4526',l=rage?'#d9572f':'#a5673c';
  const y=fr?1:0,h=y+tete;
  R(c,11,28,7,9-y,o);R(c,22,28,7,8+y,o);R(c,12,28,5,6,b);R(c,23,28,5,6,b);
  R(c,7,15+y,26,16,o);R(c,8,16+y,24,14,b);R(c,11,17+y,8,5,l);R(c,21,17+y,8,5,l);R(c,8,26+y,24,4,'#f2ead2');R(c,18,26+y,4,4,'#ffd84a');
  R(c,3,16+y,6,13,o);R(c,4,17+y,4,11,l);R(c,31,16+y,6,13,o);R(c,32,17+y,4,11,l);
  R(c,12,4+h,16,14,o);R(c,13,5+h,14,12,b);R(c,15,11+h,10,7,o);R(c,16,12+h,8,5,l);R(c,17,14+h,2,1,o);R(c,21,14+h,2,1,o);R(c,19,16+h,2,2,'#ffd84a');
  R(c,15,8+h,3,2,'#fff');R(c,22,8+h,3,2,'#fff');R(c,16,8+h,2,2,'#e5484d');R(c,22,8+h,2,2,'#e5484d');
  for(const m of[0,1]){const X=(x,w)=>m?40-x-w:x;R(c,X(6,7),5+h,7,4,o);R(c,X(6,6),5+h,6,3,'#fff6dd');R(c,X(4,4),0+h,4,7,o);R(c,X(5,2),1+h,2,6,'#fff6dd')}
}));

// ---------- maisons du village (48 x 62, collision sur les 48 px du bas) ----------
const house=(m)=>cache('h'+m.id,()=>mk(60,66,c=>{const o='#17133a';
  R(c,6,30,48,35,o);R(c,7,30,46,34,m.mur);R(c,7,30,46,4,'#0003');for(let y=38;y<64;y+=6)R(c,7,y,46,1,'#0001');
  R(c,22,45,16,20,o);R(c,24,47,12,18,m.id==='garage'?'#aab4d4':'#6b3a22');if(m.id==='garage')for(let y=50;y<64;y+=4)R(c,24,y,12,1,'#56607a');else R(c,33,56,2,2,'#ffd84a');
  for(const x of[10,41]){R(c,x-1,42,11,11,o);R(c,x,43,9,9,'#ffe88a');R(c,x+4,43,1,9,o);R(c,x,47,9,1,o);R(c,x-2,53,13,2,m.toit)}
  for(let i=0;i<22;i++){const e=i<4?4-i:0;R(c,e,34-i,60-e*2,1,o);R(c,e+1,34-i,58-e*2,1,m.toit);if(i%5==4)R(c,e+1,34-i,58-e*2,1,'#0004')}
  R(c,3,11,54,2,o);for(let y=14;y<32;y+=5)for(let x=(y%2)*6+5;x<55;x+=11)R(c,x,y,1,4,'#0003');
  if(m.id==='chezmoi'){R(c,42,2,8,12,o);R(c,43,3,6,10,'#b98a6a');heart(c,27,20,'#ffd84a')}
  if(m.id==='defunts'){soul(c,26,17,'#8ff3ee')}
  if(m.id==='salle'){R(c,21,22,18,2,'#fff');R(c,22,19,3,8,'#fff');R(c,35,19,3,8,'#fff')}
  if(m.id==='garage'){R(c,24,21,9,3,'#ffd84a');R(c,33,18,3,9,'#ffd84a');R(c,35,21,2,3,m.toit)}
}));

// ---------- cases ----------
const grass=(c,x,y,n)=>{R(c,x,y,16,16,'#58b368');if(n%3==0){R(c,x+3,y+5,1,2,'#3f9a5f');R(c,x+5,y+4,1,3,'#3f9a5f')}if(n%4==1){R(c,x+10,y+11,1,2,'#3f9a5f');R(c,x+12,y+10,1,3,'#3f9a5f')}};
const PATH='#ecd49a';
const vtile={
  '.':()=>{},H:()=>{},
  ',':(c,x,y)=>{for(const[a,b,f]of[[3,4,'#ff7fb0'],[10,8,'#fff'],[5,11,'#ffd84a']]){R(c,x+a,y+b,3,1,f);R(c,x+a+1,y+b-1,1,3,f)}},
  '=':(c,x,y,n)=>{R(c,x,y,16,16,PATH);if(n%3==0)R(c,x+4,y+6,2,1,'#c9a865');if(n%3==1)R(c,x+10,y+11,2,1,'#c9a865')},
  '~':(c,x,y,n)=>{R(c,x,y,16,16,'#3f9fd8');if(n%2)R(c,x+3,y+5,6,1,'#9fdcf5');else R(c,x+7,y+11,5,1,'#9fdcf5')},
  R:(c,x,y,n,tx,ty)=>{R(c,x,y,16,16,'#56586e');if(ty==17){R(c,x,y,16,3,'#c4c6d4');if(tx%2)R(c,x+2,y+14,12,2,'#fff')}},
  T:(c,x,y)=>{R(c,x+2,y+13,12,3,'#3f9a5f')},
  L:()=>{},B:()=>{},M:()=>{},S:()=>{},
};
vtile.D=vtile['='];
const prop={
  T:(c,x,y)=>tree(c,x,y-7),
  L:(c,x,y)=>{R(c,x+7,y-10,2,25,'#33334a');R(c,x+4,y-14,8,5,'#17133a');R(c,x+5,y-13,6,3,'#ffe88a');R(c,x+5,y+14,6,2,'#33334a')},
  B:(c,x,y)=>{R(c,x+1,y+4,14,3,'#a5673c');R(c,x,y+8,16,3,'#c4844f');R(c,x+2,y+11,2,4,'#33334a');R(c,x+12,y+11,2,4,'#33334a')},
  M:(c,x,y)=>{R(c,x+7,y+7,2,8,'#33334a');R(c,x+3,y,10,8,'#17133a');R(c,x+4,y+1,8,6,'#ffd84a');R(c,x+5,y+3,5,1,'#17133a')},
  S:(c,x,y)=>{R(c,x+7,y-6,2,21,'#33334a');R(c,x+2,y-12,12,9,'#17133a');R(c,x+3,y-11,10,7,'#2673b8');R(c,x+5,y-9,6,3,'#fff')},
};
const itile={
  '.':(c,x,y)=>{R(c,x,y,16,16,'#b98352');R(c,x,y+7,16,1,'#9c6a3e');R(c,x,y+15,16,1,'#9c6a3e');R(c,x+(y/16%2?4:11),y,1,7,'#9c6a3e')},
  '#':(c,x,y,n,tx,ty)=>{R(c,x,y,16,16,ty<2&&tx>0&&tx<9?'#8fb7c9':'#2b2547');if(ty==1&&tx>0&&tx<9){R(c,x,y+13,16,3,'#f2ead2');R(c,x,y+12,16,1,'#5f8698')}},
};
const drawInterior=c=>{
  // fenêtre, cadre, lit, bureau, tapis, plante
  R(c,62,5,36,22,'#f2ead2');R(c,65,8,30,16,'#17153f');R(c,79,8,2,16,'#f2ead2');R(c,86,10,5,5,'#fff6c9');R(c,69,12,1,1,'#fff');R(c,74,18,1,1,'#fff');
  R(c,112,8,14,12,'#8a5a3c');R(c,114,10,10,8,'#fff6dd');heart(c,116,11,'#d93b72');
  R(c,16,26,32,54,'#5a3522');R(c,18,30,28,48,'#fff');R(c,21,33,22,10,'#dfe6ff');R(c,18,46,28,32,'#d93b72');R(c,18,46,28,4,'#ff9dbd');heart(c,28,58,'#ffd84a');
  R(c,112,34,32,18,'#8a5a3c');R(c,112,52,32,12,'#5a3522');R(c,122,30,14,10,'#33334a');R(c,123,31,12,8,'#17133a');R(c,120,41,18,3,'#aab4d4');
  R(c,64,64,32,32,'#28a88f');R(c,67,67,26,26,'#ffd84a');R(c,69,69,22,22,'#28a88f');
  R(c,132,88,8,7,'#c4602e');R(c,129,78,14,10,'#35a865');R(c,133,74,6,5,'#35a865')};
const dtile={
  floor:(c,x,y,n)=>{R(c,x,y,16,16,'#d9c290');R(c,x,y+15,16,1,'#bfa570');R(c,x+15,y,1,16,'#bfa570');if(n%7==0){R(c,x+4,y+5,4,1,'#bfa570');R(c,x+7,y+6,1,3,'#bfa570')}if(n%11==3)R(c,x+9,y+10,3,2,'#7fae5a')},
  arena:(c,x,y,n,tx,ty)=>{R(c,x,y,16,16,(tx+ty)%2?'#e9dcc4':'#c9785a');R(c,x,y+15,16,1,'#0002')},
  top:(c,x,y)=>{R(c,x,y,16,16,'#2b2350')},
  face:(c,x,y)=>{R(c,x,y,16,16,'#8a78a8');R(c,x,y,16,3,'#cbbde0');R(c,x,y+8,16,1,'#5f4f80');R(c,x+7,y+3,1,5,'#5f4f80');R(c,x+3,y+9,1,5,'#5f4f80');R(c,x+12,y+9,1,5,'#5f4f80');R(c,x,y+14,16,2,'#4a3c68')},
  gate:(c,x,y)=>{R(c,x,y,16,16,'#17133a');for(let i=1;i<16;i+=5){R(c,x+i,y,3,16,'#8ff3ee');R(c,x+i,y,1,16,'#fff')}},
};
const pillar=(c,x,y)=>{R(c,x+1,y+12,14,4,'#0003');col(c,x+3,y-9,24)};
const grave=(c,x,y,done)=>{R(c,x+1,y+13,14,3,'#0003');R(c,x+2,y-1,12,15,'#17133a');R(c,x+3,y,10,13,done?'#8b8799':'#e9e4f5');R(c,x+5,y+3,6,1,'#17133a');R(c,x+7,y+2,2,6,done?'#5f5a70':'#5b3fc4');R(c,x+3,y+11,10,2,'#7fae5a');};
const chest=(c,x,y,open)=>{R(c,x+1,y+3,14,12,'#17133a');R(c,x+2,y+4,12,5,open?'#17133a':'#c4844f');R(c,x+2,y+9,12,5,'#a5673c');R(c,x+7,y+7,2,4,'#ffd84a');if(open)R(c,x+2,y+1,12,3,'#c4844f')};
// Les dessins des boutons, 18 x 18, cernés automatiquement d'un trait sombre.
const ICONES={
faux:['....wwwwwww.....','..wwwwwwwwwww...','.wwwllllllwwwb..','.wll.......wbb..','ww.........bb...','w.........bb....','.........bb.....','........bb......','.....b.bb.......','......bbb.......','......bb........','.....bb.........','....bb..........','...bb...........','..bb............','..b.............'],
bulle:['................','..wwwwwwwwwwww..','.wwwwwwwwwwwwww.','.wwwwwwwwwwwwww.','.wwkkwwkkwwkkww.','.wwkkwwkkwwkkww.','.wwwwwwwwwwwwww.','.wwwwwwwwwwwwww.','..wwwwwwwwwwww..','....wwww........','...www..........','...w............'],
main:['....ccccccc.....','....ccccccc.....','....sssssss.....','...sssssssss....','..sssssssssss...','.sssssssssssss..','.ssssssssssssss.','.s.sssssssssdss.','.s.ssdssdssd.ss.','...ss.ss.ss..s..','...ss.ss.ss.....','...ss.ss.ss.....','................','......yyy.......','.....yywyy......','......yyy.......'],
chaussure:['......rr........','.....rrrr...r...','ll...rrrrrrrr...','.....rrrrrrwr...','.....rrrrrwrrr..','lll..rrrrwrrwr..','.....rrrrrrwrrr.','.....wwrrrrrrrrr','ll...wwwrrrrrwww','.....rrrrrrrwwww','.....wwwwwwwwwww','.lll.wwwwwwwwwww','......www..wwww.']};
const icone=n=>n=='rite'?rite(1):cache('icone,'+n,()=>mk(18,18,c=>{const p={w:'#fff',l:'#c3cdf2',b:'#a5673c',k:'#17133a',s:'#f0c096',d:'#b87a52',c:'#5b3fc4',y:'#ffd84a',r:'#4db0f5'},I=ICONES[n];
 for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])S(c,I.map(q=>q.replace(/[^.]/g,'k')),1+i,1+j,p);S(c,I,1,1,p)}));
const bed=(c,x,y)=>{R(c,x,y,16,16,'#17133a');R(c,x+1,y+1,14,14,'#fff');R(c,x+3,y+2,10,4,'#dfe6ff');R(c,x+1,y+8,14,7,'#d93b72')};
return {icone,R,T,F,heart,star,soul,tree,bio,stars,mk,person,HERO,HERO_FRAPPE,white,enemy,boss,faux,hache,rite,mainOs,house,grass,vtile,prop,itile,drawInterior,dtile,pillar,grave,chest,bed,rng};
})();
