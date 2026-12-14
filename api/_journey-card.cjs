const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
GlobalFonts.registerFromPath(require.resolve('@expo-google-fonts/libre-baskerville/400Regular/LibreBaskerville_400Regular.ttf'),'JourneySerif');
GlobalFonts.registerFromPath(require.resolve('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),'JourneySans');

module.exports=function render(name,details){
 const canvas=createCanvas(1200,630),c=canvas.getContext('2d');
 const names=String(name||'Your wedding journey').trim();
 const pair=names.split(/\s*(?:&|\band\b|\+)\s*/i);
 const initials=pair.slice(0,2).map(s=>Array.from(s.trim())[0]||'').join('').toUpperCase();
 const bg=c.createRadialGradient(430,130,0,600,300,780);
 bg.addColorStop(0,'#34493e'); bg.addColorStop(1,'#10241e');
 c.fillStyle=bg;c.fillRect(0,0,1200,630);
 let seed=917;
 function random(){seed=seed*16807%2147483647;return seed/2147483647;}
 const paper=c.getImageData(0,0,1200,630);
 for(let i=0;i<paper.data.length;i+=4){
  const grain=(random()+random()-1)*10;
  for(let j=0;j<3;j++)paper.data[i+j]+=grain;
 }
 c.putImageData(paper,0,0);
 const gold=c.createLinearGradient(0,0,1200,500);
 ['#aa8854','#f1d8a3','#cfac71','#f9e4b6','#ae905c'].forEach((v,i)=>gold.addColorStop(i/4,v));
 c.strokeStyle=gold;c.fillStyle=gold;
 function stroke(x,y,u,v){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();}
 // Fine olive sprays in opposite corners
 function spray(length,angle){
  c.save();c.rotate(angle);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length/2,-54,length,0);c.stroke();
  for(let i=1;i<=12;i++){
   const t=i/13;
   c.save();c.translate(length*t,-108*t*(1-t));c.rotate(Math.atan((216*t-108)/length)+(i%2?1:-1)*(.42+random()*.5));
   const w=(.64+random()*.4)*(1-.46*t)*length*.31;
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*.48,-w*.26,w,-w*.1);c.quadraticCurveTo(w*.5,w*.16,0,0);c.stroke();
   stroke(0,0,w*.86,-w*.09);
   if(i%3===1){c.beginPath();c.ellipse(13,-12,6,4,-.7,0,Math.PI*2);c.fill();}
   c.restore();
  }
  c.restore();
 }
 c.save();c.globalAlpha=.53;c.lineWidth=1.5;
 for(let i=0;i<2;i++){
  c.save();if(i){c.translate(1200,630);c.rotate(Math.PI);}
  c.translate(-16,0);spray(360,.34);spray(243,1.11);c.restore();
 }
 c.restore();
 c.textAlign='center';c.textBaseline='middle';
 function line(text,y,size,font,max=1010){
  c.font=size+'px '+font;
  const width=c.measureText(text).width;
  if(width>max)c.font=Math.max(16,Math.floor(size*max/width))+'px '+font;
  c.fillText(text,600,y,max);
 }
 c.lineWidth=1.6;
 for(const r of [0,5]){
  c.beginPath();c.ellipse(600,110,68+r,54+r,0,0,2*Math.PI);c.stroke();
 }
 line(initials,111,47,'JourneySerif',105);
 c.fillStyle='#fff9ed';
 c.font='73px JourneySerif';
 if(pair.length===2&&c.measureText(names).width>1000){
  line(pair[0]+' &',229,68,'JourneySerif',930);
  line(pair[1],310,68,'JourneySerif');
 }else line(names,267,104,'JourneySerif');
 const [date,...venue]=String(details||'').split(' · ');
 c.fillStyle=gold;
 if(date)line(date,venue.length?387:407,36,'JourneySans',905);
 c.fillStyle='#e3e3d5';
 if(venue.length)line(venue.join(' · '),439,29,'JourneySans',878);
 c.fillStyle=gold;
 stroke(519,500,585,500);stroke(615,500,681,500);
 c.save();c.translate(600,500);c.rotate(Math.PI/4);c.fillRect(-5,-5,10,10);c.restore();
 line('Y O U R   W E D D I N G   J O U R N E Y',551,23,'JourneySans');
 return canvas.toBuffer('image/png');
};
