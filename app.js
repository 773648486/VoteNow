// VoteNow - logique principale

let candidates = [];
let votes = {}; // { candidateId: count }
let voters = []; // identifiants normalisés déjà votants

function init() {
    loadFromLocalStorage();
    setupNavigation();
    setupForms();
    refreshUI();
}

// ---------- Persistance ----------
function loadFromLocalStorage() {
    candidates = JSON.parse(localStorage.getItem('votenow_candidates') || '[]');
    votes = JSON.parse(localStorage.getItem('votenow_votes') || '{}');
    voters = JSON.parse(localStorage.getItem('votenow_voters') || '[]');
}

function saveToLocalStorage() {
    localStorage.setItem('votenow_candidates', JSON.stringify(candidates));
    localStorage.setItem('votenow_votes', JSON.stringify(votes));
    localStorage.setItem('votenow_voters', JSON.stringify(voters));
}

// ---------- Navigation ----------
function setupNavigation() {
    const links = [
        { btn: 'btn-accueil', section: 'accueil' },
        { btn: 'btn-admin', section: 'admin' },
        { btn: 'btn-vote', section: 'vote' },
        { btn: 'btn-resultats', section: 'resultats' },
    ];
    links.forEach(link => {
        const btn = document.getElementById(link.btn);
        btn?.addEventListener('click', () => navigateTo(link.section));
    });
}

function navigateTo(sectionName) {
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(`section-${sectionName}`)?.classList.add('active');
    document.getElementById(`btn-${sectionName}`)?.classList.add('active');

    if (sectionName === 'admin') renderAdminCandidates();
    if (sectionName === 'vote') renderVoteOptions();
    if (sectionName === 'resultats') renderResults();
    if (sectionName === 'accueil') updateStats();
}

// ---------- Formulaires ----------
function setupForms() {
    const addForm = document.getElementById('form-add-candidate');
    addForm?.addEventListener('submit', handleAddCandidate);

    const voteForm = document.getElementById('form-vote');
    voteForm?.addEventListener('submit', handleVote);
}

function handleAddCandidate(e) {
    e.preventDefault();
    const nameInput = document.getElementById('input-candidate-name');
    const sloganInput = document.getElementById('input-candidate-slogan');

    const name = nameInput.value.trim();
    const slogan = sloganInput.value.trim();

    if (!name || !slogan) {
        showMessage('admin-message-container', 'Tous les champs sont obligatoires.', 'error');
        return;
    }

    const newCandidate = { id: Date.now(), name, slogan };
    candidates.push(newCandidate);
    votes[newCandidate.id] = 0;

    saveToLocalStorage();
    showMessage('admin-message-container', `Candidat ajouté : ${name}`, 'success');

    nameInput.value = '';
    sloganInput.value = '';
    refreshUI();
}

function deleteCandidate(candidateId) {
    const target = candidates.find(c => c.id === candidateId);
    if (!target) return;
    if (!confirm(`Supprimer le candidat "${target.name}" ?`)) return;

    candidates = candidates.filter(c => c.id !== candidateId);
    delete votes[candidateId];
    saveToLocalStorage();
    showMessage('admin-message-container', 'Candidat supprimé.', 'success');
    refreshUI();
}

// ---------- Vote ----------
function handleVote(e) {
    e.preventDefault();
    const voterInput = document.getElementById('input-voter-id');
    const voterId = voterInput.value.trim();
    const normalized = voterId.toLowerCase();

    if (!voterId) {
        showMessage('vote-message-container', 'Veuillez saisir votre identifiant.', 'error');
        return;
    }

    if (voters.includes(normalized)) {
        showMessage('vote-message-container', 'Vous avez déjà voté (un seul vote par identifiant).', 'error');
        return;
    }

    const selected = document.querySelector('input[name="selected-candidate"]:checked');
    if (!selected) {
        showMessage('vote-message-container', 'Sélectionnez un candidat.', 'error');
        return;
    }

    const candidateId = Number(selected.value);
    votes[candidateId] = (votes[candidateId] || 0) + 1;
    voters.push(normalized);

    saveToLocalStorage();

    const candidate = candidates.find(c => c.id === candidateId);
    showMessage('vote-message-container', `Vote enregistré pour ${candidate?.name || 'ce candidat'}.`, 'success');

    voterInput.value = '';
    selected.checked = false;
    refreshUI();
}

// ---------- Rendu ----------
function renderAdminCandidates() {
    const container = document.getElementById('admin-candidates-list');
    if (!container) return;
    if (!candidates.length) {
        container.innerHTML = '<p class="empty-message">Aucun candidat pour le moment.</p>';
        return;
    }

    container.innerHTML = candidates.map(c => `
        <article class="candidate-card">
            <h4>${escapeHtml(c.name)}</h4>
            <p>${escapeHtml(c.slogan)}</p>
            <button class="btn btn-danger" type="button" onclick="deleteCandidate(${c.id})">🗑️ Supprimer</button>
        </article>
    `).join('');
}

function renderVoteOptions() {
    const container = document.getElementById('vote-candidates-list');
    if (!container) return;
    if (!candidates.length) {
        container.innerHTML = '<p class="empty-message">Aucun candidat disponible. Ajoutez-en dans la section Administration.</p>';
        return;
    }

    container.innerHTML = candidates.map(c => `
        <label class="vote-option">
            <input type="radio" name="selected-candidate" value="${c.id}" required>
            <div class="vote-option-content">
                <h4>${escapeHtml(c.name)}</h4>
                <p>${escapeHtml(c.slogan)}</p>
            </div>
        </label>
    `).join('');
}

function renderResults() {
    const container = document.getElementById('results-container');
    if (!container) return;
    if (!candidates.length) {
        container.innerHTML = '<p class="empty-message">Ajoutez des candidats pour voir les résultats.</p>';
        return;
    }

    const totalVotes = Object.values(votes).reduce((acc, v) => acc + v, 0);
    let winnerId = null;
    let maxVotes = -1;
    Object.keys(votes).forEach(id => {
        if (votes[id] > maxVotes) {
            maxVotes = votes[id];
            winnerId = Number(id);
        }
    });

    const summary = `
        <div class="results-summary">
            <article class="stat-card"><h3>${totalVotes}</h3><p>Votes totaux</p></article>
            <article class="stat-card"><h3>${candidates.length}</h3><p>Candidats</p></article>
            <article class="stat-card"><h3>${voters.length}</h3><p>Participants</p></article>
        </div>
    `;

    const rows = candidates.map(c => {
        const count = votes[c.id] || 0;
        const pct = totalVotes ? ((count / totalVotes) * 100).toFixed(1) : '0.0';
        const isWinner = winnerId === c.id && maxVotes > 0;
        return `
            <tr>
                <td><strong>${escapeHtml(c.name)}</strong>${isWinner ? '<span class="winner-badge">🏆 Gagnant</span>' : ''}</td>
                <td>${escapeHtml(c.slogan)}</td>
                <td><strong>${count}</strong></td>
                <td>${pct}%</td>
                <td>
                    <div class="vote-bar-container">
                        <div class="vote-bar" style="width:${pct}%">${count ? `${count} vote${count > 1 ? 's' : ''}` : ''}</div>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        ${summary}
        <table class="results-table">
            <thead>
                <tr>
                    <th>Candidat</th>
                    <th>Slogan</th>
                    <th>Votes</th>
                    <th>Pourcentage</th>
                    <th>Visualisation</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;
}

function updateStats() {
    const totalVotes = Object.values(votes).reduce((acc, v) => acc + v, 0);
    document.getElementById('stat-candidates').textContent = candidates.length;
    document.getElementById('stat-votes').textContent = totalVotes;
    document.getElementById('stat-voters').textContent = voters.length;
}

function refreshUI() {
    updateStats();
    renderAdminCandidates();
    renderVoteOptions();
    renderResults();
}

// ---------- Utilitaires ----------
function showMessage(containerId, message, type) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const cls = type === 'success' ? 'message-success'
        : type === 'error' ? 'message-error'
        : 'message-info';
    container.innerHTML = `<div class="message ${cls}">${escapeHtml(message)}</div>`;
    setTimeout(() => { container.innerHTML = ''; }, 4500);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}