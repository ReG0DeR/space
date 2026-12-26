// Фільтр ніків. Чистий файл: без сторінки, без мережі, без пам'яті. Той самий має стояти на сервері, опис: kolory/nik/FILTR.md, перевірка: kolory/nik/test.cjs
// G.Filtr.pravyl(нік): '' добре; 'dovzh' не та довжина; 'znaky' чужі знаки; 'ni' не підходить. Яке саме слово не сподобалось, не кажемо ніколи.
// G.Filtr.zlyi(текст): лише зміст, для імен друзів, що прийшли з мережі.
(function(G){
'use strict';
const MIN=3,MAX=14;
/* ---- ДАНІ. УВАГА: тут лайка й образи, щоб їх не пускати ----
 korin: ловимо будь-де в слові; pochatok: лише на початку слова; pryrost: на початку, перед ним може стояти приросток із PRYR; slovo: лише ціле слово.
 Подвоєна літера в записі означає «дві й більше», одинарна «одна й більше». kyr: кирилиця, lat: латинка (і польська, і чужі слова латинкою). dobri: звичайні слова, у яких погане лише сховалось */
const DANI={
 laika:{
  korin:{kyr:'хуйл хуйн хуйо хуйё пизд пізда пізду пізди пізде пізді піздю бляд бляць мудак мудозвон залуп гандон гондон ґандон шалав шльондр шлюх проститут потаскух дерьм черножоп чорножоп толстожоп підорас підораш підора підори підору підарас пидор пидарас педераст педрил гомосек пидрил курв довбойоб довбойоб долбоеб долбоёб далбаеб далбаёб долбойоб уебищ уёбищ уебок уёбок ублюд мандавош педофіл педофил факю',
   lat:'fuck phuck motherf bullshit dipshit asshole ashole arsehol whore nigger nigga faggot pizd kurw kurva naxuy blyat blyad bliad bljad pidor pidaras mudak gandon shluha shlyuh shluh govno zhopa pierdol pierdal pierdziel skurwy gowno pedofil pedophil zajeb pojeb wyjeb rozjeb'},
  pochatok:{kyr:'сран срак сцик ссык сцыкл дроч надроч подроч передроч задроч засран обосра обісра насра жоп трахат трахн трахал мінет минет мудил замудох порн пизж чмошн блят сиськ сіськ сцук лярв підорюг підарю пидр пидар говн гівн гавнюк сперм',
   lat:'shit porno zalup gondon dildo gowien dziwk chmo pedryl cwel jebie chujo chujn chujk chujw huylo khuylo drochil'},
  pryrost:{kyr:'хуй хую хуя хуи хує хуе хуї хуі хуё ебат ебал ебан ебуч ебут ебёт ебет ебл ебн ебош ебарь ебыр ебись ебаш єбат єбал єбан єбуч єбл єбн єбош єбаш їбат їбал їбан їбуч їбл їбош їбон йобан йобат йобал йобне йобну',
   lat:'ebat ebal ebanu ebuch yeba yoba jeban jebac jebat jebn jebl jebi'},
  slovo:{kyr:'йоб хер нахер похер хєр сука суки суку сукин сцука сучка сучара сучары бля блять блядь блеать мля підор підар педик педіки педики гомик гомік чмо шмара пісюн писюн пісюни трах анал анус манда манди мандюк жопка дупа срать срати посрать насрать серун гнида пенис пеніс вагіна вагина член хуна їба їбе їбу ебу єбу ебля ебло єбло ебало єбало йобик ёбик дебилоид даун дауни дауны фак секс кончил кутас ципа',
   lat:'suka suki suchka suczka huy hui xuy xui xyu chuj huj huje huja huju khuy khui nahuy pohuy hivno jopa blya fck fuk fuker dick cock pussy cum cunt cunts slut sluts slutty bitch bitches bitchy porn twat wank wanker bastard bastards anal anus penis vagina sex sexy tits boobs retard rapist rape fag fags ass dupa dupek cipa cipka cipe kutas fiut fiuty ciota pedal pedaly jeb zjeb szmata kurew pidar mudila eblan droch drochi drochit huilo xuilo stfu'}},
 obrazy:{
  korin:{kyr:'ниггер ніггер нігга нигга кацап узкоглаз вузькоглаз жидобандер жидомасон жидяр черномаз чорномаз чуркобес',lat:'kacap katsap czarnuch wetback ciapat zhidomas'},
  pochatok:{kyr:'хохлянд хохляц хохлух русня свинорус пшек',lat:'khokhly hohly'},
  slovo:{kyr:'жид жиди жиды жида жидва жидовка жидівка хохол хохли хохлы хохляра хохляры хач хачі хачи чурка чурки чурок негр негри негры негритос нігер нигер чучмек чучмеки азеры лабус лабуси бульбаш бульбаши',lat:'kike kikes spic spics chink chinks gook gooks paki coon coons polack zhid zhidy szwab szwaby zydek zydki pshek negro negr niger khokhol hohol'}},
 nenavyst:{
  korin:{kyr:'гітлер гитлер хітлер зігхайл зигхайл хайльг геббельс гиммлер гіммлер менгеле свастик холокост голокост терорист террорист алькаїд алькаид бенладен бінладен вафенсс ваффенсс',lat:'hitler siegheil zighail sieghail goebbels himmler mengele swastik swastyk holocaust holokaust terrorist terrorysta alqaeda alkaida binladen waffenss fuehrer'},
  pochatok:{kyr:'нацист нацик неонац',lat:'nazist neonaz'},
  slovo:{kyr:'наци наці ісіл ігіл игил даіш даиш хамас талібан талибан адольф фюрер',lat:'nazi nazis heil isil daesh hamas taliban ss kkk fuhrer'}},
 // видає себе за гру чи її людей
 hra:{
  pochatok:{kyr:'адмін админ модератор підтримк поддержк саппорт супорт розробник разработчик техпідтрим техподдерж',lat:'admin moderator support developer helpdesk'},
  slovo:{kyr:'кордон модер модери система офіційний официальный сапорт',lat:'kordon moder system official staff'}},
 // запрошення кудись іще; адреси на кшталт «щось com» ловить код нижче
 posylannia:{korin:{kyr:'',lat:'http www'},slovo:{kyr:'телеграм вайбер ватсап казино',lat:'telegram viber whatsapp onlyfans casino'}},
 dobri:{kyr:'курвиметр курвіметр каракурв насралл насрадд',lat:'shiite shiitak shitak scunthorp whittl whitl shitov shitan shitk cuspidor niggard snigger jebel'}
};
const PRYR={kyr:'за|на|вы|ви|до|про|пере|під|под|пад|у|от|од|разъ|роз|раз|съ|съе|по|при|пры|о|а|ни|ні|не|недо|объ|об|въ|въе|из|зі|дое|уе|отъ',lat:'za|na|wy|vy|do|pro|pere|prze|pod|u|ot|od|raz|roz|po|pri|przy|o'};
// літери, схожі на вигляд, і цифри замість літер
const VK={'а':'аa4','б':'бb6','в':'вb','г':'гґ','ґ':'ґг','е':'еeёєэ3','є':'єеeё','ё':'ёеe','з':'з3','и':'иi1uы','і':'іi1ї','й':'йиiіuї','к':'кk','м':'мm','н':'нh','о':'оo0','п':'пn','р':'рp','с':'сc','т':'тt7','у':'уy','х':'хx','ч':'ч4','ш':'шщw','э':'эе','ы':'ыи','ь':'ьb'},
 VL={'a':'aа4','b':'bвь68','c':'cс','e':'eеєё3','g':'g9','h':'hн','i':'iі1ї','k':'kк','l':'l1','m':'mм','n':'nп','o':'oо0','p':'pр','s':'s5','t':'tт7','u':'uи','w':'wш','x':'xх','y':'yу','z':'z2'};
const LAT=/[a-z]/,KYR=/[а-яґєіїё]/;
// малі літери; польські й інші позначки над латинкою знімаємо, кирилицю лишаємо; апостроф не ділить слова
const zvychne=s=>[...String(s==null?'':s).normalize('NFKC').toLowerCase()].map(c=>KYR.test(c)?c:c==='ł'?'l':c==='ø'?'o':c==='ß'?'ss':c==='đ'?'d':c.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).join('').replace(/['’ʼ`]/g,'');
const slova=s=>String(s||'').split(' ').filter(Boolean);
const vyraz=(w,V)=>{let r='';for(let i=0;i<w.length;){let j=i;while(w[j]===w[i])j++;r+='['+(V[w[i]]||w[i])+']'+(j-i>1?'{'+(j-i)+',}':'+');i=j}return r};
let RE=null;
function hotovo(){RE=[];for(const[t,V]of[['kyr',VK],['lat',VL]]){const L={korin:[],pochatok:[],pryrost:[],slovo:[]};for(const k of Object.keys(DANI))if(k!=='dobri')for(const v of Object.keys(L))if(DANI[k][v])L[v].push(...slova(DANI[k][v][t]));
  const o=v=>L[v].map(w=>vyraz(w,V)).join('|')||'(?!)',pr=PRYR[t].split('|').map(p=>vyraz(p,V)).join('|');
  RE.push({t,skriz:new RegExp(o('korin')+'|^(?:'+o('pochatok')+')|^(?:'+pr+')?(?:'+o('pryrost')+')','g'),vse:new RegExp('^(?:'+o('slovo')+'|(?:'+o('korin')+')[а-яґєіїёa-z]{0,2}|(?:'+pr+')?(?:'+o('pryrost')+')[а-яґєіїёa-z]{0,3})$'),slovo:new RegExp('^(?:'+o('slovo')+')$')})}
 RE.dobri=new RegExp(slova(DANI.dobri.kyr+' '+DANI.dobri.lat).sort((a,b)=>b.length-a.length).join('|'),'g')}
// латинські записи не міряємо до суто кириличних слів, бо «сим» це не англійське слово
const pidkhodyt=(q,w)=>q.t==='kyr'||LAT.test(w);
const formy=w=>{const L=[w],a=w.replace(/^\d+|\d+$/g,''),b=w.replace(/\d+/g,'');if(a&&a!==w)L.push(a);if(b&&b!==w&&b!==a)L.push(b);return L};
function zlyi(s){if(!RE)hotovo();const syre=String(s==null?'':s).normalize('NFKC'),r=zvychne(syre).replace(/[\s_\-.]+/g,' ').trim();if(!r)return false;
 // телефон, гасла цифрами, адреса сайту
 if(r.replace(/\D/g,'').length>=7||/(^|\D)14 ?88(\D|$)/.test(r)||/. (com|net|org|xyz|info)$/.test(r))return true;
 const T=r.split(' '),odne=(w,slovom)=>formy(w).some(f=>{const c=f.replace(RE.dobri,'·');return RE.some(q=>pidkhodyt(q,c)&&((q.skriz.lastIndex=0,q.skriz.test(c))||slovom&&q.slovo.test(c)))});
 if(T.some(w=>odne(w,1)))return true;
 // СловаЗліпленіДокупи
 const V=zvychne(syre.replace(/([\p{Ll}])(\p{Lu})/gu,'$1 $2')).replace(/[\s_\-.]+/g,' ').trim().split(' ');if(V.length>T.length&&V.some(w=>w.length>2&&odne(w,1)))return true;
 // р о з б и т е  на шматки: сусідні шматки разом мають бути саме тим словом, а з самих дрібних досить, щоб воно там було
 for(let i=0;i<T.length;i++)for(let j=i+1,w=T[i];j<T.length;j++){w+=T[j];const dribni=T.slice(i,j+1).every(q=>q.length<=2);if(dribni&&odne(w,1))return true;if(formy(w).some(f=>{const c=f.replace(RE.dobri,'·');return RE.some(q=>pidkhodyt(q,c)&&q.vse.test(c))}))return true}
 return false}
const chuzhi=s=>!/^[\p{Script=Cyrillic}\p{Script=Latin}\d _\-'’ʼ]*$/u.test(s)||!/[\p{L}\d]/u.test(s);
const pravyl=s=>{const v=String(s==null?'':s).normalize('NFC').replace(/\s+/g,' ').trim(),n=[...v].length;return chuzhi(v)&&n?'znaky':n<MIN||n>MAX?'dovzh':zlyi(v)?'ni':''};
G.Filtr={MIN,MAX,pravyl,zlyi,DANI,VK,VL};
})(typeof globalThis!=='undefined'?globalThis:window);
