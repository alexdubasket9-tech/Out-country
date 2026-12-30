// PETITS DESSINS : âmes, vignettes des rêves, boutons de l'écran.
{
const { R, forge, cache, mk, rite } = PIX;
const S=(c,rows,x,y,p,k=1)=>rows.forEach((r,j)=>[...r].forEach((q,i)=>{const f=p[q];if(f)R(c,x+i*k,y+j*k,k,k,f)}));
// Une âme : une flamme bleutée avec deux yeux. Une couleur par rareté.
const soul=(c,x,y,f='#8ff3ee')=>c.drawImage(cache('ame'+f,()=>forge(16,20,P=>{P.e(8,13,5.4,5.4,f,{brille:1});P.t([[9,1],[12,8],[13,13],[3,13],[4,9],[7,6]],f,{lum:.1});P.e(8,14,3.4,3.4,'#ffffff',{ton:4});P.r(6,13,1,2,'#33406e');P.r(9,13,1,2,'#33406e')})),Math.round(x-4),Math.round(y-7));
const joyau=(c,x,y)=>c.drawImage(cache('joyau',()=>forge(10,12,P=>{P.t([[5,1],[9,6],[5,11],[1,6]],'#ffd84a',{brille:1,lum:.05});P.l(3,5,5,2,'#ffffff');P.l(5,10,8,6,'#e0922a')})),Math.round(x-5),Math.round(y-8));
// Un objet lâché par un ennemi : un baluchon noué, à la couleur de sa rareté.
const besace=(c,x,y,f)=>c.drawImage(cache('besace'+f,()=>forge(18,20,P=>{P.t([[6,6],[3,2],[8,4],[9,1],[11,4],[15,2],[12,6]],f,{trait:1,brille:1});P.e(9,13,6.6,5.6,f,{brille:1,trait:1});P.r(6,6,6,2,'#6b4030');P.r(8,11,2,5,'#ffd84a');P.r(6,13,6,1,'#ffd84a')})),Math.round(x-9),Math.round(y-17));
// Les vignettes des 4 rêves, 48 x 42 : ciel en bandes, puis le décor de chaque monde.
const ciel=(P,l,h)=>l.forEach((c,i)=>P.r(0,i*h,48,h,c));
const REVE=[
P=>{ciel(P,['#4a8ad8','#62a4e4','#86c0ee','#b4dcf4'],6);P.e(38,7,6,2.4,'#ffffff',{ton:4});P.e(33,8,4,2,'#ffffff',{ton:4});P.r(0,23,48,5,'#2f78c0');P.r(4,25,8,1,'#8cc8f0');P.r(34,24,9,1,'#8cc8f0');P.e(24,42,30,16,'#8cb468',{lum:.1});P.e(40,44,14,10,'#d8ba88');
 P.r(8,27,32,3,'#c8c0dc');P.r(8,27,32,1,'#ffffff');for(let i=0;i<5;i++){P.t([[10+i*6.4,14],[13.4+i*6.4,14],[13.4+i*6.4,27],[10+i*6.4,27]],'#e8e2f4',{trait:1})}P.r(8,11,32,3,'#e8e2f4');P.r(8,13,32,1,'#4a62b0');P.t([[24,3],[42,11],[6,11]],'#f4f0fa',{trait:1,n:[-.3,-.3]});P.t([[24,6],[33,10],[15,10]],'#c8745c',{ton:3});for(const x of[3,45])P.t([[x,16],[x+3,28],[x,34],[x-3,28]],'#2f6a5e',{trait:1})},
P=>{ciel(P,['#4a3a7a','#8a4a8a','#d86a7a','#f59a6b','#ffc07a'],6);P.e(24,24,7,7,'#ffe8a0',{ton:4});[[0,16,11],[9,8,10],[18,18,9],[26,5,10],[36,13,12]].forEach(([x,y,w],i)=>{P.t([[x,y],[x+w,y],[x+w,34],[x,34]],i&1?'#33406e':'#46558c',{trait:1,n:[-.1,0]});for(let a=y+3;a<31;a+=4)for(let b=x+2;b<x+w-2;b+=3)P.p(b,a,(a*3+b*7)%5<2?'#ffe08a':'#28325a')});P.r(0,34,48,8,'#585b76');P.r(0,34,48,1,'#c9cde0');for(let x=2;x<48;x+=10)P.r(x,38,5,1,'#ffffff')},
P=>{ciel(P,['#1a1040','#2b1858','#4a2478','#7a3490','#b04a98'],6);for(let i=0;i<22;i++)P.p(i*17%48,i*11%22,i%3?'#b8a8f0':'#ffffff');P.e(34,10,7,7,'#f0a04a',{brille:1});P.t([[22,12],[46,7],[46,9],[23,14]],'#ffe0b0',{ton:4});P.e(24,46,34,18,'#c8509a',{lum:.1});for(const[x,y,r]of[[8,20,5],[19,25,3.6],[41,22,4.4]]){P.m(x,y,x+1,y+12,1.2,1.8,'#6bd6e3',{trait:1});P.e(x,y,r,r*.7,'#8fe36b',{brille:1,trait:1})}P.e(28,36,4,1.6,'#8a2768',{ton:2})},
P=>{ciel(P,['#6a86a8','#86a0be','#a4bcd4','#c4d6e6','#dce8f2'],6);[[2,12,10],[15,6,11],[30,14,12]].forEach(([x,y,w])=>{P.t([[x,y+4],[x+w*.4,y],[x+w*.6,y+5],[x+w,y+2],[x+w,34],[x,34]],'#56687e',{trait:1});P.r(x,y+4,w*.4,2,'#ffffff');for(let a=y+9;a<30;a+=5)for(let b=x+2;b<x+w-2;b+=4)P.r(b,a,2,2,'#2c3848')});P.e(12,42,22,10,'#eef5ff',{trait:1});P.e(38,43,20,11,'#ffffff',{trait:1});for(let i=0;i<26;i++)P.p(i*19%48,i*23%40,'#ffffff')}];
const bio=(c,n,x,y)=>c.drawImage(cache('reve'+n,()=>forge(48,42,REVE[n],{cerne:false})),x,y);
const MAIN=['w.w.w','w.w.w','wwwww','.www.','.www.','..w..','..w..','..w..'];
const mainOs=(c,x,y,h)=>S(c,MAIN.slice(0,h),x-2,y-h,{w:'#dffcff'});
// Les dessins des boutons, 18 x 18, cernés automatiquement d'un trait sombre.
const ICONES={
faux:['....wwwwwww.....','..wwwwwwwwwww...','.wwwllllllwwwb..','.wll.......wbb..','ww.........bb...','w.........bb....','.........bb.....','........bb......','.....b.bb.......','......bbb.......','......bb........','.....bb.........','....bb..........','...bb...........','..bb............','..b.............'],
bulle:['................','..wwwwwwwwwwww..','.wwwwwwwwwwwwww.','.wwwwwwwwwwwwww.','.wwkkwwkkwwkkww.','.wwkkwwkkwwkkww.','.wwwwwwwwwwwwww.','.wwwwwwwwwwwwww.','..wwwwwwwwwwww..','....wwww........','...www..........','...w............'],
main:['....ccccccc.....','....ccccccc.....','....sssssss.....','...sssssssss....','..sssssssssss...','.sssssssssssss..','.ssssssssssssss.','.s.sssssssssdss.','.s.ssdssdssd.ss.','...ss.ss.ss..s..','...ss.ss.ss.....','...ss.ss.ss.....','................','......yyy.......','.....yywyy......','......yyy.......'],
chaussure:['......rr........','.....rrrr...r...','ll...rrrrrrrr...','.....rrrrrrwr...','.....rrrrrwrrr..','lll..rrrrwrrwr..','.....rrrrrrwrrr.','.....wwrrrrrrrrr','ll...wwwrrrrrwww','.....rrrrrrrwwww','.....wwwwwwwwwww','.lll.wwwwwwwwwww','......www..wwww.']};
const icone=n=>n=='rite'?rite(1,false,PIX.NECRO):cache('icone,'+n,()=>mk(18,18,c=>{const p={w:'#fff',l:'#c3cdf2',b:'#a5673c',k:'#17133a',s:'#f0c096',d:'#b87a52',c:'#5b3fc4',y:'#ffd84a',r:'#4db0f5'},I=ICONES[n];
 for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])S(c,I.map(q=>q.replace(/[^.]/g,'k')),1+i,1+j,p);S(c,I,1,1,p)}));
// La clef du Minotaure en trois fragments : l'anneau, la tige, le panneton. Dorés quand ils sont trouvés.
const FRAGMENT=[(P,x,c)=>{P.e(x+6,7,5,5,c,{brille:1});P.e(x+6,7,1.9,1.9,'#17133a',{ton:2});P.r(x+11,6,2,3,c)},(P,x,c)=>{P.r(x+1,6,11,3,c);P.r(x+1,6,11,1,c=='#ffd84a'?'#fff3b0':'#8a84a8');P.r(x+5,4,2,7,c)},(P,x,c)=>{P.r(x+1,6,11,3,c);P.r(x+1,6,11,1,c=='#ffd84a'?'#fff3b0':'#8a84a8');P.r(x+4,9,3,4,c);P.r(x+9,9,3,3,c)}];
const clef=n=>cache('clef'+n,()=>forge(46,16,P=>FRAGMENT.forEach((f,i)=>f(P,1+i*15,i<n?'#ffd84a':'#5a5478'))));
const fragment=i=>cache('fragment'+i,()=>forge(16,16,P=>FRAGMENT[i](P,1,'#ffd84a')));
Object.assign(PIX,{clef,fragment,icone,soul,joyau,besace,bio,mainOs});
}
