/* Independent room rules for the additional party games. Every action is validated
   against a revision and applied to a copy, so rejected moves leave no partial state. */
(function(root){
 'use strict';
 const GAMES={
  take6:{name:'6 nimmt!',min:2,max:10,mark:'Ⅵ',tag:'วางไพ่พร้อมกัน · เลี่ยงแต้มลบ',bots:true},
  just_one:{name:'Just One',min:3,max:7,defaultCount:4,mark:'✎',tag:'ใบ้คำร่วมกัน · คำซ้ำถูกตัด',bots:false,help:'ผู้ทายเลือกเลข 1–5 คนอื่นใบ้หนึ่งคำ · 3–4 คนใบ้คนละสองคำ'},
  wavelength:{name:'Wavelength',min:2,max:10,defaultCount:4,mark:'◒',tag:'ใบ้ตำแหน่ง · ปรับหน้าปัด',bots:false,help:'เล่นร่วมกัน 8 รอบ คนใบ้เห็นเป้าหมาย ผู้ทายเลื่อนตำแหน่งของตัวเองแบบสด คนยืนยันล็อกคำตอบทีม'},
  codenames:{name:'Codenames',min:4,max:10,defaultCount:4,mark:'▦',tag:'ใบ้คำ · ค้นหาสายลับ',bots:false,help:'แบ่งสองทีมอัตโนมัติ ทีมละหนึ่งหัวหน้าสายลับ · ผู้ทายผลัดกันเปิดคำ'},
  fake_artist:{name:'A Fake Artist Goes to New York',min:4,max:10,defaultCount:4,mark:'✽',tag:'วาดรูป · ตามหาคนไม่รู้คำ',bots:false,help:'สุ่มคำ 3–10 คน / คนตั้งคำ 4–10 คน · วาดคนละหนึ่งเส้นสองรอบ แล้วโหวตหาศิลปินปลอม'}
 };
 const JUST_WORDS='ช้าง,รถไฟ,กาแฟ,ดวงจันทร์,ร่ม,ภูเขา,แมว,ทะเล,นาฬิกา,หุ่นยนต์,จักรยาน,โรงเรียน,ขนมปัง,นักบิน,สะพาน,มะม่วง,กล้อง,พายุ,กระเป๋า,ดอกไม้,คอมพิวเตอร์,ปลาโลมา,หนังสือ,ตู้เย็น,ฟุตบอล,ดวงดาว,เกาะ,ตลาด,เครื่องบิน,ป่า,ผีเสื้อ,น้ำตก,หมวก,เต่า,ช็อกโกแลต,วาฬ,ปราสาท,ลิฟต์,รถเมล์,พิซซ่า,โคมไฟ,สนามบิน,ไอศกรีม,หมาป่า,กีตาร์,สวนสัตว์,ส้ม,เต็นท์,ฝน,หมอน,พัดลม,แม่น้ำ,นักสืบ,เค้ก,มังกร,แมงมุม,โรงหนัง,ลูกโป่ง,โต๊ะ,คีย์บอร์ด,เรือ,รองเท้า,ดินสอ,สายรุ้ง,ปลาหมึก,เสือ,สิงโต,ปรอท,หมากรุก,กล้วย,ท้องฟ้า,รถถัง,ไวโอลิน,โทรศัพท์,น้ำแข็ง,สับปะรด,นักดนตรี,ลูกเต๋า,ประตู,เพชร,กระต่าย,ดาวอังคาร,เรือดำน้ำ,พีระมิด,กังหัน,พรม,อูฐ,หิมะ,สนามเด็กเล่น,เก้าอี้,ปลาวาฬ,แบตเตอรี่,มะเขือเทศ,รถแข่ง,พิพิธภัณฑ์'.split(',');
 const FAKE_WORDS={
  'สัตว์':'แมว,สุนัข,ช้าง,ยีราฟ,เต่า,กระต่าย,นกเพนกวิน,ปลาหมึก,จระเข้,ผีเสื้อ,หอยทาก,จิงโจ้',
  'อาหาร':'พิซซ่า,ซูชิ,แฮมเบอร์เกอร์,ไอศกรีม,โดนัท,ไข่ดาว,ข้าวผัด,ขนมเค้ก,เฟรนช์ฟรายส์,ส้มตำ,ก๋วยเตี๋ยว,ป๊อปคอร์น',
  'สิ่งของ':'ร่ม,นาฬิกา,แว่นตา,กระเป๋า,กรรไกร,โทรศัพท์,กุญแจ,โคมไฟ,แปรงสีฟัน,พัดลม,รองเท้า,กาต้มน้ำ',
  'ยานพาหนะ':'จักรยาน,รถไฟ,เครื่องบิน,เรือใบ,รถบัส,รถถัง,รถแข่ง,เฮลิคอปเตอร์,เรือดำน้ำ,จรวด,รถพยาบาล,รถดับเพลิง',
  'ธรรมชาติ':'ภูเขา,น้ำตก,สายรุ้ง,ดวงอาทิตย์,ดวงจันทร์,ต้นมะพร้าว,ภูเขาไฟ,ทะเล,พายุ,กระบองเพชร,ดอกทานตะวัน,เมฆ',
  'สถานที่':'โรงเรียน,สวนสัตว์,สนามบิน,ปราสาท,โรงพยาบาล,สวนสนุก,ห้องสมุด,ร้านกาแฟ,ฟาร์ม,ชายหาด,ตลาด,โรงหนัง',
  'กีฬาและกิจกรรม':'ฟุตบอล,บาสเกตบอล,แบดมินตัน,ว่ายน้ำ,ชกมวย,ยิงธนู,โบว์ลิ่ง,ตกปลา,เล่นสเกตบอร์ด,เล่นกีตาร์,เล่นเปียโน,ตั้งแคมป์',
  'ตัวละครและอาชีพ':'นักบิน,นักดับเพลิง,พ่อครัว,หมอ,โจรสลัด,นักมายากล,เจ้าหญิง,หุ่นยนต์,แม่มด,นักบินอวกาศ,นักสืบ,นางเงือก'
 };
 const SPECTRA=[['เงียบ','เสียงดัง'],['ธรรมดา','หรูหรา'],['น่าเบื่อ','ตื่นเต้น'],['โบราณ','ทันสมัย'],['เบา','หนัก'],['ปลอดภัย','เสี่ยง'],['ร้อน','เย็น'],['ราคาถูก','ราคาแพง'],['เล็ก','ใหญ่'],['ช้า','เร็ว'],['คุ้นเคย','แปลกใหม่'],['มีประโยชน์','ไร้ประโยชน์'],['เป็นทางการ','สบาย ๆ'],['ส่วนตัว','สาธารณะ'],['จริงจัง','ขำขัน'],['ธรรมชาติ','ประดิษฐ์'],['ง่าย','ยาก'],['น่ากลัว','น่ารัก'],['สั้น','ยาว'],['หวาน','ขม'],['สะอาด','สกปรก'],['สำคัญน้อย','สำคัญมาก']];
 const minPlayers=(mode,wordMode)=>mode==='fake_artist'&&wordMode==='random'?3:GAMES[mode]?.min;
 const norm=s=>String(s||'').normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
 const clone=x=>JSON.parse(JSON.stringify(x));
 // Realtime Database omits empty arrays, objects and nulls. Restore the
 // transient containers after every snapshot, including before bot decisions.
 function hydrate(a){
  a.history||={};a.eventNo||=0;
  if(a.mode==='take6'){
   a.picks||={};a.queue||=[];a.waiting??=null;
   for(const id of a.order){const p=a.people[id];p.hand||=[];p.taken||=[];}
  }else if(a.mode==='just_one'){
   a.clues||={};a.removed||=[];a.picked??=null;
  }else if(a.mode==='wavelength'){
   a.dial??=null;a.dials||={};a.clue??='';a.last??=null;
  }else if(a.mode==='codenames'){
   a.revealed||=[];a.clue??=null;a.guesses||=0;
  }else if(a.mode==='fake_artist'){
   a.strokes||=[];a.votes||={};a.category??='';a.secret??='';a.last??=null;a.drawOrder||=[...a.artists];
  }
  return a;
 }
 const shuffle=(xs,rng=Math.random)=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const bullheads=n=>n===55?7:n%11===0?5:n%10===0?3:n%5===0?2:1;
 const log=(a,type,data={})=>{a.eventNo++;a.history['e'+a.eventNo]={type,...data};};
 function finish(r,winners){
  const a=r.arcade;r.status='results';a.phase='finished';r.scores||={};
  r.result={type:a.mode,winners:[...winners],points:1};
  for(const id of winners)r.scores[id]=(Number(r.scores[id])||0)+1;
  log(a,'end',{winners:[...winners]});
 }
 function dealTake6(a,rng){
  const deck=shuffle(Array.from({length:104},(_,i)=>i+1),rng);
  for(const id of a.order)a.people[id].hand=deck.splice(0,10).sort((x,y)=>x-y);
  a.rows=deck.splice(0,4).map(n=>[n]);a.step=1;a.picks={};a.queue=[];a.phase='choose';
  log(a,'deal',{round:a.round});
 }
 function setup(r,ids,rng=Math.random){
  const meta=GAMES[r?.gameMode],count=Number(r?.arcadeCount||meta?.max);
  if(!meta||r.status!=='lobby'||ids.length!==count||count<minPlayers(r.gameMode,r.fakeWordMode)||count>meta.max||new Set(ids).size!==ids.length||!ids.every(id=>r.players?.[id]))return false;
  const a={mode:r.gameMode,order:shuffle(ids,rng),people:{},round:1,revision:0,phase:'choose',history:{},eventNo:0};
  r.arcade=a;r.gamePlayers=clone(r.players);r.playerProfiles={...(r.playerProfiles||{}),...clone(r.players)};
  r.gamesPlayed=(Number(r.gamesPlayed)||0)+1;r.status='arcade_playing';r.result=null;
  for(const id of a.order)a.people[id]={hand:[],penalty:0,taken:[]};
  if(a.mode==='take6')dealTake6(a,rng);
  if(a.mode==='just_one'){
   const words=shuffle(JUST_WORDS,rng).slice(0,65);
   a.cards=Array.from({length:13},(_,i)=>words.slice(i*5,i*5+5));
   a.cardIndex=0;a.turn=0;a.won=0;a.discarded=0;a.phase='choose_word';a.picked=null;a.clues={};a.removed=[];
  }
  if(a.mode==='wavelength'){
   a.spectra=shuffle(SPECTRA,rng).slice(0,8);a.targets=Array.from({length:8},()=>Math.min(100,Math.floor(rng()*101)));
   a.round=1;a.total=0;a.dial=null;a.dials={};a.clue='';a.phase='clue';a.last=null;
  }
  if(a.mode==='codenames'){
   const members=shuffle(a.order,rng);a.teams={red:members.filter((_,i)=>i%2===0),blue:members.filter((_,i)=>i%2===1)};
   a.spymasters={red:a.teams.red[0],blue:a.teams.blue[0]};
   a.words=shuffle(JUST_WORDS,rng).slice(0,25);
   a.keys=shuffle([...Array(9).fill('red'),...Array(8).fill('blue'),...Array(7).fill('neutral'),'assassin'],rng);
   a.revealed=[];a.remaining={red:9,blue:8};a.turn='red';a.phase='clue';a.clue=null;a.guesses=0;
  }
  if(a.mode==='fake_artist'){
   a.wordMode=r.fakeWordMode==='random'?'random':'manual';
   a.master=a.wordMode==='random'?null:a.order[0];a.artists=a.wordMode==='random'?[...a.order]:a.order.slice(1);a.fake=a.artists[Math.floor(rng()*a.artists.length)];
   a.drawOrder=shuffle(a.artists,rng);
   a.category='';a.secret='';a.phase='topic';a.strokes=[];a.turn=0;a.votes={};a.last=null;
   if(a.wordMode==='random'){const categories=Object.keys(FAKE_WORDS);a.category=categories[Math.floor(rng()*categories.length)];const words=FAKE_WORDS[a.category].split(',');a.secret=words[Math.floor(rng()*words.length)];a.phase='draw';log(a,'fake_topic',{category:a.category});}
  }
  return true;
 }
 function fakeMove(r,id,type,value,rng){
  const a=r.arcade;
  if(a.phase==='topic'&&a.wordMode!=='random'&&type==='topic'&&id===a.master&&value&&typeof value.category==='string'&&typeof value.secret==='string'&&norm(value.category).length>=2&&norm(value.category).length<=45&&norm(value.secret).length>=2&&norm(value.secret).length<=45&&norm(value.category)!==norm(value.secret)){
   a.category=value.category.trim();a.secret=value.secret.trim();a.phase='draw';log(a,'fake_topic',{category:a.category});return true;
  }
  if(a.phase==='draw'&&type==='draw'&&id===a.drawOrder[a.turn%a.artists.length]&&Array.isArray(value)&&value.length>=2&&value.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<=1000))){
   a.strokes.push({by:id,points:value});a.turn++;log(a,'fake_draw',{by:id,stroke:a.turn});
   if(a.turn===a.artists.length*2)a.phase='vote';
   else if(a.turn===a.artists.length){const previous=a.drawOrder[0];a.drawOrder=shuffle(a.artists,rng);if(a.drawOrder[0]===previous){const j=1+Math.floor(rng()*(a.drawOrder.length-1));[a.drawOrder[0],a.drawOrder[j]]=[a.drawOrder[j],a.drawOrder[0]];}}
   return true;
  }
  if(a.phase==='vote'&&type==='vote'&&a.artists.includes(id)&&!Object.hasOwn(a.votes,id)&&a.artists.includes(value)&&value!==id){
   a.votes[id]=value;log(a,'fake_vote',{by:id});
   if(Object.keys(a.votes).length===a.artists.length){
    const counts=Object.fromEntries(a.artists.map(p=>[p,Object.values(a.votes).filter(v=>v===p).length]));
    const max=Math.max(...Object.values(counts));const leaders=a.artists.filter(p=>counts[p]===max);
    a.last={leaders,counts};
    if(leaders.length===1&&leaders[0]===a.fake){a.phase='fake_guess';log(a,'fake_caught',{by:a.fake});}
    else finish(r,[a.master,a.fake].filter(Boolean));
   }
   return true;
  }
  if(a.phase==='fake_guess'&&type==='fake_guess'&&id===a.fake&&typeof value==='string'&&norm(value).length>=1&&norm(value).length<=80){
   const correct=norm(value)===norm(a.secret);a.last.guess=value.trim();a.last.correct=correct;
   finish(r,correct?[a.master,a.fake].filter(Boolean):a.artists.filter(p=>p!==a.fake));return true;
  }
  return false;
 }
 function codeMove(r,id,type,value){
  const a=r.arcade,team=a.turn,members=a.teams[team],spymaster=a.spymasters[team];
  if(a.phase==='clue'&&type==='code_clue'&&id===spymaster&&value&&typeof value.word==='string'&&norm(value.word).length>=1&&norm(value.word).length<=35&&!/\s/.test(norm(value.word))&&!a.words.some(w=>norm(w)===norm(value.word))&&Number.isInteger(value.number)&&value.number>=1&&value.number<=9){
   a.clue={word:value.word.trim(),number:value.number};a.guesses=0;a.phase='guess';log(a,'code_clue',{by:id,team,...a.clue});return true;
  }
  if(a.phase!=='guess'||!members.includes(id)||id===spymaster)return false;
  if(type==='end_turn'){
   a.turn=team==='red'?'blue':'red';a.phase='clue';a.clue=null;a.guesses=0;log(a,'code_end',{by:id});return true;
  }
  if(type==='code_guess'&&a.clue&&a.guesses<a.clue.number&&Number.isInteger(value)&&value>=0&&value<25&&!a.revealed.includes(value)){
   const key=a.keys[value];a.revealed.push(value);a.guesses++;log(a,'code_guess',{by:id,index:value,key});
   if(key==='assassin'){finish(r,a.teams[team==='red'?'blue':'red']);return true;}
   if(key==='red'||key==='blue'){
    a.remaining[key]--;
    if(a.remaining[key]===0){finish(r,a.teams[key]);return true;}
   }
   if(key!==team||a.guesses>=a.clue.number){a.turn=team==='red'?'blue':'red';a.phase='clue';a.clue=null;a.guesses=0;}
   return true;
  }
  return false;
 }
 function waveMove(r,id,type,value){
  const a=r.arcade,psychic=a.order[(a.round-1)%a.order.length],setter=a.order[a.round%a.order.length];
  if(a.phase==='clue'&&type==='clue'&&id===psychic&&typeof value==='string'&&norm(value).length>=1&&!/\d/.test(value)){
   a.clue=value.trim();a.phase='dial';log(a,'wave_clue',{by:id,clue:a.clue});return true;
  }
  if(a.phase==='dial'&&type==='dial'&&id!==psychic&&Number.isInteger(value)&&value>=0&&value<=100){a.dials[id]=value;return true;}
  if(a.phase==='dial'&&type==='confirm_dial'&&id===setter&&Number.isInteger(value)&&value>=0&&value<=100){a.dials[id]=value;a.dial=value;a.phase='locked';log(a,'wave_lock',{by:id,dial:value,round:a.round});return true;}
  if(a.phase==='locked'&&type==='reveal'&&id===setter&&a.dial!==null){
   const target=a.targets[a.round-1],delta=Math.abs(a.dial-target),points=delta<=2?4:delta<=6?3:delta<=12?2:delta<=20?1:0;
   a.total+=points;a.last={target,dial:a.dial,points};a.phase='reveal';log(a,'wave_reveal',{...a.last,round:a.round});return true;
  }
  if(a.phase==='reveal'&&type==='next'&&id===setter){
   if(a.round===8){if(a.total>=16)finish(r,a.order);else{r.status='results';a.phase='finished';r.result={type:'wavelength',winners:[],points:0,total:a.total};log(a,'end',{winners:[]});}}
   else {a.round++;a.clue='';a.dial=null;a.dials={};a.last=null;a.phase='clue';}return true;
  }
  return false;
 }
 function nextJust(r){
  const a=r.arcade;
  if(a.cardIndex>=13){
   if(a.won>=9)finish(r,a.order);
   else {r.status='results';a.phase='finished';r.result={type:'just_one',winners:[],points:0,won:a.won};log(a,'end',{winners:[]});}
   return;
  }
  a.phase='choose_word';a.picked=null;a.clues={};a.removed=[];
 }
 function justMove(r,id,type,value){
  const a=r.arcade,guesser=a.order[a.turn%a.order.length],card=a.cards[a.cardIndex];
  if(a.phase==='choose_word'&&type==='choose_word'&&id===guesser&&Number.isInteger(value)&&value>=0&&value<5){
   a.picked=value;a.phase='clue';log(a,'choose_word',{by:id,number:value+1});return true;
  }
  if(a.phase==='clue'&&type==='clue'&&id!==guesser&&!Object.hasOwn(a.clues,id)&&Array.isArray(value)&&value.length===(a.order.length<=4?2:1)&&value.every(s=>typeof s==='string'&&norm(s).length>=1&&norm(s).length<=30&&!/\s/.test(norm(s))&&norm(s)!==norm(card[a.picked]))){
   a.clues[id]=value.map(s=>s.trim());log(a,'clue',{by:id});
   if(Object.keys(a.clues).length===a.order.length-1){
    const all=Object.entries(a.clues).flatMap(([p,list])=>list.map((s,i)=>({key:p+':'+i,word:norm(s)})));
    a.removed=all.filter(x=>all.some(y=>x.key!==y.key&&x.word===y.word)).map(x=>x.key);
    a.phase='review';
   }
   return true;
  }
  const reviewer=a.order.find(p=>p!==guesser);
  if(a.phase==='review'&&id===reviewer&&type==='cancel'&&typeof value==='string'&&Object.entries(a.clues).some(([p,list])=>list.some((_,i)=>value===p+':'+i))){
   a.removed.includes(value)?a.removed.splice(a.removed.indexOf(value),1):a.removed.push(value);return true;
  }
  if(a.phase==='review'&&id===reviewer&&type==='show'){
   const all=Object.entries(a.clues).flatMap(([p,list])=>list.map((s,i)=>({key:p+':'+i,word:norm(s)})));
   a.removed=[...new Set([...a.removed,...all.filter(x=>all.some(y=>x.key!==y.key&&x.word===y.word)).map(x=>x.key)])];
   a.phase='guess';log(a,'show',{clues:all.length-a.removed.length});return true;
  }
  if(a.phase==='guess'&&id===guesser&&(type==='answer'||type==='pass')&&(type==='pass'||typeof value==='string'&&norm(value).length>0&&norm(value).length<=80)){
   const answer=card[a.picked],correct=type==='answer'&&norm(value)===norm(answer);
   a.last={answer,correct,guess:type==='pass'?'ข้าม':value};
   if(correct)a.won++;
   else {a.discarded++;if(type==='answer'){
    if(a.cardIndex<12){a.cardIndex++;a.discarded++;}
    else if(a.won){a.won--;a.discarded++;}
   }}
   log(a,'answer',{by:id,answer,correct,guess:a.last.guess});a.cardIndex++;a.turn++;nextJust(r);return true;
  }
  return false;
 }
 function advanceTake6(r,rng){
  const a=r.arcade;
  while(a.queue.length){
   const move=a.queue.shift(),n=move.card;
   const candidates=a.rows.map((row,i)=>({i,d:n-row.at(-1)})).filter(x=>x.d>0).sort((x,y)=>x.d-y.d);
   if(!candidates.length){a.waiting=move;a.phase='choose_row';return;}
   const row=a.rows[candidates[0].i];
   if(row.length===5){
    const penalty=row.reduce((sum,card)=>sum+bullheads(card),0);
    a.people[move.id].penalty+=penalty;a.people[move.id].taken.push(...row);
    log(a,'take',{by:move.id,row:candidates[0].i,penalty});
    a.rows[candidates[0].i]=[n];
   }else row.push(n);
   log(a,'place',{by:move.id,card:n,row:candidates[0].i});
  }
  a.waiting=null;
  if(a.step<10){a.step++;a.picks={};a.phase='choose';return;}
  if(a.order.some(id=>a.people[id].penalty>=66)){
   const best=Math.min(...a.order.map(id=>a.people[id].penalty));
   finish(r,a.order.filter(id=>a.people[id].penalty===best));return;
  }
  a.round++;dealTake6(a,rng);
 }
 function take6Move(r,id,type,value,rng){
  const a=r.arcade;
  if(type==='pick'){
   const hand=a.people[id]?.hand;
   if(a.phase!=='choose'||!hand||Object.hasOwn(a.picks,id)||!Number.isInteger(value)||!hand.includes(value))return false;
   a.picks[id]=value;
   if(Object.keys(a.picks).length===a.order.length){
    a.queue=Object.entries(a.picks).map(([player,card])=>({id:player,card})).sort((x,y)=>x.card-y.card);
    for(const move of a.queue){const cards=a.people[move.id].hand;cards.splice(cards.indexOf(move.card),1);}
    log(a,'reveal',{cards:a.queue.map(x=>x.card)});
    advanceTake6(r,rng);
   }
   return true;
  }
  if(type==='row'){
   if(a.phase!=='choose_row'||a.waiting?.id!==id||!Number.isInteger(value)||value<0||value>3)return false;
   const row=a.rows[value],penalty=row.reduce((sum,card)=>sum+bullheads(card),0);
   a.people[id].penalty+=penalty;a.people[id].taken.push(...row);
   a.rows[value]=[a.waiting.card];
   log(a,'take',{by:id,row:value,penalty});log(a,'place',{by:id,card:a.waiting.card,row:value});
   a.waiting=null;a.phase='resolve';advanceTake6(r,rng);return true;
  }
  return false;
 }
 function apply(r,id,type,value,revision,rng=Math.random){
  if(!GAMES[r?.gameMode]||!r.arcade||r.status!=='arcade_playing'||r.arcade.revision!==revision)return false;
  if(type!=='abort'&&!r.arcade.order.includes(id))return false;
  if(type==='abort'&&id!==r.hostId)return false;
  const next=clone(r);
  hydrate(next.arcade);
  const valid=type==='abort'?(next.status='results',next.arcade.phase='finished',next.result={type:r.gameMode,aborted:true,points:0},log(next.arcade,'abort'),true):
   (next.arcade.mode==='take6'&&take6Move(next,id,type,value,rng)||next.arcade.mode==='just_one'&&justMove(next,id,type,value)||next.arcade.mode==='wavelength'&&waveMove(next,id,type,value)||next.arcade.mode==='codenames'&&codeMove(next,id,type,value)||next.arcade.mode==='fake_artist'&&fakeMove(next,id,type,value,rng));
  if(!valid)return false;
  next.arcade.revision++;
  Object.assign(r,next);return true;
 }
 function view(r,id){
  if(!r?.arcade||!GAMES[r.arcade.mode])return null;
  const a=hydrate(clone(r.arcade));
  if(a.mode==='just_one'){
   const guesser=a.order[a.turn%a.order.length],reviewer=a.order.find(p=>p!==guesser),isGuesser=id===guesser,allClues=Object.entries(a.clues).flatMap(([p,list])=>list.map((word,i)=>({key:p+':'+i,by:p,word,removed:a.removed.includes(p+':'+i)})));
   return {mode:a.mode,phase:a.phase,revision:a.revision,order:[...a.order],guesser,reviewer,number:a.picked===null?null:a.picked+1,word:!isGuesser||r.status==='results'?a.cards[a.cardIndex]?.[a.picked]:undefined,
    card:a.phase==='choose_word'&&isGuesser?['1','2','3','4','5']:undefined,clues:a.phase==='review'&&!isGuesser||a.phase==='guess'||r.status==='results'?allClues.map(c=>({...c,word:a.phase==='review'&&!isGuesser||!c.removed?c.word:'คำถูกตัด'})):[],
    ownSubmitted:Object.hasOwn(a.clues,id),submissions:Object.keys(a.clues).length,required:a.order.length-1,won:a.won,discarded:a.discarded,remaining:13-a.cardIndex,last:a.last||null,result:r.result?clone(r.result):null};
  }
  if(a.mode==='wavelength'){
   const psychic=a.order[(a.round-1)%a.order.length],setter=a.order[a.round%a.order.length];
   return {mode:a.mode,phase:a.phase,revision:a.revision,order:[...a.order],round:a.round,total:a.total,spectrum:[...a.spectra[a.round-1]],psychic,setter,clue:a.clue,dial:a.dial,dials:{...a.dials},
    target:id===psychic||a.phase==='reveal'||a.phase==='finished'?a.targets[a.round-1]:undefined,last:a.last?clone(a.last):null,result:r.result?clone(r.result):null};
  }
  if(a.mode==='codenames'){
   const master=Object.values(a.spymasters).includes(id),done=r.status==='results';
   return {mode:a.mode,phase:a.phase,revision:a.revision,order:[...a.order],teams:clone(a.teams),spymasters:{...a.spymasters},turn:a.turn,remaining:{...a.remaining},clue:a.clue?{...a.clue}:null,guesses:a.guesses,
    cells:a.words.map((word,i)=>({word,key:master||done||a.revealed.includes(i)?a.keys[i]:undefined,revealed:a.revealed.includes(i)})),history:Object.values(a.history).slice(-10),result:r.result?clone(r.result):null};
  }
  if(a.mode==='fake_artist'){
   const done=r.status==='results',role=id===a.master?'master':id===a.fake?'fake':'artist';
   return {mode:a.mode,phase:a.phase,revision:a.revision,order:[...a.order],master:a.master??null,wordMode:a.wordMode||'manual',artists:[...a.artists],role,
    fake:role==='master'||done||a.phase==='fake_guess'?a.fake:undefined,category:a.category,secret:role==='fake'&&!done?undefined:a.secret,
    turn:a.turn,drawOrder:[...a.drawOrder],drawer:a.phase==='draw'?a.drawOrder[a.turn%a.artists.length]:null,strokes:clone(a.strokes),votes:Object.keys(a.votes).length,voted:Object.hasOwn(a.votes,id),last:a.last?clone(a.last):null,result:r.result?clone(r.result):null};
  }
  return {mode:a.mode,phase:a.phase,revision:a.revision,round:a.round,step:a.step,order:[...a.order],
   people:Object.fromEntries(a.order.map(p=>[p,{penalty:a.people[p].penalty,count:a.people[p].hand.length,hand:p===id?[...a.people[p].hand]:undefined,chosen:Object.hasOwn(a.picks,p)}])),
   rows:a.rows.map(row=>[...row]),waiting:a.waiting?{id:a.waiting.id,card:a.waiting.card}:null,
   history:Object.values(a.history).slice(-14),result:r.result?clone(r.result):null};
 }
 function botMove(v,id,rng=Math.random){
  if(!v||!v.people[id])return null;
  if(v.phase==='choose_row'&&v.waiting?.id===id){
   const penalties=v.rows.map(row=>row.reduce((sum,n)=>sum+bullheads(n),0));
   return {id,type:'row',value:penalties.indexOf(Math.min(...penalties))};
  }
  if(v.phase!=='choose'||v.people[id].chosen)return null;
  const hand=v.people[id].hand;
  const scored=hand.map(n=>{
   const ends=v.rows.map(row=>row.at(-1)).filter(end=>end<n);
   if(!ends.length)return {n,cost:10+Math.min(...v.rows.map(row=>row.reduce((sum,c)=>sum+bullheads(c),0)))};
   const row=v.rows.find(row=>row.at(-1)===Math.max(...ends));
   return {n,cost:row.length===5?row.reduce((sum,c)=>sum+bullheads(c),0)+8:row.length*1.4+(n-row.at(-1))/30};
  }).sort((x,y)=>x.cost-y.cost||rng()-.5);
  return {id,type:'pick',value:scored[0].n};
 }
 function nextBotAction(r,rng=Math.random){
  if(r?.status!=='arcade_playing'||!r.arcade)return null;
  for(const id of r.arcade.order){if(!r.players?.[id]?.bot)continue;const move=botMove(view(r,id),id,rng);if(move)return move;}
  return null;
 }
 function manageBots(r,host,action){
  const meta=GAMES[r?.gameMode];if(!meta?.bots||r.status!=='lobby'||r.hostId!==host||!r.players?.[host]||r.players[host].bot)return false;
  const count=Number(r.arcadeCount||meta.max);r.playerProfiles||={};r.scores||={};
  if(action==='remove'){const ids=Object.keys(r.players).filter(p=>r.players[p].bot);if(!ids.length)return false;for(const id of ids){delete r.players[id];delete r.playerProfiles[id];delete r.scores[id];}return true;}
  if(!['add','fill'].includes(action))return false;
  const n=Math.min(count-Object.keys(r.players).length,action==='add'?1:count);
  if(n<=0)return false;
  for(let i=0;i<n;i++){let k=1;while(r.players['arcade_bot_'+k])k++;const id='arcade_bot_'+k,p={name:'Bot '+k,avatar:'robot',bot:true};r.players[id]=p;r.playerProfiles[id]=p;r.scores[id]=0;}
  return true;
 }
 const api={GAMES,minPlayers,setup,apply,view,botMove,nextBotAction,manageBots,bullheads,shuffle};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ArcadeEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
