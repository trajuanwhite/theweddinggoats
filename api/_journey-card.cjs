const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
GlobalFonts.registerFromPath(require.resolve('@expo-google-fonts/libre-baskerville/400Regular/LibreBaskerville_400Regular.ttf'),'JourneySerif');
GlobalFonts.registerFromPath(require.resolve('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),'JourneySans');

module.exports=function render(name,details){
 const canvas=createCanvas(1200,630),ctx=canvas.getContext('2d');
 ctx.fillStyle='#f7f3eb';
 ctx.fillRect(0,0,1200,630);
 ctx.fillStyle='#d8d1c6';
 ctx.fillRect(66,97,1068,2);
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 function line(text,y,size,font){
  ctx.font=size+'px '+font;
  const width=ctx.measureText(text).width;
  if(width>1060)ctx.font=Math.max(15,Math.floor(size*1060/width))+'px '+font;
  ctx.fillText(text,600,y,1060);
 }
 ctx.fillStyle='#24211d';
 const names=String(name||'Your wedding journey').trim();
 ctx.font='74px JourneySerif';
 const pair=names.split(/\s+&\s+/);
 if(pair.length===2&&ctx.measureText(names).width>1060){
  line(pair[0]+' &',206,80,'JourneySerif');
  line(pair[1],302,80,'JourneySerif');
 }else line(names,255,123,'JourneySerif');
 ctx.fillStyle='#746d63';
 if(details)line(details,396,32,'JourneySans');
 line('Y O U R   W E D D I N G   J O U R N E Y',details?470:406,22,'JourneySans');
 return canvas.toBuffer('image/png');
};
