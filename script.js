"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const fmt = n => Math.floor(n).toLocaleString('en-US');
  const WINTER = Date.parse('2026-12-19T12:00:00-05:00');
  const PART2 = Date.parse('2026-12-26T12:00:00-05:00');
  const END = Date.parse('2027-01-02T12:00:00-05:00');
  const SAVE = 'foodBoxClicker_v010';
  const regular = [
    ['🍞 Bread','Common',10],['🍎 Apple','Common',10],['🥕 Carrot','Common',12],['🥔 Potato','Common',12],['🍌 Banana','Common',14],['🍚 Rice','Common',15],['🥚 Egg','Common',16],['🥛 Milk','Common',16],['🍋 Lemon','Common',18],['🍓 Strawberry','Common',19],
    ['🍪 Cookie','Uncommon',25],['🌮 Taco','Uncommon',27],['🥐 Croissant','Uncommon',29],['🥨 Pretzel','Uncommon',32],['🌭 Hot Dog','Uncommon',35],['🥞 Pancakes','Uncommon',38],['🧇 Waffle','Uncommon',40],['🍟 Fries','Uncommon',42],
    ['🍔 Burger','Rare',75],['🍕 Pizza','Rare',78],['🍜 Ramen','Rare',85],['🍛 Curry','Rare',90],['🥙 Stuffed Pita','Rare',95],['🥟 Dumplings','Rare',100],['🍝 Spaghetti','Rare',105],
    ['🍣 Sushi','Epic',200],['🥩 Steak','Epic',220],['🦞 Lobster','Epic',240],['🍱 Bento','Epic',260],['🧀 Artisan Cheese','Epic',280],['🍰 Rainbow Cake','Epic',300],
    ['👑 Golden Cake','Legendary',1000],['🍩 Diamond Donut','Legendary',1150],['🍫 Royal Chocolate','Legendary',1250],['🥧 Stardust Pie','Legendary',1400],
    ['🌌 Galaxy Sundae','Mythic',3000],['🔥 Phoenix Pepper','Mythic',3500]
  ];
  const seasonal = [
    ['❄️ Frozen Apple','Winter',150],['🧊 Ice Cream','Winter',250],['☃️ Snowman Cookie','Winter',500],
    ['🍬 Candy Cane','Christmas',200],['🍪 Gingerbread','Christmas',350],['🎂 Festive Cake','Christmas',750]
  ];
  const foods = [...regular,...seasonal].map(([name,rarity,value])=>({name,rarity,value}));
  const byName = new Map(foods.map(f=>[f.name,f]));
  const rank = {Common:0,Uncommon:1,Rare:2,Epic:3,Legendary:4,Mythic:5,Winter:6,Christmas:7};
  const boxes = {
    basic:{icon:'📦',name:'Basic Box',price:50,description:'A budget-friendly surprise.',odds:{Common:54,Uncommon:30,Rare:12,Epic:3,Legendary:0.9,Mythic:0.1}},
    rare:{icon:'🎁',name:'Rare Box',price:200,description:'Better odds of valuable discoveries.',odds:{Common:10,Uncommon:25,Rare:40,Epic:19,Legendary:5,Mythic:1}},
    epic:{icon:'✨',name:'Epic Box',price:500,description:'High rarity and mythic possibilities!',odds:{Common:0,Uncommon:8,Rare:30,Epic:42,Legendary:16,Mythic:4}}
  };
  const achievements = [
    {id:'tap10',title:'👆 First Steps',detail:'Click 10 times',target:s=>s.stats.clicks>=10,reward:50},
    {id:'tap100',title:'💪 Finger Workout',detail:'Click 100 times',target:s=>s.stats.clicks>=100,reward:200},
    {id:'open10',title:'📦 Unboxer',detail:'Open 10 boxes',target:s=>s.stats.boxes>=10,reward:250},
    {id:'open100',title:'🎁 Box Master',detail:'Open 100 boxes',target:s=>s.stats.boxes>=100,reward:1500},
    {id:'discover10',title:'📖 Food Explorer',detail:'Discover 10 unique foods',target:s=>s.discovered.length>=10,reward:300},
    {id:'discover25',title:'🏅 Food Expert',detail:'Discover 25 unique foods',target:s=>s.discovered.length>=25,reward:1600},
    {id:'legend1',title:'👑 Legendary Luck',detail:'Unbox a legendary food',target:s=>s.stats.legendary>=1,reward:500},
    {id:'sell20',title:'💵 Merchant',detail:'Sell 20 foods',target:s=>s.stats.sold>=20,reward:300}
  ];
  const defaultGame=()=>({money:0,inventory:[],discovered:[],stats:{clicks:0,boxes:0,earned:0,sold:0,spent:0,legendary:0},upgrades:{click:0,auto:0},pity:0,claimed:[]});
  function read(key){try{return localStorage.getItem(key)}catch{return null}}
  function parse(key){try{return JSON.parse(read(key))}catch{return null}}
  function safeNumber(v){let n=Number(v);return Number.isSafeInteger(n)&&n>=0?n:0}
  function load(){
    const fresh=defaultGame();
    let saved=parse(SAVE);
    if(!saved || typeof saved!=='object' || Array.isArray(saved)){
      const old=parse('foodBoxClicker_v002');
      if(old && typeof old==='object')saved=old;
      else saved={money:read('money'),inventory:parse('inventory')};
      if(!saved || typeof saved!=='object')saved={};
    }
    fresh.money=safeNumber(saved.money);
    if(Array.isArray(saved.inventory))fresh.inventory=saved.inventory.map(v=>byName.get(typeof v==='string'?v:v?.name)).filter(Boolean).map(f=>f.name);
    if(Array.isArray(saved.discovered))fresh.discovered=[...new Set(saved.discovered.filter(n=>byName.has(n)))];
    fresh.inventory.forEach(n=>{if(!fresh.discovered.includes(n))fresh.discovered.push(n)});
    for(const key of Object.keys(fresh.stats))fresh.stats[key]=safeNumber(saved.stats?.[key]);
    for(const key of Object.keys(fresh.upgrades))fresh.upgrades[key]=Math.min(10000,safeNumber(saved.upgrades?.[key]));
    fresh.pity=Math.min(29,safeNumber(saved.pity));
    if(Array.isArray(saved.claimed))fresh.claimed=saved.claimed.filter(x=>achievements.some(a=>a.id===x));
    return fresh;
  }
  const game=load();
  function save(){try{localStorage.setItem(SAVE,JSON.stringify(game))}catch(e){console.warn('Save unavailable:',e)}}
  let currentBox='basic';let currentPage='shop',search='',filter='All',sort='rarity',toastTimer;
  function notify(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2500)}
  function clickPower(){return 1+game.upgrades.click}
  function autoRate(){return game.upgrades.auto}
  function updateHeader(){
    $('money').textContent=fmt(game.money);$('clickPower').textContent=fmt(clickPower());$('autoRate').textContent=fmt(autoRate());
    $('level').textContent=fmt(1+Math.floor((game.stats.clicks+game.stats.boxes*5)/100));
    $('pityLabel').textContent=`Legendary pity: ${game.pity} / 30`;
  }
  function showPage(page){
    currentPage=page;
    document.querySelectorAll('.page').forEach(el=>el.classList.toggle('hidden',el.id!==`page-${page}`));
    document.querySelectorAll('.tab').forEach(el=>{const active=el.dataset.page===page;el.classList.toggle('active',active);el.setAttribute('aria-pressed',String(active))});
    renderPage();
  }
  function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
  function buyButton(label,handler,disabled=false){const b=el('button','buy',label);b.type='button';b.disabled=disabled;b.addEventListener('click',handler);return b}
  function drawBoxes(){
    const grid=$('boxGrid');grid.replaceChildren();
    Object.entries(boxes).forEach(([key,box])=>{
      const card=el('div','box-card');card.append(el('div','icon',box.icon),el('h3','',box.name),el('p','',box.description),el('div','price',`$${fmt(box.price)} per box`));
      const buttons=el('div','buttons');
      for(const count of [1,5]){
        const b=buyButton(`Open ${count} • $${fmt(box.price*count)}`,()=>openBoxes(key,count),game.money<box.price*count);buttons.appendChild(b);
      }
      card.appendChild(buttons);grid.appendChild(card);
    });
    const odds=$('oddsDisplay');odds.replaceChildren();
    Object.keys(boxes).forEach(key=>{
      const b=el('button',currentBox===key?'tab active':'tab',boxes[key].name);b.dataset.odds=key;b.type='button';b.addEventListener('click',()=>{currentBox=key;drawBoxes()});odds.appendChild(b);
    });
    for(const [rarity,pct] of Object.entries(boxes[currentBox].odds))odds.appendChild(el('span',rarity.toLowerCase(),`${rarity}: ${pct}%`));
  }
  const upgradeCost = type => type==='click'?Math.floor(25*Math.pow(1.32,game.upgrades.click)):Math.floor(150*Math.pow(1.38,game.upgrades.auto));
  function renderUpgrades(){
    const grid=$('upgradeGrid');grid.replaceChildren();
    for(const [type,title,description,icon] of [['click','Stronger Clicks','Earn +1 more coin each tap.','👆'],['auto','Auto Collector','Earn +1 coin automatically every second.','⚙️']]){
      const card=el('div','upgrade-card');const cost=upgradeCost(type);
      card.append(el('div','icon',icon),el('h3','',title),el('p','',description),el('div','price',`Level ${game.upgrades[type]} • Next $${fmt(cost)}`));
      card.appendChild(buyButton(`Upgrade for $${fmt(cost)}`,()=>{
        if(game.money<cost)return;
        game.money-=cost;game.stats.spent+=cost;game.upgrades[type]++;save();updateHeader();renderPage();notify(`${title} upgraded!`);
      },game.money<cost));grid.appendChild(card);
    }
  }
  function randomItem(items){return items[Math.floor(Math.random()*items.length)]}
  function rollFood(boxKey){
    const now=Date.now(),rate={basic:.06,rare:.12,epic:.2}[boxKey];
    // Seasonal bonus rolls happen before the normal rarity roll.
    if(now>=PART2&&now<END&&Math.random()<rate*1.2)return randomItem(foods.filter(f=>f.rarity==='Christmas'));
    if(now>=WINTER&&now<END&&Math.random()<rate)return randomItem(foods.filter(f=>f.rarity==='Winter'));
    if(game.pity>=29)return randomItem(foods.filter(f=>f.rarity==='Legendary'));
    let roll=Math.random()*100;
    for(const [rarity,odds] of Object.entries(boxes[boxKey].odds)){
      roll-=odds;
      if(roll<0)return randomItem(foods.filter(f=>f.rarity===rarity));
    }
    return foods[0];
  }
  function openBoxes(type,count){
    const cost=boxes[type].price*count;
    if(game.money<cost){notify('Not enough coins!');return}
    game.money-=cost;game.stats.spent+=cost;game.stats.boxes+=count;
    const names=[];
    for(let i=0;i<count;i++){
      const food=rollFood(type);names.push(food.name);
      game.inventory.push(food.name);
      if(!game.discovered.includes(food.name))game.discovered.push(food.name);
      if(food.rarity==='Legendary'||food.rarity==='Mythic'){game.pity=0;if(food.rarity==='Legendary')game.stats.legendary++}
      else if(food.rarity!=='Winter'&&food.rarity!=='Christmas')game.pity=Math.min(29,game.pity+1);
    }
    $('resultText').replaceChildren();names.forEach(name=>$('resultText').appendChild(el('div','',name)));
    save();updateHeader();renderPage();
  }
  function sellFood(name,count){
    const food=byName.get(name);if(!food)return;
    let sold=0;
    game.inventory=game.inventory.filter(n=>{if(n===name&&sold<count){sold++;return false}return true});
    game.money+=sold*food.value;game.stats.earned+=sold*food.value;game.stats.sold+=sold;
    save();updateHeader();renderPage();notify(`Sold ${sold} for $${fmt(sold*food.value)}`);
  }
  function renderInventory(){
    $('foodCount').textContent=fmt(game.inventory.length);
    const counts=new Map();game.inventory.forEach(n=>counts.set(n,(counts.get(n)||0)+1));
    let rows=[...counts].map(([name,count])=>({...byName.get(name),count}));
    rows=rows.filter(f=>f.name.toLowerCase().includes(search)&& (filter==='All'||f.rarity===filter));
    rows.sort((a,b)=>sort==='name'?a.name.localeCompare(b.name):sort==='value'?b.value-a.value:sort==='count'?b.count-a.count:rank[b.rarity]-rank[a.rarity]||a.name.localeCompare(b.name));
    const grid=$('inventoryList');grid.replaceChildren();
    if(!rows.length){grid.appendChild(el('p','hint','No foods to display yet.'));return}
    rows.forEach(food=>{
      const card=el('article','food-card');card.append(el('h3','',food.name),el('div',`rarity ${food.rarity.toLowerCase()}`,food.rarity),el('p','',`Owned: ${food.count} • Sell: $${fmt(food.value)}`));
      card.appendChild(buyButton(`Sell 1 • +$${fmt(food.value)}`,()=>sellFood(food.name,1)));grid.appendChild(card);
    });
  }
  function renderCollection(){
    $('collectionCount').textContent=game.discovered.length;
    $('collectionTotal').textContent=foods.length;
    $('collectionBar').style.width=(100*game.discovered.length/foods.length)+'%';
    const grid=$('collectionList');grid.replaceChildren();
    foods.forEach(food=>{
      const unlocked=game.discovered.includes(food.name);const card=el('article',`food-card ${unlocked?'':'locked'}`);
      card.append(el('h3','',unlocked?food.name:'❔ ???'),el('div',`rarity ${food.rarity.toLowerCase()}`,food.rarity));grid.appendChild(card);
    });
  }
  function renderGoals(){
    const grid=$('achievementList');grid.replaceChildren();
    achievements.forEach(a=>{
      const claimed=game.claimed.includes(a.id),ready=a.target(game);
      const card=el('article',`achievement ${claimed?'done':''}`);
      card.append(el('h3','',a.title),el('p','',a.detail),el('div','price',`Reward: $${fmt(a.reward)}`));
      card.appendChild(buyButton(claimed?'✅ Claimed':ready?'Claim reward':'🔒 Locked',()=>{
        if(game.claimed.includes(a.id)||!a.target(game))return;
        game.claimed.push(a.id);game.money+=a.reward;game.stats.earned+=a.reward;
        save();updateHeader();renderGoals();notify(`Achievement reward: +$${fmt(a.reward)}!`);
      },claimed||!ready));grid.appendChild(card);
    });
    const map={totalClicks:'clicks',boxesOpened:'boxes',totalEarned:'earned',foodsSold:'sold',legendaryCount:'legendary',totalSpent:'spent'};
    Object.entries(map).forEach(([element,key])=>$(element).textContent=fmt(game.stats[key]));
  }
  function formatRemaining(ms){const seconds=Math.max(0,Math.floor(ms/1000));const d=Math.floor(seconds/86400),h=Math.floor(seconds%86400/3600),m=Math.floor(seconds%3600/60),s=seconds%60;return `${d}d ${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s`}
  function updateEvents(){
    const now=Date.now();
    const set=(prefix,start,label)=>{
      if(now<start){$(prefix+'Countdown').textContent=formatRemaining(start-now);$(prefix+'Status').textContent=`${label} starts at 12 PM EST`}
      else if(now<END){$(prefix+'Countdown').textContent=formatRemaining(END-now);$(prefix+'Status').textContent='LIVE! Time until the event ends'}
      else{$(prefix+'Countdown').textContent='Event ended';$(prefix+'Status').textContent='Ended January 2, 2027 at 12 PM EST'}
    };
    set('winter',WINTER,'December 19, 2026');set('christmas',PART2,'December 26, 2026');
  }
  function renderPage(){
    if(currentPage==='shop')drawBoxes();
    if(currentPage==='upgrades')renderUpgrades();
    if(currentPage==='inventory')renderInventory();
    if(currentPage==='collection')renderCollection();
    if(currentPage==='goals')renderGoals();
    if(currentPage==='events')updateEvents();
  }
  function setup(){
    document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
    $('coinBtn').addEventListener('click',()=>{const coins=clickPower();game.money+=coins;game.stats.earned+=coins;game.stats.clicks++;$('clickFeedback').textContent=`+$${fmt(coins)}!`;save();updateHeader();if(currentPage==='shop'||currentPage==='upgrades')renderPage()});
    $('inventorySearch').addEventListener('input',e=>{search=e.target.value.toLowerCase().trim();renderInventory()});
    const raritySelect=$('inventoryRarity');Object.keys(rank).forEach(r=>raritySelect.appendChild(el('option','',r)));raritySelect.addEventListener('change',e=>{filter=e.target.value;renderInventory()});
    $('inventorySort').addEventListener('change',e=>{sort=e.target.value;renderInventory()});
    $('sellDuplicates').addEventListener('click',()=>{
      const counts=new Map();game.inventory.forEach(n=>counts.set(n,(counts.get(n)||0)+1));
      let sold=0,total=0;counts.forEach((count,name)=>{const n=Math.max(0,count-1);sold+=n;total+=n*byName.get(name).value});
      if(!sold){notify('No duplicates to sell!');return}
      game.inventory=[...counts.keys()];game.money+=total;game.stats.earned+=total;game.stats.sold+=sold;
      save();updateHeader();renderInventory();notify(`Sold ${sold} duplicates for $${fmt(total)}`);
    });
    updateHeader();showPage('shop');updateEvents();setInterval(updateEvents,1000);
    setInterval(()=>{if(autoRate()){game.money+=autoRate();game.stats.earned+=autoRate();updateHeader();if(['shop','upgrades'].includes(currentPage))renderPage();save()}},1000);
    save();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
