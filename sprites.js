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
const HERO={tete:'hood',arme:'faux',p:{h:'#5b3fc4',c:'#4a31a8',d:'#ff4f8b',s:'#f6c9a0'}};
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
  const draw=(q)=>{S(q,frameRows(d.tete,d===HERO,base,fr),4,4,{o:'#17133a',e:'#17133a',...d.p})};
  if(aura){const t=mk(20,22,draw);const x=t.getContext('2d');x.globalCompositeOperation='source-in';R(x,0,0,20,22,aura);
    for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(t,i,j)}
  if(base==='u'){weapon(c,d.arme);draw(c)}else{draw(c);weapon(c,d.arme)}
}));
const white=(img,k,col='#fff')=>cache('w'+k+col,()=>mk(img.width,img.height,c=>{c.drawImage(img,0,0);c.globalCompositeOperation='source-in';R(c,0,0,99,99,col)}));

const AMP=['...oooooo...','...occcco...','....occo....','.oooccccooo.','.o.occcco.o.','..occcccco..','..ohehheho..','..oheHHeho..','..occcccco..','...occcco...','....occo....','...oooooo...'];
const GOR=['.g..g..g..g.','..g.gggg.g..','.gggggggggg.','g.gssssssg.g','..gseesees..','.ggsseessgg.','...sssess...','..oocccoo...','.occcccccco.','.socddddcos.','..occcccco..','..occcccco..','.oocccccco..','..ooooooooo.'];
const enemy=(t,fr)=>cache('e'+t+fr,()=>mk(20,20,c=>{
  if(t==='ombre'){S(c,BL,4,fr?8:9,{o:'#12081c',c:'#7b2d8e',e:'#fff'});R(c,7,11,3,1,'#b06ac4')}
  if(t==='amphore'){S(c,AMP,4,fr?5:7,{o:'#3a1608',c:'#d9702e',h:'#2b1408',e:'#ffd84a',H:'#d9702e'})}
  if(t==='gorgone'){S(c,GOR,4,fr?4:5,{o:'#17133a',g:'#4fae3c',s:'#b9e08a',e:'#e5484d',c:'#a3234f',d:'#ffd84a'})}
}));
const boss=(fr,rage)=>cache('boss'+fr+rage,()=>mk(40,38,c=>{const o='#1a0a10',b=rage?'#a8341f':'#7a4526',l=rage?'#d9572f':'#a5673c';
  const y=fr?1:0;
  R(c,11,28,7,9-y,o);R(c,22,28,7,8+y,o);R(c,12,28,5,6,b);R(c,23,28,5,6,b);
  R(c,7,15+y,26,16,o);R(c,8,16+y,24,14,b);R(c,11,17+y,8,5,l);R(c,21,17+y,8,5,l);R(c,8,26+y,24,4,'#f2ead2');R(c,18,26+y,4,4,'#ffd84a');
  R(c,3,16+y,6,13,o);R(c,4,17+y,4,11,l);R(c,31,16+y,6,13,o);R(c,32,17+y,4,11,l);
  R(c,12,4+y,16,14,o);R(c,13,5+y,14,12,b);R(c,15,11+y,10,7,o);R(c,16,12+y,8,5,l);R(c,17,14+y,2,1,o);R(c,21,14+y,2,1,o);R(c,19,16+y,2,2,'#ffd84a');
  R(c,15,8+y,3,2,'#fff');R(c,22,8+y,3,2,'#fff');R(c,16,8+y,2,2,'#e5484d');R(c,22,8+y,2,2,'#e5484d');
  for(const m of[0,1]){const X=(x,w)=>m?40-x-w:x;R(c,X(6,2),5+y,7,4,o);R(c,X(6,6),5+y,6,3,'#fff6dd');R(c,X(4,4),0+y,4,7,o);R(c,X(5,2),1+y,2,6,'#fff6dd')}
  R(c,34,6+y,2,29,'#8a5a3c');R(c,30,6+y,10,8,o);R(c,31,7+y,8,6,'#cfd8ee');R(c,34,6+y,2,8,'#8a5a3c')}));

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
const bed=(c,x,y)=>{R(c,x,y,16,16,'#17133a');R(c,x+1,y+1,14,14,'#fff');R(c,x+3,y+2,10,4,'#dfe6ff');R(c,x+1,y+8,14,7,'#d93b72')};
return {R,T,F,heart,star,soul,tree,bio,stars,mk,person,HERO,white,enemy,boss,house,grass,vtile,prop,itile,drawInterior,dtile,pillar,grave,chest,bed,rng};
})();
