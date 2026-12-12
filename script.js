// --- LOGOWANIE I DOSTĘP ---
function checkLogin() {
    const inputField = document.getElementById('login-input');
    const code = inputField.value.trim();
    const overlay = document.getElementById('login-overlay');
    const main = document.getElementById('main-content');
    const error = document.getElementById('login-error');
    const title = document.getElementById('dynamic-category');

    const access = {
        'sed12u': { ids: ['sec-sad'], name: 'SĄDOWNICTWO' },
        'pro87r': { ids: ['sec-prokurator'], name: 'PROKURATURA' },
        'adw67o': { ids: ['sec-adwokat'], name: 'ADWOKATURA' },
        'krissadmin': { ids: ['sec-sad', 'sec-prokurator', 'sec-adwokat'], name: 'ADMINISTRATOR' }
    };

    if (access[code]) {
        // SUKCES
        error.innerText = "";
        error.classList.remove('shake');
        title.innerText = `KATEGORIA: ${access[code].name}`;
        
        // Pokazywanie sekcji
        access[code].ids.forEach(id => {
            const el = document.getElementById(id);
            if(el) el.style.display = 'block';
        });

        document.getElementById('search-bar-area').style.display = 'block';

        // Animacja wejścia
        overlay.style.opacity = '0';
        overlay.style.pointerEvents = 'none';
        setTimeout(() => {
            overlay.style.display = 'none';
            main.style.display = 'block';
        }, 700);
    } else {
        // BŁĄD
        error.innerText = "BŁĘDNY KOD DOSTĘPU";
        error.classList.remove('shake');
        void error.offsetWidth; // Reset animacji
        error.classList.add('shake');
        
        inputField.value = "";
        inputField.focus();
    }
}

// Obsługa klawisza Enter
document.getElementById('login-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkLogin();
});

// OCZKO HASŁA
document.getElementById('toggle-password').addEventListener('click', function() {
    const input = document.getElementById('login-input');
    if (input.type === 'password') {
        input.type = 'text';
        this.innerText = '🔒';
    } else {
        input.type = 'password';
        this.innerText = '👁️';
    }
});

// PRZEŁĄCZNIK MOTYWU
document.getElementById('theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
});

// ZEGAR SYSTEMOWY
function startClock() {
    const update = () => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        
        const clockEl = document.getElementById('clock-display');
        if(clockEl) clockEl.innerText = `${hours}:${minutes} | ${day}.${month}.${year}`;
    };
    update();
    setInterval(update, 1000);
}

// WYSZUKIWARKA WZORÓW
function filterButtons() {
    const input = document.getElementById('search-input');
    const filter = input.value.toUpperCase();
    const buttons = document.getElementsByClassName('btn-item');

    for (let i = 0; i < buttons.length; i++) {
        const txt = buttons[i].innerText || buttons[i].textContent;
        if (txt.toUpperCase().indexOf(filter) > -1) {
            buttons[i].style.display = ""; 
        } else {
            buttons[i].style.display = "none"; 
        }
    }
}

// WEBHOOK DISCORD (SUGESTIE)
async function sendSuggestion() {
    const input = document.getElementById('suggestion-input');
    const btn = document.querySelector('.send-btn');
    const text = input.value.trim();
    const webhook = "https://discord.com/api/webhooks/1581370170121785585/y_s6gTgshKGgReQ-BvX-N6VDPuvL1IhVvRdNQ5o3ZcC9aBzhLQ8Srh_xctpRkAeSFxuL";
    const categoryName = document.getElementById('dynamic-category').innerText.replace("KATEGORIA: ", "");

    if (!text) return;

    btn.disabled = true;
    btn.innerText = "...";

    try {
        await fetch(webhook, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                embeds: [{
                    title: "PROPOZYCJA WZORU",
                    color: 3447003,
                    description: `**Kto:** ${categoryName}\n**Propozycja:** ${text}\n**Data:** ${new Date().toLocaleString('pl-PL')}`
                }]
            })
        });
        btn.innerText = "WYSŁANO!";
        btn.style.background = "#4CAF50";
        input.value = "";
    } catch (e) {
        btn.innerText = "BŁĄD";
        btn.style.background = "#f44336";
    }

    setTimeout(() => {
        btn.disabled = false;
        btn.innerText = "WYŚLIJ";
        btn.style.background = "";
    }, 2000);
}

// START ZEGARA
startClock();
