(function(){
'use strict';
function clean(value){return value.normalize('NFKD').replace(/\p{M}/gu,'').split(/[\s’‘'-]+/).map(part=>part.charAt(0).toUpperCase()+(part===part.toUpperCase()?part.slice(1).toLowerCase():part.slice(1))).join('').replace(/[^\p{L}\p{N}]/gu,'');}
function generate(last,first,partner,year,currentLast='',city=''){
const n=clean(last)||clean(currentLast),a=clean(first),b=clean(partner),y=/^\d{4}$/.test(year)?year:'',current=clean(currentLast);
if((n&&!/\p{L}/u.test(n))||(!n&&!(a&&b)))return [];
const wordplay={
whitehead:['HeadOverHeelsForWhitehead','WhiteheadOverHeels'],
bishop:['BishopEverAfter','TheBishopsSayIDo'],
rose:['LoveInFullRose','ARoseByOurName','WeChoseRose'],
flowers:['ForeverInFlowers','LoveInBloomWithFlowers'],
brooks:['ByTheBrooks','TheBrooksBegin'],
waters:['StillWatersRunDeep','TestingTheWatersNoMore'],
bellamy:['BecomingBellamy','BellamyAndBeyond'],
fields:['FieldsOfForever','LoveInTheFields'],
gold:['AsGoodAsGold','GoingForGold','HeartOfGold'],
bellows:['WeddingBellows'],
wrights:['AllTheWrights'],
goodman:['FoundAGoodman','ForGoodmanAndAlways'],
strong:['GoingStrongTogether','StrongFromTheStart'],
good:['ForGoodAndAlways','GoodTogether','TooGoodToWait'],
sweeting:['SweetingTheDeal'],
wrightson:['WrightsonTime'],
powers:['ByThePowersOfLove','PowersCombined'],
cross:['CrossOurHearts','PathsCrossedVowsExchanged'],
lane:['DownMemoryLane','LoveInTheFastLane','LifeInTheSameLane'],
shaw:['LoveAtFirstShaw','ShawThing'],
turner:['TheTurnerPage','HeadTurners'],
porterfield:['PorterfieldForever'],
marshall:['MarryingMarshall','MeetTheMarshalls'],
carter:['CarterEverAfter','TheCartersTieTheKnot'],
harris:['HappilyEverHarris','TheHarrisHoneymoon'],
jackson:['TheJacksonTwo','JacksonAndAlways'],
allen:['AllenOnForever','AllenForLove'],
lewis:['HappilyEverLewis','LewisLoveStory'],
greenwood:['GreenwoodYouMarryMe'],
wrightman:['TheWrightmanForMe'],

white:['WhiteOnTime','WhiteWhereWeBelong','TheWhiteMove','WhitePlaceWhiteTime','TheWhiteTieAffair'],
wright:['WrightOnTime','TheWrightMove','WrightPlaceWrightTime','WrightWhereWeBelong'],
moore:['OneMooreReason','MooreThanARing','NoMooreMaybes','MooreOfUs','MooreAfterMidnight'],
king:['LongLiveTheKings','TheKingdomStartsHere','KingMe','ACoupleOfKings'],
knight:['TheKnightIsOurs','OneKnightOnly','KnightToRemember','OurKindOfKnight'],
day:['DayOneOfForever','OurDayHasCome','MadeMyDay','TheDayWeMadeItOfficial'],
long:['TheLongGame','LongStoryShortWeDo','InItForTheLongRun'],
young:['TheYoungAndTheWed','StayYoungTogether','YoungLoveGrownUp'],
hill:['ItsAllHillFromHere','OverTheHillIntoForever','TheHillsHaveVows'],
rose:['RoseToTheOccasion','TheFinalRose','ARoseByOurName'],
green:['GreenLightToForever','TheGrassIsGreenerHere','GreenMeansGo'],
brown:['TheBrownTakeover','BrownAndBound','TheBrownEdition'],
black:['BlackTieBlackName','TheBlackTieTakeover','BlackLabelLove'],
gray:['FiftyShadesOfMarried','GrayAreaNoMore','TheGraytestDay'],
grey:['GreyAreaNoMore','TheGreytestDay','FiftyShadesOfMarried'],
lee:['FinalLeeMarried','LoveAtFirstLee','OfficialLeeUs'],
li:['OfficialLiUs','FinalLiMarried'],
hall:['HallIn','HallOrNothing','TheHallOfForever'],
wood:['WoodYouMarryMe','KnockOnWoodWeDo','WoodYouLookAtUs'],
bell:['TheBellsAreRinging','SavedByTheWeddingBell','BellOfTheBall'],
baker:['BakedIntoForever','TheBakerAfterparty','BakerMade'],
cook:['LookWhosCooking','TheCooksAreBooked','CookedUpForever'],
price:['ThePriceIsRight','ThePriceIsForever','LoveBeyondPrice'],
chase:['TheChaseIsOver','WorthTheChase','ChaseClosed'],
stone:['SetInStone','StoneColdSmitten','TheStoneAgeOfUs'],
bond:['BondForLife','OurForeverBond','LicenseToWedBond'],
hart:['HartTaken','AllHart','HartAndSoul','TheHartWantsWhatItWants'],
heart:['HeartTaken','AllHeart','HeartAndSoul'],
fox:['TheFoxesMadeItOfficial','OutFoxedTheSingles','FoxyAndForever'],
parks:['ParksAndCelebration','OurForeverParkingSpot','ParksAfterDark'],
park:['ParkItWereMarried','ParkAfterDark','OurForeverParkingSpot'],
walker:['WalkerDownTheAisle','TheWalkersWalkTheWalk','WalkerIntoForever'],
reid:['ReidTheRoomWereMarried','ReidBetweenTheVows','ReidAllAboutIt'],
reed:['ReedBetweenTheVows','ReedTheRoomWereMarried','ReedAllAboutIt'],
write:['WriteOurNextChapter','WriteWhereWeBelong'],
page:['SamePageNewChapter','TurningThePage','ThePageTurner'],
booker:['BookedForLife','TheBookersAreBooked','BookerEverAfter'],
ford:['FordBetterOrWorse','FullSpeedFord','OurFordEver'],
cole:['ColeItLove','ColeMeYours','ColeAfterDark'],
coleman:['ColemanAndWife','TheColemanCommitment'],
hunt:['TheHuntIsOver','FoundOnTheHunt','HuntNoMore'],
fish:['TheCatchOfALifetime','TwoFishOneSea','OfficiallyOffTheHook'],
fisher:['TheFishersAreOffTheMarket','FisherFoundTheOne','CatchOfALifetime'],
snow:['SnowMoreWaiting','SnowPlaceLikeUs','LetItSnowLetUsWed'],
sweet:['TheSweetSpot','SweetDealSealed','SweetOnYou'],
love:['LoveMadeItOfficial','LoveIsTheLastName','SignedWithLove'],
best:['BestDecisionEver','SavedTheBestForUs','BestCaseScenario'],
west:['WestIsYetToCome','GoWestGetWed','WildWildWestWedding'],
banks:['BankingOnForever','TheBanksMerger','LoveInTheBank'],
burns:['TheBurnsAreOnFire','BurnsBright','SlowBurnsForever'],
sparks:['SparksMadeItOfficial','SparksAfterDark','LetTheSparksFly'],
may:['MayWeHaveThisDance','ComeWhatMayWeDo','MayBeForever'],
miles:['MilesAheadTogether','WorthEveryMile','MilesFromSingle'],
grant:['WishGranted','ForeverGranted','TheGrantFinale'],
royal:['TheRoyalAffair','RoyalTreatmentForTwo','RoyalByName'],
smith:['TheSmithsMadeItOfficial','SmithSignedAndSealed','TheSmithAfterparty'],
jones:['KeepingUpWithTheJoneses','JonesPartyOfTwo','TheJonesTakeover'],
johnson:['TheJohnsonJointVenture','TheJohnsonAfterparty','JohnsonSignedAndSealed'],
williams:['TheWilliamsTakeover','TheWilliamsAfterparty','WilliamsSignedAndSealed'],
davis:['DavisMadeItOfficial','TheDavisDebut','TheDavisAfterparty'],
miller:['ItsMillerTimeToWed','TheMillerMerger','MillerMadeItOfficial'],
taylor:['TaylorMadeForEachOther','TaylorMadeVows','TaylorMadeForTwo'],
porter:['PorterPartyOfTwo','ThePorterAfterparty','PorterMadeItOfficial'],
scott:['GreatScottWereMarried','ScottTheDate','ScottMadeItOfficial']
};
const specific=[...new Set([n,current].flatMap(name=>Object.hasOwn(wordplay,name.toLowerCase())?wordplay[name.toLowerCase()]:[]))];
const groups={Wordplay:[...specific],Modern:[`${n}MadeItOfficial`,`The${n}Afterparty`,`${n}SignedAndSealed`,`The${n}Takeover`,`${n}InGoodCompany`,`${n}NoPlusOneNeeded`,`${n}PlotTwist`,`The${n}MainEvent`],Understated:[`The${n}Chapter`,`HouseOf${n}`,`Simply${n}`,`${n}OnFilm`,`${n}InTheMaking`,`${n}Together`,`${n}FromHere`,`${n}AtLast`]};
// Only offer wordplay that fits this name; unfamiliar names get stronger neutral ideas.
if(n&&!specific.length){const letter=n[0].toUpperCase();const alliteration={A:'AllIn',B:'BeyondTheVows',C:'ChapterOne',D:'DoneDeal',E:'Endgame',F:'ForKeeps',G:'GoingAllIn',H:'HereToStay',I:'InGoodCompany',J:'JustUs',K:'ForKeeps',L:'LockedIn',M:'MadeItOfficial',N:'NextChapter',O:'OnTheRecord',P:'PartyOfTwo',Q:'QuiteTheCouple',R:'RingAndRepeat',S:'SignedAndSealed',T:'TheTakeover',U:'UsFromHere',V:'VowsAndVictory',W:'WorthTheWait',Y:'YesToUs',Z:'ZeroDoubts'};if(alliteration[letter])groups.Modern.unshift(`${n}${alliteration[letter]}`);}
if(current&&/[\p{L}]/u.test(current)&&current.toLowerCase()!==n.toLowerCase()){
groups.Modern.unshift(`${current}Meets${n}`,`${current}And${n}MadeItOfficial`,`${current}To${n}`,`From${current}To${n}`);
groups.Understated.unshift(`${current}And${n}`,`The${current}${n}Chapter`);
if(y)groups.Understated.unshift(`${current}And${n}${y}`);
}
if(a&&b){groups.Modern.unshift(`${a}And${b}MadeItOfficial`,`${a}And${b}ForThePlot`);groups.Understated.unshift(`${a}And${b}OnFilm`,`${a}And${b}FromHere`);}
if(n&&y){groups.Understated.unshift(`${n}${y}`,`The${n}Chapter${y}`);if(specific.length)groups.Wordplay.push(`${specific[0]}${y}`);}

const place=clean(city),pair=a&&b?a+'And'+b:'',both=current&&current.toLowerCase()!==n.toLowerCase()?current+'And'+n:'';
if(!n){groups.Modern=groups.Modern.slice(0,2);groups.Understated=groups.Understated.slice(0,2)}
const us=pair||both||n;
const initials=pair?Array.from(a)[0]+Array.from(b)[0]:'';
groups.Romantic=[us+'SayIDo',us+'EverAfter','Forever'+us,'Always'+us,us+'InLove','AllFor'+us,us+'TieTheKnot','MeetMeAtTheAltar'+us];
groups.Cinematic=[us+'OnFilm','Starring'+us,'The'+us+'Premiere',us+'InMotion','LoveInFocus'+us,us+'TakeOne','RollTheCredits'+us,us+'Unscripted'];
if(pair){
 groups.Understated.unshift(pair+y,initials+(y||'Together'),b+'And'+a);
 groups.Modern.unshift(a+'Plus'+b,initials+'MadeItOfficial');
 if(n)groups.Understated.push(initials+n+y);
}
if(both)groups.Romantic.unshift(both+'Forever');
if(n&&(a||b)&&!pair)groups.Understated.unshift((a||b)+n+y);
if(pair&&y)groups.Romantic.unshift(pair+'SayIDo'+y);
if(place){
 groups.Modern.unshift(us+'In'+place);
 groups.Romantic.push((initials||n)+'WithLoveFrom'+place);
 groups.Cinematic.push(us+'Take'+place);
 if(y)groups.Understated.push((initials||n)+place+y);
}
if(y)groups.Cinematic.push(us+'TheFilm'+y);
const seen=new Set();return Object.entries(groups).flatMap(([style,items])=>items.filter(t=>!seen.has(t.toLowerCase())&&(seen.add(t.toLowerCase()),true)).map(t=>({tag:'#'+t,style})));
}
if(typeof module!=='undefined')module.exports={clean,generate};
if(typeof document==='undefined')return;
const $=id=>document.getElementById(id),key='twg.hashtags.v1',colors=[
 ['#fffaf0','#352820','#a57a48','Ivory'],['#23211f','#fff9ee','#d6b58a','Black'],['#e3e7dc','#20392f','#64785a','Sage'],['#511e29','#fff3df','#d6ae79','Merlot']
];
let saved=[],ideas=[],style='All',page=0,tone=0,chosen='',sample=true,timer,persistent=true;
const valid=/^#[\p{L}\p{N}]+$/u;
try{
 const raw=JSON.parse(localStorage.getItem(key)||'[]');
 if(Array.isArray(raw))saved=raw.filter(t=>typeof t==='string'&&valid.test(t)&&t.length<=256);
}catch{persistent=false}
function announce(message){
 clearTimeout(timer);$('status').textContent=message;
 timer=setTimeout(()=>$('status').textContent='',2600);
}
function jump(el){
 if(el===$('proof')&&getComputedStyle(el).position==='sticky'&&el.getBoundingClientRect().bottom<=innerHeight)return;
 el.scrollIntoView({block:'start'});
}
const fav=t=>saved.some(s=>s.toLowerCase()===t.toLowerCase());
function counts(){
 $('saved').textContent='♡ Favorites ('+saved.length+')';
 $('saveSign').textContent=fav(chosen)?'♥ Saved':'♡ Save';
 $('saveSign').setAttribute('aria-pressed',fav(chosen));
}
function toggle(t){
 if(!t)return;
 const remove=fav(t);
 if(remove)saved=saved.filter(x=>x.toLowerCase()!==t.toLowerCase());else saved.unshift(t);
 try{localStorage.setItem(key,JSON.stringify(saved));persistent=true}catch{persistent=false}
 counts();render();announce((remove?'Removed from favorites':'Saved to favorites')+(persistent?'':' · This tab only'));
}
async function copy(t){
 try{await navigator.clipboard.writeText(t);announce('Copied to clipboard')}
 catch{const box=$('manual').querySelector('textarea');box.value=t;$('manual').showModal();box.select()}
}
function read(){return ['lastName','firstName','partnerName','year','currentLastName','city'].map(id=>$(id).value.trim())}
const canvas=$('sign'),ctx=canvas.getContext('2d');
function draw(){
 const [last,a,b,year,other]=read();
 const title=sample?'Maya & Jordan':a&&b?a+' & '+b:last&&other?other+' & '+last:'';
 const tag=sample?'#WrightOnTime':chosen||'#YourHashtag';
 const when=sample?'2027':/^\d{4}$/.test(year)?year:'';
 const [paper,ink,line,name]=colors[tone];
 canvas.setAttribute('aria-label',name+' reception sign '+title+' '+tag+' '+when);
 ctx.fillStyle=paper;ctx.fillRect(0,0,1500,2100);
 ctx.strokeStyle=line;ctx.lineWidth=4;ctx.strokeRect(64,64,1372,1972);
 ctx.lineWidth=2;ctx.strokeRect(82,82,1336,1936);
 ctx.textAlign='center';ctx.textBaseline='middle';
 function text(str,y,size,font,color=ink,weight=400){
  ctx.font=weight+' '+size+'px '+font;
  ctx.fillStyle=color;ctx.fillText(str,750,y,1240);
 }
 function rule(y){
  ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(460,y);ctx.lineTo(704,y);ctx.moveTo(796,y);ctx.lineTo(1040,y);ctx.stroke();
  ctx.fillStyle=line;ctx.beginPath();ctx.moveTo(750,y-22);ctx.lineTo(765,y);ctx.lineTo(750,y+22);ctx.lineTo(735,y);ctx.fill();
 }
 ctx.lineWidth=6;
 for(const x of [704,796]){ctx.beginPath();ctx.arc(x,337,84,0,Math.PI*2);ctx.stroke()}
 const sans='"DM Sans",sans-serif',serif='Italiana,Georgia,serif',script='"Great Vibes",Georgia,serif';
 text('O U R   W E D D I N G',549,39,sans);
 text('Through',803,202,serif);text('your eyes',1020,235,script);
 rule(1202);
 text('Share your photos and videos with',1336,50,sans);
 text(tag,1481,105,sans,ink,500);
 rule(1640);
 text(title||'With love',when?1780:1828,105,script);
 if(when)text(when.split('').join('  '),1916,44,sans);
}
function showTag(tag){
 chosen=tag;sample=false;$('tools').hidden=false;$('custom').value=tag;
 $('sample').textContent='Your reception sign';$('back').hidden=$('ideas').hidden;
 $('download').hidden=$('saveSign').hidden=!tag;
 counts();draw();
}
$('colors').querySelectorAll('button').forEach((b,i)=>{
 b.style.setProperty('--swatch',colors[i][0]);b.onclick=()=>{
  tone=i;for(const x of $('colors').children)x.setAttribute('aria-pressed',x===b);
  draw();
 };
});
$('download').onclick=e=>{
 if(!chosen||$('custom').value.trim()!==chosen){e.preventDefault();$('custom').focus();announce('Apply your hashtag first.');return}
 draw();$('download').href=canvas.toDataURL('image/png');
};
$('personal').onsubmit=e=>{
 e.preventDefault();const raw=$('custom').value.trim().replace(/^#/,'');
 const tag='#'+raw.normalize('NFC').replace(/\s+/g,'');
 if(!valid.test(tag)||!/[\p{L}]/u.test(tag)){announce('Use letters and numbers without punctuation.');$('custom').focus();return}
 showTag(tag);render();jump($('proof'));announce('Sign updated');
};
function button(label,fn,css=''){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.className=css;b.onclick=fn;return b;
}
const perPage=6;
function render(){
 if($('ideas').hidden)return;
 const favorites=style==='Favorites';
 const styles=[...new Set(ideas.map(x=>x.style))];
 $('heading').textContent=favorites?'Your favorites':'Your ideas';
 $('filters').replaceChildren();
 for(const s of [...(ideas.length?['All',...styles]:[]),'Favorites']){
  const b=button(s==='Favorites'?'♥ '+saved.length:s,()=>{style=s;page=0;render()});
  b.setAttribute('aria-pressed',style===s);b.setAttribute('aria-label',s==='Favorites'?'Favorites '+saved.length:s);$('filters').append(b);
 }
 const pool=favorites?saved.map(tag=>({tag,style:'Favorite'})):style==='All'?ideas:ideas.filter(x=>x.style===style);
 const pages=Math.ceil(pool.length/perPage);
 page=Math.max(0,Math.min(page,pages-1));
 $('actions').hidden=!favorites||!pool.length;
 $('cards').replaceChildren();
 $('tip').textContent=favorites?(pool.length?(persistent?'Favorites stay in this browser. Share a copy with your partner.':'Favorites are only available in this tab.'):'Tap a heart beside an idea to save it here.'):'Tap a heart to save a favorite on this device.';
 for(const {tag,style:kind} of pool.slice(page*perPage,(page+1)*perPage)){
  const card=document.createElement('article'),top=document.createElement('div'),title=document.createElement('strong'),bottom=document.createElement('div'),category=document.createElement('small'),controls=document.createElement('div');
  top.className=bottom.className='row';controls.className='controls';
  title.textContent=tag;category.textContent=kind;
  const heart=button(fav(tag)?'♥':'♡',()=>toggle(tag),'heart');
  heart.setAttribute('aria-label','Favorite '+tag);heart.setAttribute('aria-pressed',fav(tag));
  const preview=button(chosen===tag?'View sign ↗':'Try on sign',()=>{showTag(tag);render();jump($('proof'))});
  if(chosen===tag)card.className='selected';
  const cp=button('Copy',()=>copy(tag));cp.setAttribute('aria-label','Copy '+tag);
  top.append(title,heart);controls.append(cp,preview);bottom.append(category,controls);card.append(top,bottom);$('cards').append(card);
 }
 $('pager').hidden=pages<=1;$('count').textContent=(page+1)+' / '+pages;
 $('prev').disabled=!page;$('more').disabled=page+1>=pages;
}
function open(s){
 style=s;page=0;$('ideas').hidden=false;$('back').hidden=false;render();
 $('heading').focus({preventScroll:true});jump($('ideas'));
}
$('generator').onsubmit=e=>{
 e.preventDefault();const values=read();
 for(const i of [0,1,2,4,5])if(values[i]&&!/\p{L}/u.test(values[i])){announce('Please use letters for names and cities.');return}
 const all=generate(...values);
 if(!all.length){announce('Enter both first names or a last name.');$('firstName').focus();return}
 const groups=[...new Set(all.map(x=>x.style))].map(s=>all.filter(x=>x.style===s));
 ideas=[];while(groups.some(g=>g.length))for(const g of groups)if(g.length)ideas.push(g.shift());
 showTag(ideas[0].tag);open('All');
};
$('generator').oninput=()=>{if(!sample)draw()};
$('own').onclick=()=>{showTag(chosen);$('custom').focus({preventScroll:true});jump($('proof'))};
$('saveSign').onclick=()=>toggle(chosen);
$('saved').onclick=()=>open('Favorites');
$('edit').onclick=()=>jump($('names'));
$('back').onclick=()=>jump($('ideas'));
$('more').onclick=()=>{page++;render();jump($('ideas'))};
$('prev').onclick=()=>{page--;render();jump($('ideas'))};
$('copyAll').onclick=()=>copy(saved.join('\n'));
$('share').onclick=async()=>{
 const text='Our wedding hashtag favorites\n\n'+saved.join('\n');
 if(navigator.share)try{await navigator.share({title:'Our wedding hashtags',text});return}catch(e){if(e.name==='AbortError')return}
 await copy(text);
};
if(!navigator.share)$('share').textContent='Copy share message';
counts();draw();
if(document.fonts)Promise.allSettled(['400 60px Italiana','400 60px "Great Vibes"','500 50px "DM Sans"'].map(x=>document.fonts.load(x))).then(draw);
})();
