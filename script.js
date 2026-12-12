// System Ewidencji Dokumentacji — GitHub Pages + GitHub Actions (bez zewnętrznej bazy)
let currentAccess = null;
let isAdminSession = false;
let githubTokenForSession = null; // tylko pamięć karty; nigdy localStorage/cookies

const STRUCTURE_DEFINITIONS = {
    sad: { label: "Sąd", roles: [
        { name: "Główny Sędzia SN", capacity: 1, top: true },
        { name: "Sędzia SN", capacity: Infinity, top: false }
    ]},
    prokuratura: { label: "Prokuratura", roles: [
        { name: "Prokurator Okręgowy", capacity: 1, top: true },
        { name: "Prokurator", capacity: Infinity, top: false }
    ]},
    adwokatura: { label: "Adwokatura", roles: [
        { name: "Zarząd Wydziału Prawnego", capacity: 1, top: true },
        { name: "RadcaPrawny", capacity: Infinity, top: false },
        { name: "Adwokat", capacity: Infinity, top: false }
    ]}
};

function createEmptyStructure() {
    const result = {};
    for (const [key, config] of Object.entries(STRUCTURE_DEFINITIONS)) {
        result[key] = {};
        config.roles.forEach(role => result[key][role.name] = []);
    }
    return result;
}
let organizationStructure = createEmptyStructure();

function githubConfigReady() {
    const c = window.GITHUB_CONFIG;
    return c && c.OWNER && c.REPO && c.BRANCH &&
        !c.OWNER.startsWith('TWOJ_') && !c.REPO.startsWith('NAZWA_');
}

function normalizeStructure(data) {
    const clean = createEmptyStructure();
    for (const key of Object.keys(STRUCTURE_DEFINITIONS)) {
        for (const role of STRUCTURE_DEFINITIONS[key].roles) {
            const entries = data?.[key]?.[role.name];
            clean[key][role.name] = Array.isArray(entries)
                ? entries.filter(x => x && typeof x.discordId === 'string')
                    .map(x => ({ discordId: x.discordId.trim(), fullName: String(x.fullName || '').trim() }))
                    .filter(x => x.discordId && x.fullName)
                : [];
        }
    }
    return clean;
}

async function loadStructureFromGitHub() {
    if (!githubConfigReady()) {
        throw new Error('Uzupełnij OWNER, REPO i BRANCH w pliku github-config.js.');
    }
    const url = `${window.GITHUB_CONFIG.STRUCTURE_FILE}?v=${Date.now()}`;
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error('Nie udało się pobrać struktura.json. Sprawdź, czy plik jest w głównym katalogu repozytorium.');
    organizationStructure = normalizeStructure(await response.json());
}

async function checkLogin() {
    const inputField = document.getElementById('login-input');
    const code = inputField.value.trim();
    const overlay = document.getElementById('login-overlay');
    const main = document.getElementById('main-content');
    const error = document.getElementById('login-error');
    const title = document.getElementById('dynamic-category');
    const access = {
        'sed12u': { ids: ['sec-sad'], name: 'SĄDOWNICTWO', structure: 'sad' },
        'pro87r': { ids: ['sec-prokurator'], name: 'PROKURATURA', structure: 'prokuratura' },
        'adw67o': { ids: ['sec-adwokat'], name: 'ADWOKATURA', structure: 'adwokatura' },
        'krissadmin': { ids: ['sec-sad', 'sec-prokurator', 'sec-adwokat'], name: 'ADMINISTRATOR', admin: true }
    };
    if (!access[code]) {
        error.innerText = 'BŁĘDNY KOD DOSTĘPU'; error.classList.remove('shake'); void error.offsetWidth; error.classList.add('shake');
        inputField.value = ''; inputField.focus(); return;
    }
    try {
        await loadStructureFromGitHub();
    } catch (e) {
        error.innerText = e.message || 'Nie udało się wczytać struktury.';
        return;
    }

    currentAccess = access[code];
    isAdminSession = !!access[code].admin;
    error.innerText = '';
    title.innerText = `KATEGORIA: ${access[code].name}`;
    access[code].ids.forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'block'; });
    document.getElementById('search-bar-area').style.display = 'block';
    const structureToggle = document.getElementById('structure-toggle');
    structureToggle.style.display = 'inline-flex';
    if (isAdminSession) {
        document.getElementById('admin-structure').style.display = 'block';
        document.getElementById('admin-structure-type').value = 'sad';
        renderAdminStructureEditor();
    } else {
        renderStructureView(access[code].structure);
    }
    overlay.style.opacity = '0'; overlay.style.pointerEvents = 'none';
    setTimeout(() => { overlay.style.display = 'none'; main.style.display = 'block'; }, 700);
}

function toggleStructure() {
    const modal = document.getElementById('structure-modal');
    if (!modal) return;
    modal.style.display = 'flex';
    document.body.classList.add('modal-open');
    const view = document.getElementById('structure-view');
    const editor = document.getElementById('admin-structure');
    if (isAdminSession) {
        view.style.display = 'none';
        editor.style.display = 'block';
        renderAdminStructureEditor();
    } else if (currentAccess?.structure) {
        editor.style.display = 'none';
        view.style.display = 'block';
        renderStructureView(currentAccess.structure);
    }
}

function closeStructure() {
    const modal = document.getElementById('structure-modal');
    if (modal) modal.style.display = 'none';
    document.body.classList.remove('modal-open');
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeStructure();
});

function renderStructureView(type) {
    const container = document.getElementById('structure-content');
    const config = STRUCTURE_DEFINITIONS[type];
    if (!container || !config) return;
    container.innerHTML = [...config.roles].reverse().map(role => {
        const people = organizationStructure[type][role.name] || [];
        const capacity = ` ${people.length}/${role.top ? '1' : '∞'}`;
        const members = people.length ? people.map(person => `
            <div class="structure-person"><span class="person-name">${escapeHtml(person.fullName)}</span>
            <span class="person-discord">Discord ID: ${escapeHtml(person.discordId)}</span></div>`).join('')
            : '<div class="structure-empty">Brak przypisanych osób</div>';
        return `<section class="structure-role ${role.top ? 'structure-role-top' : ''}">
            <div class="structure-role-head"><h3>${escapeHtml(role.name)}</h3><span class="role-capacity">${capacity}</span></div>
            <div class="structure-people">${members}</div></section>`;
    }).join('<div class="structure-connector" aria-hidden="true"></div>');
}

function renderAdminStructureEditor() {
    const select = document.getElementById('admin-structure-type');
    const container = document.getElementById('admin-structure-editor');
    if (!select || !container) return;
    const type = select.value;
    const config = STRUCTURE_DEFINITIONS[type];
    container.innerHTML = config.roles.map((role, roleIndex) => {
        const people = organizationStructure[type][role.name] || [];
        const rows = people.map((person, index) => memberEditorRow(type, role.name, person, index)).join('');
        return `<section class="admin-role-editor"><div class="admin-role-title"><h3>${escapeHtml(role.name)}</h3>
            <span>${people.length}/${role.top ? '1' : '∞'}</span></div>
            <div class="admin-member-list" data-role="${escapeHtml(role.name)}">${rows || '<p class="admin-no-members">Nie dodano jeszcze żadnej osoby.</p>'}</div>
            <button type="button" class="admin-add" onclick="addStructureMember('${type}', ${roleIndex})">+ DODAJ OSOBĘ</button></section>`;
    }).join('');
}

function memberEditorRow(type, roleName, person, index) {
    return `<div class="admin-member-row"><label><span>Discord ID</span>
        <input type="text" data-field="discordId" value="${escapeHtml(person.discordId)}" placeholder="np. 123456789012345678"></label>
        <label><span>Imię i nazwisko</span><input type="text" data-field="fullName" value="${escapeHtml(person.fullName)}" placeholder="Imię i nazwisko"></label>
        <button type="button" class="admin-remove" aria-label="Usuń osobę" onclick="removeStructureMember('${type}', '${escapeJs(roleName)}', ${index})">USUŃ</button></div>`;
}
function addStructureMember(type, roleIndex) {
    const role = STRUCTURE_DEFINITIONS[type].roles[roleIndex];
    const people = organizationStructure[type][role.name];
    if (role.top && people.length >= 1) { alert('Ta funkcja ma limit 1 osoby. Usuń obecną osobę, aby dodać inną.'); return; }
    people.push({ discordId: '', fullName: '' }); renderAdminStructureEditor();
}
function removeStructureMember(type, roleName, index) {
    organizationStructure[type][roleName].splice(index, 1); renderAdminStructureEditor();
}

function collectEditedStructure(type) {
    const config = STRUCTURE_DEFINITIONS[type];
    const updated = {};
    const editors = [...document.querySelectorAll('#admin-structure-editor .admin-role-editor')];
    for (let i = 0; i < config.roles.length; i++) {
        const role = config.roles[i];
        const rows = [...editors[i].querySelectorAll('.admin-member-row')];
        const people = rows.map(row => ({
            discordId: row.querySelector('[data-field="discordId"]').value.trim(),
            fullName: row.querySelector('[data-field="fullName"]').value.trim()
        }));
        if (role.top && people.length > 1) throw new Error('Funkcja kierownicza może mieć maksymalnie 1 osobę.');
        if (people.some(person => !person.discordId || !person.fullName)) throw new Error('Uzupełnij Discord ID oraz imię i nazwisko w każdym wierszu.');
        updated[role.name] = people;
    }
    return updated;
}

async function saveStructure() {
    if (!isAdminSession || !githubConfigReady()) return;
    const status = document.getElementById('admin-save-status');
    const button = document.querySelector('.admin-save');
    const type = document.getElementById('admin-structure-type').value;
    let updated;
    try { updated = collectEditedStructure(type); }
    catch (e) { setSaveStatus(e.message, true); return; }

    if (!githubTokenForSession) {
        githubTokenForSession = prompt('Wklej Fine-grained Personal Access Token GitHub z uprawnieniem Actions: Read and write. Token nie zostanie zapisany i zniknie po odświeżeniu strony.');
        if (!githubTokenForSession) return;
        githubTokenForSession = githubTokenForSession.trim();
    }

    const allData = structuredClone(organizationStructure);
    allData[type] = updated;
    button.disabled = true;
    setSaveStatus('Wysyłanie do GitHub Actions…', false);
    const c = window.GITHUB_CONFIG;
    try {
        const response = await fetch(`https://api.github.com/repos/${encodeURIComponent(c.OWNER)}/${encodeURIComponent(c.REPO)}/actions/workflows/${encodeURIComponent(c.WORKFLOW)}/dispatches`, {
            method: 'POST',
            headers: {
                'Accept': 'application/vnd.github+json',
                'Authorization': `Bearer ${githubTokenForSession}`,
                'X-GitHub-Api-Version': '2022-11-28',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ref: c.BRANCH, inputs: { structure: JSON.stringify(allData) } })
        });
        if (response.status !== 204) {
            const details = await response.json().catch(() => ({}));
            if (response.status === 401 || response.status === 403) githubTokenForSession = null;
            throw new Error(details.message || `GitHub zwrócił błąd HTTP ${response.status}. Sprawdź token, uprawnienie Actions i nazwę workflow.`);
        }
        organizationStructure = allData;
        setSaveStatus('Wysłano do GitHub Actions. Po zakończeniu zadania nowa struktura pojawi się dla wszystkich (zwykle po kilkudziesięciu sekundach).', false);
        renderAdminStructureEditor();
    } catch (e) {
        console.error(e);
        setSaveStatus(e.message || 'Nie udało się wysłać zmian do GitHub.', true);
    } finally {
        button.disabled = false;
    }
}

function setSaveStatus(message, isError) {
    const status = document.getElementById('admin-save-status');
    status.textContent = message;
    status.classList.toggle('status-error', !!isError);
}
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function escapeJs(value) { return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }

document.getElementById('login-input').addEventListener('keypress', e => { if (e.key === 'Enter') checkLogin(); });
document.getElementById('toggle-password').addEventListener('click', function() {
    const input = document.getElementById('login-input');
    if (input.type === 'password') { input.type = 'text'; this.innerText = '🔒'; }
    else { input.type = 'password'; this.innerText = '👁️'; }
});
document.getElementById('theme-toggle').addEventListener('click', () => document.body.classList.toggle('light-mode'));
function startClock() {
    const update = () => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0'), minutes = String(now.getMinutes()).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0'), month = String(now.getMonth() + 1).padStart(2, '0');
        const clockEl = document.getElementById('clock-display');
        if (clockEl) clockEl.innerText = `${hours}:${minutes} | ${day}.${month}.${now.getFullYear()}`;
    };
    update(); setInterval(update, 1000);
}
function filterButtons() {
    const filter = document.getElementById('search-input').value.toUpperCase();
    [...document.getElementsByClassName('btn-item')].forEach(button => {
        button.style.display = (button.innerText || button.textContent).toUpperCase().includes(filter) ? '' : 'none';
    });
}
function sendSuggestion() {
    alert('Wysyłanie propozycji wymaga osobnego bezpiecznego endpointu. Skontaktuj się z administratorem strony.');
}
startClock();
