const {createCanvas,GlobalFonts}=require('@napi-rs/canvas');
GlobalFonts.registerFromPath(require.resolve('@expo-google-fonts/libre-baskerville/400Regular/LibreBaskerville_400Regular.ttf'),'JourneySerif');
GlobalFonts.registerFromPath(require.resolve('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),'JourneySans');

module.exports=function render(name){
 const canvas=createCanvas(1200,630),ctx=canvas.getContext('2d');
 ctx.fillStyle='#f7f3eb';
 ctx.fillRect(0,0,1200,630);
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 function line(text,y,size,font){
  ctx.font=size+'px '+font;
  const width=ctx.measureText(text).width;
  if(width>1040)ctx.font=Math.max(16,Math.floor(size*1040/width))+'px '+font;
  ctx.fillText(text,600,y,1040);
 }
 const names=String(name||'').trim();
 const pair=names.split(/\s+(&|and|\+)\s+/i);
 ctx.fillStyle='#24211d';
 ctx.font='76px JourneySerif';
 const wrap=pair.length===3&&ctx.measureText(names).width>1040;
 if(wrap){
  line(pair[0]+' '+pair[1],207,94,'JourneySerif');
  line(pair[2],329,94,'JourneySerif');
 }else line(names,271,136,'JourneySerif');
 ctx.fillStyle='#746d63';
 line('Y O U R   W E D D I N G   J O U R N E Y',wrap?465:413,28,'JourneySans');
 return canvas.toBuffer('image/png');
};
