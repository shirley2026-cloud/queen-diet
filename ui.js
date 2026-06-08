// ==========================================
//  UI 更新 & 渲染
// ==========================================

function updateUI() {
    document.getElementById('powerVal').innerText = state.power;
    document.getElementById('charmVal').innerText = state.charm;
    document.getElementById('healthVal').innerText = state.health;
    document.getElementById('streakDays').innerText = state.streak;
    document.getElementById('shieldCount').innerText = state.shields;
    document.getElementById('goldCoin').innerText = state.gold;
    document.getElementById('waterToday').innerText = state.waterToday;
    document.getElementById('waterTarget').innerText = state.waterTarget;
    document.getElementById('exerciseStatus').innerText = state.exerciseDone ? '✅ 完成' : '未完成';
    document.getElementById('exerciseCheck').innerText = state.exerciseDone ? '●' : '○';
    document.getElementById('killCount').innerText = state.killCount;
    document.getElementById('killCountProfile').innerText = state.killCount;
    document.getElementById('energyVal').innerText = state.energy;
    document.getElementById('vacationLeft').innerText = state.vacationLeft;
    document.getElementById('skullCount').innerText = state.killCount;
    document.getElementById('wardrobeCount').innerText = state.outfits.owned.length;

    let wp = state.waterToday / state.waterTarget * 100;
    document.getElementById('waterProgressFill').style.width = wp + '%';
    let curW = state.weightHistory[state.weightHistory.length-1].weight;
    let percent = ((72 - state.lowestWeight) / (72 - 60)) * 100;
    percent = Math.min(100, Math.max(0, percent));
    document.getElementById('weightProgressFill').style.width = percent + '%';
    document.getElementById('currentWeight').innerText = curW.toFixed(1);
    document.getElementById('weightRemain').innerText = Math.max(0, curW - 60).toFixed(1);

    let msgs = getTimeBasedMessages();
    document.getElementById('storyText').innerText = msgs[Math.floor(Math.random()*msgs.length)];

    // 女王形象
    let img = document.getElementById('queenImage');
    img.onerror = function(){
        this.src = `images/queen/queen_${Math.min(72,Math.max(55,Math.round(curW)))}kg.png`;
        this.onerror = function(){ this.src = 'data:image/svg+xml,...'; };
    };
    if(state.currentOutfit){
        let o = outfitsList.find(o => o.id === state.currentOutfit);
        img.src = `images/queen/${o.img}`;
        let diff = curW - state.standardOutfitWeight;
        diff = Math.min(15, Math.max(-10, diff));
        img.style.filter = `blur(${diff>0?diff*0.08:0}px) brightness(${1-diff*0.01})`;
    } else {
        let kg = Math.round(curW); kg = Math.min(72, Math.max(55, kg));
        img.src = `images/queen/queen_${kg}kg.png`; img.style.filter = 'none';
    }
    if(state.streak >= 7) img.classList.add('streak-glow');
    else img.classList.remove('streak-glow');

    let curseLimit = state.streak >= 21 ? 6 : 5;
    document.getElementById('curseCount').innerText = `${state.blackDrops}/${curseLimit}`;
    if(state.blackDrops >= curseLimit) {
        document.body.classList.add('curse-active');
        img.classList.add('curse-warning');
        animateQueen('cursed');
    } else {
        document.body.classList.remove('curse-active');
        img.classList.remove('curse-warning');
    }
    if(state.streak >= 7) document.getElementById('queenHalo').classList.add('active');
    else document.getElementById('queenHalo').classList.remove('active');

    let emoji = '😐';
    if(state.blackDrops >= curseLimit-1) emoji = '😫';
    else if(state.streak >= 7) emoji = '😊';
    else if(state.waterToday >= state.waterTarget && state.exerciseDone) emoji = '😌';
    document.getElementById('emotionBadge').innerText = emoji;

    document.getElementById('skill7').innerText = state.streak>=7?'✅':'❌';
    document.getElementById('skill14').innerText = state.streak>=14?'✅':'❌';
    document.getElementById('skill21').innerText = state.streak>=21?'✅':'❌';
    document.getElementById('skill30').innerText = state.streak>=30?'✅':'❌';

    state.calorieBudget = Math.round(1600 + (curW - 60) * 25);
    document.getElementById('calBudget').innerText = state.calorieBudget;
    document.getElementById('calToday').innerText = state.dailyCalories;

    drawWeightChart();
    renderBadgeWall();
    renderDailyChallenge();
    showKnowledgeCard();
    updateTitleBadge();
}

function drawWeightChart(){
    let c = document.getElementById('weightCanvas'); if(!c) return;
    let ctx = c.getContext('2d'); let w = c.width, h = c.height;
    ctx.clearRect(0,0,w,h);
    if(state.weightHistory.length < 2) return;
    let recent = state.weightHistory.slice(-7);
    let weights = recent.map(d => d.weight);
    let minW = Math.min(...weights)-0.5, maxW = Math.max(...weights)+0.5;
    let stepX = w / (weights.length-1);
    ctx.beginPath(); ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2;
    for(let i=0;i<weights.length;i++){
        let x = i*stepX, y = h - ((weights[i]-minW)/(maxW-minW))*h;
        if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        ctx.fillStyle = "#ec4899"; ctx.fillRect(x-2,y-2,4,4);
    }
    ctx.stroke();
}

function updateTitleBadge(){
    let badge = document.getElementById('titleBadge');
    if(state.streak >= 30) badge.innerText = '🔥 火焰意志';
    else if(state.streak >= 21) badge.innerText = '🌱 大地坚韧';
    else if(state.streak >= 14) badge.innerText = '🌬️ 风之敏捷';
    else if(state.streak >= 7) badge.innerText = '💧 水之祝福';
    else if(state.lowestWeight <= 65) badge.innerText = '✨ 轻羽突破';
    else if(state.lowestWeight <= 70) badge.innerText = '🪶 轻羽初现';
    else badge.innerText = '🌱 沉睡的种子';
}

function getTimeBasedMessages(){
    let h = new Date().getHours();
    if(h >= 5 && h < 8) return ["晨曦微露，击退懒散魔！","清晨的第一杯水，唤醒女王之力。","新的一天，新的战斗。"];
    if(h >= 8 && h < 17) return ["白昼之光，懒散魔无处遁形！","女王在日光下更加闪耀。","喝水、运动、保持活力！"];
    if(h >= 17 && h < 20) return ["黄昏时分，回顾今天的战绩。","夕阳下的女王格外美丽。","再坚持一下，目标就在前方。"];
    return ["星夜中女王依然坚守。","夜晚是修复身体的时间。","好梦，明天的女王会更强大。"];
}

// ==========================================
//  女王动画
// ==========================================
function animateQueen(action) {
    const container = document.getElementById('queenContainer');
    container.classList.add(action);
    setTimeout(() => container.classList.remove(action), 1500);
}

// ==========================================
//  徽章墙
// ==========================================
function renderBadgeWall() {
    let wall = document.getElementById('badgeWall');
    wall.innerHTML = achievementsDef.slice(0,8).map(a => {
        let unlocked = state.achievements.includes(a.id);
        return `<div class="badge-icon ${unlocked?'unlocked':'locked'}" title="${a.name}">${a.icon}</div>`;
    }).join('');
}

// ==========================================
//  里程碑特效
// ==========================================
function milestoneFlash() {
    let fill = document.getElementById('weightProgressFill');
    fill.classList.add('pulse');
    setTimeout(() => fill.classList.remove('pulse'), 2000);
    confettiBurst();
}

function confettiBurst() {
    const container = document.getElementById('confetti-container');
    const colors = ['#f59e0b','#ec4899','#3b82f6','#10b981','#ef4444','#a855f7'];
    for (let i = 0; i < 50; i++) {
        let conf = document.createElement('div');
        conf.className = 'confetti';
        conf.style.left = Math.random() * 100 + '%';
        conf.style.background = colors[Math.floor(Math.random()*colors.length)];
        conf.style.animationDelay = Math.random() * 0.5 + 's';
        container.appendChild(conf);
        setTimeout(() => conf.remove(), 2500);
    }
}

// ==========================================
//  每日挑战渲染
// ==========================================
function renderDailyChallenge() {
    let div = document.getElementById('dailyChallenge');
    if(!state.dailyChallenge) { div.style.display = 'none'; return; }
    div.style.display = 'block';
    document.getElementById('challengeText').innerText = state.dailyChallenge.text;
    document.getElementById('challengeReward').innerText = `奖励: ${state.dailyChallenge.reward}💰`;
    let fill = document.getElementById('challengeProgressFill');
    let check = state.dailyChallenge.check(state);
    fill.style.width = check ? '100%' : '0%';
    if(check && !state.dailyChallenge.completed) {
        state.dailyChallenge.completed = true;
        addGold(state.dailyChallenge.reward);
        showMsg(`🎯 挑战完成！+${state.dailyChallenge.reward}💰`, 2000);
    }
}

// ==========================================
//  知识卡片
// ==========================================
function showKnowledgeCard() {
    document.getElementById('knowledgeText').innerText = knowledgeCards[state.knowledgeIndex];
    document.getElementById('knowledgeIndex').innerText = `${state.knowledgeIndex+1}/${knowledgeCards.length}`;
}

// ==========================================
//  图鉴渲染
// ==========================================
function renderMonsterDex() {
    let container = document.getElementById('monsterDex');
    container.innerHTML = monsterDexData.map(m => {
        let count = monsterKillCounts[m.id] || 0;
        return `<div style="margin:4px 0; display:flex; align-items:center; gap:8px;">
            <span>${m.emoji}</span>
            <span>${m.name} ×${count}</span>
            <span style="font-size:0.6rem; color:var(--text-muted);">${m.desc}</span>
        </div>`;
    }).join('');
}

// ==========================================
//  日记渲染
// ==========================================
function renderJournal() {
    let container = document.getElementById('journalEntries');
    if(state.journal.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);">还没有日记，开始你的冒险吧！</p>';
        return;
    }
    container.innerHTML = state.journal.slice(-14).reverse().map(entry => {
        return `<div style="margin:8px 0; padding:8px; background:rgba(255,255,255,0.03); border-radius:12px;">
            <div style="font-size:0.7rem; color:var(--text-muted);">${entry.date}</div>
            <div style="font-size:0.8rem;">${entry.content}</div>
        </div>`;
    }).join('');
}