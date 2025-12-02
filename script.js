// State Management
const state = {
    currentView: 'home', // 'home', 'reader'
    currentPageId: null,
    settings: {
        language: 'geez', // 'geez', 'amharic', 'english'
        textColor: '#1d3557',
        fontSize: 18,
        navMode: 'swipe', // 'swipe', 'buttons', 'home-swipe'
        dontShowTips: false
    }
};

// DOM Elements
const elements = {
    homeView: document.getElementById('home-view'),
    readerView: document.getElementById('reader-view'),
    gridContainer: document.getElementById('grid-container'),
    contentContainer: document.getElementById('content-container'),
    headerTitle: document.getElementById('header-title'),
    homeBtnContainer: document.getElementById('home-btn-container'),
    settingsOverlay: document.getElementById('settings-overlay'),
    tipsModal: document.getElementById('tips-modal'),
    navPrev: document.getElementById('nav-prev'),
    navNext: document.getElementById('nav-next'),
    fontSizeInput: document.getElementById('font-size-input'),
    navModeSelect: document.getElementById('nav-mode-select'),
    languageSelect: document.getElementById('language-select')
};

// Initialization
function init() {
    try {
        if (typeof window.wudaseData === 'undefined') {
            throw new Error('wudaseData is not loaded');
        }
        console.log('Initializing app...');
        loadSettings();
        applySettings();
        renderHome();

        // Event Listeners
        setupNavigation();
        setupSwipe();
        setupKeyboard();

        // First Launch Tips
        if (!state.settings.dontShowTips) {
            setTimeout(() => elements.tipsModal.classList.add('active'), 1000);
        }
    } catch (e) {
        console.error('Initialization error:', e);
        alert('App Error: ' + e.message);
    }
}

// Rendering
function renderHome() {
    elements.gridContainer.innerHTML = '';
    wudaseData.days.forEach(day => {
        const btn = document.createElement('div');
        btn.className = 'grid-btn';
        btn.textContent = day.title[state.settings.language];
        btn.onclick = () => openPage(day.id);
        elements.gridContainer.appendChild(btn);
    });
}

function renderPage(pageId) {
    const day = wudaseData.days.find(d => d.id === pageId);
    if (!day) return;

    // Update Title
    elements.headerTitle.textContent = day.title[state.settings.language];

    // Update Content with Animation
    const contentHtml = `<div class="page active">${day.content[state.settings.language]}</div>`;
    elements.contentContainer.innerHTML = contentHtml;

    // Scroll to top
    elements.readerView.scrollTop = 0;
}

// Navigation
function openPage(pageId) {
    state.currentView = 'reader';
    state.currentPageId = pageId;

    renderPage(pageId);

    elements.homeView.classList.remove('active');
    elements.readerView.classList.add('active');
    elements.homeBtnContainer.classList.add('visible');

    updateNavButtons();
}

function goHome() {
    state.currentView = 'home';
    state.currentPageId = null;

    elements.readerView.classList.remove('active');
    elements.homeView.classList.add('active');
    elements.homeBtnContainer.classList.remove('visible');
    elements.headerTitle.textContent = 'Wudase Mariam';

    // Hide nav buttons
    elements.navPrev.classList.remove('visible');
    elements.navNext.classList.remove('visible');
}

function nextPage() {
    if (!state.currentPageId) return;
    const currentIndex = wudaseData.days.findIndex(d => d.id === state.currentPageId);
    if (currentIndex < wudaseData.days.length - 1) {
        openPage(wudaseData.days[currentIndex + 1].id);
    }
}

function prevPage() {
    if (!state.currentPageId) return;
    const currentIndex = wudaseData.days.findIndex(d => d.id === state.currentPageId);
    if (currentIndex > 0) {
        openPage(wudaseData.days[currentIndex - 1].id);
    }
}

// Settings Logic
function openSettings() {
    elements.settingsOverlay.classList.add('active');
    // Sync UI
    elements.fontSizeInput.value = state.settings.fontSize;
    elements.navModeSelect.value = state.settings.navMode;
    elements.languageSelect.value = state.settings.language;
}

function closeSettings() {
    elements.settingsOverlay.classList.remove('active');
}

function setLanguage(lang) {
    state.settings.language = lang;
    saveSettings();
    renderHome(); // Re-render home titles
    if (state.currentPageId) renderPage(state.currentPageId); // Re-render current page
}

function setFontSize(size) {
    state.settings.fontSize = size;
    document.documentElement.style.setProperty('--font-size', size + 'px');
    saveSettings();
}

function setTextColor(color) {
    state.settings.textColor = color;
    document.documentElement.style.setProperty('--text-color', color);
    saveSettings();
}

function setNavMode(mode) {
    state.settings.navMode = mode;
    saveSettings();
    updateNavButtons();
}

function resetSettings() {
    state.settings = {
        language: 'geez',
        textColor: '#1d3557',
        fontSize: 18,
        navMode: 'swipe',
        dontShowTips: false
    };
    saveSettings();
    applySettings();
    // Update UI inputs
    elements.fontSizeInput.value = 18;
    elements.navModeSelect.value = 'swipe';
    elements.languageSelect.value = 'geez';
}

function updateNavButtons() {
    if (state.currentView === 'reader' && state.settings.navMode === 'buttons') {
        elements.navPrev.classList.add('visible');
        elements.navNext.classList.add('visible');
    } else {
        elements.navPrev.classList.remove('visible');
        elements.navNext.classList.remove('visible');
    }
}

// Persistence
function loadSettings() {
    const saved = localStorage.getItem('wudaseSettings');
    if (saved) {
        state.settings = { ...state.settings, ...JSON.parse(saved) };
    }
}

function saveSettings() {
    localStorage.setItem('wudaseSettings', JSON.stringify(state.settings));
}

function applySettings() {
    document.documentElement.style.setProperty('--font-size', state.settings.fontSize + 'px');
    document.documentElement.style.setProperty('--text-color', state.settings.textColor);
}

// Input Handlers
function setupNavigation() {
    // Home Button Swipe Logic
    let startX = 0;
    const homeBtn = document.querySelector('.home-btn');

    homeBtn.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    homeBtn.addEventListener('touchend', e => {
        if (state.settings.navMode !== 'home-swipe') return;
        const diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) > 50) {
            if (diff < 0) nextPage();
            else prevPage();
        }
    }, { passive: true });
}

function setupSwipe() {
    let startX = 0;
    document.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    document.addEventListener('touchend', e => {
        if (state.settings.navMode !== 'swipe') return;
        // Ignore if touching settings or buttons
        if (e.target.closest('.settings-card') || e.target.closest('.nav-arrow-btn')) return;

        const diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) > 50) {
            if (diff < 0) nextPage();
            else prevPage();
        }
    }, { passive: true });
}

function setupKeyboard() {
    document.addEventListener('keydown', e => {
        if (state.currentView !== 'reader') return;
        if (e.key === 'ArrowRight') nextPage();
        if (e.key === 'ArrowLeft') prevPage();
    });
}

function closeTips() {
    elements.tipsModal.classList.remove('active');
    if (document.getElementById('dont-ask-checkbox').checked) {
        state.settings.dontShowTips = true;
        saveSettings();
    }
}

// Start
document.addEventListener('DOMContentLoaded', init);
