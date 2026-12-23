// 짧은 말을 기록으로 바꾼다. 인터넷이나 AI 없이 낱말 규칙으로만 알아듣는다
// parse(문장, {today, plus, now, prev, known}) → {type:'act|look|ask|maybe|off', actions, date, food}
window.Say=(()=>{
const N={한:1,두:2,세:3,네:4,다섯:5,여섯:6,일곱:7,여덟:8,아홉:9,열:10,열한:11,열두:12};
const HR='(\\d{1,2}|열두|열한|다섯|여섯|일곱|여덟|아홉|한|두|세|네|열)',PART='(새벽|아침|오전|점심|한낮|낮|오후|저녁|밤)',DAY='(그저께|그제|어제|어젯밤|오늘|모레|내일)';
const TIME=new RegExp('(?:'+PART+'\\s*)?(?:'+HR+'\\s*시(?!간)\\s*(반|\\d{1,2}\\s*분)?|(\\d{1,2}):(\\d{2}))\\s*(?:쯤|경|정도)?\\s*(?:에|으로|로)?(?=\\s|$|[가-힣])');
const AGO=new RegExp('(?:(\\d{1,2}|한|두|세|네|다섯|여섯)\\s*시간)?\\s*(?:(\\d{1,2})\\s*분|(반))?\\s*전(?:에)?(?=\\s|$)');
const SLOT=/(?:^|\s)(아침|점심|저녁)(?:밥)?(?:으로|에는|에|은|엔|때)?(?=\s|$)/;
const WISH=/먹고\s*싶\S*|마시고\s*싶\S*|땡기\S*|땡겨\S*|땡긴\S*|당겨\S*|당긴\S*/,PLAN=/먹을\s*(?:거|꺼|래|게|까|예정|것|듯)\S*|먹을(?=\s|$)|먹자\S*|먹기로\S*(?:\s*했\S*)?|먹어야\S*|먹으려\S*|마실\s*(?:거|래|게|까)\S*/;
const ATE=/(?:먹었|먹엇|먹엇|먹음|먹엇음|먹었음|먹었다|먹는\s*중|먹고\s*있|먹어(?!야)|마셨|마심|마시는\s*중|마시고\s*있|해치웠|때렸|시켜\s*먹)\S*|냠냠\S*/;
const YES=/^(?:(?:응|웅|엉|어|네|ㅇㅇ)\s*,?\s*(?=먹|맞))?(응+|웅+|엉+|어+|넵?|네+|ㅇㅇ+|그래|그렇\S*|맞아\S*|예|먹었\S*|먹음|ㅇ)[.!~]*$/,NO=/^(아니\S*|아뇨|아냐|ㄴㄴ+|노노?|안\s*먹\S*|아직\S*|못\s*먹\S*)[.!~]*$/;
const sp=s=>s.replace(/\s+/g,' ').trim(),h0=x=>N[x]??+x;
function time(s,c){const o={hour:null,min:null,ampm:null,slot:null,date:null};let m;
 const cut=x=>{s=sp(s.slice(0,x.index)+' '+s.slice(x.index+x[0].length))};
 if((m=s.match(/(\d{1,2})월\s*(\d{1,2})일(?:에|날)?/))){const y=+c.today.slice(0,4),mk=y=>y+'-'+String(m[1]).padStart(2,'0')+'-'+String(m[2]).padStart(2,'0');o.date=mk(y);cut(m)}
 else if((m=s.match(new RegExp('(?:^|\\s)'+DAY+'(?:에|은|는|꺼|거)?(?=\\s|$|아침|점심|저녁|밤|새벽|오전|오후)')))){const d={그저께:-2,그제:-2,어제:-1,어젯밤:-1,오늘:0,내일:1,모레:2}[m[1]];o.date=c.plus(c.today,d);if(m[1]==='어젯밤')o.slot='저녁';cut(m)}
 if((m=s.match(TIME))){const p=m[1]||'';let h=m[2]!==undefined?h0(m[2]):+m[4];const mi=m[2]!==undefined?(m[3]==='반'?30:m[3]?parseInt(m[3]):0):+m[5];
  if(h<=24&&mi<60){let ap=/새벽|아침|오전/.test(p)?'am':/점심|낮|오후|저녁/.test(p)?'pm':p==='밤'?(h===12||h<5?'am':'pm'):null;if(p==='점심'&&h===11||p==='낮'&&h===11)ap='am';if(h===24)h=0;if(h===12&&ap==='am'){h=0}
   o.hour=h;o.min=mi;o.ampm=h>12||h===0?null:ap;o.slot={아침:'아침',점심:'점심',저녁:'저녁'}[p]||null;cut(m)}}
 else if((m=s.match(AGO))&&(m[1]||m[2]||m[3])){let t=c.now-((m[1]?h0(m[1]):0)*60+(m[2]?+m[2]:m[3]?30:0));o.date=c.today;if(t<0){t+=1440;o.date=c.plus(c.today,-1)}o.hour=Math.floor(t/60);o.min=t%60;o.ampm=o.hour<12?'am':'pm';cut(m)}
 else if((m=s.match(SLOT))){o.slot=m[1];cut(m)}
 else if((m=s.match(/(?:^|\s)(새벽|밤|야식|간식|낮)(?:으로|에)(?=\s|$)/))){if(m[1]==='밤'||m[1]==='야식')o.slot='저녁';cut(m)}
 return[o,s]}
const JO=['이랑','랑','하고','을','를','도','은','는','이','가','만','로'];
function food(s,c){s=sp(s.replace(/[.!~?…]+/g,' ').replace(/(^|\s)(나는|나|난|내가|방금|지금|아까|그냥|좀|조금전에|이제|막|또|그리고|그담에|그다음에|오늘은|집에서|밖에서|진짜|너무|다|음식|기록해줘|기록해|기록|적어줘|추가해줘|추가|간단히|대충|했어|함|해서|배고파서|맛있게|혼자|친구랑|엄마랑|가족이랑)(?=\s|$)/g,' ').replace(/(^|\s)(나|난|또|좀|다|막)(?=\s|$)/g,' '));
 s=s.replace(/^[,\s]+|[,\s]+$/g,'');if(!s)return'';
 const p=s.split(/\s*,\s*/).map(x=>{for(const j of JO)if(x.length>j.length+0&&x.endsWith(j)){const y=x.slice(0,-j.length).trim();if(!y)continue;if('을를'.includes(j)||(c.known(y)&&!c.exact(x)))return y}return x});return p.join(', ')}
function parse(q,c){
 let s=sp(q);const pv=c.prev;const one=a=>({type:'act',actions:[{do:'eat',food:null,date:null,hour:null,min:null,ampm:null,slot:null,memo:null,...a}],date:null,food:null});
 if(pv?.sure&&YES.test(s))return one({...pv.sure});
 if(NO.test(s))return{type:'no'};
 if(/^(?:점심|저녁|아침|오늘|내일)?\s*(?:은|에|으로)?\s*(?:점심|저녁|아침)?\s*(?:은|에|으로)?\s*(?:뭐|뭘|무엇을?)\s*(?:먹|마)(?!었|엇|음)\S*/.test(s))return{type:'idea'};
 const pf=pv?.asked?.match(/^오늘 \S+은 (.+) 먹기로 했지/);if(pf&&YES.test(s))return one({food:pf[1]});
 if(YES.test(s))return{type:'yes'};
 // 고치기
 if(/^(아니|아냐|정정)[,\s]|고쳐|바꿔|수정해/.test(s)){const r=s.replace(/^(아니|아냐|정정)[,\s]*/,'').replace(/(으로|로)?\s*(고쳐|바꿔|수정해)\S*/g,'').replace(/^.*말고\s*/,'');let[t,f]=time(r,c);f=food(f.replace(ATE,' ').replace(/(^|\s)(이야|야|였어|이었어|에|로|으로)(?=\s|$)/g,' '),c).replace(/(이었어|였어|이야|야)$/,'');if(f||t.hour!==null||t.slot||t.date)return one({...t,do:'fix',food:f||null})}
 // 지난 기록 묻기
 if(/(뭐|뭘|무얼|무엇)\s*(먹|마)|기록\s*(보여|알려)|먹은\s*거\s*(보여|알려|뭐)/.test(s)&&!/싶|을까|을래|지\??$(?<!었지)/.test(s.replace(/먹었지\??$/,'먹었지'))){const[t]=time(s,c);return{type:'look',date:t.date,food:null}}
 let m=s.match(/^(.+?)\s*(?:은|는|을|를)?\s*(?:몇\s*번|언제)\s*(?:이나\s*)?(?:먹|마)/);if(m)return{type:'look',date:null,food:food(m[1],c)};
 const out=[];let walk=false,bare=false,vague=null;
 for(let part of s.split(/(?<=먹고|마시고)\s+(?!싶|있)|(?<=먹었고|마셨고)\s+|\s*(?:그리고 나서|그다음에|그 다음에)\s*|\n|(?<=[.!])\s+/)){
  let[t,r]=time(part,c),d=null;
  if(/산책|걷기|걸었|걸음|걷고/.test(r)&&!/못|안\s*걸/.test(r)){if(!/할\s*거|할래|해야|걸을/.test(r)){out.push({...one({}).actions[0],...t,do:'walk'});walk=true}r=r.replace(/(\d+\s*분\s*)?(동안\s*)?(산책|걷기|걸었|걷고|걸음)\S*(\s*(함|했\S*|하고))?/g,' ')}
  if(/안\s*먹|못\s*먹|굶/.test(r))continue;
  if(WISH.test(r)){d='wish';r=r.replace(WISH,' ')}else if(PLAN.test(r)){d='plan';r=r.replace(PLAN,' ')}else if(ATE.test(r)||/먹고\s*$|마시고\s*$/.test(r)){d='eat';r=r.replace(ATE,' ').replace(/(먹고|마시고)\s*$/,' ')}
  let f=food(r.replace(/(^|\s)(에|로|으로|쯤|동안)(?=\s|$)/g,' '),c);
  if(d==='wish'&&t.date&&t.date>c.today)d='plan';
  if(f==='밥'&&d==='eat'&&/밥\s*(먹|묵)/.test(part))f='';
  if(!f){if(d==='eat'||(t.hour!==null||t.slot)&&!walk)vague={...t,d};continue}
  const fut=t.date&&t.date>c.today;
  if(!d){const ok=f.split(', ').every(x=>c.known(x));if(fut)d='plan';else if(pv?.plan&&(ok||f.length<=20))d='plan';else if(ok||pv?.open&&f.length<=20&&!/[?]|뭐|뭘|인생|왜|어때|안녕|고마|귀여|사랑|심심|힘들|피곤/.test(q))d='eat';else{bare={...t,food:f};continue}}
  if(d==='eat'&&fut)d='plan';if(pv?.plan&&d==='plan'&&!t.date)t.date=pv.plan;
  const b=d==='eat'&&pv?.t&&t.hour===null&&!t.slot&&!t.date?pv.t:{};
  out.push({...one({}).actions[0],...t,...b,do:d,food:f})}
 if(out.length)return{type:'act',actions:out,date:null,food:null};
 if(/(안|못)\s*먹/.test(s))return{type:'no'};
 if(vague)return{type:'ask',t:{hour:vague.hour,min:vague.min,ampm:vague.ampm,slot:vague.slot,date:vague.date},plan:vague.d==='plan'||vague.date>c.today};
 if(bare&&bare.food.length<=14&&!/[?]|뭐|뭘|인생|왜|어때|안녕|고마|귀여|사랑|심심|힘들|피곤|날씨|이름|누구|하지|해줘/.test(q))return{type:'maybe',a:bare};
 return{type:'off'}}
return{parse}})();
