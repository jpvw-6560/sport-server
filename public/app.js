const API_URL = 'http://localhost:3003/api';

// État de l'application
let currentSection = 'sorties';
let circuits = [];
let sorties = [];
let configurations = [];
let editingId = null;
let modeEdition = false;

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadCircuits();
    loadSorties();
    loadConfigurations();
    updateEditionMode(); // Désactiver les boutons par défaut
});

// Event Listeners
function setupEventListeners() {
    // Navigation
    document.getElementById('btnSorties').addEventListener('click', () => switchSection('sorties'));
    document.getElementById('btnConfig').addEventListener('click', () => switchSection('config'));
    document.getElementById('btnCircuits').addEventListener('click', () => switchSection('circuits'));
    document.getElementById('btnRuffier').addEventListener('click', () => switchSection('ruffier'));
    
    // Mode édition
    document.getElementById('toggleEdition').addEventListener('change', (e) => {
        modeEdition = e.target.checked;
        updateEditionMode();
    });
    
    // Boutons nouveaux
    document.getElementById('btnNouvelleSortie').addEventListener('click', () => {
        if (modeEdition) openModalSortie();
    });
    document.getElementById('btnNouveauCircuit').addEventListener('click', () => {
        if (modeEdition) openModalCircuit();
    });
    
    // Recherche
    document.getElementById('searchSorties').addEventListener('input', (e) => searchItems('sorties', e.target.value));
    document.getElementById('searchCircuits').addEventListener('input', (e) => searchItems('circuits', e.target.value));
    
    // Fermeture modals
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('active');
        });
    });
    
    document.getElementById('btnAnnulerSortie').addEventListener('click', () => {
        document.getElementById('modalSortie').classList.remove('active');
    });
    
    document.getElementById('btnAnnulerCircuit').addEventListener('click', () => {
        document.getElementById('modalCircuit').classList.remove('active');
    });
    
    // Fermeture au clic extérieur
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });
    
    // Formulaires
    document.getElementById('formSortie').addEventListener('submit', handleSubmitSortie);
    document.getElementById('formConfig').addEventListener('submit', handleSubmitConfig);
    document.getElementById('formCircuit').addEventListener('submit', handleSubmitCircuit);
    
    // Gestion type d'activité
    document.getElementById('type_activite').addEventListener('change', (e) => {
        toggleFieldsByActivityType(e.target.value);
    });
    
    // Filtres
    document.getElementById('filterType').addEventListener('change', filterSorties);
    document.getElementById('filterCircuit').addEventListener('change', filterSorties);
}

// Navigation entre sections
function switchSection(section) {
    currentSection = section;
    
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    const btnMap = {
        'sorties': 'btnSorties',
        'circuits': 'btnCircuits',
        'config': 'btnConfig',
        'ruffier': 'btnRuffier'
    };
    document.getElementById(btnMap[section]).classList.add('active');
    
    // Update sections
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    const sectionMap = {
        'sorties': 'sectionSorties',
        'circuits': 'sectionCircuits',
        'config': 'sectionConfig',
        'ruffier': 'sectionRuffier'
    };
    document.getElementById(sectionMap[section]).classList.add('active');
    
    // Show/hide sidebars based on section
    document.getElementById('sidebarSorties').classList.remove('active');
    document.getElementById('sidebarCircuits').classList.remove('active');
    
    if (section === 'sorties') {
        document.getElementById('sidebarSorties').classList.add('active');
    } else if (section === 'circuits') {
        document.getElementById('sidebarCircuits').classList.add('active');
    }
}

// Update edition mode
function updateEditionMode() {
    const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .btn-danger');
    buttons.forEach(btn => {
        if (modeEdition) {
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
            btn.style.pointerEvents = 'auto';
        } else {
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
            btn.style.pointerEvents = 'none';
        }
    });
}

// Recherche
function searchItems(type, query) {
    const lowerQuery = query.toLowerCase();
    if (type === 'sorties') {
        const filtered = sorties.filter(s => 
            (s.circuit_nom && s.circuit_nom.toLowerCase().includes(lowerQuery)) ||
            (s.notes && s.notes.toLowerCase().includes(lowerQuery)) ||
            (s.meteo && s.meteo.toLowerCase().includes(lowerQuery))
        );
        displaySorties(filtered);
    } else if (type === 'circuits') {
        const filtered = circuits.filter(c => 
            c.nom.toLowerCase().includes(lowerQuery) ||
            (c.description && c.description.toLowerCase().includes(lowerQuery)) ||
            (c.type_terrain && c.type_terrain.toLowerCase().includes(lowerQuery))
        );
        displayCircuits(filtered);
    }
}

// Toggle champs selon type d'activité
function toggleFieldsByActivityType(typeActivite) {
    const fieldDenivele = document.getElementById('field_denivele');
    const fieldMeteo = document.getElementById('field_meteo');
    const fieldCircuit = document.getElementById('field_circuit');
    
    if (typeActivite === 'rouleaux') {
        fieldDenivele.style.visibility = 'hidden';
        fieldMeteo.style.visibility = 'hidden';
        fieldCircuit.style.visibility = 'hidden';
        // Vider les valeurs
        document.getElementById('denivele_positif').value = '';
        document.getElementById('meteo').value = '';
        document.getElementById('circuit_id').value = '';
    } else {
        fieldDenivele.style.visibility = 'visible';
        fieldMeteo.style.visibility = 'visible';
        fieldCircuit.style.visibility = 'visible';
    }
}

// Chargement des circuits
async function loadCircuits() {
    try {
        const response = await fetch(`${API_URL}/circuits`);
        circuits = await response.json();
        updateCircuitSelects();
        displayCircuits();
    } catch (error) {
        console.error('Erreur chargement circuits:', error);
        showError('Erreur lors du chargement des circuits');
    }
}

// Chargement des sorties
async function loadSorties() {
    try {
        const response = await fetch(`${API_URL}/sorties`);
        sorties = await response.json();
        displaySorties();
    } catch (error) {
        console.error('Erreur chargement sorties:', error);
        showError('Erreur lors du chargement des sorties');
    }
}

// Chargement des configurations
async function loadConfigurations() {
    try {
        const response = await fetch(`${API_URL}/configurations`);
        configurations = await response.json();
        displayConfigurations();
        
        // Pré-remplir le formulaire avec la dernière config
        if (configurations.length > 0) {
            const latest = configurations[0];
            document.getElementById('config_poids').value = latest.poids || '';
            document.getElementById('config_pulsations_repos').value = latest.pulsations_repos || '';
            document.getElementById('config_pulsations_max').value = latest.pulsations_max || '';
            document.getElementById('config_seuil_bas').value = latest.seuil_bas || '';
            document.getElementById('config_seuil_haut').value = latest.seuil_haut || '';
        }
        
        // Toujours définir la date d'aujourd'hui
        document.getElementById('config_date').valueAsDate = new Date();
    } catch (error) {
        console.error('Erreur chargement configurations:', error);
        showError('Erreur lors du chargement des configurations');
    }
}

// Affichage des circuits
function displayCircuits(filteredCircuits = null) {
    const container = document.getElementById('listeCircuits');
    const data = filteredCircuits || circuits;
    
    if (data.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Aucun circuit enregistré</p></div>';
        return;
    }
    
    container.innerHTML = data.map(circuit => `
        <div class="item-card">
            <div class="item-header">
                <div>
                    <h3 class="item-title">${circuit.nom}</h3>
                    ${circuit.description ? `<p style="color: var(--text-secondary); margin-top: 5px;">${circuit.description}</p>` : ''}
                </div>
                <div class="item-actions">
                    <button class="btn-secondary" onclick="editCircuit(${circuit.id})">✏️</button>
                    <button class="btn-danger" onclick="deleteCircuit(${circuit.id})">🗑️</button>
                </div>
            </div>
            <div class="item-details">
                ${circuit.distance_habituelle ? `<div class="detail-item">
                    <span class="detail-label">Distance</span>
                    <span class="detail-value">${circuit.distance_habituelle} km</span>
                </div>` : ''}
                ${circuit.denivele_habituel ? `<div class="detail-item">
                    <span class="detail-label">Dénivelé</span>
                    <span class="detail-value">${circuit.denivele_habituel} m</span>
                </div>` : ''}
                ${circuit.type_terrain ? `<div class="detail-item">
                    <span class="detail-label">Terrain</span>
                    <span class="detail-value">${circuit.type_terrain}</span>
                </div>` : ''}
            </div>
            ${circuit.carte_url ? `<div style="margin-top: 15px;"><a href="${circuit.carte_url}" target="_blank" style="color: var(--accent);">🗺️ Voir la carte</a></div>` : ''}
        </div>
    `).join('');
}

// Affichage des sorties
function displaySorties(filteredSorties = null) {
    const container = document.getElementById('listeSorties');
    const data = filteredSorties || sorties;
    
    if (data.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Aucune sortie enregistrée</p></div>';
        return;
    }
    
    container.innerHTML = data.map(sortie => {
        const date = new Date(sortie.date_sortie).toLocaleDateString('fr-FR');
        return `
            <div class="item-card">
                <div class="item-header">
                    <div>
                        <span class="item-badge badge-${sortie.type_activite}">${sortie.type_activite === 'velo' ? '🚴 Vélo' : sortie.type_activite === 'pied' ? '🏃 À pied' : '🎡 Rouleaux'}</span>
                        <span style="color: var(--text-secondary);">${date} - ${sortie.heure_depart}</span>
                        ${sortie.circuit_nom ? `<h3 class="item-title" style="margin-top: 8px;">${sortie.circuit_nom}</h3>` : ''}
                    </div>
                    <div class="item-actions">
                        <button class="btn-secondary" onclick="editSortie(${sortie.id})">✏️</button>
                        <button class="btn-danger" onclick="deleteSortie(${sortie.id})">🗑️</button>
                    </div>
                </div>
                <div class="item-details">
                    <div class="detail-item">
                        <span class="detail-label">Distance</span>
                        <span class="detail-value">${sortie.distance_km} km</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Durée</span>
                        <span class="detail-value">${sortie.duree_minutes} min</span>
                    </div>
                    ${sortie.vitesse_moyenne ? `<div class="detail-item">
                        <span class="detail-label">Vitesse moy.</span>
                        <span class="detail-value">${sortie.vitesse_moyenne} km/h</span>
                    </div>` : ''}
                    ${sortie.vitesse_max ? `<div class="detail-item">
                        <span class="detail-label">Vitesse max</span>
                        <span class="detail-value">${sortie.vitesse_max} km/h</span>
                    </div>` : ''}
                    ${sortie.denivele_positif ? `<div class="detail-item">
                        <span class="detail-label">Dénivelé</span>
                        <span class="detail-value">${sortie.denivele_positif} m</span>
                    </div>` : ''}
                    ${sortie.calories ? `<div class="detail-item">
                        <span class="detail-label">Calories</span>
                        <span class="detail-value">${sortie.calories} kcal</span>
                    </div>` : ''}
                    ${sortie.indice_ruffier_dickson ? `<div class="detail-item">
                        <span class="detail-label">Indice Ruffier</span>
                        <span class="detail-value">${sortie.indice_ruffier_dickson}</span>
                    </div>` : ''}
                    ${sortie.pulsations_sous_seuil > 0 ? `<div class="detail-item">
                        <span class="detail-label">⬇️ Sous seuil</span>
                        <span class="detail-value">${sortie.pulsations_sous_seuil} min</span>
                    </div>` : ''}
                    ${sortie.pulsations_zone_normale > 0 ? `<div class="detail-item">
                        <span class="detail-label">✓ Zone normale</span>
                        <span class="detail-value">${sortie.pulsations_zone_normale} min</span>
                    </div>` : ''}
                    ${sortie.pulsations_au_dessus_seuil > 0 ? `<div class="detail-item">
                        <span class="detail-label">⬆️ Au-dessus</span>
                        <span class="detail-value">${sortie.pulsations_au_dessus_seuil} min</span>
                    </div>` : ''}
                    ${sortie.meteo ? `<div class="detail-item">
                        <span class="detail-label">Météo</span>
                        <span class="detail-value">${sortie.meteo}</span>
                    </div>` : ''}
                </div>
                ${sortie.notes ? `<div class="item-notes">📝 ${sortie.notes}</div>` : ''}
            </div>
        `;
    }).join('');
}

// Affichage des configurations
function displayConfigurations() {
    const container = document.getElementById('listeConfigurations');
    
    if (configurations.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>Aucune configuration enregistrée</p></div>';
        return;
    }
    
    container.innerHTML = configurations.map(config => {
        const date = new Date(config.date).toLocaleDateString('fr-FR');
        return `
            <div class="item-card">
                <div class="item-header">
                    <div>
                        <h3 class="item-title">${date}</h3>
                    </div>
                    <div class="item-actions">
                        <button class="btn-danger" onclick="deleteConfiguration('${config.date.split('T')[0]}')">🗑️</button>
                    </div>
                </div>
                <div class="item-details">
                    <div class="detail-item">
                        <span class="detail-label">Poids</span>
                        <span class="detail-value">${config.poids} kg</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">FC repos</span>
                        <span class="detail-value">${config.pulsations_repos} bpm</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">FC max</span>
                        <span class="detail-value">${config.pulsations_max} bpm</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Seuil bas</span>
                        <span class="detail-value">${config.seuil_bas} bpm</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Seuil haut</span>
                        <span class="detail-value">${config.seuil_haut} bpm</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Filtrage des sorties
function filterSorties() {
    const typeFilter = document.getElementById('filterType').value;
    const circuitFilter = document.getElementById('filterCircuit').value;
    
    let filtered = sorties;
    
    if (typeFilter) {
        filtered = filtered.filter(s => s.type_activite === typeFilter);
    }
    
    if (circuitFilter) {
        filtered = filtered.filter(s => s.circuit_id == circuitFilter);
    }
    
    displaySorties(filtered);
}

// Update des selects de circuits
function updateCircuitSelects() {
    const options = circuits.map(c => `<option value="${c.id}">${c.nom}</option>`).join('');
    
    document.getElementById('circuit_id').innerHTML = '<option value="">-- Sélectionner --</option>' + options;
    document.getElementById('filterCircuit').innerHTML = '<option value="">Tous circuits</option>' + options;
}

// Modals
function openModalSortie(sortie = null) {
    editingId = sortie ? sortie.id : null;
    const modal = document.getElementById('modalSortie');
    const form = document.getElementById('formSortie');
    
    document.getElementById('modalSortieTitle').textContent = sortie ? 'Modifier la sortie' : 'Nouvelle sortie';
    
    if (sortie) {
        document.getElementById('type_activite').value = sortie.type_activite;
        document.getElementById('date_sortie').value = sortie.date_sortie.split('T')[0];
        document.getElementById('heure_depart').value = sortie.heure_depart;
        document.getElementById('duree_minutes').value = sortie.duree_minutes;
        document.getElementById('distance_km').value = sortie.distance_km;
        document.getElementById('vitesse_moyenne').value = sortie.vitesse_moyenne || '';
        document.getElementById('vitesse_max').value = sortie.vitesse_max || '';
        document.getElementById('denivele_positif').value = sortie.denivele_positif || '';
        document.getElementById('pulsations_sous_seuil').value = sortie.pulsations_sous_seuil || 0;
        document.getElementById('indice_ruffier_dickson').value = sortie.indice_ruffier_dickson || '';
        document.getElementById('pulsations_zone_normale').value = sortie.pulsations_zone_normale || 0;
        document.getElementById('pulsations_au_dessus_seuil').value = sortie.pulsations_au_dessus_seuil || 0;
        document.getElementById('calories').value = sortie.calories || '';
        document.getElementById('meteo').value = sortie.meteo || '';
        document.getElementById('circuit_id').value = sortie.circuit_id || '';
        document.getElementById('notes').value = sortie.notes || '';
        toggleFieldsByActivityType(sortie.type_activite);
    } else {
        form.reset();
        document.getElementById('date_sortie').valueAsDate = new Date();
        toggleFieldsByActivityType('velo');
    }
    
    modal.classList.add('active');
}

function openModalCircuit(circuit = null) {
    editingId = circuit ? circuit.id : null;
    const modal = document.getElementById('modalCircuit');
    const form = document.getElementById('formCircuit');
    
    document.getElementById('modalCircuitTitle').textContent = circuit ? 'Modifier le circuit' : 'Nouveau circuit';
    
    if (circuit) {
        document.getElementById('nom_circuit').value = circuit.nom;
        document.getElementById('description_circuit').value = circuit.description || '';
        document.getElementById('distance_habituelle').value = circuit.distance_habituelle || '';
        document.getElementById('denivele_habituel').value = circuit.denivele_habituel || '';
        document.getElementById('type_terrain').value = circuit.type_terrain || '';
        document.getElementById('carte_url').value = circuit.carte_url || '';
    } else {
        form.reset();
    }
    
    modal.classList.add('active');
}

// Soumission formulaire configuration
async function handleSubmitConfig(e) {
    e.preventDefault();
    
    const data = {
        date: document.getElementById('config_date').value,
        poids: parseFloat(document.getElementById('config_poids').value),
        pulsations_repos: parseInt(document.getElementById('config_pulsations_repos').value),
        pulsations_max: parseInt(document.getElementById('config_pulsations_max').value),
        seuil_bas: parseInt(document.getElementById('config_seuil_bas').value),
        seuil_haut: parseInt(document.getElementById('config_seuil_haut').value)
    };
    
    try {
        const response = await fetch(`${API_URL}/configurations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            document.getElementById('formConfig').reset();
            document.getElementById('config_date').valueAsDate = new Date();
            loadConfigurations();
            showSuccess('Configuration enregistrée');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de l\'enregistrement');
    }
}

// Suppression configuration
async function deleteConfiguration(date) {
    if (!modeEdition) return;
    if (!confirm('Supprimer cette configuration ?')) return;
    
    try {
        const response = await fetch(`${API_URL}/configurations/${date}`, { method: 'DELETE' });
        if (response.ok) {
            loadConfigurations();
            showSuccess('Configuration supprimée');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de la suppression');
    }
}

// Soumission formulaire sortie
async function handleSubmitSortie(e) {
    e.preventDefault();
    
    const typeActivite = document.getElementById('type_activite').value;
    
    const data = {
        type_activite: typeActivite,
        date_sortie: document.getElementById('date_sortie').value,
        heure_depart: document.getElementById('heure_depart').value,
        duree_minutes: parseInt(document.getElementById('duree_minutes').value),
        distance_km: parseFloat(document.getElementById('distance_km').value),
        vitesse_moyenne: parseFloat(document.getElementById('vitesse_moyenne').value) || null,
        vitesse_max: parseFloat(document.getElementById('vitesse_max').value) || null,
        denivele_positif: typeActivite === 'rouleaux' ? null : (parseInt(document.getElementById('denivele_positif').value) || null),
        pulsations_sous_seuil: parseInt(document.getElementById('pulsations_sous_seuil').value) || 0,
        pulsations_zone_normale: parseInt(document.getElementById('pulsations_zone_normale').value) || 0,
        pulsations_au_dessus_seuil: parseInt(document.getElementById('pulsations_au_dessus_seuil').value) || 0,
        calories: parseInt(document.getElementById('calories').value) || null,
        indice_ruffier_dickson: parseFloat(document.getElementById('indice_ruffier_dickson').value) || null,
        meteo: typeActivite === 'rouleaux' ? null : (document.getElementById('meteo').value || null),
        circuit_id: typeActivite === 'rouleaux' ? null : (document.getElementById('circuit_id').value || null),
        notes: document.getElementById('notes').value || null
    };
    
    try {
        const url = editingId ? `${API_URL}/sorties/${editingId}` : `${API_URL}/sorties`;
        const method = editingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            document.getElementById('modalSortie').classList.remove('active');
            loadSorties();
            showSuccess(editingId ? 'Sortie modifiée' : 'Sortie créée');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de l\'enregistrement');
    }
}

async function handleSubmitCircuit(e) {
    e.preventDefault();
    
    const data = {
        nom: document.getElementById('nom_circuit').value,
        description: document.getElementById('description_circuit').value || null,
        distance_habituelle: parseFloat(document.getElementById('distance_habituelle').value) || null,
        denivele_habituel: parseInt(document.getElementById('denivele_habituel').value) || null,
        type_terrain: document.getElementById('type_terrain').value || null,
        carte_url: document.getElementById('carte_url').value || null
    };
    
    try {
        const url = editingId ? `${API_URL}/circuits/${editingId}` : `${API_URL}/circuits`;
        const method = editingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            document.getElementById('modalCircuit').classList.remove('active');
            loadCircuits();
            showSuccess(editingId ? 'Circuit modifié' : 'Circuit créé');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de l\'enregistrement');
    }
}

// Edition
async function editSortie(id) {
    if (!modeEdition) return;
    const sortie = sorties.find(s => s.id === id);
    if (sortie) openModalSortie(sortie);
}

async function editCircuit(id) {
    if (!modeEdition) return;
    const circuit = circuits.find(c => c.id === id);
    if (circuit) openModalCircuit(circuit);
}

// Suppression
async function deleteSortie(id) {
    if (!modeEdition) return;
    if (!confirm('Supprimer cette sortie ?')) return;
    
    try {
        const response = await fetch(`${API_URL}/sorties/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadSorties();
            showSuccess('Sortie supprimée');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de la suppression');
    }
}

async function deleteCircuit(id) {
    if (!modeEdition) return;
    if (!confirm('Supprimer ce circuit ? Les sorties associées ne seront pas supprimées.')) return;
    
    try {
        const response = await fetch(`${API_URL}/circuits/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadCircuits();
            showSuccess('Circuit supprimé');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showError('Erreur lors de la suppression');
    }
}

// Notifications
function showSuccess(message) {
    // Simple console pour le moment
    console.log('✅', message);
}

function showError(message) {
    console.error('❌', message);
}

// Calculatrice Ruffier-Dickson
function calculerRuffier() {
    const p0 = parseInt(document.getElementById('p0').value);
    const p1 = parseInt(document.getElementById('p1').value);
    const p2 = parseInt(document.getElementById('p2').value);
    
    if (!p0 || !p1 || !p2) {
        alert('Veuillez remplir les trois valeurs');
        return;
    }
    
    if (p0 < 40 || p0 > 120 || p1 < 60 || p1 > 200 || p2 < 40 || p2 > 200) {
        alert('Les valeurs semblent incorrectes. Vérifiez vos mesures.');
        return;
    }
    
    // Formule : ((P0 + P1 + P2) - 200) / 10
    const indice = ((p0 + p1 + p2) - 200) / 10;
    
    // Affichage du résultat
    document.getElementById('indiceValue').textContent = indice.toFixed(2);
    
    // Interprétation
    const interpretation = document.getElementById('interpretation');
    let message = '';
    let className = '';
    
    if (indice < 0) {
        message = '🏆 Excellent ! Votre condition physique est exceptionnelle.';
        className = 'excellent';
    } else if (indice < 5) {
        message = '👍 Très bon ! Vous êtes en très bonne forme.';
        className = 'good';
    } else if (indice < 10) {
        message = '✅ Bon / Moyen. Votre condition physique est correcte.';
        className = 'average';
    } else if (indice < 15) {
        message = '⚠️ Faible. Pensez à améliorer votre condition physique.';
        className = 'average';
    } else {
        message = '🔴 Très faible. Consultez un médecin avant de pratiquer un sport intensif.';
        className = 'poor';
    }
    
    interpretation.textContent = message;
    interpretation.className = 'interpretation ' + className;
    
    document.getElementById('ruffierResult').style.display = 'block';
}

function resetRuffier() {
    document.getElementById('p0').value = '';
    document.getElementById('p1').value = '';
    document.getElementById('p2').value = '';
    document.getElementById('ruffierResult').style.display = 'none';
}
