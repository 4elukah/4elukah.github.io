// ============================================================
// ========== ⚠️ АНТИЧИТ ==========
// ============================================================

document.addEventListener('keydown', function(e) {
    if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault();
        return false;
    }
    if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i')) {
        e.preventDefault();
        return false;
    }
    if (e.ctrlKey && (e.key === 'U' || e.key === 'u')) {
        e.preventDefault();
        return false;
    }
    if (e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j')) {
        e.preventDefault();
        return false;
    }
});

document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
    return false;
});

console.log = function() {};
console.warn = function() {};
console.error = function() {};

// ============================================================
// ========== НАВИГАЦИЯ (3 ВКЛАДКИ) ==========
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            navButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            const tabName = this.getAttribute('data-tab');
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            const targetTab = document.getElementById('tab-' + tabName);
            if (targetTab) targetTab.classList.add('active');
        });
    });
});

// ============================================================
// ========== ИГРА С СОХРАНЕНИЕМ ==========
// ============================================================

const SAVE_KEY = 'clickerGameData';

function loadGame() {
    try {
        const savedData = localStorage.getItem(SAVE_KEY);
        if (savedData) {
            const data = JSON.parse(savedData);
            return {
                clicks: data.clicks || 0,
                clickPower: data.clickPower || 1,
                upgrades: data.upgrades || 0,
                upgradeCost: data.upgradeCost || 10,
                totalClicks: data.totalClicks || 0
            };
        }
    } catch (e) {}
    return null;
}

function saveGame() {
    try {
        const data = {
            clicks: gameState.clicks,
            clickPower: gameState.clickPower,
            upgrades: gameState.upgrades,
            upgradeCost: gameState.upgradeCost,
            totalClicks: gameState.totalClicks,
            savedAt: new Date().toLocaleString()
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {}
}

const saved = loadGame();
let gameState = {
    clicks: saved ? saved.clicks : 0,
    clickPower: saved ? saved.clickPower : 1,
    upgrades: saved ? saved.upgrades : 0,
    upgradeCost: saved ? saved.upgradeCost : 10,
    totalClicks: saved ? saved.totalClicks : 0
};

const ranks = [
    { name: 'Новичок', minUpgrades: 0 },
    { name: 'Боец', minUpgrades: 10 },
    { name: 'Солдат', minUpgrades: 25 },
    { name: 'Хорошец', minUpgrades: 50 },
    { name: 'БОГ', minUpgrades: 100 }
];

function getCurrentRank() {
    let currentRank = ranks[0];
    for (let i = ranks.length - 1; i >= 0; i--) {
        if (gameState.upgrades >= ranks[i].minUpgrades) {
            currentRank = ranks[i];
            break;
        }
    }
    return currentRank;
}

function getNextRank() {
    for (let i = 0; i < ranks.length; i++) {
        if (gameState.upgrades < ranks[i].minUpgrades) {
            return ranks[i];
        }
    }
    return null;
}

function updateDisplay() {
    document.getElementById('click-count').textContent = 'Кликов: ' + Math.floor(gameState.clicks);
    document.getElementById('click-power').textContent = 'Сила: ' + gameState.clickPower;
    document.getElementById('upgrade-count').textContent = 'Улучшений: ' + gameState.upgrades;
    
    const currentRank = getCurrentRank();
    document.getElementById('rank-display').textContent = 'Ранг: ' + currentRank.name;
    
    const nextRank = getNextRank();
    if (nextRank) {
        const progress = (gameState.upgrades / nextRank.minUpgrades) * 100;
        document.getElementById('rank-progress-bar').style.width = Math.min(100, progress) + '%';
        document.getElementById('rank-next').textContent = 'До следующего ранга: ' + (nextRank.minUpgrades - gameState.upgrades);
    } else {
        document.getElementById('rank-progress-bar').style.width = '100%';
        document.getElementById('rank-next').textContent = 'Максимальный ранг!';
    }
    
    if (gameState.clicks >= gameState.upgradeCost) {
        document.getElementById('upgrade-btn').disabled = false;
        document.getElementById('upgrade-btn').textContent = 'Улучшить (стоит: ' + gameState.upgradeCost + ')';
    } else {
        document.getElementById('upgrade-btn').disabled = true;
        document.getElementById('upgrade-btn').textContent = 'Нужно ' + gameState.upgradeCost + ' кликов';
    }
}

document.getElementById('click-btn').addEventListener('click', function() {
    gameState.clicks += gameState.clickPower;
    gameState.totalClicks += gameState.clickPower;
    updateDisplay();
    saveGame();
});

document.getElementById('upgrade-btn').addEventListener('click', function() {
    if (gameState.clicks >= gameState.upgradeCost) {
        gameState.clicks -= gameState.upgradeCost;
        gameState.clickPower = Math.round((gameState.clickPower + 0.5) * 10) / 10;
        gameState.upgrades++;
        gameState.upgradeCost = Math.round((gameState.upgradeCost + 1.5) * 10) / 10;
        
        const currentRank = getCurrentRank();
        const nextRank = getNextRank();
        let msg = '✅ Улучшение!\n⚡ Сила: ' + gameState.clickPower + '\n⬆️ Улучшений: ' + gameState.upgrades;
        if (nextRank && gameState.upgrades >= nextRank.minUpgrades) {
            msg += '\n🎉 Новый ранг: ' + currentRank.name + '!';
        }
        alert(msg);
        
        updateDisplay();
        saveGame();
    }
});

document.getElementById('reset-btn').addEventListener('click', function() {
    if (confirm('Сбросить всё?')) {
        gameState.clicks = 0;
        gameState.clickPower = 1;
        gameState.upgrades = 0;
        gameState.upgradeCost = 10;
        gameState.totalClicks = 0;
        localStorage.removeItem(SAVE_KEY);
        updateDisplay();
        alert('🔄 Сброшено!');
    }
});

updateDisplay();

if (saved) {
    console.log('💾 Загружено сохранение');
}