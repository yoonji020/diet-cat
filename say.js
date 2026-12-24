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
const NOTIME='(?=\\s|$|아침|점심|저녁|밤|새벽|오전|오후)',WD=new RegExp('(?:^|\\s)(?:(지난|저번|이번|다음)\\s*(주)?\\s*)?([월화수목금토일])(?:요일|욜)(?:날)?(?:에|은|는|꺼|거)?'+NOTIME),BACK=new RegExp('(?:^|\\s)(엊그제|엊그저께|그끄저께|(\\d{1,2})일\\s*전|하루\\s*전|이틀\\s*전|사흘\\s*전|일주일\\s*전)(?:에|은|는|꺼|거)?'+NOTIME);
// "끓여먹음"의 끓여처럼 먹다 앞에 붙는 말, "어제 먹다 남은"처럼 음식을 꾸미는 말
const COOK=/(^|\s)(끓여|구워|집어|사|볶아|튀겨|삶아|쪄|비벼|말아|데워|까|배달\s*시켜|시켜|만들어|해|꺼내|챙겨|얻어|주워|찍어|발라|싸)(?:서|다)?\s*(?=먹|마시|마셨|마심|마실)/g,LEFT=/(^|\s)(?:(?:그저께|그제|어제|엊그제|어젯밤|[월화수목금토일]요일)(?:에)?\s*(?:(?:아침|점심|저녁|밤)(?:에|으로)?\s*)?)?(?:시켜\s*)?먹(?:다가?|고)\s*남(?:은|긴)\s*(?:(?:거|것)(?=\s|$))?/g;
// 수량. 뒤에 다른 음식이 이어지면 여기서 나눈다
const QN='(?:하나|둘|셋|넷|(?:\\d+(?:\\.\\d+)?|한|두|세|네|다섯|반)\\s*(?:개|알|조각|쪽|장|줄|잔|컵|그릇|공기|인분|접시|캔|병|봉지|봉|판|마리|모|입|덩이|ml|g))',QCUT=new RegExp('(?:^|\\s)'+QN+'(?=\\s)','g'),QALL=new RegExp('(^|\\s)'+QN+'(?=\\s|$)','g');
const HEAD=/(샐러드|피자|버거|빵|토스트|라떼|우동|카레|덮밥|볶음밥|비빔밥|파스타|스파게티|케이크|샌드위치|김밥|라면|떡볶이|돈까스|돈가스|쉐이크|셰이크|스무디|주스|죽|국|찌개|탕|전|구이|볶음|찜|튀김|무침|조림|밥|면)$/;
const sp=s=>s.replace(/\s+/g,' ').trim(),h0=x=>N[x]??+x;
function time(s,c){const o={hour:null,min:null,ampm:null,slot:null,date:null};let m;
 const cut=x=>{s=sp(s.slice(0,x.index)+' '+s.slice(x.index+x[0].length))};
 if((m=s.match(/(\d{1,2})월\s*(\d{1,2})일(?:에|날)?/))){const y=+c.today.slice(0,4),mk=y=>y+'-'+String(m[1]).padStart(2,'0')+'-'+String(m[2]).padStart(2,'0');o.date=mk(y);cut(m)}
 else if((m=s.match(new RegExp('(?:^|\\s)'+DAY+'(?:에|은|는|꺼|거)?(?=\\s|$|아침|점심|저녁|밤|새벽|오전|오후)')))){const d={그저께:-2,그제:-2,어제:-1,어젯밤:-1,오늘:0,내일:1,모레:2}[m[1]];o.date=c.plus(c.today,d);if(m[1]==='어젯밤')o.slot='저녁';cut(m)}
 else if((m=s.match(new RegExp('(?:^|\\s)(?:(지난|저번|이번|다음)\\s*(?:주\\s*)?)?주말(?:에|에는|엔|은)?'+NOTIME)))){const n=(new Date(c.today+'T00:00:00Z').getUTCDay()+6)%7;
  o.date=c.plus(c.today,m[1]==='다음'?12-n:m[1]==='이번'?(n>5?0:5-n):!m[1]&&c.fut?(n>5?0:5-n):n===6&&!m[1]?-1:-(n+2)%7||-7);cut(m)}
 else if((m=s.match(BACK))){const w=m[1].replace(/\s/g,'');o.date=c.plus(c.today,-(m[2]?+m[2]:/^하루/.test(w)?1:/^사흘|^그끄/.test(w)?3:/^일주일/.test(w)?7:2));cut(m)}
 else if((m=s.match(WD))){const i='월화수목금토일'.indexOf(m[3]),n=(new Date(c.today+'T00:00:00Z').getUTCDay()+6)%7;
  o.date=c.plus(c.today,m[2]||m[1]==='이번'||m[1]==='다음'?i-n+({이번:0,다음:7}[m[1]]??-7):c.fut?((i-n+7)%7||7):-((n-i+7)%7||7));cut(m)}
 if((m=s.match(TIME))){const p=m[1]||'';let h=m[2]!==undefined?h0(m[2]):+m[4];const mi=m[2]!==undefined?(m[3]==='반'?30:m[3]?parseInt(m[3]):0):+m[5];
  if(h<=24&&mi<60){let ap=/새벽|아침|오전/.test(p)?'am':/점심|낮|오후|저녁/.test(p)?'pm':p==='밤'?(h===12||h<5?'am':'pm'):null;if(p==='점심'&&h===11||p==='낮'&&h===11)ap='am';if(h===24)h=0;if(h===12&&ap==='am'){h=0}
   o.hour=h;o.min=mi;o.ampm=h>12||h===0?null:ap;o.slot={아침:'아침',점심:'점심',저녁:'저녁'}[p]||null;cut(m)}}
 else if((m=s.match(AGO))&&(m[1]||m[2]||m[3])){let t=c.now-((m[1]?h0(m[1]):0)*60+(m[2]?+m[2]:m[3]?30:0));o.date=c.today;if(t<0){t+=1440;o.date=c.plus(c.today,-1)}o.hour=Math.floor(t/60);o.min=t%60;o.ampm=o.hour<12?'am':'pm';cut(m)}
 else if((m=s.match(SLOT))){o.slot=m[1];cut(m)}
 else if((m=s.match(/(?:^|\s)(새벽|밤|야식|간식|낮)(?:으로|에)(?=\s|$)/))){if(m[1]==='밤'||m[1]==='야식')o.slot='저녁';cut(m)}
 return[o,s]}
const JO=['이랑','랑','하고','을','를','도','은','는','이','가','만','로'];
// 줄임말, 사투리, 돌려 말하기를 먼저 "먹었어"나 "먹을 거야"로 바꾼다
const TODAY=s=>/오늘|내일|모레|요일|욜|주말|다음\s*주|\d일/.test(s)?s:'오늘 '+s;
const plain=s=>sp((/(^|\s)(?:이따가?|이따)(?=\s)/.test(s)?TODAY(s.replace(/(^|\s)이따가?(?=\s)/,'$1')):/(^|\s)(?:배달\s*)?(?:시킬|주문할|시키자)/.test(s)?TODAY(s):s).replace(/(?:으로|로)?\s*때(?:움|웠|웟)\S*/g,' 먹었어').replace(/(?:으로|로)?\s*때울\s*(?=거|꺼|래|게|까|듯)/g,' 먹을 ').replace(/\s+때림\S*/g,' 먹었어')
 .replace(/\s*(?:뚝딱|순삭|클리어|흡입)\S*(?:\s*(?:했|함|해치)\S*)?/g,' 먹었어').replace(/\s+(?:깠\S*|깜(?=[.!~]*$))/g,' 먹었어')
 .replace(/머겄\S*|머것(?:어|다|음)\S*|머거(?:써|따|쓰)\S*/g,'먹었어').replace(/(^|\s)(?:묵었\S*|묵엇\S*|묵음|무따\S*|뭇(?:다|따)\S*|무쓰|ㅁㅇ+|ㅁㄱㅇ+)(?=[\s.!~ㅋㅎ]|$)/g,'$1먹었어').replace(/마셧\S*|마셔(?:따|써)\S*/g,'마셨어')
 .replace(/(^|\s)(?:배달\s*)?(?:시킬|주문할|포장할|싸\s*갈)\s*(?=거|꺼|래|게|까|예정|것|듯)/g,'$1먹을 ').replace(/(^|\s)시키자\S*/g,'$1먹자'));
const SKIP=/(?:^|\s)(?:(?:어제|오늘)(?:은|는)?\s*)?(?:아침|점심|저녁|밥|끼니)(?:밥)?(?:은|는|을|를|도)?\s*(?:그냥\s*)?(?:건너\S*|패스\S*|스킵\S*|거름|거르\S*|걸렀\S*|생략\S*)(?:\s*(?:했|함|할|하)\S*)?/g;
// 음식이 아니라 체크리스트에 표시할 약과 영양제
const MED=/^(?:\S+\s)*?(?:(?:아침|점심|저녁|자기\s*전)?\s*(?:[가-힣]*약|비타민\s*[a-z]?\d*|영양제|유산균|오메가\s*(?:3|쓰리)|철분제?|마그네슘|루테인|밀크씨슬))$/i,med=f=>MED.test(noq(f).replace(/\s*(하나|둘|셋)$/,''))&&!/(독|농|쥐|치)약$/.test(f);
const noq=s=>sp(s.replace(QALL,' '));
function cutq(p,c){for(const m of p.matchAll(QCUT)){const i=m.index+m[0].length,a=p.slice(0,i).trim(),b=p.slice(i).trim();if(!noq(a)||!noq(b)||!c.known(noq(a)))continue;const l=cutq(b,c);if(l.length>1||(noq(b)!==b?c.known(noq(b)):c.exact(b)))return[a,...l]}return[p]}
// 한 덩어리로 적힌 음식 여러 개를 나눈다. 양쪽 다 아는 음식일 때만 나눈다
function several(s,c){let had=/,/.test(s);const out=[],ex=x=>c.exact(noq(x));
 for(const p of s.split(/\s*,\s*/)){let w=[];const end=()=>{if(w.length)out.push(w.join(' '));w=[]};const ws=p.split(' ');
  ws.forEach((x,i)=>{const m=i<ws.length-1&&x.match(/^(.*?)(이랑|랑|하고)$/);if(!m)return w.push(x);had=true;const a=[...w,m[1]].join(' ').trim();if(m[1])w.push(m[2]==='이랑'&&ex(a+'이')?m[1]+'이':m[1]);end()});end()}
 return out.flatMap(p=>cutq(p,c)).flatMap(p=>{if(ex(p))return[p];const m=p.match(/^(.+?)에\s+(.+)$/);return m&&ex(m[1])&&ex(m[2])?[m[1],m[2]]:[p]})
  .flatMap(p=>{if(!had||ex(p))return[p];const w=p.split(' ');for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' ');if(ex(a)&&ex(b)&&!HEAD.test(noq(b)))return[a,b]}return[p]})
  .map(p=>p.replace(/^(.*\S)\s+(하나|둘|셋|넷)만?$/,(m,a,n)=>n==='하나'?a:a+' '+{둘:2,셋:3,넷:4}[n]+'개'))}
function food(s,c){s=sp(s.replace(/[.!~?…]+/g,' ').replace(/(^|\s)(나는|나|난|내가|방금|지금|아까|그냥|좀|조금전에|이제|막|또|그리고|그담에|그다음에|오늘은|집에서|밖에서|진짜|너무|다|음식|기록해줘|기록해|기록|적어줘|추가해줘|추가|간단히|대충|했어|함|해서|배고파서|맛있게|혼자|친구랑|엄마랑|가족이랑)(?=\s|$)/g,' ').replace(/(^|\s)(나|난|또|좀|다|막)(?=\s|$)/g,' '));
 s=s.replace(/^[,\s]+|[,\s]+$/g,'');if(!s)return'';
 const p=several(s,c).map(x=>{for(const j of JO)if(x.length>j.length+0&&x.endsWith(j)){const y=x.slice(0,-j.length).trim();if(!y)continue;if('을를'.includes(j)||(c.known(y)&&!c.exact(x)))return y}return x});return p.join(', ')}
const verb=s=>s.replace(WISH,' ').replace(PLAN,' ').replace(ATE,' ').replace(/(먹고|마시고)\s*$/,' ');
function meals(part,c){const has=x=>{const[t,r]=time(x,c),f=food(verb(r),c);return(t.hour!==null||!!t.slot)&&!!f&&f.split(', ').every(y=>c.known(noq(y)||y))};
 const out=[];let from=0;const re=new RegExp('\\s(?=(?:아침|점심|저녁)(?:밥)?(?:으로|에는|에|은|엔|때)?\\s|(?:'+PART+'\\s*)?(?:'+HR+'\\s*시(?!간)|\\d{1,2}:\\d{2}))','g');
 for(const m of part.matchAll(re))if(has(part.slice(from,m.index))&&has(part.slice(m.index))){out.push(part.slice(from,m.index).trim());from=m.index+1}
 out.push(part.slice(from).trim());return out}
function parse(q,c){
 let s=plain(sp(q));const pv=c.prev;const one=a=>({type:'act',actions:[{do:'eat',food:null,date:null,hour:null,min:null,ampm:null,slot:null,memo:null,...a}],date:null,food:null});
 // 체크하기, 체크 빼기: "물 한잔 체크해줘"
 {const m=s.match(/^(.+?)\s*체크\s*(?:(취소|빼|해제|지워|삭제)\S*(?:\s*(?:해\S*|줘\S*))?|(?:해\S*|완료|했어|했음|함|하자)?)[.!~]*$/);
  if(m&&!/뭐|오늘|몇/.test(m[1].replace(/^오늘\s/,''))){const[t,f]=time(m[1],c),n=f.match(QALL),u=n&&sp(n[0]),k=u?.match(/^(\d+|한|하나|두|둘|세|셋|네|넷|다섯)/);let g=noq(f).replace(/(을|를)$/,'').replace(/^(방금|아까)\s/,'');
   if(g)return one({date:t.date,slot:t.slot,do:'check',food:g,ask:1,off:!!m[2],n:/ml$|g$/i.test(u||'')||/\d\s*(리터|l)(\s|$)/i.test(f)?null:k?({한:1,하나:1,두:2,둘:2,세:3,셋:3,네:4,넷:4,다섯:5}[k[1]]??+k[1]):1})}}
 // 취소, 지우기: "방금 거 취소해줘", "라면 삭제해줘"
 {const m=s.match(/^(.*?)\s*(?:(?:취소|삭제)\s*(?:해\S*|할래\S*|부탁\S*|요|좀)?|(?:지워|없애|빼)\s*(?:줘\S*|주\S*|버려\S*|달라\S*)|지울래\S*)[.!~]*$/);
  if(m){let x=m[1],w=/(^|\s)찜(?:에서|한|했던|목록(?:에서)?)?(?=\s|$)/.test(x)?'wish':/계획/.test(x)?'plan':'meal';const all=/전부|모두|싹|(^|\s)다$/.test(x);
   x=x.replace(/(^|\s)찜(?:에서|한|했던|목록(?:에서)?)?(?=\s|$)/g,' ').replace(/(^|\s)\S*(?:계획)\S*/g,' ').replace(/(^|\s)(?:방금|아까|마지막|기록\S*|먹은|먹었던|마신|적은|넣은|한|거|것|건|그거|그건|이거|좀|전부|모두|싹|다)(?=\s|$)/g,' ').replace(/(방금|아까|먹은|적은)\s*(거|것|건)?(?=\s|$)/g,' ');
   const[t,f]=time(sp(x),c),g=food(f.replace(/(^|\s)(?:거|것|건)(?=\s|$)/g,' '),c);return{type:'undo',of:w==='meal'&&t.date>c.today?'plan':w,food:g?noq(g)||g:'',date:t.date,all,when:!!t.date||t.hour!==null||!!t.slot}}}
 // 찜하기: "초밥 찜해줘"
 {const v='(?:추가|넣|적|담|올려)\\S*(?:\\s*(?:해|놔|줘|둬)\\S*)?|(?:해\\s*(?:줘|주|놔|둬|두|달)|할래|하자|했어|함)\\S*(?:\\s*(?:줘|놔|둬)\\S*)?',m=s.match(new RegExp('^찜(?:\\s*목록)?에\\s+(.+?)(?:\\s+(?:'+v+'))?[.!~]*$'))||s.match(new RegExp('^(.+?)(?:을|를|도)?\\s*찜(?:\\s*목록)?(?:에)?\\s*(?:'+v+')[.!~]*$'))||s.match(/^(.+?)\s+찜[.!~]*$/);
  if(m&&!(/찜[.!~]*$/.test(s)&&c.exact(m[1]+'찜'))){const f=food(m[1],c);if(f)return one({do:'wish',food:f})}}
 // 마지막으로 먹은 때 묻기
 if(/(마지막|최근|제일\s*나중)\S*.*(먹|마신|마셨|산책|걸은|걸었|걷)/.test(s)&&/언제|며칠|날|뭐|뭘|알려|[?]$/.test(s)||/(먹은|마신|산책한|걸은)\s*(?:게|건|거|날|지)\S*\s*(?:언제|며칠)/.test(s)){
  if(/산책|걸은|걸었|걷/.test(s))return{type:'last',walk:true,food:''};
  return{type:'last',food:noq(food(s.replace(/(^|\s)(?:마지막|최근|제일\s*나중)\S*/g,' ').replace(/(^|\s)(?:먹은|먹었\S*|마신|마셨\S*|게|건|거|것|날|날이|지|언제\S*|며칠\S*|뭐\S*|뭘|알려\S*|돼\S*|됐\S*|이야|야)(?=[\s?]|$)/g,' ').replace(/[?]/g,' '),c))}}
 // 앞 기록 고치기: "아까 그거 두 개였어"
 {const m=s.match(/^(?:아니\s*)?(?:(?:아까|방금)\s*)?((?:그거|그건|그게|거|먹은\s*(?:거|건))\s+)?(.+?)\s*(?:이었\S*|였\S*|이야|야|임|(먹었\S*|먹음))[.!~]*$/);
  if(m&&!/뭐|누구|왜|언제|얼마|몇|아니/.test(m[2])){const x=sp(m[2]).replace(/\s*만$/,''),qt=new RegExp('^(?:'+QN+'|반)$').test(x);
   if(qt&&(m[1]||!m[3]))return one({do:'fix',ref:1,qty:{하나:'',둘:'2개',셋:'3개',넷:'4개'}[x]??x});
   if(m[1]&&!m[3]){const[t,f]=time(x,c),g=food(f,c);if(t.hour!==null&&!g)return one({...t,do:'fix',ref:1});if(g&&c.known(noq(g)))return one({...t,do:'fix',ref:1,food:g})}}}
 if(SKIP.test(s)){SKIP.lastIndex=0;s=sp(s.replace(SKIP,' ').replace(/^\s*(?:하고|했고|고)\s/,' '));if(!s||/^(오늘|어제|나|난|은|는)*$/.test(s))return{type:'no'}}SKIP.lastIndex=0;
 if(/^(?:오늘은?\s*)?(?:패스|스킵)[.!~]*$/.test(s))return{type:'no'};
 // 칼로리와 먹은 양 묻기
 if(/몇\s*(?:칼로리|kcal|칼\b)|칼로리\s*(?:는|가|은)?\s*(?:얼마|몇|알려|어떻게|합계|어때|높)|총\s*칼로리|얼마나\s*(?:많이\s*)?(?:먹었|먹은|마셨)/i.test(s)){const amt=/얼마나/.test(s)&&!/칼로리/.test(s);let[t,f]=time(s,c);f=food(f.replace(/(?:몇\s*)?(?:칼로리|kcal)\S*|얼마\S*|총|합계|합쳐서|다\s*해서|전부|몇|많이|알려\S*|어떻게\S*|어때\S*|높\S*|먹었\S*|먹은\S*|먹음|마셨\S*|거야|거지|거|지금까지|돼\S*|되\S*|이야|[?]/gi,' '),c);
  return f&&f.split(', ').every(x=>c.known(noq(x)))?amt?{type:'look',date:null,food:f}:{type:'kcal',food:f}:{type:'total',date:t.date}}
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
 s=sp(s.replace(LEFT,'$1').replace(COOK,'$1'));
 const out=[];let walk=false,bare=false,vague=null;
 for(const whole of s.split(/(?<=먹고|마시고)\s+(?!싶|있)|(?<=먹었고|마셨고)\s+|\s*(?:그리고 나서|그다음에|그 다음에)\s*|\n|(?<=[.!])\s+/)){
 c={...c,fut:PLAN.test(whole)||WISH.test(whole)};const ms=meals(whole,c),z=ms[ms.length-1],dz=ms.length<2?null:WISH.test(z)?'wish':PLAN.test(z)?'plan':ATE.test(z)||/(먹|마시)고$/.test(z)?'eat':null;let day0=null;
 for(const part of ms){
  let[t,r]=time(part,c),d=null;if(t.date)day0=t.date;else if(day0)t.date=day0;
  if(/산책|걷기|걸었|걸음|걷고/.test(r)&&!/못|안\s*걸/.test(r)){if(!/할\s*거|할래|해야|걸을/.test(r)){out.push({...one({}).actions[0],...t,do:'walk'});walk=true}r=r.replace(/(\d+\s*분\s*)?(동안\s*)?(산책|걷기|걸었|걷고|걸음)\S*(\s*(함|했\S*|하고))?/g,' ')}
  if(/안\s*먹|못\s*먹|굶/.test(r))continue;
  if(WISH.test(r)){d='wish';r=r.replace(WISH,' ')}else if(PLAN.test(r)){d='plan';r=r.replace(PLAN,' ')}else if(ATE.test(r)||/먹고\s*$|마시고\s*$/.test(r)){d='eat';r=r.replace(ATE,' ').replace(/(먹고|마시고)\s*$/,' ')}
  d=d||dz;let f=food(r.replace(/(^|\s)(에|로|으로|쯤|동안)(?=\s|$)/g,' '),c);
  if(d==='wish'&&t.date&&t.date>c.today)d='plan';
  if(f&&!noq(f))f='';
  if(f==='밥'&&d==='eat'&&/밥\s*(먹|묵)/.test(part))f='';
  if(!f){if(d==='eat'||(t.hour!==null||t.slot)&&!walk)vague={...t,d};continue}
  const fut=t.date&&t.date>c.today;
  if(!d){const ok=f.split(', ').every(x=>c.known(x));if(fut)d='plan';else if(pv?.plan&&(ok||f.length<=20))d='plan';else if(ok||pv?.open&&f.length<=20&&!/[?]|뭐|뭘|인생|왜|어때|안녕|고마|귀여|사랑|심심|힘들|피곤/.test(q))d='eat';else{bare={...t,food:f};continue}}
  if(d==='eat'&&fut)d='plan';if(pv?.plan&&d==='plan'&&!t.date)t.date=pv.plan;
  const b=d==='eat'&&pv?.t&&t.hour===null&&!t.slot&&!t.date?pv.t:{};
  out.push({...one({}).actions[0],...t,...b,do:d,food:f})}}
 if(out.length)return{type:'act',actions:out,date:null,food:null};
 if(/(안|못)\s*먹/.test(s))return{type:'no'};
 if(vague)return{type:'ask',t:{hour:vague.hour,min:vague.min,ampm:vague.ampm,slot:vague.slot,date:vague.date},plan:vague.d==='plan'||vague.date>c.today};
 if(bare&&bare.food.length<=14&&!/[?]|뭐|뭘|인생|왜|어때|안녕|고마|귀여|사랑|심심|힘들|피곤|날씨|이름|누구|하지|해줘/.test(q))return{type:'maybe',a:bare};
 return{type:'off'}}
return{parse,med,noq}})();
