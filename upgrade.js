/* VACCINE EVOLUTION 2.0 */

const skins = [
 {
  id:0,
  icon:"🤖",
  name:"Робот",
  price:0,
  color:"#48ead0"
 },
 {
  id:1,
  icon:"🏃",
  name:"Спортсмен",
  price:300,
  color:"#ff7043"
 },
 {
  id:2,
  icon:"🧑‍🔬",
  name:"Учёный",
  price:600,
  color:"#e8f5ff"
 },
 {
  id:3,
  icon:"🥷",
  name:"Кибербегун",
  price:1000,
  color:"#aa64fc"
 }
];

const epochs = [
 {
  name:"Начало вакцинации",
  icon:"🏰",
  year:"1796–1798",
  color:"#c88c48",
  sky:"#eaa15c",
  building:"#745039",
  lessons:[0,1]
 },
 {
  name:"Научная революция",
  icon:"🏭",
  year:"1885–1955",
  color:"#9e715c",
  sky:"#a47e68",
  building:"#523e38",
  lessons:[2,3]
 },
 {
  name:"Современная медицина",
  icon:"🌆",
  year:"1980–2000",
  color:"#2788cf",
  sky:"#218bc0",
  building:"#193b60",
  lessons:[4,5]
 },
 {
  name:"Мир будущего",
  icon:"🌌",
  year:"2005–2023",
  color:"#9151ed",
  sky:"#6634ad",
  building:"#291d57",
  lessons:[6,7]
 }
];

let profile=load("profile",{
 name:"Игрок",
 grade:""
});

let owned=load("owned",[0]);
let skin=load("skin",0);

let completed=load("completed",[]);
let selectedEpoch=-1;

let beforeTest=load("beforeTest",null);
let afterTest=load("afterTest",null);

let musicOn=load("music",true);
let effectsOn=load("effects",true);

let musicTimer=null;
let noteNumber=0;

let examMode="";
let examList=[];
let examIndex=0;
let examScore=0;

if(!Array.isArray(owned))owned=[0];
if(!Array.isArray(completed))completed=[];

if(!skins[skin])skin=0;

function safeText(value){
 const d=document.createElement("div");
 d.textContent=String(value??"");
 return d.innerHTML
  .replace(/"/g,"&quot;")
  .replace(/'/g,"&#39;");
}

const extraStyle=document.createElement("style");

extraStyle.textContent=`
.profileRow{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:12px;
 background:#142b47;
 padding:14px;
 border-radius:20px;
 border:1px solid #305171;
 margin-bottom:16px;
}

.avatar{
 width:58px;
 height:58px;
 border-radius:18px;
 display:flex;
 align-items:center;
 justify-content:center;
 background:linear-gradient(135deg,#364e84,#7450b5);
 font-size:34px;
}

.profileText{
 flex:1;
 min-width:0;
 overflow-wrap:anywhere;
}

.profileText strong{
 display:block;
 font-size:18px;
 margin-bottom:5px;
}

.field{
 display:block;
 width:100%;
 background:#091b31;
 color:white;
 border:1px solid #385575;
 border-radius:14px;
 padding:15px;
 font-size:16px;
 margin:10px 0 20px;
}

.shopGrid{
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:12px;
}

.shopItem{
 border:1px solid #345171;
 background:#172c47;
 padding:14px 8px;
 border-radius:20px;
 text-align:center;
}

.shopAvatar{
 font-size:53px;
 margin:15px 0;
}

.shopItem button{
 width:100%;
 padding:12px 5px;
 font-size:13px;
}

.epoch{
 background:#132b48;
 padding:20px;
 margin:18px 0;
 border-radius:23px;
 border:1px solid #345171;
}

.epochLocked{
 opacity:.58;
}

.epochTitle{
 font-size:24px;
 font-weight:bold;
}

.connector{
 text-align:center;
 color:#50e3ce;
 font-size:28px;
}

.settingsRow{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:12px;
 padding:15px 0;
 border-bottom:1px solid #304763;
}

.resultBig{
 color:#52edc9;
 font-size:36px;
 font-weight:900;
 text-align:center;
 padding:18px 0;
}

.researchBar{
 height:22px;
 background:#08192e;
 border-radius:10px;
 overflow:hidden;
 margin:10px 0 22px;
}

.researchBar div{
 height:100%;
 border-radius:10px;
}

.certificatePreview{
 padding:25px 15px;
 background:linear-gradient(140deg,#f9f3e3,#fff);
 color:#102842;
 border:5px double #c2a15f;
 border-radius:6px;
 text-align:center;
 margin-top:20px;
}

.certificatePreview p{
 color:#405574;
}

.certificatePreview h2{
 color:#937327;
 letter-spacing:2px;
}

#eraCanvas{
 position:absolute;
 top:0;
 left:0;
 width:100%;
 height:36%;
 pointer-events:none;
}

#world #warning{
 z-index:4;
}

#world #frozen{
 z-index:5;
}

button:disabled{
 opacity:.5;
}
`;

document.head.appendChild(extraStyle);

/* НОВОЕ ГЛАВНОЕ МЕНЮ */

home=function(){
 stopMusic();

 selectedEpoch=-1;

 const progress=Math.round(
 studied.length/lessons.length*100
 );

 page(`
 <div style="display:flex;
 justify-content:space-between;
 align-items:center;margin-bottom:16px">

 <div class="logo" style="margin:0">
 🧬 VACCINE EVOLUTION
 </div>

 <button onclick="settings()"
 style="padding:10px">⚙️</button>
 </div>

 <div class="profileRow">

 <div class="avatar">
 ${skins[skin].icon}
 </div>

 <div class="profileText">
 <strong>${safeText(profile.name)}</strong>
 <span class="muted">
 ${safeText(profile.grade||"Профиль игрока")}
 </span>
 </div>

 <button onclick="profilePage()"
 style="padding:10px">✏️</button>
 </div>

 <div class="hero">
 <div class="green small">
 ОБРАЗОВАТЕЛЬНАЯ ИГРА
 </div>

 <h1>Гонка<br>иммунитета</h1>

 <p>От Эдварда Дженнера до мРНК-вакцин</p>

 <button class="primary"
 onclick="gameModes()">
 ▶ ИГРАТЬ
 </button>
 </div>

 <div class="stats">
 <div class="stat">
 🏆 Рекорд
 <strong>${record}</strong>
 </div>

 <div class="stat">
 🪙 Монеты
 <strong>${coins}</strong>
 </div>
 </div>

 <button class="menuBtn learn"
 onclick="learn()">
 📖 ИЗУЧИТЬ МАТЕРИАЛ
 <span>8 уроков по истории и биологии</span>
 </button>

 <button class="menuBtn play"
 onclick="researchPage()">
 📊 ИССЛЕДОВАНИЕ ЗНАНИЙ
 <span>Тестирование до и после обучения</span>
 </button>

 <div class="grid">

 <button class="tile" onclick="epochMap()">
 <b>🗺️</b>Карта эпох
 </button>

 <button class="tile" onclick="shop()">
 <b>🏪</b>Магазин
 </button>

 <button class="tile" onclick="startQuiz()">
 <b>📝</b>Обычный тест
 </button>

 <button class="tile" onclick="historyPage()">
 <b>🕰️</b>История
 </button>

 <button class="tile" onclick="typesPage()">
 <b>🔬</b>Виды вакцин
 </button>

 <button class="tile" onclick="mrnaPage()">
 <b>🧬</b>мРНК
 </button>

 <button class="tile" onclick="myths()">
 <b>💡</b>Мифы и факты
 </button>

 <button class="tile" onclick="achievements()">
 <b>🏆</b>Достижения
 </button>

 </div>

 <div class="card">
 <strong>Прогресс обучения: ${progress}%</strong>

 <div class="progress">
 <div style="width:${progress}%"></div>
 </div>

 <p>📖 Уроки: ${studied.length}/8</p>
 <p>🌍 Эпохи: ${completed.length}/4</p>
 </div>

 <button class="menuBtn"
 onclick="certificatePage()">
 📜 Получить сертификат
 </button>

 <button class="menuBtn"
 onclick="sources()">
 📚 Источники информации
 </button>

 <p class="center muted">
 Vaccine Evolution 2.0<br>
 Индивидуальный школьный проект
 </p>
 `);
};

/* ПРОФИЛЬ */

function profilePage(){
 page(`
 ${back()}

 <h2>👤 Профиль игрока</h2>

 <div class="card center">
 <div class="big">${skins[skin].icon}</div>
 <h3>${skins[skin].name}</h3>
 </div>

 <div class="card">

 <label>Имя или псевдоним</label>

 <input id="playerName"
 class="field"
 placeholder="Введи имя"
 maxlength="45"
 value="${safeText(profile.name)}">

 <label>Класс</label>

 <input id="playerGrade"
 class="field"
 maxlength="15"
 placeholder="Например, 10 А"
 value="${safeText(profile.grade)}">

 <button class="primary"
 onclick="saveProfile()">
 Сохранить профиль
 </button>

 </div>

 <p class="muted">
 Данные хранятся только на этом устройстве.
 Для школьного исследования можно использовать
 псевдоним.
 </p>
 `);
}

function saveProfile(){
 profile={
  name:$("playerName").value.trim()||"Игрок",
  grade:$("playerGrade").value.trim()
 };

 save("profile",profile);
 home();
}

/* МАГАЗИН */

function shop(){
 page(`
 ${back()}

 <h2>🏪 Магазин персонажей</h2>

 <div class="card">
 Твой баланс:
 <strong class="green">🪙 ${coins}</strong>
 </div>

 <div class="shopGrid">

 ${skins.map(s=>{
 const purchased=owned.includes(s.id);
 const active=skin===s.id;

 return `
 <div class="shopItem">

 <div class="shopAvatar">${s.icon}</div>

 <h3>${s.name}</h3>

 <p>${purchased?"Куплено":"🪙 "+s.price}</p>

 <button
 style="background:${active?"#127b5a":"#3652a0"}"
 onclick="buySkin(${s.id})"
 ${active?"disabled":""}>

 ${active?"✅ Выбран":
 purchased?"Выбрать":"Купить"}

 </button>

 </div>
 `;
 }).join("")}

 </div>

 <div class="card">
 <p>За каждый правильный ответ в гонке
 ты получаешь 100 монет.</p>
 </div>
 `);
}

function buySkin(id){
 const item=skins[id];

 if(!item)return;

 if(!owned.includes(id)){
  if(coins<item.price){
   alert("Недостаточно монет. Пройди ещё одну гонку!");
   return;
  }

  coins-=item.price;
  owned.push(id);

  save("coins",coins);
  save("owned",owned);
 }

 skin=id;
 save("skin",skin);

 shop();
}

/* ИГРОВЫЕ РЕЖИМЫ */

function gameModes(){
 page(`
 ${back()}

 <h2>🎮 Выбери режим</h2>

 <button class="menuBtn play"
 onclick="selectedEpoch=-1;raceIntro()">
 🏃 КЛАССИЧЕСКАЯ ГОНКА
 <span>Все 20 вопросов в случайном порядке</span>
 </button>

 <button class="menuBtn learn"
 onclick="epochMap()">
 🗺️ ИСТОРИЧЕСКИЙ РЕЖИМ
 <span>4 эпохи с последовательным открытием</span>
 </button>

 <button class="menuBtn"
 onclick="startQuiz()">
 📝 СПОКОЙНЫЙ ТЕСТ
 <span>Без машин и ограничения времени</span>
 </button>

 <button class="menuBtn"
 onclick="learn()">
 📖 ПОДГОТОВИТЬСЯ
 <span>Изучить необходимые темы</span>
 </button>
 `);
}

function epochMap(){
 stopMusic();
 selectedEpoch=-1;

 page(`
 ${back()}

 <h2>🗺️ Исторические эпохи</h2>

 <p>Проходи уровни и открывай новые эпохи.</p>

 ${epochs.map((e,i)=>{
 const unlocked=i===0||completed.includes(i-1);
 const done=completed.includes(i);

 return `
 <div class="epoch ${unlocked?"":"epochLocked"}"
 style="border-color:${e.color}">

 <div class="big">${e.icon}</div>

 <div class="muted">
 ЭПОХА ${i+1} • ${e.year}
 </div>

 <div class="epochTitle">${e.name}</div>

 <p>5 вопросов • 3 жизни</p>

 <p>${done?"✅ Пройдена":
 unlocked?"🔓 Доступна":"🔒 Закрыта"}</p>

 <button class="primary"
 onclick="beginEpoch(${i})"
 ${unlocked?"":"disabled"}>

 ${done?"Пройти ещё раз":"Начать уровень"}

 </button>

 <button class="menuBtn"
 onclick="lesson(${e.lessons[0]})">
 📖 Изучить тему
 </button>

 </div>

 ${i<3?'<div class="connector">↓</div>':""}
 `;
 }).join("")}

 <p>Для прохождения эпохи необходимо
 правильно ответить минимум на 4 из 5
 вопросов и не потерять все жизни.</p>
 `);
}

function beginEpoch(i){
 if(i>0&&!completed.includes(i-1))return;
 selectedEpoch=i;
 startRace();
}

/* ВОПРОСЫ ДЛЯ КАЖДОЙ ЭПОХИ */

const originalMakeQuestions=makeQuestions;

makeQuestions=function(){
 if(selectedEpoch<0){
  return originalMakeQuestions();
 }

 const first=selectedEpoch*5;

 return shuffle(
  questions.slice(first,first+5)
 ).map(q=>{
  const order=shuffle([0,1,2]);

  return {
   text:q[0],
   answers:order.map(i=>q[1][i]),
   correct:order.indexOf(q[2]),
   info:q[3],
   lesson:q[4]
  };
 });
};

function currentLocation(){
 if(selectedEpoch>=0){
  return epochs[selectedEpoch];
 }

 return epochs[
  Math.min(3,Math.floor(current/5))
 ];
}

/* МУЗЫКА И НАСТРОЙКИ */

const originalSound=sound;

sound=function(freq){
 if(effectsOn)originalSound(freq);
};

function musicNote(freq){
 try{
  if(!audio||audio.state!=="running")return;

  const o=audio.createOscillator();
  const g=audio.createGain();

  o.type="triangle";
  o.frequency.value=freq;

  g.gain.setValueAtTime(.028,audio.currentTime);
  g.gain.exponentialRampToValueAtTime(
   .001,audio.currentTime+.33
  );

  o.connect(g);
  g.connect(audio.destination);

  o.start();
  o.stop(audio.currentTime+.35);
 }catch{}
}

function startMusic(){
 stopMusic();

 const melody=[
  261.63,329.63,392,523.25,
  392,329.63,293.66,349.23,
  440,523.25,440,349.23,
  261.63,392,329.63,293.66
 ];

 musicTimer=setInterval(()=>{
  if(!musicOn||state!=="run")return;

  musicNote(melody[noteNumber%melody.length]);
  noteNumber++;
 },340);
}

function stopMusic(){
 if(musicTimer){
  clearInterval(musicTimer);
  musicTimer=null;
 }
}

function settings(){
 page(`
 ${back()}

 <h2>⚙️ Настройки</h2>

 <div class="card">

 <div class="settingsRow">
 <strong>🎵 Музыка</strong>

 <button onclick="toggleMusicSetting()">
 ${musicOn?"Вкл.":"Выкл."}
 </button>
 </div>

 <div class="settingsRow">
 <strong>🔊 Звуковые эффекты</strong>

 <button onclick="toggleSoundSetting()">
 ${effectsOn?"Вкл.":"Выкл."}
 </button>
 </div>

 </div>

 <div class="card">
 <h3>Управление</h3>
 <p>⬅️ ➡️ Кнопки движения</p>
 <p>👆 Свайпы по дороге</p>
 <p>❄️ Заморозка времени</p>
 <p>⏳ Время вопроса: 10 секунд</p>
 </div>

 <button class="menuBtn"
 onclick="resetResearch()">
 Сбросить результаты исследования
 </button>
 `);
}

function toggleMusicSetting(){
 musicOn=!musicOn;
 save("music",musicOn);
 settings();
}

function toggleSoundSetting(){
 effectsOn=!effectsOn;
 save("effects",effectsOn);
 settings();
}

/* ОБНОВЛЁННАЯ ГОНКА */

const baseRace=startRace;
const baseQuestion=nextRaceQuestion;

startRace=function(){
 baseRace();
 startMusic();
};

nextRaceQuestion=function(){
 baseQuestion();

 if(state!=="run")return;

 const e=currentLocation();

 $("counter").textContent=
 `${e.icon} ${e.name} • ${current+1}/${raceQuestions.length}`;

 cars.forEach(car=>{
  car.type=Math.floor(Math.random()*4);

  car.color=shuffle([
   "#e83950",
   "#f5b426",
   "#3186e8",
   "#d7e4f5",
   "#67bc71"
  ])[0];
 });

 resize();
};

/* ВИЗУАЛЬНОЕ ОФОРМЛЕНИЕ ЛОКАЦИЙ */

const standardWorld=drawWorld;

drawWorld=function(){
 standardWorld();

 if(!W||!H)return;

 const e=currentLocation();
 const i=epochs.indexOf(e);

 ctx.save();

 const skyline=H*.13;

 const bg=ctx.createLinearGradient(
  0,0,0,skyline+20
 );

 bg.addColorStop(0,e.sky);
 bg.addColorStop(1,e.sky+"00");

 ctx.fillStyle=bg;
 ctx.fillRect(0,0,W,skyline+20);

 for(let k=0;k<20;k++){
  const x=k*W/19;
  const w=W/18;
  const h=skyline*(.26+(k*7%13)/20);

  ctx.fillStyle=e.building;
  ctx.fillRect(x,skyline-h,w,h);

  if(i===0){
   // Крыши старинного города
   ctx.beginPath();
   ctx.moveTo(x,skyline-h);
   ctx.lineTo(x+w/2,skyline-h-9);
   ctx.lineTo(x+w,skyline-h);
   ctx.closePath();
   ctx.fillStyle="#783d2c";
   ctx.fill();
  }

  if(i===1&&k%3===0){
   // Заводские трубы
   rect(x+3,skyline-h-9,5,12,1,"#754b3e");
  }

  if(i>=2){
   // Окна небоскрёбов
   for(let j=0;j<3;j++){
    if(j*6>h-5)break;

    rect(
     x+3,
     skyline-h+3+j*6,
     3,3,1,
     i===3?"#6bf9ef":"#ffe9a7"
    );
   }
  }

  if(i===3){
   line(
    x,skyline-h,
    x+w,skyline-h,
    "#e47cff",1.5
   );
  }
 }

 ctx.restore();
};

/* НОВЫЕ АВТОМОБИЛИ */

const standardCar=drawCar;

drawCar=function(x,y,t,color){
 const currentCar=cars.find(c=>
  Math.abs(laneX(c.lane,t)-x)<1
 );

 const type=currentCar?.type??0;

 if(type===0){
  standardCar(x,y,t,color);
  return;
 }

 const w=W*(.075+.46*t)*.50;
 const h=Math.min(
  w*(type===1?.95:1.28),
  H*.36
 );

 ctx.save();
 ctx.translate(x,y);

 ctx.fillStyle="#0006";
 ctx.beginPath();
 ctx.ellipse(0,0,w*.57,h*.10,0,0,Math.PI*2);
 ctx.fill();

 // Колёса
 rect(-w*.47,-h*.27,w*.18,h*.32,3,"#060c16");
 rect(w*.29,-h*.27,w*.18,h*.32,3,"#060c16");

 // Кузов
 rect(-w*.5,-h,w,h*.91,w*.08,color);

 // Стекло
 rect(
  -w*.42,-h*.89,
  w*.84,h*.38,
  4,"#182d49"
 );

 rect(
  -w*.38,-h*.85,
  w*.72,h*.08,
  3,"#7abce2"
 );

 line(
  0,-h*.89,
  0,-h*.51,
  "#849cb7",Math.max(1,w*.025)
 );

 // Фары
 rect(-w*.43,-h*.32,w*.20,h*.10,3,"#fff4ae");
 rect(w*.23,-h*.32,w*.20,h*.10,3,"#fff4ae");

 // Бампер
 rect(-w*.45,-h*.16,w*.90,h*.10,2,"#384b64");

 if(type===1){
  // Внедорожник
  rect(-w*.24,-h*.41,w*.48,h*.13,2,"#23394c");
 }

 if(type===2){
  // Грузовик
  for(let j=0;j<3;j++){
   rect(
    -w*.25,-h*.46+j*h*.055,
    w*.50,h*.025,
    1,"#303e50"
   );
  }
 }

 if(type===3){
  // Автобус
  rect(-w*.35,-h*.98,w*.7,h*.12,2,"#132943");

  if(w>22){
   ctx.fillStyle="#ffe072";
   ctx.font=`bold ${Math.max(5,w*.09)}px Arial`;
   ctx.textAlign="center";
   ctx.fillText("BUS",0,-h*.91);
  }
 }

 ctx.restore();
};

/* АНИМИРОВАННЫЕ ПЕРСОНАЖИ */

const robotDrawing=drawRobot;

drawRobot=function(){
 if(skin===0){
  robotDrawing();
  return;
 }

 const s=skins[skin];

 const x=laneX(robotLane,playerT);
 const y=roadY(playerT);

 const scale=Math.min(1.04,W/375,H/260);

 const step=Math.sin(distance*20)*10;
 const bob=Math.abs(Math.sin(distance*20))*3;

 ctx.save();
 ctx.translate(x,y);
 ctx.scale(scale,scale);

 ctx.fillStyle="#0006";
 ctx.beginPath();
 ctx.ellipse(0,4,22,6,0,0,Math.PI*2);
 ctx.fill();

 ctx.translate(0,-bob);

 // Ноги
 line(-6,-27,-7+step,-5,"#203052",8);
 line(6,-27,7-step,-5,"#203052",8);

 // Обувь
 rect(-14+step,-7,14,7,3,s.color);
 rect(-step,-7,14,7,3,s.color);

 // Руки
 line(-11,-45,-18,-31-step,"#edb68e",7);
 line(11,-45,18,-31+step,"#edb68e",7);

 // Одежда
 rect(-14,-52,28,30,7,s.color);

 // Голова
 circle(0,-64,13,"#f5c79e");

 if(skin===1){
  // Спортсмен
  rect(-13,-77,26,10,4,"#202b42");
  rect(-15,-70,30,4,2,"#f8653c");

  ctx.fillStyle="white";
  ctx.font="bold 14px Arial";
  ctx.textAlign="center";
  ctx.fillText("7",0,-34);
 }

 if(skin===2){
  // Учёный
  for(let i=-2;i<=2;i++){
   circle(i*6,-74-Math.abs(i),6,"#eaf4ff");
  }

  rect(-16,-30,32,10,3,"#eaf4ff");

  line(0,-50,0,-25,"#7facc9",2);

  circle(-5,-64,4,"#76bfed");
  circle(5,-64,4,"#76bfed");
 }

 if(skin===3){
  // Кибербегун
  circle(0,-64,15,"#30234e");

  ctx.shadowBlur=10;
  ctx.shadowColor="#35eaf8";

  rect(-12,-67,24,6,3,"#55fbef");

  line(0,-46,0,-28,"#5dfff0",3);

  ctx.shadowBlur=0;
 }

 ctx.restore();
};

/* ЗАВЕРШЕНИЕ УРОВНЕЙ */

finishRace=function(){
 state="finish";
 stopMusic();

 const total=raceQuestions.length;

 const survived=lives>0&&current===total;

 const passed=selectedEpoch>=0?
  survived&&correct>=4:
  survived;

 if(
  selectedEpoch>=0&&
  passed&&
  !completed.includes(selectedEpoch)
 ){
  completed.push(selectedEpoch);
  save("completed",completed);
 }

 modal(`
 <div class="big">${passed?"🏆":"🤖"}</div>

 <h2>${passed?"Уровень пройден!":"Гонка завершена"}</h2>

 <div class="card">
 <p>🪙 Получено: ${score}</p>
 <p>✅ Правильных ответов: ${correct}/${total}</p>
 <p>🏁 Пройдено вопросов: ${current}/${total}</p>
 <p>🏆 Рекорд: ${record}</p>
 </div>

 ${selectedEpoch>=0&&passed?
 `<p class="green">
 ${selectedEpoch<3?
 "🔓 Открыта следующая эпоха!":
 "🏆 Все исторические эпохи завершены!"}
 </p>`:""}

 ${selectedEpoch>=0&&!passed?
 `<p>Нужно ответить правильно минимум
 на 4 вопроса и сохранить жизнь.</p>`:""}

 ${selectedEpoch>=0&&selectedEpoch<3&&passed?
 `<button class="primary"
 onclick="beginEpoch(${selectedEpoch+1})">
 Следующая эпоха →
 </button>`:""}

 <button onclick="startRace()">
 Пройти ещё раз
 </button>

 <button onclick="epochMap()">
 🗺️ Карта эпох
 </button>

 <button onclick="home()">
 Главное меню
 </button>
 `);
};

/* ДОСТИЖЕНИЯ */

function achievements(){
 const badges=[
  ["📖","Первые знания",studied.length>=1,
  "Изучить первый урок"],

  ["🧬","Юный биолог",studied.length===8,
  "Изучить все восемь уроков"],

  ["🏃","Быстрый исследователь",record>=1000,
  "Набрать 1000 очков в одной гонке"],

  ["🏰","Историк",completed.includes(0),
  "Пройти первую эпоху"],

  ["🌍","Путешественник",completed.length===4,
  "Завершить все четыре эпохи"],

  ["📝","Эксперт",quizRecord===20,
  "Пройти обычный тест без ошибок"],

  ["🏪","Коллекционер",owned.length===4,
  "Открыть всех персонажей"],

  ["📊","Исследователь",
  beforeTest!==null&&afterTest!==null,
  "Пройти оба исследовательских теста"]
 ];

 const amount=badges.filter(b=>b[2]).length;

 page(`
 ${back()}

 <h2>🏆 Достижения</h2>

 <div class="card">
 Открыто: ${amount}/${badges.length}

 <div class="progress">
 <div style="width:${amount/badges.length*100}%"></div>
 </div>
 </div>

 ${badges.map(b=>`
 <div class="card"
 style="opacity:${b[2]?1:.6}">
 <h3>${b[2]?b[0]:"🔒"} ${b[1]}</h3>
 <p>${b[3]}</p>
 ${b[2]?'<span class="green">Получено!</span>':""}
 </div>
 `).join("")}

 <button class="primary"
 onclick="statistics()">
 Общая статистика
 </button>
 `);
}

/* ИССЛЕДОВАНИЕ ЗНАНИЙ */

function researchPage(){
 const done=beforeTest!==null&&afterTest!==null;

 const diff=done?
 (afterTest-beforeTest)*5:0;

 page(`
 ${back()}

 <h2>📊 Исследование знаний</h2>

 <div class="card">

 <h3>1. Входное тестирование</h3>

 <p>Пройди тест до изучения материала.</p>

 ${beforeTest===null?
 `<button class="primary"
 onclick="startExam('before')">
 Начать тестирование
 </button>`:
 `<strong class="green">
 ✅ ${beforeTest}/20 — ${beforeTest*5}%
 </strong>`}

 </div>

 <div class="card">

 <h3>2. Обучение</h3>
 <p>Изучено уроков: ${studied.length}/8</p>

 <button class="primary" onclick="learn()">
 📖 Изучить материал
 </button>

 <button class="menuBtn" onclick="gameModes()">
 🎮 Перейти к игре
 </button>

 </div>

 <div class="card">

 <h3>3. Итоговое тестирование</h3>

 ${afterTest===null?
 `<button class="primary"
 onclick="startExam('after')"
 ${beforeTest===null||studied.length!==8?
 "disabled":""}>
 Пройти итоговый тест
 </button>

 <p class="muted">
 Необходимо пройти входной тест
 и завершить восемь уроков.
 </p>`:
 `<strong class="green">
 ✅ ${afterTest}/20 — ${afterTest*5}%
 </strong>`}

 </div>

 ${done?`
 <div class="card">

 <h3>Результаты исследования</h3>

 До обучения: ${beforeTest*5}%

 <div class="researchBar">
 <div style="width:${beforeTest*5}%;
 background:#5784e0"></div>
 </div>

 После обучения: ${afterTest*5}%

 <div class="researchBar">
 <div style="width:${afterTest*5}%;
 background:#36d9ad"></div>
 </div>

 <div class="resultBig">
 ${diff>0?"+":""}${diff} п. п.
 </div>

 <p class="center">
 Изменение результата тестирования
 </p>

 <button class="primary"
 onclick="certificatePage()">
 📜 Сертификат
 </button>

 <button class="menuBtn"
 onclick="exportResults()">
 📥 Скачать результаты CSV
 </button>

 </div>
 `:""}

 <p class="muted">
 Оба теста содержат одинаковый набор
 вопросов в случайном порядке.
 Результат может зависеть в том числе
 от запоминания предыдущих вопросов.
 </p>
 `);
}

function startExam(mode){
 if(mode==="before"&&beforeTest!==null)return;

 if(mode==="after"&&(
  beforeTest===null||
  studied.length!==8||
  afterTest!==null
 ))return;

 examMode=mode;
 examList=originalMakeQuestions();
 examIndex=0;
 examScore=0;

 showExamQuestion();
}

function showExamQuestion(){
 if(examIndex>=examList.length){
  if(examMode==="before"){
   beforeTest=examScore;
   save("beforeTest",beforeTest);
  }else{
   afterTest=examScore;
   save("afterTest",afterTest);
  }

  researchPage();
  return;
 }

 const q=examList[examIndex];

 page(`
 <div class="card">

 <div class="green">
 ${examMode==="before"?
 "ВХОДНОЕ ТЕСТИРОВАНИЕ":
 "ИТОГОВОЕ ТЕСТИРОВАНИЕ"}
 </div>

 <p>Вопрос ${examIndex+1}/20</p>

 <div class="progress">
 <div style="width:${examIndex*5}%"></div>
 </div>

 <h3>${q.text}</h3>

 ${q.answers.map((a,i)=>`
 <button class="choice"
 onclick="examAnswer(${i})">
 ${a}
 </button>`).join("")}

 </div>

 <p class="muted">
 Правильные ответы не показываются
 во время исследовательского тестирования.
 </p>
 `);
}

function examAnswer(i){
 if(i===examList[examIndex].correct){
  examScore++;
 }

 examIndex++;
 showExamQuestion();
}

function resetResearch(){
 if(!confirm(
  "Удалить результаты обоих тестов и отметки изученных уроков?"
 ))return;

 beforeTest=null;
 afterTest=null;
 studied=[];

 save("beforeTest",null);
 save("afterTest",null);
 save("studied",[]);

 settings();
}

/* ВЫГРУЗКА РЕЗУЛЬТАТОВ */

function downloadBlob(blob,name){
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");

 a.href=url;
 a.download=name;

 document.body.appendChild(a);
 a.click();
 a.remove();

 setTimeout(()=>URL.revokeObjectURL(url),30000);
}

function exportResults(){
 if(beforeTest===null||afterTest===null)return;

 const csv=[
 "До обучения;После обучения;До %;После %;Изменение п.п.",
 [
  beforeTest,
  afterTest,
  beforeTest*5,
  afterTest*5,
  (afterTest-beforeTest)*5
 ].join(";")
 ].join("\r\n");

 downloadBlob(
 new Blob(["\uFEFF"+csv],{
  type:"text/csv;charset=utf-8"
 }),
 "vaccine-results.csv"
 );
}

/* СЕРТИФИКАТ */

function certificatePage(){
 const eligible=
  studied.length===8&&
  beforeTest!==null&&
  afterTest!==null;

 if(!eligible){
  page(`
  ${back()}

  <h2>📜 Сертификат</h2>

  <div class="card">
  <h3>Для получения сертификата:</h3>

  <p>${studied.length===8?"✅":"🔒"}
  Изучить все восемь уроков</p>

  <p>${beforeTest!==null?"✅":"🔒"}
  Пройти входной тест</p>

  <p>${afterTest!==null?"✅":"🔒"}
  Пройти итоговый тест</p>
  </div>

  <button class="primary"
  onclick="researchPage()">
  Продолжить обучение
  </button>
  `);

  return;
 }

 page(`
 ${back()}

 <div class="certificatePreview">

 <div style="font-size:40px">🏅</div>

 <h2>СЕРТИФИКАТ</h2>

 <p>О прохождении образовательного модуля</p>

 <h3>${safeText(profile.name)}</h3>

 <p>${safeText(profile.grade)}</p>

 <strong>
 От Эдварда Дженнера до мРНК-вакцин:
 эволюция технологий
 </strong>

 <p>Итоговый результат:
 ${afterTest}/20</p>

 <p>${new Date().toLocaleDateString("ru-RU")}</p>

 <strong>VACCINE EVOLUTION</strong>

 </div>

 <button class="primary"
 onclick="downloadCertificate()">
 📥 Скачать сертификат PNG
 </button>

 <p class="muted">
 Учебный сертификат приложения,
 не официальный документ об образовании.
 </p>
 `);
}

function downloadCertificate(){
 if(
  afterTest===null||
  beforeTest===null||
  studied.length!==8
 )return;

 const c=document.createElement("canvas");
 c.width=1500;
 c.height=1050;

 const g=c.getContext("2d");

 const background=g.createLinearGradient(
  0,0,1500,1050
 );

 background.addColorStop(0,"#fffdf6");
 background.addColorStop(1,"#eef8fa");

 g.fillStyle=background;
 g.fillRect(0,0,1500,1050);

 g.strokeStyle="#b49146";
 g.lineWidth=10;
 g.strokeRect(35,35,1430,980);

 g.lineWidth=3;
 g.strokeRect(54,54,1392,942);

 g.textAlign="center";

 function text(t,y,size,color,bold=false){
  g.fillStyle=color;
  g.font=(bold?"bold ":"")+size+"px Arial";
  g.fillText(t,750,y,1330);
 }

 text("VACCINE EVOLUTION",135,35,"#147c79",true);

 text("СЕРТИФИКАТ",255,92,"#98752e",true);

 text(
 "О прохождении образовательного модуля",
 330,36,"#3d5673"
 );

 text(profile.name,465,68,"#123552",true);

 text(profile.grade,520,34,"#45637d");

 text(
 "От Эдварда Дженнера до мРНК-вакцин:",
 630,42,"#163d63",true
 );

 text(
 "эволюция технологий",
 685,42,"#163d63",true
 );

 text(
 `Результат: ${afterTest} из 20 (${afterTest*5}%)`,
 790,40,"#148677",true
 );

 text(
 new Date().toLocaleDateString("ru-RU"),
 885,32,"#495f72"
 );

 text(
 "Учебный сертификат школьного проекта",
 955,24,"#748498"
 );

 c.toBlob(blob=>{
  if(blob){
   downloadBlob(blob,"Vaccine-Certificate.png");
  }
 },"image/png");
}

/* РЕГИСТРАЦИЯ ВЕБ-ПРИЛОЖЕНИЯ */

if(
 "serviceWorker" in navigator&&
 (location.protocol==="https:"||
 location.hostname==="localhost")
){
 navigator.serviceWorker.register("./sw.js")
 .catch(error=>console.warn(error));
}

home();/* VACCINE EVOLUTION 2.0 */

const skins = [
 {
  id:0,
  icon:"🤖",
  name:"Робот",
  price:0,
  color:"#48ead0"
 },
 {
  id:1,
  icon:"🏃",
  name:"Спортсмен",
  price:300,
  color:"#ff7043"
 },
 {
  id:2,
  icon:"🧑‍🔬",
  name:"Учёный",
  price:600,
  color:"#e8f5ff"
 },
 {
  id:3,
  icon:"🥷",
  name:"Кибербегун",
  price:1000,
  color:"#aa64fc"
 }
];

const epochs = [
 {
  name:"Начало вакцинации",
  icon:"🏰",
  year:"1796–1798",
  color:"#c88c48",
  sky:"#eaa15c",
  building:"#745039",
  lessons:[0,1]
 },
 {
  name:"Научная революция",
  icon:"🏭",
  year:"1885–1955",
  color:"#9e715c",
  sky:"#a47e68",
  building:"#523e38",
  lessons:[2,3]
 },
 {
  name:"Современная медицина",
  icon:"🌆",
  year:"1980–2000",
  color:"#2788cf",
  sky:"#218bc0",
  building:"#193b60",
  lessons:[4,5]
 },
 {
  name:"Мир будущего",
  icon:"🌌",
  year:"2005–2023",
  color:"#9151ed",
  sky:"#6634ad",
  building:"#291d57",
  lessons:[6,7]
 }
];

let profile=load("profile",{
 name:"Игрок",
 grade:""
});

let owned=load("owned",[0]);
let skin=load("skin",0);

let completed=load("completed",[]);
let selectedEpoch=-1;

let beforeTest=load("beforeTest",null);
let afterTest=load("afterTest",null);

let musicOn=load("music",true);
let effectsOn=load("effects",true);

let musicTimer=null;
let noteNumber=0;

let examMode="";
let examList=[];
let examIndex=0;
let examScore=0;

if(!Array.isArray(owned))owned=[0];
if(!Array.isArray(completed))completed=[];

if(!skins[skin])skin=0;

function safeText(value){
 const d=document.createElement("div");
 d.textContent=String(value??"");
 return d.innerHTML
  .replace(/"/g,"&quot;")
  .replace(/'/g,"&#39;");
}

const extraStyle=document.createElement("style");

extraStyle.textContent=`
.profileRow{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:12px;
 background:#142b47;
 padding:14px;
 border-radius:20px;
 border:1px solid #305171;
 margin-bottom:16px;
}

.avatar{
 width:58px;
 height:58px;
 border-radius:18px;
 display:flex;
 align-items:center;
 justify-content:center;
 background:linear-gradient(135deg,#364e84,#7450b5);
 font-size:34px;
}

.profileText{
 flex:1;
 min-width:0;
 overflow-wrap:anywhere;
}

.profileText strong{
 display:block;
 font-size:18px;
 margin-bottom:5px;
}

.field{
 display:block;
 width:100%;
 background:#091b31;
 color:white;
 border:1px solid #385575;
 border-radius:14px;
 padding:15px;
 font-size:16px;
 margin:10px 0 20px;
}

.shopGrid{
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:12px;
}

.shopItem{
 border:1px solid #345171;
 background:#172c47;
 padding:14px 8px;
 border-radius:20px;
 text-align:center;
}

.shopAvatar{
 font-size:53px;
 margin:15px 0;
}

.shopItem button{
 width:100%;
 padding:12px 5px;
 font-size:13px;
}

.epoch{
 background:#132b48;
 padding:20px;
 margin:18px 0;
 border-radius:23px;
 border:1px solid #345171;
}

.epochLocked{
 opacity:.58;
}

.epochTitle{
 font-size:24px;
 font-weight:bold;
}

.connector{
 text-align:center;
 color:#50e3ce;
 font-size:28px;
}

.settingsRow{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:12px;
 padding:15px 0;
 border-bottom:1px solid #304763;
}

.resultBig{
 color:#52edc9;
 font-size:36px;
 font-weight:900;
 text-align:center;
 padding:18px 0;
}

.researchBar{
 height:22px;
 background:#08192e;
 border-radius:10px;
 overflow:hidden;
 margin:10px 0 22px;
}

.researchBar div{
 height:100%;
 border-radius:10px;
}

.certificatePreview{
 padding:25px 15px;
 background:linear-gradient(140deg,#f9f3e3,#fff);
 color:#102842;
 border:5px double #c2a15f;
 border-radius:6px;
 text-align:center;
 margin-top:20px;
}

.certificatePreview p{
 color:#405574;
}

.certificatePreview h2{
 color:#937327;
 letter-spacing:2px;
}

#eraCanvas{
 position:absolute;
 top:0;
 left:0;
 width:100%;
 height:36%;
 pointer-events:none;
}

#world #warning{
 z-index:4;
}

#world #frozen{
 z-index:5;
}

button:disabled{
 opacity:.5;
}
`;

document.head.appendChild(extraStyle);

/* НОВОЕ ГЛАВНОЕ МЕНЮ */

home=function(){
 stopMusic();

 selectedEpoch=-1;

 const progress=Math.round(
 studied.length/lessons.length*100
 );

 page(`
 <div style="display:flex;
 justify-content:space-between;
 align-items:center;margin-bottom:16px">

 <div class="logo" style="margin:0">
 🧬 VACCINE EVOLUTION
 </div>

 <button onclick="settings()"
 style="padding:10px">⚙️</button>
 </div>

 <div class="profileRow">

 <div class="avatar">
 ${skins[skin].icon}
 </div>

 <div class="profileText">
 <strong>${safeText(profile.name)}</strong>
 <span class="muted">
 ${safeText(profile.grade||"Профиль игрока")}
 </span>
 </div>

 <button onclick="profilePage()"
 style="padding:10px">✏️</button>
 </div>

 <div class="hero">
 <div class="green small">
 ОБРАЗОВАТЕЛЬНАЯ ИГРА
 </div>

 <h1>Гонка<br>иммунитета</h1>

 <p>От Эдварда Дженнера до мРНК-вакцин</p>

 <button class="primary"
 onclick="gameModes()">
 ▶ ИГРАТЬ
 </button>
 </div>

 <div class="stats">
 <div class="stat">
 🏆 Рекорд
 <strong>${record}</strong>
 </div>

 <div class="stat">
 🪙 Монеты
 <strong>${coins}</strong>
 </div>
 </div>

 <button class="menuBtn learn"
 onclick="learn()">
 📖 ИЗУЧИТЬ МАТЕРИАЛ
 <span>8 уроков по истории и биологии</span>
 </button>

 <button class="menuBtn play"
 onclick="researchPage()">
 📊 ИССЛЕДОВАНИЕ ЗНАНИЙ
 <span>Тестирование до и после обучения</span>
 </button>

 <div class="grid">

 <button class="tile" onclick="epochMap()">
 <b>🗺️</b>Карта эпох
 </button>

 <button class="tile" onclick="shop()">
 <b>🏪</b>Магазин
 </button>

 <button class="tile" onclick="startQuiz()">
 <b>📝</b>Обычный тест
 </button>

 <button class="tile" onclick="historyPage()">
 <b>🕰️</b>История
 </button>

 <button class="tile" onclick="typesPage()">
 <b>🔬</b>Виды вакцин
 </button>

 <button class="tile" onclick="mrnaPage()">
 <b>🧬</b>мРНК
 </button>

 <button class="tile" onclick="myths()">
 <b>💡</b>Мифы и факты
 </button>

 <button class="tile" onclick="achievements()">
 <b>🏆</b>Достижения
 </button>

 </div>

 <div class="card">
 <strong>Прогресс обучения: ${progress}%</strong>

 <div class="progress">
 <div style="width:${progress}%"></div>
 </div>

 <p>📖 Уроки: ${studied.length}/8</p>
 <p>🌍 Эпохи: ${completed.length}/4</p>
 </div>

 <button class="menuBtn"
 onclick="certificatePage()">
 📜 Получить сертификат
 </button>

 <button class="menuBtn"
 onclick="sources()">
 📚 Источники информации
 </button>

 <p class="center muted">
 Vaccine Evolution 2.0<br>
 Индивидуальный школьный проект
 </p>
 `);
};

/* ПРОФИЛЬ */

function profilePage(){
 page(`
 ${back()}

 <h2>👤 Профиль игрока</h2>

 <div class="card center">
 <div class="big">${skins[skin].icon}</div>
 <h3>${skins[skin].name}</h3>
 </div>

 <div class="card">

 <label>Имя или псевдоним</label>

 <input id="playerName"
 class="field"
 placeholder="Введи имя"
 maxlength="45"
 value="${safeText(profile.name)}">

 <label>Класс</label>

 <input id="playerGrade"
 class="field"
 maxlength="15"
 placeholder="Например, 10 А"
 value="${safeText(profile.grade)}">

 <button class="primary"
 onclick="saveProfile()">
 Сохранить профиль
 </button>

 </div>

 <p class="muted">
 Данные хранятся только на этом устройстве.
 Для школьного исследования можно использовать
 псевдоним.
 </p>
 `);
}

function saveProfile(){
 profile={
  name:$("playerName").value.trim()||"Игрок",
  grade:$("playerGrade").value.trim()
 };

 save("profile",profile);
 home();
}

/* МАГАЗИН */

function shop(){
 page(`
 ${back()}

 <h2>🏪 Магазин персонажей</h2>

 <div class="card">
 Твой баланс:
 <strong class="green">🪙 ${coins}</strong>
 </div>

 <div class="shopGrid">

 ${skins.map(s=>{
 const purchased=owned.includes(s.id);
 const active=skin===s.id;

 return `
 <div class="shopItem">

 <div class="shopAvatar">${s.icon}</div>

 <h3>${s.name}</h3>

 <p>${purchased?"Куплено":"🪙 "+s.price}</p>

 <button
 style="background:${active?"#127b5a":"#3652a0"}"
 onclick="buySkin(${s.id})"
 ${active?"disabled":""}>

 ${active?"✅ Выбран":
 purchased?"Выбрать":"Купить"}

 </button>

 </div>
 `;
 }).join("")}

 </div>

 <div class="card">
 <p>За каждый правильный ответ в гонке
 ты получаешь 100 монет.</p>
 </div>
 `);
}

function buySkin(id){
 const item=skins[id];

 if(!item)return;

 if(!owned.includes(id)){
  if(coins<item.price){
   alert("Недостаточно монет. Пройди ещё одну гонку!");
   return;
  }

  coins-=item.price;
  owned.push(id);

  save("coins",coins);
  save("owned",owned);
 }

 skin=id;
 save("skin",skin);

 shop();
}

/* ИГРОВЫЕ РЕЖИМЫ */

function gameModes(){
 page(`
 ${back()}

 <h2>🎮 Выбери режим</h2>

 <button class="menuBtn play"
 onclick="selectedEpoch=-1;raceIntro()">
 🏃 КЛАССИЧЕСКАЯ ГОНКА
 <span>Все 20 вопросов в случайном порядке</span>
 </button>

 <button class="menuBtn learn"
 onclick="epochMap()">
 🗺️ ИСТОРИЧЕСКИЙ РЕЖИМ
 <span>4 эпохи с последовательным открытием</span>
 </button>

 <button class="menuBtn"
 onclick="startQuiz()">
 📝 СПОКОЙНЫЙ ТЕСТ
 <span>Без машин и ограничения времени</span>
 </button>

 <button class="menuBtn"
 onclick="learn()">
 📖 ПОДГОТОВИТЬСЯ
 <span>Изучить необходимые темы</span>
 </button>
 `);
}

function epochMap(){
 stopMusic();
 selectedEpoch=-1;

 page(`
 ${back()}

 <h2>🗺️ Исторические эпохи</h2>

 <p>Проходи уровни и открывай новые эпохи.</p>

 ${epochs.map((e,i)=>{
 const unlocked=i===0||completed.includes(i-1);
 const done=completed.includes(i);

 return `
 <div class="epoch ${unlocked?"":"epochLocked"}"
 style="border-color:${e.color}">

 <div class="big">${e.icon}</div>

 <div class="muted">
 ЭПОХА ${i+1} • ${e.year}
 </div>

 <div class="epochTitle">${e.name}</div>

 <p>5 вопросов • 3 жизни</p>

 <p>${done?"✅ Пройдена":
 unlocked?"🔓 Доступна":"🔒 Закрыта"}</p>

 <button class="primary"
 onclick="beginEpoch(${i})"
 ${unlocked?"":"disabled"}>

 ${done?"Пройти ещё раз":"Начать уровень"}

 </button>

 <button class="menuBtn"
 onclick="lesson(${e.lessons[0]})">
 📖 Изучить тему
 </button>

 </div>

 ${i<3?'<div class="connector">↓</div>':""}
 `;
 }).join("")}

 <p>Для прохождения эпохи необходимо
 правильно ответить минимум на 4 из 5
 вопросов и не потерять все жизни.</p>
 `);
}

function beginEpoch(i){
 if(i>0&&!completed.includes(i-1))return;
 selectedEpoch=i;
 startRace();
}

/* ВОПРОСЫ ДЛЯ КАЖДОЙ ЭПОХИ */

const originalMakeQuestions=makeQuestions;

makeQuestions=function(){
 if(selectedEpoch<0){
  return originalMakeQuestions();
 }

 const first=selectedEpoch*5;

 return shuffle(
  questions.slice(first,first+5)
 ).map(q=>{
  const order=shuffle([0,1,2]);

  return {
   text:q[0],
   answers:order.map(i=>q[1][i]),
   correct:order.indexOf(q[2]),
   info:q[3],
   lesson:q[4]
  };
 });
};

function currentLocation(){
 if(selectedEpoch>=0){
  return epochs[selectedEpoch];
 }

 return epochs[
  Math.min(3,Math.floor(current/5))
 ];
}

/* МУЗЫКА И НАСТРОЙКИ */

const originalSound=sound;

sound=function(freq){
 if(effectsOn)originalSound(freq);
};

function musicNote(freq){
 try{
  if(!audio||audio.state!=="running")return;

  const o=audio.createOscillator();
  const g=audio.createGain();

  o.type="triangle";
  o.frequency.value=freq;

  g.gain.setValueAtTime(.028,audio.currentTime);
  g.gain.exponentialRampToValueAtTime(
   .001,audio.currentTime+.33
  );

  o.connect(g);
  g.connect(audio.destination);

  o.start();
  o.stop(audio.currentTime+.35);
 }catch{}
}

function startMusic(){
 stopMusic();

 const melody=[
  261.63,329.63,392,523.25,
  392,329.63,293.66,349.23,
  440,523.25,440,349.23,
  261.63,392,329.63,293.66
 ];

 musicTimer=setInterval(()=>{
  if(!musicOn||state!=="run")return;

  musicNote(melody[noteNumber%melody.length]);
  noteNumber++;
 },340);
}

function stopMusic(){
 if(musicTimer){
  clearInterval(musicTimer);
  musicTimer=null;
 }
}

function settings(){
 page(`
 ${back()}

 <h2>⚙️ Настройки</h2>

 <div class="card">

 <div class="settingsRow">
 <strong>🎵 Музыка</strong>

 <button onclick="toggleMusicSetting()">
 ${musicOn?"Вкл.":"Выкл."}
 </button>
 </div>

 <div class="settingsRow">
 <strong>🔊 Звуковые эффекты</strong>

 <button onclick="toggleSoundSetting()">
 ${effectsOn?"Вкл.":"Выкл."}
 </button>
 </div>

 </div>

 <div class="card">
 <h3>Управление</h3>
 <p>⬅️ ➡️ Кнопки движения</p>
 <p>👆 Свайпы по дороге</p>
 <p>❄️ Заморозка времени</p>
 <p>⏳ Время вопроса: 10 секунд</p>
 </div>

 <button class="menuBtn"
 onclick="resetResearch()">
 Сбросить результаты исследования
 </button>
 `);
}

function toggleMusicSetting(){
 musicOn=!musicOn;
 save("music",musicOn);
 settings();
}

function toggleSoundSetting(){
 effectsOn=!effectsOn;
 save("effects",effectsOn);
 settings();
}

/* ОБНОВЛЁННАЯ ГОНКА */

const baseRace=startRace;
const baseQuestion=nextRaceQuestion;

startRace=function(){
 baseRace();
 startMusic();
};

nextRaceQuestion=function(){
 baseQuestion();

 if(state!=="run")return;

 const e=currentLocation();

 $("counter").textContent=
 `${e.icon} ${e.name} • ${current+1}/${raceQuestions.length}`;

 cars.forEach(car=>{
  car.type=Math.floor(Math.random()*4);

  car.color=shuffle([
   "#e83950",
   "#f5b426",
   "#3186e8",
   "#d7e4f5",
   "#67bc71"
  ])[0];
 });

 resize();
};

/* ВИЗУАЛЬНОЕ ОФОРМЛЕНИЕ ЛОКАЦИЙ */

const standardWorld=drawWorld;

drawWorld=function(){
 standardWorld();

 if(!W||!H)return;

 const e=currentLocation();
 const i=epochs.indexOf(e);

 ctx.save();

 const skyline=H*.13;

 const bg=ctx.createLinearGradient(
  0,0,0,skyline+20
 );

 bg.addColorStop(0,e.sky);
 bg.addColorStop(1,e.sky+"00");

 ctx.fillStyle=bg;
 ctx.fillRect(0,0,W,skyline+20);

 for(let k=0;k<20;k++){
  const x=k*W/19;
  const w=W/18;
  const h=skyline*(.26+(k*7%13)/20);

  ctx.fillStyle=e.building;
  ctx.fillRect(x,skyline-h,w,h);

  if(i===0){
   // Крыши старинного города
   ctx.beginPath();
   ctx.moveTo(x,skyline-h);
   ctx.lineTo(x+w/2,skyline-h-9);
   ctx.lineTo(x+w,skyline-h);
   ctx.closePath();
   ctx.fillStyle="#783d2c";
   ctx.fill();
  }

  if(i===1&&k%3===0){
   // Заводские трубы
   rect(x+3,skyline-h-9,5,12,1,"#754b3e");
  }

  if(i>=2){
   // Окна небоскрёбов
   for(let j=0;j<3;j++){
    if(j*6>h-5)break;

    rect(
     x+3,
     skyline-h+3+j*6,
     3,3,1,
     i===3?"#6bf9ef":"#ffe9a7"
    );
   }
  }

  if(i===3){
   line(
    x,skyline-h,
    x+w,skyline-h,
    "#e47cff",1.5
   );
  }
 }

 ctx.restore();
};

/* НОВЫЕ АВТОМОБИЛИ */

const standardCar=drawCar;

drawCar=function(x,y,t,color){
 const currentCar=cars.find(c=>
  Math.abs(laneX(c.lane,t)-x)<1
 );

 const type=currentCar?.type??0;

 if(type===0){
  standardCar(x,y,t,color);
  return;
 }

 const w=W*(.075+.46*t)*.50;
 const h=Math.min(
  w*(type===1?.95:1.28),
  H*.36
 );

 ctx.save();
 ctx.translate(x,y);

 ctx.fillStyle="#0006";
 ctx.beginPath();
 ctx.ellipse(0,0,w*.57,h*.10,0,0,Math.PI*2);
 ctx.fill();

 // Колёса
 rect(-w*.47,-h*.27,w*.18,h*.32,3,"#060c16");
 rect(w*.29,-h*.27,w*.18,h*.32,3,"#060c16");

 // Кузов
 rect(-w*.5,-h,w,h*.91,w*.08,color);

 // Стекло
 rect(
  -w*.42,-h*.89,
  w*.84,h*.38,
  4,"#182d49"
 );

 rect(
  -w*.38,-h*.85,
  w*.72,h*.08,
  3,"#7abce2"
 );

 line(
  0,-h*.89,
  0,-h*.51,
  "#849cb7",Math.max(1,w*.025)
 );

 // Фары
 rect(-w*.43,-h*.32,w*.20,h*.10,3,"#fff4ae");
 rect(w*.23,-h*.32,w*.20,h*.10,3,"#fff4ae");

 // Бампер
 rect(-w*.45,-h*.16,w*.90,h*.10,2,"#384b64");

 if(type===1){
  // Внедорожник
  rect(-w*.24,-h*.41,w*.48,h*.13,2,"#23394c");
 }

 if(type===2){
  // Грузовик
  for(let j=0;j<3;j++){
   rect(
    -w*.25,-h*.46+j*h*.055,
    w*.50,h*.025,
    1,"#303e50"
   );
  }
 }

 if(type===3){
  // Автобус
  rect(-w*.35,-h*.98,w*.7,h*.12,2,"#132943");

  if(w>22){
   ctx.fillStyle="#ffe072";
   ctx.font=`bold ${Math.max(5,w*.09)}px Arial`;
   ctx.textAlign="center";
   ctx.fillText("BUS",0,-h*.91);
  }
 }

 ctx.restore();
};

/* АНИМИРОВАННЫЕ ПЕРСОНАЖИ */

const robotDrawing=drawRobot;

drawRobot=function(){
 if(skin===0){
  robotDrawing();
  return;
 }

 const s=skins[skin];

 const x=laneX(robotLane,playerT);
 const y=roadY(playerT);

 const scale=Math.min(1.04,W/375,H/260);

 const step=Math.sin(distance*20)*10;
 const bob=Math.abs(Math.sin(distance*20))*3;

 ctx.save();
 ctx.translate(x,y);
 ctx.scale(scale,scale);

 ctx.fillStyle="#0006";
 ctx.beginPath();
 ctx.ellipse(0,4,22,6,0,0,Math.PI*2);
 ctx.fill();

 ctx.translate(0,-bob);

 // Ноги
 line(-6,-27,-7+step,-5,"#203052",8);
 line(6,-27,7-step,-5,"#203052",8);

 // Обувь
 rect(-14+step,-7,14,7,3,s.color);
 rect(-step,-7,14,7,3,s.color);

 // Руки
 line(-11,-45,-18,-31-step,"#edb68e",7);
 line(11,-45,18,-31+step,"#edb68e",7);

 // Одежда
 rect(-14,-52,28,30,7,s.color);

 // Голова
 circle(0,-64,13,"#f5c79e");

 if(skin===1){
  // Спортсмен
  rect(-13,-77,26,10,4,"#202b42");
  rect(-15,-70,30,4,2,"#f8653c");

  ctx.fillStyle="white";
  ctx.font="bold 14px Arial";
  ctx.textAlign="center";
  ctx.fillText("7",0,-34);
 }

 if(skin===2){
  // Учёный
  for(let i=-2;i<=2;i++){
   circle(i*6,-74-Math.abs(i),6,"#eaf4ff");
  }

  rect(-16,-30,32,10,3,"#eaf4ff");

  line(0,-50,0,-25,"#7facc9",2);

  circle(-5,-64,4,"#76bfed");
  circle(5,-64,4,"#76bfed");
 }

 if(skin===3){
  // Кибербегун
  circle(0,-64,15,"#30234e");

  ctx.shadowBlur=10;
  ctx.shadowColor="#35eaf8";

  rect(-12,-67,24,6,3,"#55fbef");

  line(0,-46,0,-28,"#5dfff0",3);

  ctx.shadowBlur=0;
 }

 ctx.restore();
};

/* ЗАВЕРШЕНИЕ УРОВНЕЙ */

finishRace=function(){
 state="finish";
 stopMusic();

 const total=raceQuestions.length;

 const survived=lives>0&&current===total;

 const passed=selectedEpoch>=0?
  survived&&correct>=4:
  survived;

 if(
  selectedEpoch>=0&&
  passed&&
  !completed.includes(selectedEpoch)
 ){
  completed.push(selectedEpoch);
  save("completed",completed);
 }

 modal(`
 <div class="big">${passed?"🏆":"🤖"}</div>

 <h2>${passed?"Уровень пройден!":"Гонка завершена"}</h2>

 <div class="card">
 <p>🪙 Получено: ${score}</p>
 <p>✅ Правильных ответов: ${correct}/${total}</p>
 <p>🏁 Пройдено вопросов: ${current}/${total}</p>
 <p>🏆 Рекорд: ${record}</p>
 </div>

 ${selectedEpoch>=0&&passed?
 `<p class="green">
 ${selectedEpoch<3?
 "🔓 Открыта следующая эпоха!":
 "🏆 Все исторические эпохи завершены!"}
 </p>`:""}

 ${selectedEpoch>=0&&!passed?
 `<p>Нужно ответить правильно минимум
 на 4 вопроса и сохранить жизнь.</p>`:""}

 ${selectedEpoch>=0&&selectedEpoch<3&&passed?
 `<button class="primary"
 onclick="beginEpoch(${selectedEpoch+1})">
 Следующая эпоха →
 </button>`:""}

 <button onclick="startRace()">
 Пройти ещё раз
 </button>

 <button onclick="epochMap()">
 🗺️ Карта эпох
 </button>

 <button onclick="home()">
 Главное меню
 </button>
 `);
};

/* ДОСТИЖЕНИЯ */

function achievements(){
 const badges=[
  ["📖","Первые знания",studied.length>=1,
  "Изучить первый урок"],

  ["🧬","Юный биолог",studied.length===8,
  "Изучить все восемь уроков"],

  ["🏃","Быстрый исследователь",record>=1000,
  "Набрать 1000 очков в одной гонке"],

  ["🏰","Историк",completed.includes(0),
  "Пройти первую эпоху"],

  ["🌍","Путешественник",completed.length===4,
  "Завершить все четыре эпохи"],

  ["📝","Эксперт",quizRecord===20,
  "Пройти обычный тест без ошибок"],

  ["🏪","Коллекционер",owned.length===4,
  "Открыть всех персонажей"],

  ["📊","Исследователь",
  beforeTest!==null&&afterTest!==null,
  "Пройти оба исследовательских теста"]
 ];

 const amount=badges.filter(b=>b[2]).length;

 page(`
 ${back()}

 <h2>🏆 Достижения</h2>

 <div class="card">
 Открыто: ${amount}/${badges.length}

 <div class="progress">
 <div style="width:${amount/badges.length*100}%"></div>
 </div>
 </div>

 ${badges.map(b=>`
 <div class="card"
 style="opacity:${b[2]?1:.6}">
 <h3>${b[2]?b[0]:"🔒"} ${b[1]}</h3>
 <p>${b[3]}</p>
 ${b[2]?'<span class="green">Получено!</span>':""}
 </div>
 `).join("")}

 <button class="primary"
 onclick="statistics()">
 Общая статистика
 </button>
 `);
}

/* ИССЛЕДОВАНИЕ ЗНАНИЙ */

function researchPage(){
 const done=beforeTest!==null&&afterTest!==null;

 const diff=done?
 (afterTest-beforeTest)*5:0;

 page(`
 ${back()}

 <h2>📊 Исследование знаний</h2>

 <div class="card">

 <h3>1. Входное тестирование</h3>

 <p>Пройди тест до изучения материала.</p>

 ${beforeTest===null?
 `<button class="primary"
 onclick="startExam('before')">
 Начать тестирование
 </button>`:
 `<strong class="green">
 ✅ ${beforeTest}/20 — ${beforeTest*5}%
 </strong>`}

 </div>

 <div class="card">

 <h3>2. Обучение</h3>
 <p>Изучено уроков: ${studied.length}/8</p>

 <button class="primary" onclick="learn()">
 📖 Изучить материал
 </button>

 <button class="menuBtn" onclick="gameModes()">
 🎮 Перейти к игре
 </button>

 </div>

 <div class="card">

 <h3>3. Итоговое тестирование</h3>

 ${afterTest===null?
 `<button class="primary"
 onclick="startExam('after')"
 ${beforeTest===null||studied.length!==8?
 "disabled":""}>
 Пройти итоговый тест
 </button>

 <p class="muted">
 Необходимо пройти входной тест
 и завершить восемь уроков.
 </p>`:
 `<strong class="green">
 ✅ ${afterTest}/20 — ${afterTest*5}%
 </strong>`}

 </div>

 ${done?`
 <div class="card">

 <h3>Результаты исследования</h3>

 До обучения: ${beforeTest*5}%

 <div class="researchBar">
 <div style="width:${beforeTest*5}%;
 background:#5784e0"></div>
 </div>

 После обучения: ${afterTest*5}%

 <div class="researchBar">
 <div style="width:${afterTest*5}%;
 background:#36d9ad"></div>
 </div>

 <div class="resultBig">
 ${diff>0?"+":""}${diff} п. п.
 </div>

 <p class="center">
 Изменение результата тестирования
 </p>

 <button class="primary"
 onclick="certificatePage()">
 📜 Сертификат
 </button>

 <button class="menuBtn"
 onclick="exportResults()">
 📥 Скачать результаты CSV
 </button>

 </div>
 `:""}

 <p class="muted">
 Оба теста содержат одинаковый набор
 вопросов в случайном порядке.
 Результат может зависеть в том числе
 от запоминания предыдущих вопросов.
 </p>
 `);
}

function startExam(mode){
 if(mode==="before"&&beforeTest!==null)return;

 if(mode==="after"&&(
  beforeTest===null||
  studied.length!==8||
  afterTest!==null
 ))return;

 examMode=mode;
 examList=originalMakeQuestions();
 examIndex=0;
 examScore=0;

 showExamQuestion();
}

function showExamQuestion(){
 if(examIndex>=examList.length){
  if(examMode==="before"){
   beforeTest=examScore;
   save("beforeTest",beforeTest);
  }else{
   afterTest=examScore;
   save("afterTest",afterTest);
  }

  researchPage();
  return;
 }

 const q=examList[examIndex];

 page(`
 <div class="card">

 <div class="green">
 ${examMode==="before"?
 "ВХОДНОЕ ТЕСТИРОВАНИЕ":
 "ИТОГОВОЕ ТЕСТИРОВАНИЕ"}
 </div>

 <p>Вопрос ${examIndex+1}/20</p>

 <div class="progress">
 <div style="width:${examIndex*5}%"></div>
 </div>

 <h3>${q.text}</h3>

 ${q.answers.map((a,i)=>`
 <button class="choice"
 onclick="examAnswer(${i})">
 ${a}
 </button>`).join("")}

 </div>

 <p class="muted">
 Правильные ответы не показываются
 во время исследовательского тестирования.
 </p>
 `);
}

function examAnswer(i){
 if(i===examList[examIndex].correct){
  examScore++;
 }

 examIndex++;
 showExamQuestion();
}

function resetResearch(){
 if(!confirm(
  "Удалить результаты обоих тестов и отметки изученных уроков?"
 ))return;

 beforeTest=null;
 afterTest=null;
 studied=[];

 save("beforeTest",null);
 save("afterTest",null);
 save("studied",[]);

 settings();
}

/* ВЫГРУЗКА РЕЗУЛЬТАТОВ */

function downloadBlob(blob,name){
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");

 a.href=url;
 a.download=name;

 document.body.appendChild(a);
 a.click();
 a.remove();

 setTimeout(()=>URL.revokeObjectURL(url),30000);
}

function exportResults(){
 if(beforeTest===null||afterTest===null)return;

 const csv=[
 "До обучения;После обучения;До %;После %;Изменение п.п.",
 [
  beforeTest,
  afterTest,
  beforeTest*5,
  afterTest*5,
  (afterTest-beforeTest)*5
 ].join(";")
 ].join("\r\n");

 downloadBlob(
 new Blob(["\uFEFF"+csv],{
  type:"text/csv;charset=utf-8"
 }),
 "vaccine-results.csv"
 );
}

/* СЕРТИФИКАТ */

function certificatePage(){
 const eligible=
  studied.length===8&&
  beforeTest!==null&&
  afterTest!==null;

 if(!eligible){
  page(`
  ${back()}

  <h2>📜 Сертификат</h2>

  <div class="card">
  <h3>Для получения сертификата:</h3>

  <p>${studied.length===8?"✅":"🔒"}
  Изучить все восемь уроков</p>

  <p>${beforeTest!==null?"✅":"🔒"}
  Пройти входной тест</p>

  <p>${afterTest!==null?"✅":"🔒"}
  Пройти итоговый тест</p>
  </div>

  <button class="primary"
  onclick="researchPage()">
  Продолжить обучение
  </button>
  `);

  return;
 }

 page(`
 ${back()}

 <div class="certificatePreview">

 <div style="font-size:40px">🏅</div>

 <h2>СЕРТИФИКАТ</h2>

 <p>О прохождении образовательного модуля</p>

 <h3>${safeText(profile.name)}</h3>

 <p>${safeText(profile.grade)}</p>

 <strong>
 От Эдварда Дженнера до мРНК-вакцин:
 эволюция технологий
 </strong>

 <p>Итоговый результат:
 ${afterTest}/20</p>

 <p>${new Date().toLocaleDateString("ru-RU")}</p>

 <strong>VACCINE EVOLUTION</strong>

 </div>

 <button class="primary"
 onclick="downloadCertificate()">
 📥 Скачать сертификат PNG
 </button>

 <p class="muted">
 Учебный сертификат приложения,
 не официальный документ об образовании.
 </p>
 `);
}

function downloadCertificate(){
 if(
  afterTest===null||
  beforeTest===null||
  studied.length!==8
 )return;

 const c=document.createElement("canvas");
 c.width=1500;
 c.height=1050;

 const g=c.getContext("2d");

 const background=g.createLinearGradient(
  0,0,1500,1050
 );

 background.addColorStop(0,"#fffdf6");
 background.addColorStop(1,"#eef8fa");

 g.fillStyle=background;
 g.fillRect(0,0,1500,1050);

 g.strokeStyle="#b49146";
 g.lineWidth=10;
 g.strokeRect(35,35,1430,980);

 g.lineWidth=3;
 g.strokeRect(54,54,1392,942);

 g.textAlign="center";

 function text(t,y,size,color,bold=false){
  g.fillStyle=color;
  g.font=(bold?"bold ":"")+size+"px Arial";
  g.fillText(t,750,y,1330);
 }

 text("VACCINE EVOLUTION",135,35,"#147c79",true);

 text("СЕРТИФИКАТ",255,92,"#98752e",true);

 text(
 "О прохождении образовательного модуля",
 330,36,"#3d5673"
 );

 text(profile.name,465,68,"#123552",true);

 text(profile.grade,520,34,"#45637d");

 text(
 "От Эдварда Дженнера до мРНК-вакцин:",
 630,42,"#163d63",true
 );

 text(
 "эволюция технологий",
 685,42,"#163d63",true
 );

 text(
 `Результат: ${afterTest} из 20 (${afterTest*5}%)`,
 790,40,"#148677",true
 );

 text(
 new Date().toLocaleDateString("ru-RU"),
 885,32,"#495f72"
 );

 text(
 "Учебный сертификат школьного проекта",
 955,24,"#748498"
 );

 c.toBlob(blob=>{
  if(blob){
   downloadBlob(blob,"Vaccine-Certificate.png");
  }
 },"image/png");
}

/* РЕГИСТРАЦИЯ ВЕБ-ПРИЛОЖЕНИЯ */

if(
 "serviceWorker" in navigator&&
 (location.protocol==="https:"||
 location.hostname==="localhost")
){
 navigator.serviceWorker.register("./sw.js")
 .catch(error=>console.warn(error));
}

home();