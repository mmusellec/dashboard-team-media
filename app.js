// Initialisation des icônes Lucide
if (typeof lucide !== 'undefined') lucide.createIcons();

const COUNTRY_NAMES = {
    'fr': 'France',
    'uk': 'Royaume-Uni',
    'de': 'Allemagne',
    'es': 'Espagne',
    'it': 'Italie'
};

// --- PERSISTANCE DES DONNÉES ---
function saveToStorage() {
    localStorage.setItem('tp_agencyClients', JSON.stringify(agencyClients));
    localStorage.setItem('tp_mockAMs', JSON.stringify(mockAMs));
    localStorage.setItem('tp_mockMarketplaces', JSON.stringify(mockMarketplaces));
}

function loadFromStorage() {
    try {
        const sc = localStorage.getItem('tp_agencyClients');
        const sa = localStorage.getItem('tp_mockAMs');
        const sm = localStorage.getItem('tp_mockMarketplaces');
        if (sc) agencyClients.splice(0, agencyClients.length, ...JSON.parse(sc));
        if (sa) mockAMs.splice(0, mockAMs.length, ...JSON.parse(sa));
        if (sm) mockMarketplaces.splice(0, mockMarketplaces.length, ...JSON.parse(sm));
    } catch(e) { console.error('Erreur chargement localStorage:', e); }
}

// --- DATA MOCKS ---
let mockAMs = [
    { id: 'am_1', name: 'Alice Dupont' },
    { id: 'am_2', name: 'Bob Martin' }
];

let mockMarketplaces = [
    { id: 'amazon', name: 'Amazon' },
    { id: 'cdiscount', name: 'Cdiscount' }
];

function createMonthlyTargets(baseTSpend, baseTRev, baseTTotal, tRoas, tAcos) {
    const targets = {};
    for (let m = 1; m <= 12; m++) {
        const monthKey = `2026-${String(m).padStart(2, '0')}`;
        const factor = 0.9 + Math.random() * 0.2;
        targets[monthKey] = {
            tSpend: Math.round(baseTSpend * factor),
            tRev: Math.round(baseTRev * factor),
            tTotal: Math.round(baseTTotal * factor),
            tRoas: tRoas,
            tRoasTarget: (parseFloat(tRoas) + 0.2).toFixed(1),
            tTRoasTarget: tRoas,
            tAcos: tAcos,
            tAcosTarget: (parseFloat(tAcos) - 0.5).toFixed(1),
            tTAcosTarget: tAcos
        };
    }
    return targets;
}

// --- ÉTAT GLOBAL DES FILTRES KPI ---
window.dashboardSelectedKpis = ['ca_ads', 'spend', 'roas', 'impressions', 'clics', 'ctr'];
window.chartSelectedKpis = ['spend', 'ca_ads'];
window.chartContexts = { format: 'ca_total', category: 'ca_total' };
window.currentCampsView = 'all';

window.setChartContext = function(type, value, btnElement) {
    window.chartContexts[type] = value;
    
    // Mettre à jour l'état visuel actif
    const group = btnElement.parentElement;
    if (group) {
        group.querySelectorAll('.chart-toggle-btn').forEach(b => b.classList.remove('active'));
        btnElement.classList.add('active');
    }
    
    if (window.updateExtraCharts) window.updateExtraCharts();
};

window.setChartContextDropdown = function(type, value, label, dropdownId) {
    window.chartContexts[type] = value;
    
    // Mettre à jour le label du bouton
    const labelId = dropdownId === 'dropdownChartFormat' ? 'labelChartFormat' : 'labelChartCategory';
    const labelEl = document.getElementById(labelId);
    if (labelEl) labelEl.textContent = label;
    
    // Fermer le menu
    const menuId = dropdownId.replace('dropdown', 'menu');
    const menuEl = document.getElementById(menuId);
    if (menuEl) menuEl.classList.add('hidden');
    
    if (window.updateExtraCharts) window.updateExtraCharts();
};

window.toggleChartKpi = function(kpiId) {
    if (window.chartSelectedKpis.includes(kpiId)) {
        if (window.chartSelectedKpis.length > 1) { // Minimum 1 KPI
            window.chartSelectedKpis = window.chartSelectedKpis.filter(id => id !== kpiId);
        }
    } else {
        if (window.chartSelectedKpis.length >= 4) {
            alert("Veuillez limiter la sélection à 4 indicateurs maximum pour préserver la lisibilité du graphique.");
            // Réinitialiser visuellement la case cochée en erreur
            const cb = document.querySelector(`#menuChartKpis input[value="${kpiId}"]`);
            if (cb) cb.checked = false;
            return;
        }
        window.chartSelectedKpis.push(kpiId);
    }
    
    document.getElementById('labelChartKpis').textContent = `${window.chartSelectedKpis.length} KPI sélectionné${window.chartSelectedKpis.length > 1 ? 's': ''}`;
    
    document.querySelectorAll('#menuChartKpis input[type="checkbox"]').forEach(cb => {
        cb.checked = window.chartSelectedKpis.includes(cb.value);
    });
    
    window.updateMainChartKpis();
};

window.toggleCampsView = function(view) {
    window.currentCampsView = view;
    document.getElementById('btnAllCamps').classList.toggle('active-pill', view === 'all');
    document.getElementById('btnTopFlopCamps').classList.toggle('active-pill', view === 'topflop');
    const clientId = document.getElementById('clientSelector').value || 'all';
    loadClientData(clientId);
};

const agencyClients = [
    {
        id: 'client_a', name: "L'Oréal Luxe", am: 'am_1',
        deployments: [
            { id: 'dep_a_fr', name: "L'Oréal Luxe - Amazon FR", country: 'fr', marketplace: 'amazon', spend: 3200, revenue: 25000, roas: 7.81, totalRev: 85000, status: 'active', monthlyTargets: createMonthlyTargets(3500, 24000, 80000, 7.0, 14.0), clics: 1200, impressions: 45000, achats: 85 },
            { id: 'dep_a_uk', name: "L'Oréal Luxe - Amazon UK", country: 'uk', marketplace: 'amazon', spend: 1500, revenue: 11000, roas: 7.33, totalRev: 42000, status: 'active', monthlyTargets: createMonthlyTargets(1500, 10000, 40000, 6.5, 15.0), clics: 550, impressions: 20000, achats: 42 }
        ]
    },
    {
        id: 'client_b', name: 'Nike Europe', am: 'am_2',
        deployments: [
            { id: 'dep_b_uk', name: "Nike - Amazon UK", country: 'uk', marketplace: 'amazon', spend: 4800, revenue: 24500, roas: 5.10, totalRev: 95000, status: 'active', monthlyTargets: createMonthlyTargets(5000, 25000, 90000, 5.0, 20.0), clics: 2800, impressions: 120000, achats: 120 }
        ]
    },
    {
        id: 'client_c', name: 'Samsung Electronics', am: 'am_1',
        deployments: [
            { id: 'dep_c_fr', name: "Samsung - Cdiscount FR", country: 'fr', marketplace: 'cdiscount', spend: 8200, revenue: 42000, roas: 5.12, totalRev: 145000, status: 'active', monthlyTargets: createMonthlyTargets(8000, 40000, 140000, 5.0, 18.0), clics: 4500, impressions: 180000, achats: 210 }
        ]
    },
    {
        id: 'client_d', name: 'Dyson Home', am: 'am_2',
        deployments: [
            { id: 'dep_d_uk', name: "Dyson - Amazon UK", country: 'uk', marketplace: 'amazon', spend: 1200, revenue: 9500, roas: 7.92, totalRev: 38000, status: 'active', monthlyTargets: createMonthlyTargets(1500, 10000, 40000, 7.0, 12.0), clics: 420, impressions: 15000, achats: 31 }
        ]
    },
    {
        id: 'client_e', name: 'Sephora Collection', am: 'am_1',
        deployments: [
            { id: 'dep_e_fr', name: "Sephora - Cdiscount FR", country: 'fr', marketplace: 'cdiscount', spend: 2000, revenue: 8500, roas: 4.25, totalRev: 32000, status: 'active', monthlyTargets: createMonthlyTargets(2200, 9000, 35000, 4.0, 25.0), clics: 850, impressions: 32000, achats: 28 }
        ]
    },
    {
        id: 'client_f', name: 'Apple Retail', am: 'am_1',
        deployments: [
            { id: 'dep_f_uk', name: "Apple - Amazon UK", country: 'uk', marketplace: 'amazon', spend: 15400, revenue: 110000, roas: 7.14, totalRev: 320000, status: 'active', monthlyTargets: createMonthlyTargets(15000, 100000, 300000, 7.0, 12.0), clics: 9500, impressions: 480000, achats: 650 }
        ]
    },
    {
        id: 'client_g', name: 'Lululemon Athletica', am: 'am_2',
        deployments: [
            { id: 'dep_g_de', name: "Lululemon - Amazon DE", country: 'de', marketplace: 'amazon', spend: 3500, revenue: 28000, roas: 8.0, totalRev: 75000, status: 'active', monthlyTargets: createMonthlyTargets(3800, 30000, 80000, 8.0, 12.0), clics: 1250, impressions: 52000, achats: 95 },
            { id: 'dep_g_es', name: "Lululemon - Amazon ES", country: 'es', marketplace: 'amazon', spend: 1200, revenue: 9500, roas: 7.92, totalRev: 28000, status: 'active', monthlyTargets: createMonthlyTargets(1500, 10000, 30000, 7.0, 12.0), clics: 410, impressions: 18000, achats: 32 }
        ]
    },
    {
        id: 'client_h', name: 'Nestlé Nespresso', am: 'am_1',
        deployments: [
            { id: 'dep_h_fr', name: "Nespresso - Cdiscount FR", country: 'fr', marketplace: 'cdiscount', spend: 5800, revenue: 32000, roas: 5.52, totalRev: 95000, status: 'active', monthlyTargets: createMonthlyTargets(6000, 35000, 100000, 5.5, 18.0), clics: 3200, impressions: 140000, achats: 110 }
        ]
    },
    {
        id: 'client_i', name: 'Tesla Motors', am: 'am_2',
        deployments: [
            { id: 'dep_i_uk', name: "Tesla - Amazon UK", country: 'uk', marketplace: 'amazon', spend: 8500, revenue: 62000, roas: 7.29, totalRev: 185000, status: 'active', monthlyTargets: createMonthlyTargets(8000, 60000, 180000, 7.5, 12.0), clics: 3800, impressions: 210000, achats: 140 },
            { id: 'dep_i_de', name: "Tesla - Amazon DE", country: 'de', marketplace: 'amazon', spend: 6200, revenue: 48000, roas: 7.74, totalRev: 140000, status: 'active', monthlyTargets: createMonthlyTargets(6000, 45000, 130000, 7.0, 15.0), clics: 2800, impressions: 145000, achats: 98 }
        ]
    },
    {
        id: 'client_j', name: 'Adidas Global', am: 'am_2',
        deployments: [
            { id: 'dep_j_fr', name: "Adidas - Amazon FR", country: 'fr', marketplace: 'amazon', spend: 4500, revenue: 27000, roas: 6.0, totalRev: 85000, status: 'active', monthlyTargets: createMonthlyTargets(5000, 30000, 90000, 6.0, 16.0), clics: 2200, impressions: 95000, achats: 115 },
            { id: 'dep_j_uk', name: "Adidas - Amazon UK", country: 'uk', marketplace: 'amazon', spend: 3800, revenue: 24500, roas: 6.45, totalRev: 72000, status: 'active', monthlyTargets: createMonthlyTargets(3500, 25000, 70000, 7.0, 14.0), clics: 1800, impressions: 72000, achats: 92 },
            { id: 'dep_j_fr_cd', name: "Adidas - Cdiscount FR", country: 'fr', marketplace: 'cdiscount', spend: 1100, revenue: 5500, roas: 5.0, totalRev: 18000, status: 'active', monthlyTargets: createMonthlyTargets(1200, 6000, 20000, 5.0, 20.0), clics: 450, impressions: 18000, achats: 18 }
        ]
    }
];

// loadFromStorage();
// saveToStorage(); // Force seed new mock data into localStorage if it was empty or old

const mockCampaignsData = {
    'client_a': [
        { name: "Promo Printemps 2026 - High Intent", status: "Active", budget: "1 500 €", spend: "1 243 €", revenue: "12 132 €", roas: "9.7", tRoas: "9.0", acos: "10.2", tAcos: "12.0", marketplace: "amazon", country: "fr" },
        { name: "Awareness Marque X - Top of Funnel", status: "Active", budget: "2 500 €", spend: "1 420 €", revenue: "11 440 €", roas: "8.0", tRoas: "6.0", acos: "12.4", tAcos: "15.0", marketplace: "amazon", country: "fr" },
        { name: "Retargeting Abandon Panier", status: "Active", budget: "520 €", spend: "410 €", revenue: "3 075 €", roas: "7.5", tRoas: "6.0", acos: "13.3", tAcos: "15.0", marketplace: "amazon", country: "fr" }
    ],
    'client_b': [
        { name: "Running Sneakers Push", status: "Active", budget: "4 000 €", spend: "4 000 €", revenue: "20 400 €", roas: "5.1", tRoas: "5.5", acos: "19.6", tAcos: "18.0", marketplace: "amazon", country: "uk" },
        { name: "Summer Collection Tops", status: "Active", budget: "4 500 €", spend: "4 500 €", revenue: "24 650 €", roas: "5.4", tRoas: "5.5", acos: "18.2", tAcos: "18.0", marketplace: "amazon", country: "uk" }
    ],
    'client_f': [
        { name: "iPhone 17 Launch", status: "Active", budget: "15 000 €", spend: "14 500 €", revenue: "115 000 €", roas: "7.9", tRoas: "8.0", acos: "12.6", tAcos: "12.0", marketplace: "amazon", country: "uk" },
        { name: "MacBook Pro M4 Push", status: "Active", budget: "10 000 €", spend: "9 800 €", revenue: "65 000 €", roas: "6.6", tRoas: "6.0", acos: "15.1", tAcos: "16.0", marketplace: "amazon", country: "uk" }
    ],
    'client_g': [
        { name: "Yoga Pants Collection", status: "Active", budget: "2 500 €", spend: "2 200 €", revenue: "19 500 €", roas: "8.8", tRoas: "8.0", acos: "11.2", tAcos: "12.0", marketplace: "amazon", country: "de" },
        { name: "Summer Fitness Gear", status: "Active", budget: "2 000 €", spend: "1 800 €", revenue: "14 500 €", roas: "8.1", tRoas: "7.0", acos: "12.4", tAcos: "14.0", marketplace: "amazon", country: "es" }
    ],
    'client_h': [
        { name: "Vertuo Coffee Promo", status: "Active", budget: "5 000 €", spend: "4 800 €", revenue: "25 000 €", roas: "5.2", tRoas: "5.0", acos: "19.2", tAcos: "20.0", marketplace: "cdiscount", country: "fr" },
        { name: "Coffee Pods Subscription", status: "Active", budget: "3 500 €", spend: "3 200 €", revenue: "16 500 €", roas: "5.1", tRoas: "5.0", acos: "19.4", tAcos: "20.0", marketplace: "cdiscount", country: "fr" }
    ],
    'client_i': [
        { name: "Model Y Inventory Clearance", status: "Active", budget: "8 000 €", spend: "7 500 €", revenue: "55 000 €", roas: "7.3", tRoas: "7.0", acos: "13.6", tAcos: "14.0", marketplace: "amazon", country: "uk" },
        { name: "Supercharger Network Awareness", status: "Active", budget: "4 000 €", spend: "3 800 €", revenue: "28 000 €", roas: "7.3", tRoas: "7.5", acos: "13.5", tAcos: "13.0", marketplace: "amazon", country: "de" }
    ],
    'client_j': [
        { name: "Ultraboost Running Push - Amazon", status: "Active", budget: "4 500 €", spend: "4 200 €", revenue: "26 500 €", roas: "6.3", tRoas: "6.0", acos: "15.8", tAcos: "16.0", marketplace: "amazon", country: "fr" },
        { name: "Originals Lifestyle Campaign - Amazon", status: "Active", budget: "3 500 €", spend: "3 800 €", revenue: "24 500 €", roas: "6.4", tRoas: "6.5", acos: "15.5", tAcos: "15.0", marketplace: "amazon", country: "uk" },
        { name: "Cdiscount Flash Sales - FR", status: "Active", budget: "1 500 €", spend: "1 200 €", revenue: "6 000 €", roas: "5.0", tRoas: "5.0", acos: "20.0", tAcos: "20.0", marketplace: "cdiscount", country: "fr" }
    ]
};

const mockProductsData = [
    { name: "Running Shoes Nike Air Zoom", spend: "1 250 €", revenue: "6 500 €", roas: "5.2" },
    { name: "Samsung Galaxy S24 Ultra", spend: "2 500 €", revenue: "15 000 €", roas: "6.0" },
    { name: "Dyson V15 Detect Absolute", spend: "800 €", revenue: "7 200 €", roas: "9.0" },
    { name: "AirPods Pro (2ème gén)", spend: "4 500 €", revenue: "36 000 €", roas: "8.0" },
    { name: "Legging Align Lululemon", spend: "450 €", revenue: "3 150 €", roas: "7.0" },
    { name: "Nespresso Vertuo Next", spend: "600 €", revenue: "2 400 €", roas: "4.0" },
    { name: "Tesla Model Y Accessoires", spend: "150 €", revenue: "450 €", roas: "3.0" },
    { name: "Adidas Stan Smith Classique", spend: "950 €", revenue: "5 700 €", roas: "6.0" },
    { name: "Coffret Cadeau Fête des Mères", spend: "1 500 €", revenue: "4 500 €", roas: "3.0" }
];

const mockKeywordsData = [
    { name: "creme visage femme", spend: "120 €", revenue: "1 250 €", roas: "10.4" },
    { name: "chaussures running homme", spend: "550 €", revenue: "2 500 €", roas: "4.5" },
    { name: "smartphone 5g", spend: "1 200 €", revenue: "4 800 €", roas: "4.0" },
    { name: "aspirateur sans fil puissant", spend: "300 €", revenue: "2 700 €", roas: "9.0" },
    { name: "ecouteurs sans fil bluetooth", spend: "1 800 €", revenue: "11 500 €", roas: "6.4" },
    { name: "legging de sport taille haute", spend: "250 €", revenue: "1 800 €", roas: "7.2" },
    { name: "machine a cafe capsules", spend: "400 €", revenue: "1 400 €", roas: "3.5" },
    { name: "tapis de sol voiture sur mesure", spend: "80 €", revenue: "200 €", roas: "2.5" },
    { name: "baskets blanches cuir", spend: "450 €", revenue: "2 900 €", roas: "6.4" },
    { name: "idee cadeau maman pas cher", spend: "800 €", revenue: "2 000 €", roas: "2.5" }
];

// Formateur de nombres — \u202f (espace fine fr-FR) remplacé par espace normale pour meilleure lisibilité
const formatCurrency = (num) => {
    const raw = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
    return raw.replace(/\u202f/g, '\u00a0'); 
};

// Parser de devise: convertit "1 250 €" en nombre 1250
const parseCurrency = (str) => {
    if (typeof str === 'number') return str;
    return parseFloat(String(str).replace(/[^\d,.-]/g, '').replace(',', '.')) || 0;
};

// --- NAVIGATION SPA ---
const navButtons = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');

function switchView(viewId) {
    navButtons.forEach(btn => {
        if (btn.dataset.view === viewId) btn.classList.add('active');
        else btn.classList.remove('active');
    });
    views.forEach(view => {
        if (view.id === viewId) {
            view.classList.remove('hidden-view');
            view.classList.add('active-view');
        } else {
            view.classList.remove('active-view');
            view.classList.add('hidden-view');
        }
    });
}

navButtons.forEach(btn => btn.addEventListener('click', () => switchView(btn.dataset.view)));

window.openClientDetail = function(clientId) {
    const sel = document.getElementById('clientSelector');
    if (sel) sel.value = clientId;
    const client = agencyClients.find(c => c.id === clientId);
    if (client) {
        const lbl = document.getElementById('clientSelectorLabel');
        if (lbl) lbl.textContent = client.name;
    }
    loadClientData(clientId);
    switchView('detailView');
};

// --- SELECTS GLOBAUX ---
function updateGlobalSelects() {
    const menuAM = document.getElementById('menuAM');
    const menuMarket = document.getElementById('menuMarket');
    const menuAccount = document.getElementById('menuAccount');
    const menuDashAM = document.getElementById('menuDashAM');
    const menuClientSelector = document.getElementById('menuClientSelector');

    if (menuAM) {
        menuAM.innerHTML = `<li onclick="selectCustomOption('dropdownAM', 'all', 'Tous les AM')">Tous les AM</li>` +
            mockAMs.map(am => `<li onclick="selectCustomOption('dropdownAM', '${am.id}', '${am.name.replace(/'/g, "\\'")}')">${am.name}</li>`).join('');
    }
    if (menuMarket) {
        menuMarket.innerHTML = `<li onclick="selectCustomOption('dropdownMarket', 'all', 'Toutes Marketplaces')">Toutes Marketplaces</li>` +
            mockMarketplaces.map(m => `<li onclick="selectCustomOption('dropdownMarket', '${m.id}', '${m.name}')">${m.name}</li>`).join('');
    }
    if (menuAccount) {
        menuAccount.innerHTML = `<li onclick="selectCustomOption('dropdownAccount', 'all', 'Tous les Clients')">Tous les Clients</li>` +
            agencyClients.map(c => `<li onclick="selectCustomOption('dropdownAccount', '${c.id}', '${c.name.replace(/'/g, "\\'")}')">${c.name}</li>`).join('');
    }
    if (menuClientSelector) {
        menuClientSelector.innerHTML = `<li onclick="selectClientSelector('all', 'Tous les Clients')">Tous les Clients</li>` +
            agencyClients.map(c => `<li onclick="selectClientSelector('${c.id}', '${c.name.replace(/'/g, "\\'")}')">${c.name}</li>`).join('');
        const lbl = document.getElementById('clientSelectorLabel');
        if (lbl && !document.getElementById('clientSelector').value) lbl.textContent = 'Tous les Clients';
    }

    // --- DASHBOARD DYNAMIC FILTERS ---
    const menuDashAccount = document.getElementById('menuDashAccount');
    const menuDashCountry = document.getElementById('menuDashCountry');
    const menuDashMarket = document.getElementById('menuDashMarket');

    if (menuDashAccount || menuDashCountry || menuDashMarket) {
        const clientId = document.getElementById('clientSelector').value || 'all';
        let deploymentsPool = [];

        if (clientId === 'all') {
            agencyClients.forEach(c => deploymentsPool.push(...c.deployments));
        } else {
            const client = agencyClients.find(c => c.id === clientId);
            if (client) deploymentsPool = client.deployments;
        }

        // 1. Populate Account Menu
        if (menuDashAccount) {
            let items = `<li onclick="selectCustomOption('dropdownDashAccount', 'all', 'Tous les Comptes')">Tous les Comptes</li>`;
            items += deploymentsPool.map(dep => {
                return `<li onclick="selectCustomOption('dropdownDashAccount', '${dep.id}', '${dep.name.replace(/'/g, "\\'")}')">${dep.name}</li>`;
            }).join('');
            menuDashAccount.innerHTML = items;
        }

        // 2. Populate Country Menu
        if (menuDashCountry) {
            const countries = [...new Set(deploymentsPool.map(d => d.country))].sort();
            let items = `<li onclick="selectCustomOption('dropdownDashCountry', 'all', 'Tous les Pays')">Tous les Pays</li>`;
            items += countries.map(c => `<li onclick="selectCustomOption('dropdownDashCountry', '${c}', '${COUNTRY_NAMES[c] || c.toUpperCase()}')">${COUNTRY_NAMES[c] || c.toUpperCase()}</li>`).join('');
            menuDashCountry.innerHTML = items;
        }

        // 3. Populate Marketplace Menu
        if (menuDashMarket) {
            const markets = [...new Set(deploymentsPool.map(d => d.marketplace))].sort();
            let items = `<li onclick="selectCustomOption('dropdownDashMarket', 'all', 'Toutes Marketplaces')">Toutes Marketplaces</li>`;
            items += markets.map(m => {
                const label = m.charAt(0).toUpperCase() + m.slice(1);
                return `<li onclick="selectCustomOption('dropdownDashMarket', '${m}', '${label}')">${label}</li>`;
            }).join('');
            menuDashMarket.innerHTML = items;
        }
    }
    
    // Force initial labels
    const accLabel = document.querySelector('#dropdownAccount .dropdown-label');
    if (accLabel && document.getElementById('filterAccount')?.value === 'all') accLabel.textContent = 'Tous les Clients';

    const accAm = document.getElementById('accAm');
    const accMarket = document.getElementById('accMarket');
    if (accAm) accAm.innerHTML = mockAMs.map(am => `<option value="${am.id}">${am.name}</option>`).join('');
    if (accMarket) accMarket.innerHTML = mockMarketplaces.map(m => `<option value="${m.id}">${m.name}</option>`).join('');

    const menuChartKpis = document.getElementById('menuChartKpis');
    if (menuChartKpis && menuChartKpis.children.length === 0) {
        menuChartKpis.innerHTML = Object.entries(KPI_CONFIG).map(([k, v]) => `
            <li class="kpi-option" onclick="event.stopPropagation();">
                <label>
                    <input type="checkbox" value="${k}" onchange="toggleChartKpi('${k}')" ${window.chartSelectedKpis.includes(k) ? 'checked' : ''}>
                    ${v.label}
                </label>
            </li>
        `).join('');
    }
}

// --- DATE WIDGET & FLATPICKR ---
let globalPicker = null;
let comparePicker = null;

function initFlatpickr() {
    const commonConfig = {
        mode: "range",
        inline: true,
        locale: "fr",
        dateFormat: "Y-m-d",
        monthSelectorType: "dropdown",
        prevArrow: "<span style='display:flex;align-items:center;justify-content:center;'><i data-lucide='chevron-left' style='width:18px;'></i></span>",
        nextArrow: "<span style='display:flex;align-items:center;justify-content:center;'><i data-lucide='chevron-right' style='width:18px;'></i></span>",
        onReady: () => { if (typeof lucide !== 'undefined') lucide.createIcons(); },
        onMonthChange: () => { setTimeout(() => { if (typeof lucide !== 'undefined') lucide.createIcons(); }, 10); },
        onYearChange: () => { setTimeout(() => { if (typeof lucide !== 'undefined') lucide.createIcons(); }, 10); }
    };

    globalPicker = flatpickr("#flatpickr-inline", {
        ...commonConfig,
        defaultDate: ["2026-04-01", "2026-04-30"],
        onChange: function(selectedDates) {
            if (selectedDates.length === 2) applyDates(selectedDates[0], selectedDates[1]);
        }
    });

    comparePicker = flatpickr("#flatpickr-compare-inline", {
        ...commonConfig,
        onChange: function(selectedDates) {
            if (selectedDates.length === 2) {
                document.getElementById('compStart').value = flatpickr.formatDate(selectedDates[0], "Y-m-d");
                document.getElementById('compEnd').value = flatpickr.formatDate(selectedDates[1], "Y-m-d");
                document.getElementById('compareType').value = 'custom';
                document.querySelectorAll('#compareOptionsPanel .date-presets button').forEach(b => b.classList.remove('active-preset'));
            }
        }
    });
}

function applyDates(start, end) {
    const sStr = flatpickr.formatDate(start, "Y-m-d");
    const eStr = flatpickr.formatDate(end, "Y-m-d");
    
    document.getElementById('dateStart').value = sStr;
    document.getElementById('dateEnd').value = eStr;
    
    const labelS = flatpickr.formatDate(start, "d/m/Y");
    const labelE = flatpickr.formatDate(end, "d/m/Y");
    document.getElementById('dateBtnLabel').textContent = `${labelS} - ${labelE}`;
    
    // Refresh views
    initGlobalView();
    const clientId = document.getElementById('clientSelector').value;
    if (clientId !== 'all') loadClientData(clientId);
}

window.setRange = function(rangeType) {
    let start, end;
    const today = new Date("2026-04-21"); // Fixed demo date for consistency
    
    switch(rangeType) {
        case 'today':
            start = end = today;
            break;
        case '7days':
            end = today;
            start = new Date(today);
            start.setDate(today.getDate() - 7);
            break;
        case 'thisMonth':
            start = new Date(today.getFullYear(), today.getMonth(), 1);
            end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
            break;
        case 'prevMonth':
            start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            end = new Date(today.getFullYear(), today.getMonth(), 0);
            break;
        case 'ytd':
            start = new Date(today.getFullYear(), 0, 1);
            end = today;
            break;
    }
    
    if (globalPicker) {
        globalPicker.setDate([start, end], true);
    }
};

// --- COMPARISON LOGIC ---
window.setCompareRange = function(type, btn) {
    const start = document.getElementById('dateStart')?.value || '2026-04-01';
    const end = document.getElementById('dateEnd')?.value || '2026-04-30';
    let compDates;

    if (type === 'prev_period') {
        compDates = getPrevPeriod(start, end);
    } else if (type === 'prev_month') {
        const s = new Date(start);
        const lastDay = new Date(s.getFullYear(), s.getMonth(), 0);
        const firstDay = new Date(lastDay.getFullYear(), lastDay.getMonth(), 1);
        const fmt = d => d.toISOString().split('T')[0];
        compDates = { start: fmt(firstDay), end: fmt(lastDay) };
    } else if (type === 'prev_year') {
        compDates = getPrevYear(start, end);
    }

    if (compDates) {
        document.getElementById('compStart').value = compDates.start;
        document.getElementById('compEnd').value = compDates.end;
        document.getElementById('compareType').value = type;
        if (comparePicker) comparePicker.setDate([compDates.start, compDates.end], false);
    }

    document.querySelectorAll('#compareOptionsPanel .date-presets button').forEach(b => b.classList.remove('active-preset'));
    if (btn) btn.classList.add('active-preset');
};

window.selectCompareOption = function(val) {
    document.getElementById('compareType').value = val;
};

window.toggleCompareOptions = function() {
    const isChecked = document.getElementById('compareToggle').checked;
    const panel = document.getElementById('compareOptionsPanel');
    if (!panel) return;
    panel.style.display = isChecked ? 'block' : 'none';
    if (isChecked) {
        setTimeout(() => {
            if (comparePicker) comparePicker.redraw();
            const firstBtn = document.querySelector('#compareOptionsPanel .date-presets button');
            window.setCompareRange('prev_period', firstBtn);
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }, 50);
    }
};

window.handleCompareTypeChange = function() { /* legacy */ };

window.toggleDateWidget = function() {
    const widget = document.getElementById('dateWidget');
    widget.classList.toggle('hidden');
    if (globalPicker) globalPicker.redraw();
};

window.applyDateWidget = function() {
    document.getElementById('dateWidget').classList.add('hidden');
    const s = document.getElementById('dateStart')?.value || '';
    const e = document.getElementById('dateEnd')?.value || '';
    const fmt = (d) => d ? d.split('-').reverse().join('/') : '';

    let label = (s && e) ? `${fmt(s)} - ${fmt(e)}` : '01/04/2026 - 30/04/2026';

    if (document.getElementById('compareToggle').checked) {
        const cs = document.getElementById('compStart')?.value;
        const ce = document.getElementById('compEnd')?.value;
        if (cs && ce) label += ` (vs ${fmt(cs)} → ${fmt(ce)})`;
    }
    document.getElementById('dateBtnLabel').textContent = label;
    initGlobalView();
};

function getPrevPeriod(start, end) {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24)) + 1;
    const ps = new Date(s);
    ps.setDate(ps.getDate() - diff);
    const pe = new Date(s);
    pe.setDate(pe.getDate() - 1);
    const fmt = (d) => d.toISOString().split('T')[0];
    return { start: fmt(ps), end: fmt(pe) };
}

function getPrevYear(start, end) {
    const s = new Date(start);
    const e = new Date(end);
    const ps = new Date(s.setFullYear(s.getFullYear() - 1));
    const pe = new Date(e.setFullYear(e.getFullYear() - 1));
    const fmt = (d) => d.toISOString().split('T')[0];
    return { start: fmt(ps), end: fmt(pe) };
}

// --- DASHBOARD DATE WIDGET ---
window.toggleDashDateWidget = function() {
    document.getElementById('dashDateWidget').classList.toggle('hidden');
};
window.toggleDashCompareOptions = function() {
    const panel = document.getElementById('dashCompareOptionsPanel');
    panel.style.display = document.getElementById('dashCompareToggle').checked ? 'block' : 'none';
};
window.handleDashCompareTypeChange = function() {
    const type = document.getElementById('dashCompareType').value;
    const custom = document.getElementById('dashCustomCompareInputs');
    custom.style.display = type === 'custom' ? 'flex' : 'none';

    if (type !== 'custom') {
        const start = document.getElementById('dashDateStart').value;
        const end = document.getElementById('dashDateEnd').value;
        const prev = type === 'prev_year' ? getPrevYear(start, end) : getPrevPeriod(start, end);
        document.getElementById('dashCompStart').value = prev.start;
        document.getElementById('dashCompEnd').value = prev.end;
    }
};
window.applyDashDateWidget = function() {
    document.getElementById('dashDateWidget').classList.add('hidden');
    // update label
    const s = document.getElementById('dashDateStart').value;
    const e = document.getElementById('dashDateEnd').value;
    const fmt = (d) => d.split('-').reverse().join('/');
    
    let label = `${fmt(s)} - ${fmt(e)}`;
    
    if (document.getElementById('dashCompareToggle').checked) {
        const type = document.getElementById('dashCompareType').value;
        if (type === 'prev_month') label += " (vs Période Préc.)";
        else if (type === 'prev_year') label += " (vs Année Préc.)";
        else label += " (vs Personnalisé)";
    }
    
    document.getElementById('dashDateBtnLabel').textContent = label;
    
    const clientId = document.getElementById('clientSelector').value;
    if (clientId && clientId !== 'all') loadClientData(clientId);
};

// --- CLIENT SELECTOR (dashboard) ---
window.selectClientSelector = function(clientId, label) {
    document.getElementById('clientSelector').value = clientId;
    document.getElementById('clientSelectorLabel').textContent = label;
    document.getElementById('menuClientSelector').classList.add('hidden');
    
    // Reset other filters when client changes
    const resetFilter = (id, labelId, labelText) => {
        const el = document.getElementById(id);
        const lbl = document.getElementById(labelId);
        if (el) el.value = 'all';
        if (lbl) lbl.textContent = labelText;
    };
    resetFilter('filterDashAccount', 'dashAccountLabel', 'Tous les Comptes');
    resetFilter('filterDashCountry', 'dashCountryLabel', 'Tous les Pays'); 
    resetFilter('filterDashMarketplace', 'dashMarketLabel', 'Toutes Marketplaces');

    updateGlobalSelects(); // to refresh menus (Account, Country, Market)
    loadClientData(clientId);
};

// --- DROPDOWNS ---
window.toggleCustomDropdown = function(id) {
    // Map dropdown ID to its menu ID
    const menuId = id === 'dropdownClientSelector' ? 'menuClientSelector' : id.replace('dropdown', 'menu');
    const menu = document.getElementById(menuId);
    if (menu) menu.classList.toggle('hidden');
};
window.selectCustomOption = function(dropdownId, value, label) {
    const dropdown = document.getElementById(dropdownId);
    dropdown.querySelector('input[type="hidden"]').value = value;
    dropdown.querySelector('.dropdown-label').textContent = label;
    document.getElementById(dropdownId.replace('dropdown', 'menu')).classList.add('hidden');
    
    // Refresh appropriate view
    if (dropdownId.startsWith('dropdownDash')) {
        const clientId = document.getElementById('clientSelector').value || 'all';
        loadClientData(clientId);
    } else {
        initGlobalView();
    }
};

// --- VUE GLOBALE ---
function initGlobalView() {
    const fAm = document.getElementById('filterAM')?.value || 'all';
    const fAccount = document.getElementById('filterAccount')?.value || 'all';
    const fCountry = document.getElementById('filterCountry')?.value || 'all';
    const fMarket = document.getElementById('filterMarketplace')?.value || 'all';
    const selectedDate = document.getElementById('dateStart')?.value || '2026-04-01';
    const currentMonthKey = selectedDate.substring(0, 7);
    const compareChecked = document.getElementById('compareToggle')?.checked;

    // Construire clientsMap (structure hiérarchique Brand > Market > Deps)
    const clientsMap = {};
    agencyClients.forEach(client => {
        if (fAm !== 'all' && client.am !== fAm) return;
        if (fAccount !== 'all' && client.id !== fAccount) return;
        client.deployments.forEach(dep => {
            if (fCountry !== 'all' && dep.country !== fCountry) return;
            if (fMarket !== 'all' && dep.marketplace !== fMarket) return;

            const mt = (dep.monthlyTargets && dep.monthlyTargets[currentMonthKey])
                ? dep.monthlyTargets[currentMonthKey]
                : { tSpend: 0, tRev: 0, tTotal: 0, tRoas: 0, tRoasTarget: 0, tTRoasTarget: 0, tAcos: 0, tAcosTarget: 0, tTAcosTarget: 0 };

            const acosVal = dep.revenue > 0 ? parseFloat(((dep.spend / dep.revenue) * 100).toFixed(2)) : 0;
            const enrichedDep = { ...dep, ...mt, acos: acosVal, clientId: client.id, clientName: client.name };

            if (!clientsMap[client.id]) {
                clientsMap[client.id] = { 
                    id: client.id, name: client.name, 
                    spend: 0, revenue: 0, totalRev: 0, 
                    tSpendSum: 0, tRevSum: 0, tTotalSum: 0, tRoasSum: 0, 
                    count: 0, markets: {} 
                };
            }
            const cm = clientsMap[client.id];
            cm.spend += dep.spend;
            cm.revenue += dep.revenue;
            cm.totalRev += (dep.totalRev || 0);
            cm.tSpendSum += (mt.tSpend || 0);
            cm.tRevSum += (mt.tRev || 0);
            cm.tTotalSum += (mt.tTotal || 0);
            cm.tRoasSum += parseFloat(mt.tRoas || 0);
            cm.count++;

            if (!cm.markets[dep.marketplace]) {
                cm.markets[dep.marketplace] = { name: dep.marketplace, deps: [] };
            }
            cm.markets[dep.marketplace].deps.push(enrichedDep);
        });
    });

    // Calculer la durée de la période
    const dStart = new Date(document.getElementById('dateStart')?.value || '2026-04-01');
    const dEnd = new Date(document.getElementById('dateEnd')?.value || '2026-04-30');
    const diffTime = Math.abs(dEnd - dStart);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const dateScale = diffDays / 30; // Facteur d'ajustement basé sur un mois type de 30j

    // KPIs globaux
    const totalSpend = Object.values(clientsMap).reduce((s, c) => s + c.spend, 0) * dateScale;
    const totalRevenue = Object.values(clientsMap).reduce((s, c) => s + c.revenue, 0) * dateScale;

    document.getElementById('totalClientsCount').textContent = Object.keys(clientsMap).length;
    document.getElementById('globalSpend').textContent = formatCurrency(totalSpend);
    document.getElementById('globalRevenue').textContent = formatCurrency(totalRevenue);

    // Gestions des tendances globales
    const trendSpend = document.getElementById('trendSpend');
    const trendRev = document.getElementById('trendRevenue');
    if (compareChecked) {
        const dStartComp = new Date(document.getElementById('compStart')?.value || '2026-03-01');
        const dEndComp = new Date(document.getElementById('compEnd')?.value || '2026-03-31');
        const dScale = (Math.ceil(Math.abs(dEndComp - dStartComp) / (1000 * 60 * 60 * 24)) + 1) / 30;
        
        const getV = () => (0.8 + Math.random() * 0.4);
        const prevSpend = totalSpend / dateScale * dScale * getV();
        const prevRev = totalRevenue / dateScale * dScale * getV();

        const sVar = ((totalSpend - prevSpend) / prevSpend * 100);
        const rVar = ((totalRevenue - prevRev) / prevRev * 100);

        trendSpend.className = `kpi-trend ${sVar >= 0 ? 'negative' : 'positive'}`; // pour dépenses, moins c'est mieux
        trendSpend.innerHTML = `<i data-lucide="${sVar >= 0 ? 'trending-up' : 'trending-down'}"></i> ${sVar >= 0 ? '+' : ''}${sVar.toFixed(1)}%`;
        
        trendRev.className = `kpi-trend ${rVar >= 0 ? 'positive' : 'negative'}`;
        trendRev.innerHTML = `<i data-lucide="${rVar >= 0 ? 'trending-up' : 'trending-down'}"></i> ${rVar >= 0 ? '+' : ''}${rVar.toFixed(1)}%`;
    } else {
        trendSpend.innerHTML = '';
        trendRev.innerHTML = '';
    }

    // Grille des cartes clients
    const grid = document.getElementById('clientsGrid');
    grid.innerHTML = '';
    Object.values(clientsMap).forEach(client => {
        const agRoas = client.spend > 0 ? (client.revenue / client.spend) : 0;
        const avgTRoas = client.count > 0 ? (client.tRoasSum / client.count) : 0;
        const roasClass = agRoas >= avgTRoas ? 'positive' : 'negative';

        // Synthèse de performance (Simulée sur 3 jours)
        const getT = () => {
            const v = Math.random();
            return v > 0.65 ? 'en hausse' : (v < 0.35 ? 'en baisse' : 'stable');
        };
        const trendText = `Dépenses ${getT()}, Ventes ${getT()} & ROAS ${getT()}`;
        
        const tSpend = (client.tSpendSum || 0) * dateScale;
        const tRev = (client.tRevSum || 0) * dateScale;
        const tTotal = (client.tTotalSum || 0) * dateScale;

        // Classes de couleur vs objectifs
        const spendClass = client.spend > tSpend * 1.05 ? 'negative' : (client.spend < tSpend * 0.95 ? 'positive' : '');
        const revClass = client.revenue >= tRev ? 'positive' : 'negative';
        const totalClass = client.totalRev >= tTotal ? 'positive' : 'negative';

        const card = document.createElement('button');
        card.className = 'glass-panel client-card';
        card.onclick = () => openClientDetail(client.id);
        card.innerHTML = `
            <div class="client-card-header">
                <h3>${client.name} <span style="font-size:12px; color:var(--text-muted); font-weight:normal;">(${client.count} Pays)</span></h3>
                <div class="badge-status"></div>
            </div>
            <div class="client-summary" style="font-size:11px; font-weight:700; color:var(--text-muted); margin-bottom:12px; text-transform:uppercase; letter-spacing:0.5px;">
                <span style="color:var(--neon-blue); opacity:0.8;">Tendance (3j) :</span> ${trendText}
            </div>
            <div class="client-metric">
                <span class="label">Dépenses:</span>
                <span class="val ${spendClass}">${formatCurrency(client.spend)} <span style="font-size:11px; font-weight:normal; color:var(--text-muted);">(obj: ${formatCurrency(tSpend)})</span></span>
            </div>
            <div class="client-metric">
                <span class="label">CA Ads:</span>
                <span class="val ${revClass}">${formatCurrency(client.revenue)} <span style="font-size:11px; font-weight:normal; color:var(--text-muted);">(obj: ${formatCurrency(tRev)})</span></span>
            </div>
            <div class="client-metric">
                <span class="label">CA Total:</span>
                <span class="val ${totalClass}">${formatCurrency(client.totalRev)} <span style="font-size:11px; font-weight:normal; color:var(--text-muted);">(obj: ${formatCurrency(tTotal)})</span></span>
            </div>
            <div class="client-metric">
                <span class="label">ROAS:</span>
                <span class="val ${roasClass}">${parseFloat(agRoas).toFixed(2)} <span style="font-size:11px; font-weight:normal; color:var(--text-muted);">(obj: ${parseFloat(avgTRoas).toFixed(2)})</span></span>
            </div>
            <div class="btn-detail"><i data-lucide="arrow-right" style="width:16px;"></i> Voir le détail</div>
        `;
        grid.appendChild(card);
    });

    // Tableau détaillé
    const tableBody = document.getElementById('globalTableBody');
    tableBody.innerHTML = '';

    Object.values(clientsMap).forEach(brand => {
        let brandRendered = false;
        const totalDepsInBrand = Object.values(brand.markets).reduce((acc, m) => acc + m.deps.length, 0);
        const brandGroupKey = brand.id;

        Object.values(brand.markets).forEach(market => {
            const marketGroupKey = `${brand.id}::${market.name}`;

            market.deps.forEach((dep, index) => {
                const tr = document.createElement('tr');
                tr.dataset.group = brandGroupKey;
                tr.dataset.marketGroup = marketGroupKey;

                const roasStatus = parseFloat(dep.roas) >= parseFloat(dep.tRoas) ? 'positive' : 'negative';
                const acosStatus = parseFloat(dep.acos) <= parseFloat(dep.tAcos) ? 'positive' : 'negative';
                const spendStatus = dep.spend <= dep.tSpend ? 'positive' : 'negative';
                const revStatus = dep.revenue >= dep.tRev ? 'positive' : 'negative';
                const totalStatus = dep.totalRev >= dep.tTotal ? 'positive' : 'negative';

                let brandCellHtml = '';
                if (!brandRendered) {
                    // CLIENT column (same as brand in current data model — 1 client = 1 brand)
                    // We add a dedicated client cell with rowspan
                    brandCellHtml = `<td rowspan="${totalDepsInBrand}" class="brand-cell" data-brand-group="${brandGroupKey}" style="font-weight:600; cursor:pointer; color:var(--neon-purple); border-right:1px solid rgba(255,255,255,0.05); vertical-align:middle;" onclick="openClientDetail('${dep.clientId}')">${dep.clientName}</td><td rowspan="${totalDepsInBrand}" class="account-cell" data-brand-group="${brandGroupKey}" style="font-weight:500; color:var(--neon-blue); border-right:1px solid rgba(255,255,255,0.05); vertical-align:middle;">${dep.clientName}</td>`;
                    brandRendered = true;
                }

                let marketCellHtml = '';
                if (index === 0) {
                    const marketStr = dep.marketplace.charAt(0).toUpperCase() + dep.marketplace.slice(1);
                    marketCellHtml = `<td rowspan="${market.deps.length}" class="market-cell" data-market-group="${marketGroupKey}" style="vertical-align:middle; border-right:1px solid rgba(255,255,255,0.05); color:#ccc;">${marketStr}</td>`;
                }

                tr.innerHTML = `
                    ${brandCellHtml}
                    ${marketCellHtml}
                    <td><span class="status-badge" style="background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.3); color:white;">${dep.country.toUpperCase()}</span></td>
                    <td class="${spendStatus}" style="font-weight:500;">${formatCurrency(dep.spend)}</td>
                    <td style="color:var(--text-muted)">${formatCurrency(dep.tSpend)}</td>
                    <td class="${revStatus}" style="font-weight:500;">${formatCurrency(dep.revenue)}</td>
                    <td style="color:var(--text-muted)">${formatCurrency(dep.tRev)}</td>
                    <td class="${totalStatus}" style="font-weight:500;">${formatCurrency(dep.totalRev)}</td>
                    <td style="color:var(--text-muted)">${formatCurrency(dep.tTotal)}</td>
                    <td class="${roasStatus}" style="font-weight:600;">${parseFloat(dep.roas).toFixed(2)}</td>
                    <td style="color:var(--text-muted)">${parseFloat(dep.tRoasTarget).toFixed(2)}</td>
                    <td class="positive" style="font-weight:600;">${parseFloat(dep.tRoas).toFixed(2)}</td>
                    <td style="color:var(--text-muted)">${parseFloat(dep.tTRoasTarget).toFixed(2)}</td>
                    <td class="${acosStatus}" style="font-weight:600;">${dep.acos.toFixed(2)}%</td>
                    <td style="color:var(--text-muted)">${parseFloat(dep.tAcosTarget).toFixed(2)}%</td>
                    <td class="positive" style="font-weight:600;">${parseFloat(dep.tAcos).toFixed(2)}</td>
                    <td style="color:var(--text-muted)">${parseFloat(dep.tTAcosTarget).toFixed(2)}%</td>
                `;
                tableBody.appendChild(tr);
            });
        });
    });

    // --- Hover highlighting pour les cellules rowspan ---
    function clearTableHighlights() {
        tableBody.querySelectorAll('.row-hover-highlight').forEach(el => el.classList.remove('row-hover-highlight'));
    }

    tableBody.addEventListener('mouseover', (e) => {
        const td = e.target.closest('td');
        const tr = e.target.closest('tr');
        if (!tr || !td) return;

        clearTableHighlights();

        const isBrandCell = td.classList.contains('brand-cell');
        const isAccountCell = td.classList.contains('account-cell');
        const isMarketCell = td.classList.contains('market-cell');

        if (isBrandCell || isAccountCell) {
            // Survol Client/Compte → toutes les lignes du client s'illuminent
            const group = td.dataset.brandGroup;
            tableBody.querySelectorAll(`td[data-brand-group="${group}"]`).forEach(c => c.classList.add('row-hover-highlight'));
            tableBody.querySelectorAll(`tr[data-group="${group}"] td`).forEach(cell => cell.classList.add('row-hover-highlight'));

        } else if (isMarketCell) {
            // Survol Marketplace → toutes les lignes de cette marketplace s'illuminent
            const marketGroup = td.dataset.marketGroup;
            td.classList.add('row-hover-highlight');
            tableBody.querySelectorAll(`tr[data-market-group="${marketGroup}"] td`).forEach(cell => cell.classList.add('row-hover-highlight'));
            // + cellules Client et Compte parentes
            const group = tr.dataset.group || tableBody.querySelector(`tr[data-market-group="${marketGroup}"]`)?.dataset.group;
            if (group) {
                tableBody.querySelectorAll(`td[data-brand-group="${group}"]`).forEach(c => c.classList.add('row-hover-highlight'));
            }

        } else {
            // Survol ligne pays → cette ligne + brand-cell + account-cell + market-cell parentes
            const group = tr.dataset.group;
            const marketGroup = tr.dataset.marketGroup;

            tr.querySelectorAll('td').forEach(cell => cell.classList.add('row-hover-highlight'));

            if (group) {
                tableBody.querySelectorAll(`td[data-brand-group="${group}"]`).forEach(c => {
                    if (!tr.contains(c)) c.classList.add('row-hover-highlight');
                });
            }
            if (marketGroup) {
                const marketCell = tableBody.querySelector(`td[data-market-group="${marketGroup}"]`);
                if (marketCell && !tr.contains(marketCell)) marketCell.classList.add('row-hover-highlight');
            }
        }
    });

    if (typeof lucide !== 'undefined') lucide.createIcons();

    // Sync dual scrollbars
    setTimeout(initGlobalTableScrollSync, 100);
}

function initGlobalTableScrollSync() {
    const topWrapper = document.getElementById('topScrollbarWrapper');
    const topInner = document.getElementById('topScrollbarInner');
    const mainWrapper = document.getElementById('mainTableWrapper');
    const table = mainWrapper ? mainWrapper.querySelector('table') : null;

    if (!topWrapper || !topInner || !mainWrapper || !table) return;

    // Update inner width to match table
    topInner.style.width = table.offsetWidth + 'px';

    // Sync scroll positions
    topWrapper.onscroll = function() {
        mainWrapper.scrollLeft = topWrapper.scrollLeft;
    };
    mainWrapper.onscroll = function() {
        topWrapper.scrollLeft = mainWrapper.scrollLeft;
    };
}

// Ensure scrollbars stay synced on resize
window.addEventListener('resize', initGlobalTableScrollSync);


// --- CONFIGURATION DES KPI ---
const KPI_CONFIG = {
    ca_total: { label: "CA Total", unit: "€", icon: "shopping-bag", color: "blue", format: val => formatCurrency(val) },
    ca_ads: { label: "CA Ads", unit: "€", icon: "shopping-cart", color: "cyan", format: val => formatCurrency(val) },
    ca_org: { label: "CA Organique", unit: "€", icon: "briefcase", color: "purple", format: val => formatCurrency(val) },
    spend: { label: "Dépenses", unit: "€", icon: "dollar-sign", color: "purple", format: val => formatCurrency(val) },
    roas: { label: "ROAS", unit: "", icon: "target", color: "green", format: val => val.toFixed(2) },
    acos: { label: "ACOS", unit: "%", icon: "percent", color: "red", format: val => (val * 100).toFixed(2) + "%" },
    troas: { label: "tROAS", unit: "", icon: "award", color: "green", format: val => val.toFixed(2) },
    tacos: { label: "tACOS", unit: "%", icon: "orange", format: val => val.toFixed(2) + "%" },
    cpc: { label: "CPC", unit: "€", icon: "mouse-pointer", color: "cyan", format: val => val.toFixed(2) + " €" },
    ctr: { label: "CTR", unit: "%", icon: "activity", color: "blue", format: val => (val * 100).toFixed(2) + "%" },
    cvr: { label: "CVR", unit: "%", icon: "trending-up", color: "green", format: val => (val * 100).toFixed(2) + "%" },
    clics: { label: "Clics", unit: "", icon: "touchpad", color: "cyan", format: val => new Intl.NumberFormat('fr-FR').format(val) },
    achats: { label: "Achats", unit: "", icon: "package", color: "blue", format: val => new Intl.NumberFormat('fr-FR').format(val) },
    impressions: { label: "Impressions", unit: "", icon: "eye", color: "cyan", format: val => new Intl.NumberFormat('fr-FR').format(val) }
};

window.toggleKpi = function(kpiId) {
    const idx = window.dashboardSelectedKpis.indexOf(kpiId);
    if (idx > -1) {
        if (window.dashboardSelectedKpis.length > 1) {
            window.dashboardSelectedKpis.splice(idx, 1);
        }
    } else {
        window.dashboardSelectedKpis.push(kpiId);
    }
    const clientId = document.getElementById('clientSelector').value;
    loadClientData(clientId);
};

window.toggleAllKpis = function(checked) {
    if (checked) {
        window.dashboardSelectedKpis = Object.keys(KPI_CONFIG);
    } else {
        window.dashboardSelectedKpis = ['ca_ads']; // Keep at least one
    }
    const clientId = document.getElementById('clientSelector').value;
    loadClientData(clientId);
};

// --- VUE DÉTAIL CLIENT ---
function loadClientData(clientId) {
    // Sync checkboxes
    document.querySelectorAll('#menuDashKpis input').forEach(cb => {
        cb.checked = window.dashboardSelectedKpis.includes(cb.value);
    });

    // Get Dashboard Filters
    const fDashAccount = document.getElementById('filterDashAccount')?.value || 'all';
    const fDashCountry = document.getElementById('filterDashCountry')?.value || 'all';
    const fDashMarket = document.getElementById('filterDashMarketplace')?.value || 'all';

    let filteredDeps = [];
    let activeClientId = "all";

    if (clientId === 'all') {
        agencyClients.forEach(client => {
            client.deployments.forEach(dep => {
                if (fDashAccount !== 'all' && dep.id !== fDashAccount) return;
                if (fDashCountry !== 'all' && dep.country !== fDashCountry) return;
                if (fDashMarket !== 'all' && dep.marketplace !== fDashMarket) return;
                filteredDeps.push(dep);
            });
        });
    } else {
        const client = agencyClients.find(c => c.id === clientId);
        if (!client) return;
        activeClientId = client.id;
        filteredDeps = client.deployments.filter(dep => {
            if (fDashAccount !== 'all' && dep.id !== fDashAccount) return false;
            if (fDashCountry !== 'all' && dep.country !== fDashCountry) return false;
            if (fDashMarket !== 'all' && dep.marketplace !== fDashMarket) return false;
            return true;
        });
    }

    // Get Date Range and Duration
    const dStart = new Date(document.getElementById('dashDateStart')?.value || '2026-04-01');
    const dEnd = new Date(document.getElementById('dashDateEnd')?.value || '2026-04-30');
    const diffTime = Math.abs(dEnd - dStart);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const dateScale = diffDays / 30;

    // Calcul de TOUS les indicateurs
    const stats = {
        ca_total: filteredDeps.reduce((s, d) => s + (d.totalRev || 0), 0) * dateScale,
        ca_ads: filteredDeps.reduce((s, d) => s + d.revenue, 0) * dateScale,
        spend: filteredDeps.reduce((s, d) => s + d.spend, 0) * dateScale,
        impressions: Math.round(filteredDeps.reduce((s, d) => s + (d.impressions || 0), 0) * dateScale),
        clics: Math.round(filteredDeps.reduce((s, d) => s + (d.clics || 0), 0) * dateScale),
        achats: Math.round(filteredDeps.reduce((s, d) => s + (d.achats || 0), 0) * dateScale)
    };
    stats.ca_org = stats.ca_total - stats.ca_ads;
    stats.roas = stats.spend > 0 ? (stats.ca_ads / stats.spend) : 0;
    stats.acos = stats.ca_ads > 0 ? (stats.spend / stats.ca_ads) : 0;
    stats.cpc = stats.clics > 0 ? (stats.spend / stats.clics) : 0;
    stats.ctr = stats.impressions > 0 ? (stats.clics / stats.impressions) : 0;
    stats.cvr = stats.clics > 0 ? (stats.achats / stats.clics) : 0;

    const selectedDate = document.getElementById('dashDateStart')?.value || '2026-04-01';
    const monthKey = selectedDate.substring(0, 7);
    stats.troas = filteredDeps.length > 0 ? (filteredDeps.reduce((s, d) => s + (d.monthlyTargets?.[monthKey]?.tRoas || 0), 0) / filteredDeps.length) : 0;
    stats.tacos = filteredDeps.length > 0 ? (filteredDeps.reduce((s, d) => s + (d.monthlyTargets?.[monthKey]?.tAcos || 0), 0) / filteredDeps.length) : 0;

    const compareChecked = document.getElementById('dashCompareToggle')?.checked;
    let prevStats = null;
    if (compareChecked) {
        const dcStart = new Date(document.getElementById('dashCompStart')?.value || '2026-03-01');
        const dcEnd = new Date(document.getElementById('dashCompEnd')?.value || '2026-03-31');
        const dDiffTime = Math.abs(dcEnd - dcStart);
        const dDiffDays = Math.ceil(dDiffTime / (1000 * 60 * 60 * 24)) + 1;
        const dScale = dDiffDays / 30;

        // On simule des stats précédentes avec un facteur de variation (ex: 85% à 115% de l'actuel proratisé)
        const getVar = () => (0.85 + Math.random() * 0.3);
        prevStats = {
            ca_total: stats.ca_total / dateScale * dScale * getVar(),
            ca_ads: stats.ca_ads / dateScale * dScale * getVar(),
            spend: stats.spend / dateScale * dScale * getVar(),
            impressions: stats.impressions / dateScale * dScale * getVar(),
            clics: stats.clics / dateScale * dScale * getVar(),
            achats: stats.achats / dateScale * dScale * getVar(),
        };
        prevStats.ca_org = prevStats.ca_total - prevStats.ca_ads;
        prevStats.roas = prevStats.spend > 0 ? (prevStats.ca_ads / prevStats.spend) : 0;
        prevStats.acos = prevStats.ca_ads > 0 ? (prevStats.spend / prevStats.ca_ads) : 0;
        prevStats.cpc = prevStats.clics > 0 ? (prevStats.spend / prevStats.clics) : 0;
        prevStats.ctr = prevStats.impressions > 0 ? (prevStats.clics / prevStats.impressions) : 0;
        prevStats.cvr = prevStats.clics > 0 ? (prevStats.achats / prevStats.clics) : 0;
    }

    // Rendu dynamique des cartes KPI
    const grid = document.getElementById('dynamicKpiGrid');
    grid.innerHTML = '';
    window.dashboardSelectedKpis.forEach(kpiId => {
        const conf = KPI_CONFIG[kpiId];
        if (!conf) return;
        const val = stats[kpiId];
        
        let trendHtml = '';
        if (prevStats && prevStats[kpiId] !== undefined) {
            const oldVal = prevStats[kpiId];
            const change = oldVal > 0 ? ((val - oldVal) / oldVal * 100) : 0;
            const isPos = change >= 0;
            // Inversion logique pour l'ACOS (négatif est positif pour la perf)
            const isGood = kpiId === 'acos' ? !isPos : isPos;
            const trendClass = isGood ? 'positive' : 'negative';
            const icon = isPos ? 'trending-up' : 'trending-down';
            trendHtml = `<div class="kpi-trend ${trendClass}"><i data-lucide="${icon}"></i> ${isPos ? '+' : ''}${change.toFixed(1)}%</div>`;
        } else {
            trendHtml = `<div class="kpi-trend positive"><i data-lucide="trending-up"></i> +${Math.floor(Math.random() * 15)}%</div>`;
        }

        const card = document.createElement('div');
        card.className = 'glass-panel kpi-card';
        card.innerHTML = `
            <div class="kpi-header">
                <h3>${conf.label}</h3>
                <i data-lucide="${conf.icon}" class="icon-${conf.color}"></i>
            </div>
            <div class="kpi-value">${conf.format(val)}</div>
            ${trendHtml}
        `;
        grid.appendChild(card);
    });

    // Tableau campagnes (déjà filtré précédemment, on garde la logique)
    let allCamps = [];
    if (clientId === 'all') {
        Object.values(mockCampaignsData).forEach(group => allCamps.push(...group));
    } else {
        allCamps = mockCampaignsData[clientId] || [];
    }
    const filteredCamps = allCamps.filter(camp => {
        if (fDashCountry !== 'all' && camp.country && camp.country !== fDashCountry) return false;
        if (fDashMarket !== 'all' && camp.marketplace && camp.marketplace !== fDashMarket) return false;
        return true;
    });

    const parseCurrency = (str) => typeof str === 'string' ? parseFloat(str.replace(/[^\d.-]/g, '')) : str;
    const getTopScore = (c) => parseCurrency(c.revenue) * parseFloat(c.roas);
    const getFlopScore = (c) => {
        const roas = parseFloat(c.roas) || 0.1;
        return parseCurrency(c.spend) / roas;
    };

    let campsToDisplay = [];
    let numTopRendered = 0;

    if (window.currentCampsView === 'topflop') {
        let topCandidates = [...filteredCamps].sort((a, b) => getTopScore(b) - getTopScore(a));
        let numTop = Math.min(3, Math.ceil(filteredCamps.length / 2));
        let topCamps = topCandidates.slice(0, numTop);
        
        let remaining = filteredCamps.filter(c => !topCamps.includes(c));
        let flopCandidates = remaining.sort((a, b) => getFlopScore(b) - getFlopScore(a));
        let numFlop = Math.min(3, flopCandidates.length);
        let flopCamps = flopCandidates.slice(0, numFlop);

        campsToDisplay = [...topCamps];
        numTopRendered = topCamps.length;
        if (flopCamps.length > 0) {
            campsToDisplay.push({ isDivider: true, title: `🔻 Flop Campagnes 🔻`, color: "#ff3366" });
            campsToDisplay.push(...flopCamps);
        }
    } else {
        // Trier par ROAS décroissant par défaut
        filteredCamps.sort((a, b) => parseFloat(b.roas) - parseFloat(a.roas));
        campsToDisplay = filteredCamps;
    }

    // Generate Chart Labels (JJ/MM) based on date range
    const getDatesInRange = (start, end) => {
        const dates = [];
        let curr = new Date(start);
        const last = new Date(end);
        while (curr <= last) {
            const day = String(curr.getDate()).padStart(2, '0');
            const month = String(curr.getMonth() + 1).padStart(2, '0');
            dates.push(`${day}/${month}`);
            curr.setDate(curr.getDate() + 1);
            if (dates.length > 90) break; // Safety
        }
        return dates;
    };

    const dashStart = document.getElementById('dashDateStart')?.value || '2026-04-01';
    const dashEnd = document.getElementById('dashDateEnd')?.value || '2026-04-30';
    const labels = getDatesInRange(dashStart, dashEnd);
    const numDays = labels.length;

    const generateTimeSeries = (total, baseVariation = 0.2) => {
        if (total === 0) return labels.map(() => 0);
        const dailyAvg = total / numDays;
        return labels.map(() => dailyAvg * (1 + (Math.random() * baseVariation * 2 - baseVariation)));
    };

    window.dailyChartDataCache = { labels: labels, data: {} };
    Object.keys(KPI_CONFIG).forEach(k => {
        if (['roas', 'acos', 'cvr', 'ctr', 'troas', 'tacos'].includes(k)) {
             window.dailyChartDataCache.data[k] = labels.map(() => stats[k] * (1 + (Math.random() * 0.1 - 0.05)));
        } else {
             window.dailyChartDataCache.data[k] = generateTimeSeries(stats[k] || 0);
        }
    });

    renderCharts(activeClientId, filteredCamps, stats.impressions);

    // Formats and CA Type Data Generate
    const generateDistribution = (count) => {
        let parts = Array.from({length: count}, () => Math.random() + 0.2);
        let sum = parts.reduce((a,b)=>a+b, 0);
        return parts.map(p => p/sum);
    };

    const distSpend = generateDistribution(5);
    const distRoasBase = stats.roas || 5;
    const formatsList = ['DSP Video', 'DSP Display', 'SP', 'SB', 'SD'];
    
    window.formatChartDataCache = formatsList.map((f, i) => {
        let spend = (stats.spend || 10000) * distSpend[i];
        let roas = distRoasBase * (0.8 + Math.random() * 0.4);
        let ca_total = spend * roas;
        return { format: f, spend, ca_total, roas };
    });

    const distSpendCat = generateDistribution(5);
    const categoriesList = ['Soins Visage', 'Maquillage', 'Parfums', 'Capillaire', 'Corps'];
    window.categoryChartDataCache = categoriesList.map((c, i) => {
        let spend = (stats.spend || 10000) * distSpendCat[i] * 0.9;
        let roas = distRoasBase * (0.6 + Math.random() * 0.8);
        return { category: c, spend, ca_total: spend * roas, roas };
    });

    window.placementRoasCache = [
        distRoasBase * (1.1 + Math.random() * 0.3), // Top of Search often better
        distRoasBase * (0.8 + Math.random() * 0.2), // Rest of search average
        distRoasBase * (0.9 + Math.random() * 0.3)  // Detail page
    ];

    window.caTypeStatsCache = { ads: stats.ca_ads || 0, org: stats.ca_org || 0 };
    window.impressionsStatsCache = stats.impressions || 100000;
    if (window.updateExtraCharts) {
        window.updateExtraCharts();
    }

    const tbody = document.getElementById('campaignTableBody');
    tbody.innerHTML = '';
    
    if (window.currentCampsView === 'topflop' && numTopRendered > 0) {
        const topTr = document.createElement('tr');
        topTr.innerHTML = `<td colspan="10" style="text-align: center; color: var(--neon-green); font-size: 13px; font-weight: 500; background: rgba(0,255,102,0.05) !important;"><span class="green-triangle">🔺</span> Top Campagnes <span class="green-triangle">🔺</span></td>`;
        tbody.appendChild(topTr);
    }

    campsToDisplay.forEach((camp, index) => {
        if (camp.isDivider) {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td colspan="10" style="text-align: center; color: ${camp.color}; font-size: 13px; font-weight: 500; background: rgba(255,51,102,0.05) !important;">${camp.title}</td>`;
            tbody.appendChild(tr);
            return;
        }

        const tr = document.createElement('tr');
        const roasClass = parseFloat(camp.roas) >= parseFloat(camp.tRoas) ? 'positive' : 'negative';
        const acosClass = parseFloat(camp.acos) <= parseFloat(camp.tAcos) ? 'positive' : 'negative';
        const accountName = agencyClients.find(c => c.deployments.some(d => d.country === camp.country && d.marketplace === camp.marketplace))?.deployments.find(d => d.country === camp.country && d.marketplace === camp.marketplace)?.name || 'N/A';
        tr.innerHTML = `
            <td style="font-weight:500;">${camp.name}</td>
            <td style="color:var(--text-muted); font-size: 0.9em;">${accountName}</td>
            <td><span class="status-badge status-${camp.status.toLowerCase()}">${camp.status}</span></td>
            <td style="color:var(--text-muted)">${camp.budget}</td>
            <td>${camp.spend}</td>
            <td>${camp.revenue}</td>
            <td class="${roasClass}" style="font-weight:600;">${parseFloat(camp.roas).toFixed(2)}</td>
            <td style="color:var(--text-muted)">${parseFloat(camp.tRoas).toFixed(2)}</td>
            <td class="${acosClass}" style="font-weight:600;">${parseFloat(camp.acos).toFixed(2)}%</td>
            <td style="color:var(--text-muted)">${parseFloat(camp.tAcos).toFixed(2)}%</td>
        `;
        tbody.appendChild(tr);
    });

    const renderSubTable = (dataList, tbodyId) => {
        const tbody = document.getElementById(tbodyId);
        if (!tbody) return;
        tbody.innerHTML = '';
        
        let localData = dataList.map(item => {
            const factor = (stats.spend || 10000) / 100000 * (0.5 + Math.random());
            const spend = parseCurrency(item.spend) * factor + 1; // avoid zero
            const revenue = spend * parseFloat(item.roas) * (0.8 + Math.random() * 0.4);
            const roas = revenue / spend;
            return {
                name: item.name,
                spendFormatted: formatCurrency(spend),
                revenueFormatted: formatCurrency(revenue),
                roasFormatted: roas.toFixed(2),
                topScore: revenue * roas,
                flopScore: spend / roas
            };
        });

        localData.sort((a, b) => b.topScore - a.topScore);
        const top3 = localData.slice(0, 3);
        const remaining = localData.slice(3);
        remaining.sort((a, b) => b.flopScore - a.flopScore);
        const flop3 = remaining.slice(0, 3);

        const buildRow = (item, prefix) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight:500;">${item.name}</td>
                <td style="color:var(--text-muted)">${item.spendFormatted}</td>
                <td style="font-weight:500;">${item.revenueFormatted}</td>
                <td class="${parseFloat(item.roasFormatted) >= stats.troas ? 'positive' : 'negative'}" style="font-weight:600;">${item.roasFormatted}</td>
            `;
            tbody.appendChild(tr);
        };

        const topTr = document.createElement('tr');
        topTr.innerHTML = `<td colspan="4" style="text-align: center; color: var(--neon-green); font-size: 13px; font-weight: 500; background: rgba(0,255,102,0.05) !important;"><span class="green-triangle">🔺</span> Top <span class="green-triangle">🔺</span></td>`;
        tbody.appendChild(topTr);
        top3.forEach(item => buildRow(item, ''));

        const flopTr = document.createElement('tr');
        flopTr.innerHTML = `<td colspan="4" style="text-align: center; color: #ff3366; font-size: 13px; font-weight: 500; background: rgba(255,51,102,0.05) !important;">🔻 Flop 🔻</td>`;
        tbody.appendChild(flopTr);
        flop3.forEach(item => buildRow(item, ''));
    };

    renderSubTable(mockProductsData, 'productTableBody');
    renderSubTable(mockKeywordsData, 'keywordTableBody');

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

window.updateMainChartKpis = function() {
    if (!window.dailyChartDataCache) return;
    
    const palette = [
        { border: '#00f3ff', bg: (ctx) => {
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, 'rgba(0,243,255,0.4)');
            gradient.addColorStop(1, 'rgba(0,243,255,0.0)');
            return gradient;
        }}, // Neon Cyan
        { border: '#bc13fe', bg: (ctx) => {
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, 'rgba(188,19,254,0.4)');
            gradient.addColorStop(1, 'rgba(188,19,254,0.0)');
            return gradient;
        }}, // Neon Purple
        { border: '#00ff66', bg: (ctx) => {
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, 'rgba(0,255,102,0.4)');
            gradient.addColorStop(1, 'rgba(0,255,102,0.0)');
            return gradient;
        }}, // Neon Green
        { border: '#ff9900', bg: (ctx) => {
            const gradient = ctx.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, 'rgba(255,153,0,0.4)');
            gradient.addColorStop(1, 'rgba(255,153,0,0.0)');
            return gradient;
        }}  // Neon Orange
    ];

    const ctxMain = document.getElementById('mainChart').getContext('2d');
    const datasets = [];
    const scales = {
        x: { 
            ticks: { color: '#8b8b9c', font: { family: 'Outfit', size: 11 } }, 
            grid: { color: 'rgba(255,255,255,0.03)', drawTicks: false } 
        }
    };

    window.chartSelectedKpis.forEach((kpiId, index) => {
        const conf = KPI_CONFIG[kpiId];
        const data = window.dailyChartDataCache.data[kpiId];
        const cTheme = palette[index % palette.length];
        const yAxisId = `y_axis_${index}`;
        
        datasets.push({
            label: conf.label,
            data: data,
            borderColor: cTheme.border,
            borderWidth: 3,
            tension: 0.45,
            fill: true, 
            backgroundColor: typeof cTheme.bg === 'function' ? cTheme.bg(ctxMain) : cTheme.bg,
            yAxisID: yAxisId,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: cTheme.border,
            pointHoverBorderColor: '#fff',
            pointHoverBorderWidth: 2
        });

        scales[yAxisId] = {
            type: 'linear',
            position: index % 2 === 0 ? 'left' : 'right', 
            ticks: { 
                color: cTheme.border,
                font: { family: 'Outfit', size: 10 },
                callback: function(value) {
                    if (conf.unit === '€') return value >= 1000 ? (value/1000).toFixed(2) + 'k€' : value.toFixed(2) + '€';
                    if (conf.unit === '%') return value.toFixed(2) + '%';
                    return value.toFixed(2);
                }
            },
            grid: { 
                drawOnChartArea: index === 0, 
                color: 'rgba(255,255,255,0.03)', 
                drawTicks: false 
            } 
        };
    });

    if (window.mainChartInstance) window.mainChartInstance.destroy();

    window.mainChartInstance = new Chart(ctxMain, {
        type: 'line',
        data: {
            labels: window.dailyChartDataCache.labels,
            datasets: datasets
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            plugins: { 
                legend: { 
                    position: 'top',
                    align: 'end',
                    labels: { 
                        color: '#8b8b9c',
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: { family: 'Outfit', size: 12 },
                        padding: 20
                    } 
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 15, 35, 0.95)',
                    titleColor: '#fff',
                    titleFont: { family: 'Outfit', size: 13, weight: '600' },
                    bodyColor: '#fff',
                    bodyFont: { family: 'Outfit', size: 12 },
                    borderColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 10,
                    displayColors: true,
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            const kpiId = window.chartSelectedKpis[context.datasetIndex];
                            const unit = KPI_CONFIG[kpiId]?.unit || '';
                            if (unit === '€') label += formatCurrency(context.raw);
                            else if (unit === '%') label += context.raw.toFixed(2) + '%';
                            else label += context.raw.toFixed(2);
                            return label;
                        }
                    }
                }
            },
            scales: scales,
            interaction: {
                mode: 'index',
                intersect: false,
            }
        }
    });

    const labelChartKpis = document.getElementById('labelChartKpis');
    if (labelChartKpis) {
        labelChartKpis.textContent = `${window.chartSelectedKpis.length} KPI sélectionné${window.chartSelectedKpis.length > 1 ? 's': ''}`;
    }
};

window.updateExtraCharts = function() {
    if (!window.formatChartDataCache || !window.caTypeStatsCache) return;

    // Palette premium harmonisée
    const colors = [
        { main: '#00f3ff', light: 'rgba(0,243,255,0.7)', dark: 'rgba(0,243,255,0.1)' }, // Cyan
        { main: '#bc13fe', light: 'rgba(188,19,254,0.7)', dark: 'rgba(188,19,254,0.1)' }, // Purple
        { main: '#00ff66', light: 'rgba(0,255,102,0.7)', dark: 'rgba(0,255,102,0.1)' }, // Green
        { main: '#ff3366', light: 'rgba(255,51,102,0.7)', dark: 'rgba(255,51,102,0.1)' }, // Red
        { main: '#ff9900', light: 'rgba(255,153,0,0.7)', dark: 'rgba(255,153,0,0.1)' }   // Orange
    ];

    const createDoughnut = (ctxId, instanceProp, labels, data, legendPos, tooltipKpi) => {
        const ctx = document.getElementById(ctxId).getContext('2d');
        if (window[instanceProp]) window[instanceProp].destroy();

        const total = data.reduce((a, b) => a + b, 0);

        // Plugin pour le texte au centre
        const centerTextPlugin = {
            id: 'centerText',
            afterDraw: (chart) => {
                const { ctx, chartArea: { top, bottom, left, right, width, height } } = chart;
                ctx.save();
                ctx.font = 'bold 16px Outfit';
                ctx.fillStyle = '#ffffff';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                let text = '';
                if (tooltipKpi === 'roas') {
                    const avgRoas = total / data.length;
                    text = avgRoas.toFixed(2);
                } else {
                    text = total > 1000 ? (total / 1000).toFixed(0) + 'k' : Math.round(total).toString();
                }

                ctx.fillText(text, left + width / 2, top + height / 2 - 10);
                
                ctx.font = '500 10px Outfit';
                ctx.fillStyle = '#8b8b9c';
                ctx.fillText('TOTAL', left + width / 2, top + height / 2 + 10);
                ctx.restore();
            }
        };

        window[instanceProp] = new Chart(ctx, {
            type: 'doughnut',
            plugins: [centerTextPlugin],
            data: { 
                labels: labels.map((l, i) => {
                    const val = data[i];
                    const per = total > 0 ? ((val / total) * 100).toFixed(2) : 0;
                    return `${l} (${per}%)`;
                }), 
                datasets: [{ 
                    data, 
                    backgroundColor: colors.map(c => c.light), 
                    borderColor: colors.map(c => c.main), 
                    borderWidth: 2,
                    hoverOffset: 15,
                    spacing: 8,
                    borderRadius: 6
                }] 
            },
            options: { 
                responsive: true, 
                maintainAspectRatio: false, 
                cutout: '75%',
                plugins: { 
                    legend: { 
                        position: legendPos, 
                        labels: { 
                            color: '#8b8b9c',
                            usePointStyle: true,
                            pointStyle: 'circle',
                            padding: 20,
                            font: { family: 'Outfit', size: 11 }
                        } 
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 15, 35, 0.95)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 10,
                        displayColors: true,
                        callbacks: {
                            label: function(context) {
                                let valueFormatted = '';
                                if (tooltipKpi === 'roas') {
                                    valueFormatted = context.raw.toFixed(2);
                                } else if (tooltipKpi === 'impressions') {
                                    valueFormatted = new Intl.NumberFormat('fr-FR').format(context.raw);
                                } else {
                                    valueFormatted = formatCurrency(context.raw);
                                }
                                return `soit ${valueFormatted}`;
                            }
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                }
            }
        });
    };

    // Chart 1: CA Ads vs CA Org
    createDoughnut('pieCaTypeChart', 'pieCaTypeInstance', ['CA Ads', 'CA Organique'], [window.caTypeStatsCache.ads, window.caTypeStatsCache.org], 'bottom');

    // Chart 2: Format Breakdown
    const selectedFormatKpi = window.chartContexts.format || 'ca_total';
    const chartFormatLabels = window.formatChartDataCache.map(d => d.format);
    const chartFormatData = window.formatChartDataCache.map(d => d[selectedFormatKpi]);
    createDoughnut('pieFormatChart', 'pieFormatInstance', chartFormatLabels, chartFormatData, 'right', selectedFormatKpi);

    // Chart 3: Placement ROAS
    createDoughnut('piePlacementRoasChart', 'piePlacementRoasInstance', ['Top of Search', 'Rest of Search', 'Detail Page'], window.placementRoasCache, 'bottom', 'roas');

    // Chart 4: Category Breakdown
    const selectedCategoryKpi = window.chartContexts.category || 'ca_total';
    const chartCategoryLabels = window.categoryChartDataCache.map(d => d.category);
    const chartCategoryData = window.categoryChartDataCache.map(d => d[selectedCategoryKpi]);
    createDoughnut('pieCategoryChart', 'pieCategoryInstance', chartCategoryLabels, chartCategoryData, 'right', selectedCategoryKpi);

    // Chart 5: Impressions Breakdown
    const baseImp = window.impressionsStatsCache;
    const dpImp = Math.floor(baseImp * (0.2+Math.random()*0.1));
    const tosImp = Math.floor(baseImp * (0.1+Math.random()*0.1));
    const rosImp = baseImp - dpImp - tosImp;
    createDoughnut('pieChart', 'pieChartInstance', ['Rest of Search', 'Top of Search', 'Detail Page'], [rosImp, tosImp, dpImp], 'bottom', 'impressions');
};

function renderCharts(clientId, campaigns) {
    window.updateMainChartKpis();
    if (window.updateExtraCharts) window.updateExtraCharts();
}

// --- PANEL ADMIN ---
const adminModal = document.getElementById('adminModal');

window.openAdminModal = function() {
    updateGlobalSelects();
    refreshAdminLists();
    adminModal.classList.add('active');
    switchAdminTab('tab-accounts');
};
window.closeAdminModal = function() { adminModal.classList.remove('active'); };

window.switchAdminTab = function(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelector(`button[onclick="switchAdminTab('${tabId}')"]`).classList.add('active');
    document.getElementById(tabId).classList.add('active');
};

window.refreshAdminLists = function() {
    const sel = document.getElementById('selectAccountToEdit');
    if (sel) sel.innerHTML = `<option value="">-- Sélectionner un compte --</option>` + agencyClients.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    const amList = document.getElementById('amList');
    if (amList) amList.innerHTML = mockAMs.map(am => `<div style="padding:10px; background:rgba(255,255,255,0.03); border-radius:8px; border:1px solid rgba(255,255,255,0.07);">${am.name}</div>`).join('');
    const mkList = document.getElementById('marketList');
    if (mkList) mkList.innerHTML = mockMarketplaces.map(m => `<div style="padding:10px; background:rgba(255,255,255,0.03); border-radius:8px; border:1px solid rgba(255,255,255,0.07);">${m.name}</div>`).join('');
};

window.prepareNewAccount = function() {
    document.getElementById('selectAccountToEdit').value = '';
    document.getElementById('accountForm').reset();
    document.getElementById('accId').value = '';
    document.getElementById('deploymentEditor').style.display = 'none';
};

window.loadAccountToEdit = function(clientId) {
    if (!clientId) return prepareNewAccount();
    const client = agencyClients.find(c => c.id === clientId);
    if (!client) return;
    document.getElementById('accId').value = client.id;
    document.getElementById('accName').value = client.name;
    document.getElementById('accAm').value = client.am;
    document.getElementById('deploymentEditor').style.display = 'block';
    const depSel = document.getElementById('selectDeployment');
    depSel.innerHTML = `<option value="">-- Sélectionner un pays --</option>` +
        client.deployments.map(d => `<option value="${d.id}">${d.country.toUpperCase()} (${d.marketplace})</option>`).join('');
    prepareNewDeployment();
};

window.prepareNewDeployment = function() {
    document.getElementById('depId').value = '';
    document.getElementById('accCountry').value = 'fr';
    renderMonthlyTargetsGrid({});
};

window.loadDeploymentToEdit = function(depId) {
    if (!depId) return prepareNewDeployment();
    const accId = document.getElementById('accId').value;
    const client = agencyClients.find(c => c.id === accId);
    if (!client) return;
    const dep = client.deployments.find(d => d.id === depId);
    if (dep) {
        document.getElementById('depId').value = dep.id;
        document.getElementById('accCountry').value = dep.country;
        document.getElementById('accMarket').value = dep.marketplace;
        renderMonthlyTargetsGrid(dep.monthlyTargets || {});
    }
};

function renderMonthlyTargetsGrid(targets) {
    const tbody = document.getElementById('monthlyTargetsBody');
    const year = document.getElementById('accTargetYear').value;
    tbody.innerHTML = '';
    const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
    monthNames.forEach((name, i) => {
        const monthKey = `${year}-${String(i + 1).padStart(2, '0')}`;
        const t = (targets && targets[monthKey]) ? targets[monthKey] : { tSpend: 0, tRev: 0, tTotal: 0, tRoas: 0, tAcos: 0 };
        const tr = document.createElement('tr');
        tr.setAttribute('data-month-key', monthKey);
        tr.innerHTML = `
            <td class="month-name">${name}</td>
            <td><input class="glass-input t-spend" type="number" value="${t.tSpend}"></td>
            <td><input class="glass-input t-rev" type="number" value="${t.tRev}"></td>
            <td><input class="glass-input t-total" type="number" value="${t.tTotal}"></td>
            <td><input class="glass-input t-roas" type="number" step="0.1" value="${t.tRoas}"></td>
            <td><input class="glass-input t-acos" type="number" step="0.1" value="${t.tAcos}"></td>
        `;
        tbody.appendChild(tr);
    });
}

window.replicateJanuaryTargets = function() {
    const rows = document.querySelectorAll('#monthlyTargetsBody tr');
    if (rows.length === 0) return;
    const first = rows[0];
    const vals = {
        s: first.querySelector('.t-spend').value,
        r: first.querySelector('.t-rev').value,
        t: first.querySelector('.t-total').value,
        ro: first.querySelector('.t-roas').value,
        ac: first.querySelector('.t-acos').value
    };
    rows.forEach((row, i) => {
        if (i === 0) return;
        row.querySelector('.t-spend').value = vals.s;
        row.querySelector('.t-rev').value = vals.r;
        row.querySelector('.t-total').value = vals.t;
        row.querySelector('.t-roas').value = vals.ro;
        row.querySelector('.t-acos').value = vals.ac;
    });
};

window.saveAccount = function(e) {
    e.preventDefault();
    const id = document.getElementById('accId').value;
    const name = document.getElementById('accName').value;
    const am = document.getElementById('accAm').value;

    let clientObj = id ? agencyClients.find(c => c.id === id) : null;
    if (!clientObj) {
        clientObj = { id: 'client_' + Date.now(), name, am, deployments: [] };
        agencyClients.push(clientObj);
    }
    clientObj.name = name;
    clientObj.am = am;

    if (document.getElementById('deploymentEditor').style.display !== 'none') {
        const depId = document.getElementById('depId').value;
        const monthlyTargets = {};
        document.querySelectorAll('#monthlyTargetsBody tr').forEach(row => {
            const key = row.getAttribute('data-month-key');
            monthlyTargets[key] = {
                tSpend: parseFloat(row.querySelector('.t-spend').value) || 0,
                tRev: parseFloat(row.querySelector('.t-rev').value) || 0,
                tTotal: parseFloat(row.querySelector('.t-total').value) || 0,
                tRoas: parseFloat(row.querySelector('.t-roas').value) || 0,
                tRoasTarget: (parseFloat(row.querySelector('.t-roas').value) + 0.2).toFixed(1),
                tTRoasTarget: parseFloat(row.querySelector('.t-roas').value) || 0,
                tAcos: parseFloat(row.querySelector('.t-acos').value) || 0,
                tAcosTarget: (parseFloat(row.querySelector('.t-acos').value) - 0.5).toFixed(1),
                tTAcosTarget: parseFloat(row.querySelector('.t-acos').value) || 0
            };
        });
        const depData = {
            country: document.getElementById('accCountry').value,
            marketplace: document.getElementById('accMarket').value,
            monthlyTargets
        };
        if (!depId) {
            depData.id = 'dep_' + Date.now();
            depData.spend = 0; depData.revenue = 0; depData.totalRev = 0; depData.roas = 0; depData.status = 'active';
            clientObj.deployments.push(depData);
            alert('Pays ajouté avec succès !');
        } else {
            const idx = clientObj.deployments.findIndex(d => d.id === depId);
            if (idx !== -1) clientObj.deployments[idx] = { ...clientObj.deployments[idx], ...depData };
            alert('Pays mis à jour !');
        }
    } else {
        alert('Marque créée ! Vous pouvez maintenant lui ajouter des pays.');
    }

    refreshAdminLists();
    document.getElementById('selectAccountToEdit').value = clientObj.id;
    loadAccountToEdit(clientObj.id);
    saveToStorage();
    initGlobalView();
};

window.addAM = function(e) {
    e.preventDefault();
    const name = document.getElementById('newAmName').value.trim();
    if (!name) return;
    mockAMs.push({ id: 'am_' + Date.now(), name });
    document.getElementById('newAmName').value = '';
    updateGlobalSelects();
    refreshAdminLists();
    saveToStorage();
};

window.addMarketplace = function(e) {
    e.preventDefault();
    const name = document.getElementById('newMarketName').value.trim();
    if (!name) return;
    mockMarketplaces.push({ id: 'mk_' + Date.now(), name });
    document.getElementById('newMarketName').value = '';
    updateGlobalSelects();
    refreshAdminLists();
    saveToStorage();
};

// Fermeture widgets au clic extérieur
document.addEventListener('click', (e) => {
    // Close global date widget
    const widget = document.getElementById('dateWidget');
    const btn = document.querySelector('#stickyFilterBar .date-pill-btn');
    if (widget && !widget.classList.contains('hidden')) {
        if (!widget.contains(e.target) && btn && !btn.contains(e.target)) {
            widget.classList.add('hidden');
        }
    }
    // Close dashboard date widget
    const dashWidget = document.getElementById('dashDateWidget');
    const dashBtn = document.querySelector('#stickyFilterBarDashboard .date-pill-btn');
    if (dashWidget && !dashWidget.classList.contains('hidden')) {
        if (!dashWidget.contains(e.target) && dashBtn && !dashBtn.contains(e.target)) {
            dashWidget.classList.add('hidden');
        }
    }
    // Close all custom dropdowns
    document.querySelectorAll('.custom-dropdown').forEach(dropdown => {
        if (!dropdown.contains(e.target)) {
            const menu = dropdown.querySelector('.dropdown-menu');
            if (menu) menu.classList.add('hidden');
        }
    });
});

// --- BOOTSTRAP ---
updateGlobalSelects();
refreshAdminLists();
initGlobalView();
initFlatpickr();
