'use strict';

// State
const state = {
    currentPageIndex: 0,
    settings: {
        textColor: '#000000',
        fontSize: 16,
        headerColor: 'rgba(255, 0, 0, 0.85)',
        boldColor: '#ff0000',
        dontShowTips: false,
        navMode: 'swipe' // 'swipe', 'buttons', 'home-swipe'
    },
    pages: [
        { id: 'tselote-haymanot', title: 'ጸሎተ ሃይማኖት' },
        { id: 'sony', title: 'ውዳሴ ማርያም ዘሰኑይ' },
        { id: 'selus', title: 'ውዳሴ ማርያም ዘሰሉስ' },
        { id: 'rebue', title: 'ውዳሴ ማርያም ዘረቡዕ' },
        { id: 'hamus', title: 'ውዳሴ ማርያም ዘሐሙስ' },
        { id: 'arbi', title: 'ውዳሴ ማርያም ዘዓርብ' },
        { id: 'kedam', title: 'ውዳሴ ማርያም ዘቀዳሚት' },
        { id: 'senbet', title: 'ውዳሴ ማርያም ዘሰንበት' },
        { id: 'about', title: 'About' },
        { id: 'mezmur', title: 'Mezmur' }
    ]
};

// DOM Elements
const homeView = document.getElementById('home-view');
const readerView = document.getElementById('reader-view');
const settingsView = document.getElementById('settings-view');
const headerTitle = document.getElementById('header-title');
const contentContainer = document.getElementById('content-container');
const tipsModal = document.getElementById('tips-modal');
const navPrevBtn = document.getElementById('nav-prev');
const navNextBtn = document.getElementById('nav-next');
const navModeSelect = document.getElementById('nav-mode-select');
const homeBtn = document.querySelector('.home-btn');

// Initialization
function init() {
    loadSettings();
    applySettings();
    applyNavMode(); // Apply initial nav mode
    renderHomeButtons();

    // Check for first launch
    if (!state.settings.dontShowTips) {
        setTimeout(() => {
            tipsModal.classList.add('show');
        }, 1000);
    }

    // Event Listeners
    setupSwipe();
    setupKeyboardNav();
    setupHomeSwipe();
}

// Settings Management
function loadSettings() {
    const saved = localStorage.getItem('wudaseSettings');
    if (saved) {
        state.settings = { ...state.settings, ...JSON.parse(saved) };
    }
}

function saveSettings() {
    localStorage.setItem('wudaseSettings', JSON.stringify(state.settings));
    applySettings();
}

function applySettings() {
    const r = document.documentElement;
    r.style.setProperty('--text-color', state.settings.textColor);
    r.style.setProperty('--font-size', state.settings.fontSize + 'px');
    r.style.setProperty('--header-bg', state.settings.headerColor);
    r.style.setProperty('--bold-text', state.settings.boldColor);

    // Update select value
    if (navModeSelect) navModeSelect.value = state.settings.navMode || 'swipe';
}

function resetSettings() {
    state.settings = {
        textColor: '#000000',
        fontSize: 16,
        headerColor: 'rgba(255, 0, 0, 0.85)',
        boldColor: '#ff0000',
        dontShowTips: false,
        navMode: 'swipe'
    };
    saveSettings();
    // Update UI controls
    document.getElementById('font-size-input').value = 16;
    if (navModeSelect) navModeSelect.value = 'swipe';
    applyNavMode();
    // Reset color selections visually (simplified)
}

// Navigation
function renderHomeButtons() {
    const grid = document.querySelector('.grid-container');
    grid.innerHTML = '';
    state.pages.forEach((page, index) => {
        const btn = document.createElement('div');
        btn.className = 'nav-btn';
        btn.textContent = page.title;
        btn.onclick = () => openPage(index);
        grid.appendChild(btn);
    });
}

function openPage(index) {
    state.currentPageIndex = index;
    updateHeader();

    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    // Show selected page
    const pageId = state.pages[index].id;
    const pageEl = document.getElementById(pageId);
    if (pageEl) {
        pageEl.classList.add('active');
        // Reset scroll
        contentContainer.scrollTop = 0;
    }

    // Switch View
    homeView.classList.remove('active');
    readerView.classList.add('active');

    // Show/Hide nav buttons based on mode
    updateNavButtonsVisibility();
}

function goHome() {
    readerView.classList.remove('active');
    settingsView.classList.remove('active');
    homeView.classList.add('active');
    headerTitle.textContent = 'Wudase Mariam';

    // Always hide nav buttons on home
    navPrevBtn.style.display = 'none';
    navNextBtn.style.display = 'none';
}

function openSettings() {
    settingsView.classList.add('active');
}

function closeSettings() {
    settingsView.classList.remove('active');
}

function updateHeader() {
    headerTitle.textContent = state.pages[state.currentPageIndex].title;
}

// Swipe Logic
function setupSwipe() {
    let touchStartX = 0;
    let touchEndX = 0;
    const minSwipeDistance = 50;

    contentContainer.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    contentContainer.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        // Only allow screen swipe if mode is 'swipe'
        if (state.settings.navMode !== 'swipe') return;

        const distance = touchEndX - touchStartX;

        if (Math.abs(distance) < minSwipeDistance) return;

        if (distance < 0) {
            // Swipe Left -> Next Page
            nextPage();
        } else {
            // Swipe Right -> Previous Page
            prevPage();
        }
    }
}

// Keyboard Navigation
function setupKeyboardNav() {
    document.addEventListener('keydown', (e) => {
        // Only navigate if reader view is active
        if (!readerView.classList.contains('active')) return;

        if (e.key === 'ArrowRight') {
            nextPage();
        } else if (e.key === 'ArrowLeft') {
            prevPage();
        }
    });
}

// Home Button Swipe
function setupHomeSwipe() {
    let startX = 0;
    let endX = 0;
    const minDistance = 30;

    homeBtn.addEventListener('touchstart', e => {
        startX = e.changedTouches[0].screenX;
    }, { passive: true });

    homeBtn.addEventListener('touchend', e => {
        endX = e.changedTouches[0].screenX;
        handleHomeSwipe();
    }, { passive: true });

    function handleHomeSwipe() {
        if (state.settings.navMode !== 'home-swipe') return;

        const distance = endX - startX;
        if (Math.abs(distance) < minDistance) return;

        if (distance < 0) {
            nextPage();
        } else {
            prevPage();
        }
    }
}

function nextPage() {
    if (state.currentPageIndex < state.pages.length - 1) {
        animatePageChange('next');
    }
}

function prevPage() {
    if (state.currentPageIndex > 0) {
        animatePageChange('prev');
    }
}

function animatePageChange(direction) {
    const currentId = state.pages[state.currentPageIndex].id;
    const currentEl = document.getElementById(currentId);

    const newIndex = direction === 'next' ? state.currentPageIndex + 1 : state.currentPageIndex - 1;
    const newId = state.pages[newIndex].id;
    const newEl = document.getElementById(newId);

    if (!newEl) return;

    // Animation classes
    const exitClass = direction === 'next' ? 'slide-left-exit' : 'slide-right-exit';
    const enterClass = direction === 'next' ? 'slide-left-enter' : 'slide-right-enter';

    currentEl.classList.add(exitClass);
    newEl.classList.add(enterClass);
    newEl.classList.add('active');

    setTimeout(() => {
        currentEl.classList.remove('active', exitClass);
        newEl.classList.remove(enterClass);
        state.currentPageIndex = newIndex;
        updateHeader();
        contentContainer.scrollTop = 0;
    }, 300);
}

// Tips Modal
function closeTips() {
    const checkbox = document.getElementById('dont-ask-checkbox');
    if (checkbox.checked) {
        state.settings.dontShowTips = true;
        saveSettings();
    }
    tipsModal.classList.remove('show');
}

// Settings UI Handlers
function setTextColor(color) {
    state.settings.textColor = color;
    saveSettings();
}

function setFontSize(size) {
    state.settings.fontSize = size;
    saveSettings();
}

function setNavMode(mode) {
    state.settings.navMode = mode;
    saveSettings();
    applyNavMode();
}

function applyNavMode() {
    updateNavButtonsVisibility();
    // Logic for enabling/disabling swipe listeners is handled inside the handlers themselves
    // by checking state.settings.navMode
}

function updateNavButtonsVisibility() {
    if (readerView.classList.contains('active') && state.settings.navMode === 'buttons') {
        navPrevBtn.style.display = 'flex';
        navNextBtn.style.display = 'flex';
    } else {
        navPrevBtn.style.display = 'none';
        navNextBtn.style.display = 'none';
    }
}

window.addEventListener('DOMContentLoaded', init);
