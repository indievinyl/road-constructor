const el=id=>document.getElementById(id);
const labels={district:'Районная улица',median:'Конструктивно выделенная разделительная полоса',signal:'Переход между двумя соседними регулируемыми переходами, расстояние между ними ≤ 600 м',childrenSign:'Переход в зоне действия знака 1.23 «Дети»',school:'Общеобразовательная школа',hump:'Искусственная неровность (ИН)',crash:'Очаг ДТП',island:'Островок безопасности',painted:'Разделительная полоса в разметке'};
const state={lanes:'2+2',speed:40};
for(const [id,label] of Object.entries(labels)){
 const row=document.createElement('label');row.className='tog';row.textContent=label;
 const input=document.createElement('input');input.type='checkbox';input.id=id;row.append(input);el('flags').append(row);
 if(id==='childrenSign'){
   const note=document.createElement('p');note.id='childrenEffect';note.className='note';note.hidden=true;note.setAttribute('aria-live','polite');el('flags').append(note);
 }
}
// Group controls without changing their identifiers or event handling.
const flags=el('flags');
flags.previousElementSibling.textContent='Характер улицы';
function controlGroup(id,title){const section=document.createElement('section');section.id=id;const h=document.createElement('h2');h.textContent=title;section.append(document.createElement('hr'),h);flags.parentElement.insertBefore(section,el('dailyWrap'));return section;}
const soGroup=controlGroup('soFactors','Факторы для СО');
for(const id of ['childrenSign','signal','crash','school']){soGroup.append(el(id).closest('label'));if(id==='childrenSign')soGroup.append(el('childrenEffect'));}
const standardGroup=controlGroup('standardFactors','ГОСТ 70716 · параметры перехода');
const speedLabel=el('speed').previousElementSibling;standardGroup.append(speedLabel,el('speed'),el('median').closest('label'),el('raisedWrap'),el('dailyWrap'));
el('dailyWrap').open=true;
el('dailyWrap').querySelector('summary').textContent='Суточный поток';
const speedHint=document.createElement('p');speedHint.id='speedHint';speedHint.className='note';speedHint.textContent='Скорость и суточный поток совместно определяют результат таблицы 1. Выберите суточный поток, чтобы сравнить варианты скорости.';standardGroup.insertBefore(speedHint,el('dailyWrap'));
const constructionGroup=document.createElement('section');constructionGroup.id='constructionFactors';constructionGroup.innerHTML='<hr><h2>Конструктивные особенности</h2>';standardGroup.after(constructionGroup);for(const id of ['hump','island','painted'])constructionGroup.append(el(id).closest('label'));
// Keep the optional standard assessment below the main controls.
constructionGroup.insertBefore(el('district').closest('label'),el('hump').closest('label'));
flags.previousElementSibling.remove();flags.remove();
soGroup.querySelector('h2').remove();
const assessment=document.createElement('details');assessment.id='standardAssessment';
const assessmentTitle=document.createElement('summary');assessmentTitle.textContent='Оценка перехода по ГОСТ 70716';assessment.append(assessmentTitle);
standardGroup.querySelector('h2').remove();standardGroup.querySelector('hr').remove();
assessment.append(...standardGroup.childNodes);standardGroup.remove();constructionGroup.after(assessment);

constructionGroup.append(el('painted').closest('label'),el('median').closest('label'));
el('raisedWrap').remove();
for(const id of ['painted','median'])el(id).addEventListener('input',()=>{if(el(id).checked)el(id==='median'?'painted':'median').checked=false});
assessment.style.marginTop='24px';
for(const [id,options] of [['lanes',['2+2','2+1','1+1']],['speed',[40,50,60]]]){
 for(const option of options){const button=document.createElement('button');button.value=String(option);button.textContent=id==='speed'&&option===40?'≤ 40':option;button.onclick=()=>{state[id]=option;render()};el(id).append(button)}
}
let cv,c;
function box(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function line(x,y,X,Y,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function tree(x,y,r){for(const [dx,dy,s,col] of [[3,5,1,'#91a284'],[0,0,1,'#96b482'],[-5,-3,.72,'#a9c592'],[5,-4,.55,'#b3cc9b']]){c.fillStyle=col;c.beginPath();c.arc(x+dx,y+dy,r*s,0,Math.PI*2);c.fill()}}
function car(x,y,rev,color){c.save();c.translate(x,y);if(rev)c.rotate(Math.PI);box(-33,-12,68,27,'#343e37',9);box(-34,-14,66,26,color,9);box(-19,-11,35,20,'#394c49',5);box(-11,-11,16,20,color,3);box(27,-10,3,5,'#fff8ca',1);box(27,5,3,5,'#fff8ca',1);c.restore()}
function speedSign(x,y){
 c.save();
 c.fillStyle='#fff';c.strokeStyle='#c73730';c.lineWidth=5;
 c.beginPath();c.arc(x,y,24,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle='#16201c';c.font='bold 25px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('30',x,y+1);
 c.restore()
}
function paint(canvas,a,b,m,project,height){
 cv=canvas;c=cv.getContext('2d');
 cv.height=height;c.clearRect(0,0,1080,cv.height);const h=48,gap=m?25:project.island?26:project.stripe?14:4,y0=cv.height/2-((a+b)*h+gap)/2,end=y0+(a+b)*h+gap;
 for(const y of [y0-32,end+8]){box(0,y,1080,25,'#c3d4b2');for(let i=0;i<8;i++)tree(53+i*145+(y===end+8?20:0),y+12,14+i%3*2)}
 box(0,y0-5,1080,end-y0+10,'#c6c7b9');box(0,y0,1080,end-y0,'#505956');
 for(let i=0;i<a+b;i++){let rev=i<a;const y=y0+i*h+(rev?0:gap);
 if(i!==0 && i!==a){c.setLineDash([32,21]);line(0,y,1080,y,'#daddce',2);c.setLineDash([])}
 for(const x of [110,600,985]){let d=rev?-1:1;line(x-17*d,y+24,x+15*d,y+24,'#d5d9d3',3);line(x+15*d,y+24,x+6*d,y+18,'#d5d9d3',3);line(x+15*d,y+24,x+6*d,y+30,'#d5d9d3',3)}
 car([320,776,444,685][i%4],y+24,rev,['#c7d69d','#dcd7c7','#eaae75','#94b7ac'][i%4])
 }
 box(0,y0+a*h,1080,gap,m?'#b2c69c':'#505956');
 if(!m){line(0,y0+a*h+gap/2,1080,y0+a*h+gap/2,'#e8e6d6',2)}
 box(490,y0-32,76,end-y0+65,'#d5d3bf');
 for(const [start,finish] of [[y0,y0+a*h],[y0+a*h+gap,end]]){box(490,start,76,finish-start,'#505956');for(let y=start+3;y<finish;y+=13)box(494,y,68,Math.min(7,finish-y),'#faf6de')}
 const center=y0+a*h;
 if(project.stripe){box(0,center,490,gap,'#505956');box(566,center,514,gap,'#505956');for(const y of [center+1,center+gap-1]){line(0,y,490,y,'#f6f2dc');line(566,y,1080,y,'#f6f2dc')}for(let x=0;x<1080;x+=20){if(x>480&&x<566)continue;line(x,center+2,x+8,center+gap-2,'#e9e7cf',2)}}
 if(project.hump){
   const approaches=[[372,m?center+gap:y0,end],[705,y0,m?center:end]];
   for(const [x,top,bottom] of approaches){
     box(x,top,15,bottom-top,'#c8c4af');
     for(let y=top;y<bottom;y+=10){
       box(x,y,7,Math.min(5,bottom-y),'#4f5654');
       box(x+8,y,7,Math.min(5,bottom-y),'#f9f6e7');
     }
   }
 }
 if(project.island){for(const x of [471,565]){box(x,center,20,gap,'#edc16b',8);box(x+4,center+4,12,gap-8,'#6b6e64',5)}}
 for(const [upper,removed] of [[true,project.before[0]>a],[false,project.before[1]>b]]){
 if(!removed)continue;
 const py=upper?y0-38:end;
 box(0,py,1080,38,'#58605d');
 // The buffer follows the full crossing frontage, including its walking route.
 box(380,py+1,300,36,'#666e67');
 line(380,py+1,680,py+1,'#f6f3e2',2);
 line(380,py+37,680,py+37,'#f6f3e2',2);
 for(let y=py+3;y<py+36;y+=13)box(494,y,68,Math.min(7,py+36-y),'#faf6de');
 for(const [left,right] of [[380,490],[566,680]]){
   c.save();
   c.beginPath();c.rect(left,py+1,right-left,36);c.clip();
   for(let x=left-38;x<right;x+=15)line(x,py+37,x+36,py+1,'#f5f2df',3);
   c.restore();
   c.strokeStyle='#f5f2df';c.lineWidth=2;c.strokeRect(left,py+1,right-left,36);
 }
 for(const x of [40,140,240,770,870,970]){c.strokeStyle='#faf6de';c.lineWidth=1.5;c.strokeRect(x,py+2,90,34);car(x+45,py+19,upper,'#a9b6b1')}
 }
 if(project.signal){
 for(const [x,yTop,yBottom,upper] of [[634,y0,center,true],[422,center+gap,end,false]]){
 box(x,yTop+1,7,yBottom-yTop-2,'#fffde7');
 const sy=upper?y0-72:end+40;
 box(x-9,sy,24,37,'#21352c',5);
 for(const [i,color] of ['#ed725c','#b29f64','#668b70'].entries()){c.fillStyle=color;c.beginPath();c.arc(x+3,sy+8+i*10,4,0,Math.PI*2);c.fill()}
 }}
 if(project.t7){for(const [x,y] of [[630,y0-30],[420,end+10]]){box(x,y,20,20,'#24382c',4);c.fillStyle='#f6c651';c.beginPath();c.arc(x+10,y+10,6,0,Math.PI*2);c.fill()}}
 c.fillStyle='#315842';c.font='600 17px Arial';c.fillText('←   '+a+' '+(a===1?'полоса':a<5?'полосы':'полос'),34,y0-49);c.fillText(b+' '+(b===1?'полоса':b<5?'полосы':'полос')+'   →',34,end+62);
 if(project.district&&!project.signal){speedSign(850,y0-67);speedSign(225,end+67)}
 cv.setAttribute('aria-label','Предлагаемый профиль '+a+'+'+b+(project.signal?', светофоры и стоп-линии':'')+(m?', с разделительной полосой':'')+(project.district&&!project.signal?', проектное ограничение 30 км/ч':''))
}
// Observations describe the actual location, never the proposed design.
// null means the crossing feature has not been visually verified.
const signalComment='Интенсивности на этом участке неизвестны. Возможно, СО избыточный. Без замеров это только предположение.';
const streets=[
 {id:'island100',address:'1+2 · островок безопасности',point:'37.442449,55.851000',lanes:'2+1',median:false,island:true,signal:false,customUrl:'https://yandex.ru/maps/213/moscow/?l=mrc&ll=37.442449%2C55.851000&mrc%5Bid%5D=3101752367&mrc%5BsegmentIndex%5D=100&z=20.02',note:'На переднем плане виден островок. Светофор виден только вдали.'},
 {id:'cosmos',address:'Улица Космонавтов',point:'37.654726,55.821373',heading:180,pitch:-13,lanes:'2+2',median:true,signal:true,note:'На снимке светофор, вероятно, закрыт чехлом. Режим указан по описанию участка. '+signalComment},
 {id:'ost',address:'1-я Останкинская улица',point:'37.614152,55.823939',heading:38,pitch:-15,lanes:'1+1',median:false,anyMedian:true,signal:true,note:signalComment},
 {id:'sel',address:'Сельскохозяйственная улица',point:'37.641930,55.836072',heading:265,pitch:-12,lanes:'1+1',median:false,anyMedian:true,signal:true,note:signalComment},
 {id:'north12',address:'55.834162, 37.636844',point:'37.636844,55.834162',heading:165,pitch:-4,lanes:'2+1',median:false,anyMedian:true,signal:true,note:signalComment},
 {id:'vladimirskaya',address:'1-я Владимирская улица · 55.757746, 37.774970',point:'37.774970,55.757746',heading:160,lanes:'2+2',median:false,signal:false,island:true,note:'Пример 2+2 с островком без СО по указанной вами точке.'},
 {id:'efremova',address:'Улица Ефремова, у домов 13 и 12с2',point:'37.57375,55.72445',heading:225,lanes:'1+1',median:false,signal:false,note:'1+1, без разделительной полосы; нерегулируемый переход, парковка по краям.'},
 {id:'mytnaya',address:'Мытная улица, у дома 7',point:'37.6172,55.72205',heading:345,lanes:'2+1',median:false,signal:false,note:'Пример 2+1 без разделительной полосы. Встречная полоса используется общественным транспортом; направление требует уточнения.'},
 {id:'lugovoy',address:'Луговой проезд, у дома 9к1',point:'37.752957,55.647176',heading:90,lanes:'2+2',median:false,signal:true,note:'2+2 без разделительной полосы. На панораме есть светофор и стоп-линии.'},
 {id:'vlad-raised',address:'1-я Владимирская улица · 55.757741, 37.775075',point:'37.775231,55.757794',heading:303,lanes:'2+2',median:true,signal:false,note:'Нерегулируемый переход с конструктивной разделительной полосой.'},
 {id:'plekhanova',point:'37.765755,55.744844',heading:151.5,address:'Улица Плеханова',lanes:'1+1',median:false,signal:false,note:'Парковка с двух сторон, нерегулируемый переход.'},
 {id:'one1',point:'37.496778,55.868366',heading:310,address:'Клинская улица',lanes:'1+1',median:false,stripe:true,signal:false,note:'Разделительная полоса в разметке, парковка с двух сторон.'},
 {id:'novo',point:'37.761285,55.671184',heading:117,address:'Новороссийская улица · 11 декабря 2026',lanes:'1+1',median:false,stripe:true,signal:null,customUrl:'https://yandex.ru/maps/213/moscow/?l=mrc&ll=37.761285%2C55.671184&mrc%5Bid%5D=3212693402&mrc%5BsegmentIndex%5D=98&z=19.81',note:'1+1 с разделительной полосой в разметке. Режим перехода по кадру не подтверждён.'},
 {id:'user-island',address:'Пример 2+1 с островком · выбранная вами точка',point:'37.441727,55.850198',heading:0,lanes:'2+1',median:false,signal:null,island:true,customUrl:'https://yandex.ru/maps/213/moscow/?l=mrc&ll=37.441727%2C55.850198&mrc%5Bid%5D=3197913941&mrc%5BsegmentIndex%5D=101&z=17.66',note:'Пример с островком по вашей ссылке. Островок не считается протяжённой разделительной полосой.'}
];

const refresh=document.createElement('button');
refresh.type='button';refresh.textContent='↻';refresh.title='Другая панорама';refresh.setAttribute('aria-label',refresh.title);
refresh.style.cssText='font-size:22px;border:1px solid #bdcebf;border-radius:50%;width:36px;height:36px;cursor:pointer;background:white;color:#205544;flex:none';
el('panoLink').before(refresh);
const gaps=document.createElement('details');gaps.style.padding='16px 24px';
gaps.innerHTML='<summary>Каких панорам не хватает</summary>';
const kinds=['Без разделительной полосы','Разделительная полоса в разметке','Конструктивная разделительная полоса'];
const kind=s=>s.median?2:s.stripe?1:0;
const fits=(s,lanes,k,signal)=>s.lanes===lanes&&(s.anyMedian||kind(s)===k)&&s.signal===signal;
for(const lanes of ['1+1','2+1','2+2','3+1','3+3']){
 const row=document.createElement('p');row.innerHTML='<b>'+lanes+'</b>';
 kinds.forEach((label,k)=>{
 const missing=[false,true].filter(signal=>!streets.some(s=>fits(s,lanes,k,signal)));
 if(missing.length)row.innerHTML+='<br>'+label+' — '+missing.map(v=>v?'с СО':'без СО').join(' и ');
 });gaps.append(row)
}
el('photoSection').append(gaps);
const bump=document.createElement('div');bump.hidden=true;
bump.innerHTML='<p style="padding:0 24px"><b>ИН · Крылатские Холмы, 24</b> · <a href="https://t.me/KrylatskoeLIVE/21991" target="_blank" rel="noopener">Фото с места ↗</a></p><iframe loading="lazy" title="ИН на Крылатских Холмах" style="width:100%;height:370px;border:0"></iframe>';
gaps.before(bump);
function panorama(scheme,mode,change=false){
 const lanes=scheme.lanes.join('+'),k=kind(scheme);
 const key=[lanes,k,scheme.signal,scheme.island,scheme.hump,mode].join('/');
 if(!change&&state.profileKey===key&&state.hasHump===el('hump').checked)return;
 state.profileKey=key;state.hasHump=el('hump').checked;
 bump.hidden=!(scheme.hump||el('hump').checked);
 if(!bump.hidden&&!bump.lastElementChild.hasAttribute('src'))bump.lastElementChild.src='https://t.me/KrylatskoeLIVE/21991?embed=1';
 let pool=streets.filter(s=>fits(s,lanes,k,scheme.signal));
 const island=scheme.island==='modular';
 const preferred=pool.filter(s=>!!s.island===island);
 if(preferred.length)pool=preferred;
 if(!scheme.signal)pool.push(...streets.filter(s=>fits(s,lanes,k,null)&&!!s.island===island));
 refresh.hidden=pool.length<2;
 refresh.onclick=()=>panorama(scheme,mode,true);
 el('photoProfile').textContent=mode+' · '+lanes+' · '+(scheme.signal?'Со светофором':'Без светофора')+' · '+kinds[k];
 if(!pool.length){
   state.photo=null;el('photoAddress').textContent='';
   for(const id of ['panoFrame','panoLink','photoScope','photoAudit'])el(id).hidden=true;
   el('photoMissing').hidden=false;el('photoMissing').textContent='Для этой конфигурации пока нет панорамы.';return;
 }
 const choices=change?pool.filter(s=>s.id!==state.photo):pool;
 const street=choices[Math.floor(Math.random()*choices.length)];
 const differences=[];
 if(street.anyMedian&&k)differences.push('На панораме разделительная полоса не подтверждена.');
 if(island&&!street.island)differences.push('Островок на панораме не подтверждён.');
 if(!island&&street.island)differences.push('В примере есть островок.');
 if(street.lanes!==lanes)differences.push('Полосность примера '+street.lanes+' отличается от схемы '+lanes+'.');
 if(street.signal!==null&&street.signal!==scheme.signal)differences.push(street.signal?'В примере есть светофор и стоп-линии; в предложении их нет.':'В примере нерегулируемый переход; в предложении предусмотрены светофор и стоп-линии.');
 el('panoFrame').hidden=!!street.customUrl;el('panoLink').hidden=false;
 el('photoMissing').hidden=true;el('photoScope').hidden=false;el('photoAudit').hidden=true;
 el('photoScope').textContent='Пример похожей улицы. '+street.note+' '+differences.join(' ');
 el('photoAddress').textContent='Москва · '+street.address;
 const photoId=street.id;
 if(state.photo===photoId)return;
 state.photo=photoId;
 const params=new URLSearchParams({l:'stv,sta',ll:street.point,'panorama[point]':street.point,'panorama[direction]':street.heading+','+(street.id==='one1'?6.461954:street.pitch||0),'panorama[span]':'105,70','panorama[full]':'true',z:'18'});
 el('panoFrame').hidden=!!street.customUrl;
 el('panoLink').textContent=!!street.customUrl?'Открыть снимок № '+new URL(street.customUrl).searchParams.get('mrc[segmentIndex]')+' в Яндекс Картах ↗':'Яндекс Панорамы ↗';
 if(!street.customUrl)el('panoFrame').src=street.customUrl?street.customUrl.replace('https://yandex.ru/maps/213/moscow/','https://yandex.ru/map-widget/v1/'):'https://yandex.ru/map-widget/v1/?'+params;
 el('panoLink').href=street.customUrl||'https://yandex.ru/maps/213/moscow/?'+params;
}
function crossingScheme(a,b,median,project){
 const parking=[project.before[0]>a,project.before[1]>b];
 return {lanes:[a,b],direction:'two-way',crossing:true,median:Boolean(median),stripe:Boolean(project.stripe),parking,buffers:parking.slice(),signal:Boolean(project.signal),stopLines:Boolean(project.signal),island:project.island?'modular':'none',hump:Boolean(project.hump),t7:Boolean(project.t7),speedSign:project.district&&!project.signal?30:'none'};
}
function updateSplit(){
 const percent=Number(el('compareRange').value);
 el('compareStage').style.setProperty('--cut',percent+'%');
 el('allBefore').hidden=percent===0;
 el('allBefore').setAttribute('aria-pressed',percent===100);
 el('allAfter').hidden=percent===100;
 el('allAfter').setAttribute('aria-pressed',percent===0);
 el('compareRange').setAttribute('aria-valuetext',percent===0?'Предложение целиком':percent===100?'Было целиком':'Было слева '+percent+'%, предложение справа '+(100-percent)+'%');
 const scheme=percent===100?state.sourceScheme:state.projectScheme;
 if(scheme)panorama(scheme,percent===100?'Исходная схема':'Предлагаемая схема');
}
function draw(a,b,m,project){
 const [oldA,oldB]=project.before;project.island=el('island').checked;project.stripe=el('painted').checked;
 const height=Math.max(480,Math.max(a+b,oldA+oldB)*48+225);
 paint(el('original'),oldA,oldB,m,{before:project.before,hump:el('hump').checked,island:el('island').checked,stripe:el('painted').checked},height);
 el('original').setAttribute('aria-label','Исходный профиль '+oldA+'+'+oldB);
 paint(el('map'),a,b,m,project,height);
 state.sourceScheme=crossingScheme(oldA,oldB,m,{before:project.before,hump:el('hump').checked,island:el('island').checked,stripe:el('painted').checked});
 state.projectScheme=crossingScheme(a,b,m,project);
 updateSplit();
}
function updatePeakTiles(){
 const factor=el('busyCrossing').checked?41:64;
 if(state.peakFactor===factor)return;
 const ceilings=[1750,3330,4730].map(capacity=>Math.ceil(capacity*factor/5000)*50);
 const format=value=>value.toLocaleString('ru');
 for(let i=0;i<ceilings.length;i++){
   let label;
   if(i===0)label='До '+format(ceilings[0])+' включ.';
   else label='Свыше '+format(ceilings[i-1])+' до '+format(ceilings[i])+' включ.';
   el('bandLabel'+i).textContent=label;
   el('peak'+i).checked=false;
 }
 state.peakFactor=factor;
}
function render(){
 const single=state.lanes==='1+1', asymmetric=state.lanes==='2+1';
 if(state.lastProfile!==state.lanes){
   for(let i=0;i<3;i++)el('peak'+i).checked=false;
   state.lastProfile=state.lanes;
 }
 el('peakWrap').hidden=single;
 el('peakWrap').querySelector('legend').firstChild.nodeValue=asymmetric
   ? 'Максимальная интенсивность в направлении с двумя полосами, прив. ед./ч '
   : 'Пик в наиболее загруженном направлении, прив. ед./ч ';
 updatePeakTiles();
 const m=el('median').checked,crash=el('crash').checked;
 const base=m?1000:600;
 const t=crash?base*0.8:base;
 el('adjustment').textContent=crash?'Очаг ДТП: по проектному правилу '+base+' × 0,8 = '+t+' авт./ч.':'';
 const signature=String(t);
 if(state.signature&&state.signature!==signature){el('above').checked=false;el('below').checked=false;el('ped').checked=false}
 state.signature=signature;
 if(!el('above').checked)el('ped').checked=false;
 const unknown=el('unknown').checked,selected=unknown||el('above').checked||el('below').checked;
 const selection=tileIndex('daily',5);
 const daily=selection!==null&&selection<4?selection:null,needsPeak=!single&&unknown&&daily===null;
 el('pedLimit').textContent=150;
 el('pedWrap').hidden=!el('above').checked;
 
 const peakBand=single?null:tileIndex('peak',3);
 const prompt=!selected?'Выберите, достигнут ли порог за 8 часов.':needsPeak&&peakBand===null?(asymmetric?'Выберите максимальную интенсивность в направлении с двумя полосами.':'Выберите диапазон пиковой интенсивности для наиболее загруженного направления.'):'';
 el('pending').textContent=prompt;el('pending').hidden=!prompt;
 for(const id of ['results','brief','drawing','legend','photoSection'])el(id).hidden=Boolean(prompt);
 for(const id of ['lanes','speed'])for(const btn of el(id).children)btn.setAttribute('aria-pressed',btn.value===String(state[id]));
 el('limit').textContent=el('rT').textContent=t;el('rL').textContent=state.lanes;el('rS').textContent=state.speed===40?'≤ 40':state.speed;

 const [a,b]=state.lanes.split('+').map(Number);updateAdvice(a,b,m,{daily,peakBand});
 if(prompt&&el('district').checked){
 el('brief').hidden=false;el('brief').textContent='Ввести ограничение 30 км/ч у перехода.';el('drawing').hidden=false;el('planTitle').textContent='Районная улица · предложение 30 км/ч';
 draw(a,b,m,{before:[a,b],district:true});
 }
}

for(const [id,value] of [['allBefore',100],['allAfter',0]]){
 el(id).onclick=()=>{el('compareRange').value=value;updateSplit()};
}
const stage=el('compareStage');
function dragSplit(event){
 const rect=stage.getBoundingClientRect();
 const position=Math.min(1,Math.max(0,(event.clientX-rect.left)/rect.width));
 el('compareRange').value=Math.round(100*position);
 updateSplit();
}
stage.addEventListener('pointerdown',event=>{
 if(event.button!==0||event.target.closest('button'))return;
 stage.setPointerCapture(event.pointerId);
 dragSplit(event);
});
stage.addEventListener('pointermove',event=>{
 if(stage.hasPointerCapture(event.pointerId))dragSplit(event);
});
document.addEventListener('input',event=>{
 if(event.target.id==='compareRange')updateSplit();else render()
});
render();

function tableCode(lanes,raised,daily,speed){
 const rows=[['Д Д ДС','Д Д ДС','Д ДС Н','Д Н Н'],['Д ДС ДС','Д ДС ДС','ДС ДС Н','ДС Н Н'],['ДС ДС ДС','ДС ДС Н','ДС Н Н','Н Н Н'],['ДС ДС Н','ДС ДС Н','Н Н Н','Н Н Н']];
 const row=lanes===2?0:lanes===3?1:raised?2:3;
 const band=daily;
 return rows[row][band].split(' ')[speed<=40?0:speed===50?1:2]
}
function tileIndex(group,count){
 for(let i=0;i<count;i++)if(el(group+i).checked)return i;
 return null
}
function updateAdvice(a,b,median,{daily,peakBand}){
 const notes=[],target=[a,b];

 const spare=a>1||b>1;
 const dailyUpper=[9000,12000][daily] ?? null;
 const estimatedPeak=dailyUpper!==null&&peakBand===null?dailyUpper*0.10:null;
 const preliminary=spare&&(peakBand===0||peakBand===null&&(el('below').checked||estimatedPeak!==null));
 if(preliminary){
   target[0]=target[1]=1;
   notes.push('Проверить вариант сужения с '+a+'+'+b+' до 1+1 с платной парковкой и уширением тротуара разметкой у перехода.');
   if(estimatedPeak!==null)notes.push('Оценка по верхней границе диапазона: '+dailyUpper.toLocaleString('ru')+' авт./сут × 10% = '+estimatedPeak.toLocaleString('ru')+' авт./ч суммарно в обе стороны. 10% — проектное допущение.');
   notes.push('Это предварительная схема. Для подтверждения нужна проверка пропускной способности полос с учётом перехода и парковки.');
 }else if(peakBand!==null&&peakBand>0){
   const needed=peakBand+1;
   target[0]=needed;
   if(b!==1)target[1]=needed;
   notes.push('Предлагаемый профиль '+target.join('+')+' по выбранному диапазону пика.' + (b===1?' Во встречном направлении остаётся одна полоса.':' В каждом направлении по '+needed+' полосы.'));
 }else if(!spare)notes.push('При 1+1 сохраняем по одной полосе для встречного движения.');
 else notes.push('Для предварительной оценки сужения выберите пиковый диапазон.');
 el('parking').textContent=notes.join(' ');
 const four=target[0]+target[1]>=4,flowCriterion=el('above').checked&&el('ped').checked;
 const childrenSign=el('childrenSign').checked;
 const adjacent=el('signal').checked;
 // Project interpretation: ROSDORNII letter 01-13/657 dated 03.04.2015 (GOST 52289-2004, 7.2.15). User explicitly excludes the letter's 5 m condition from this model.
 const rule=!median&&target.every(n=>n>=2)&&(childrenSign||!adjacent);
 const reason=childrenSign?'Переход находится в зоне действия знака 1.23 «Дети».':'Для многополосного перехода не указаны два соседних регулируемых перехода на расстоянии до 600 м друг от друга.';
 
 el('speedHint').textContent=daily===null?'Без суточного потока скорость не определяет результат таблицы 1. Выберите диапазон ниже.':'Скорость и суточный поток учтены совместно по таблице 1; внутри одного диапазона результат может совпадать.';
 const code=daily===null?null:tableCode(target[0]+target[1],median,daily,state.speed);
 const signal=Boolean(flowCriterion||rule||code==='Н');
 const childrenEffect=el('childrenEffect');childrenEffect.hidden=!childrenSign;
 if(childrenSign){
   const effect=!median&&target.every(n=>n>=2)
     ?adjacent&&!flowCriterion&&code!=='Н'
       ?'Знак «Дети» исключает послабление для соседних регулируемых переходов: предлагаем СО с вызывной пешеходной фазой.'
       :'СО уже требуется для этого варианта. Знак «Дети» дополнительно исключает послабление для соседних регулируемых переходов.'
     :'Для профиля '+target.join('+')+' один знак «Дети» сам по себе не требует СО по условию полосности п. 7.2.2.';
   childrenEffect.textContent=effect+' ';
   const link=document.createElement('a');link.href='https://www.mos.ru/upload/documents/files/6980/GOSTR52289-2019TehnicheskiesredstvaorganizaciidorojnogodvijeniyaP_.pdf#page=60';link.target='_blank';link.rel='noopener noreferrer';link.textContent='ГОСТ Р 52289, п. 7.2.2 ↗';childrenEffect.append(link);
 }
 el('context').textContent=Object.entries(labels).filter(([id])=>el(id).checked&&!(signal&&id==='hump')).map(([,label])=>label).join(' · ');
 const t7=Boolean(four&&!signal&&code&&code!=='Н');
 let message;
 if(!code&&signal)message='Предложение — установить светофорный объект. '+(flowCriterion?(el('crash').checked&&el('above').checked&&el('ped').checked?'Выполнен проектный критерий с поправкой на ДТП.':'Подтверждены основания по ГОСТ Р 52289.'):reason);
 else if(!code&&el('below').checked&&!four)message='Для профиля '+target.join('+')+' восьмичасовой поток ниже выбранного порога. Оставить нерегулируемый переход.';
 else if(!code)message='Оставить нерегулируемый переход. Суточный поток для таблицы 1 не указан.';
 else{
 const required=rule||code==='Н'||flowCriterion;
 if(required)message='Предложение — установить светофорный объект для регулирования перехода. '+(rule?reason:code==='Н'?'Таблица 1 исключает нерегулируемый вариант.':'Подтверждены основания по ГОСТ Р 52289.');
 else{message='По таблице 1 предварительно допустим нерегулируемый переход. '+(code==='ДС'?'Предусмотреть дополнительные меры видимости и безопасности, включая снижение скорости. ':'');if(four)message+='Для нерегулируемого многополосного перехода предусмотреть Т.7.'}
 if(!rule)message+=' Таблица 1, результат «'+code+'» при '+['≤ 9 000','9 001–12 000','12 001–15 000','> 15 000'][daily]+' авт./сут и '+(state.speed===40?'≤ 40':state.speed)+' км/ч.';
 }
 el('signalResult').textContent=message;
 const school=el('school').checked,crash=el('crash').checked;
 const island=el('island').checked;
 const stripe=el('painted').checked;
 const hump=!signal&&(el('hump').checked||school||crash||code==='ДС');
 const reduced=target[0]<a||target[1]<b;
 const items=[];
 if(median)items.push('Сохранить существующую разделительную полосу и проход в створе перехода.');
 if(stripe)items.push('Сохранить разделительную полосу в разметке.');
 items.push(reduced?'Обозначить уширение тротуара разметкой на ширину полосы платной парковки. Оставить проход к переходу и зону видимости свободными. Через год после нанесения разметки рекомендуется заменить её бортовым камнем по контуру уширения.':'Проверить возможность уширения тротуара разметкой в створе перехода. Если разметку нанесут, через год рекомендуется установить по её контуру бортовой камень. При наличии парковочного кармана разместить платные места за пределами зоны видимости.');
 if(island)items.push('Сохранить островок безопасности в створе перехода и обеспечить проход в уровне покрытия. Проверить ширину и доступность по п. 7.1 ГОСТ Р 70716.');
 if(!signal)items.push(el('hump').checked?'Учесть существующую искусственную неровность в расчёте пропускной способности.':hump?'Рассмотреть ИН на подходах. Проверить допустимость для категории улицы и маршрутов транспорта по ГОСТ Р 52605.':'Оценить необходимость ИН по фактической скорости и условиям применения ГОСТ Р 52605.');
 const district=el('district').checked&&!signal;
 if(district)items.unshift('Ввести ограничение скорости 30 км/ч на районной улице в зоне пешеходного перехода.');
 else if(!signal&&state.speed>40)items.push('Рассмотреть снижение ограничения с '+state.speed+' до 30 км/ч в зоне перехода. Это проектный вариант. Для проверки по таблице 1 используется действующее ограничение.');
 else if(!signal)items.push('Для категории ≤ 40 км/ч проверить фактическую скорость на подходах. Если действующий лимит выше 30 км/ч, рассмотреть снижение до 30 км/ч.');
 el('brief').textContent=[
   (reduced?'Сузить до ':target[0]>a||target[1]>b?'Расчётный вариант ':'Сохранить ')+target.join('+')+'.',
   signal?'Предусмотреть СО и стоп-линии.':t7?'Оставить нерегулируемый переход с Т.7.':'Оставить нерегулируемый переход.',
   reduced?'Платная парковка и уширения разметкой.':'',
   island?'Островок безопасности.':'',median?'Конструктивная разделительная полоса.':stripe?'Разделительная полоса в разметке.':'',hump?'ИН на обоих подходах.':'',
   district?'Ограничение 30 км/ч.':'',
   peakBand!==null&&(district||signal)?'Полосность предварительная.':''
 ].filter(Boolean).join(' ');
 el('measures').replaceChildren(...items.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 el('key').textContent=[district?'Проектное ограничение 30 км/ч':'',signal?'СО и стоп-линии':t7?'Светофоры Т.7':'',island?'Островок безопасности':'',median?'Конструктивная разделительная полоса':stripe?'Разделительная полоса в разметке':'',reduced?'Парковка и уширение разметкой':'',hump?'ИН':''].filter(Boolean).join(' · ');
 el('rL').textContent=target.join('+');el('planTitle').textContent=preliminary?'Предварительный вариант сужения':'Предлагаемая схема перегона';
 draw(...target,median,{before:[a,b],island,stripe,hump,signal,t7,district});
 el('summary').textContent=el('unknown').checked?'За 8 часов данных нет.':el('above').checked?'Транспортный поток за 8 часов достиг порога.':'Транспортный поток за 8 часов ниже порога.';
}
