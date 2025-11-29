document.addEventListener('DOMContentLoaded', () => {
    // View Management
    const navigatorView = document.getElementById('navigator-view');
    const readingView = document.getElementById('reading-view');
    const chapters = document.querySelectorAll('.chapter');
    const homeBtn = document.getElementById('home-btn');
    const settingsBtn = document.getElementById('settings-btn');

    // Navigation Buttons
    const prevBtn = document.getElementById('prev-chapter');
    const nextBtn = document.getElementById('next-chapter');
    const bottomNav = document.getElementById('bottom-nav-buttons');

    // Settings Modal
    const settingsModal = document.getElementById('settings-modal');
    const closeModal = document.querySelector('.close-modal');

    // Settings Elements
    const languageSelect = document.getElementById('language-select');
    const fontBtns = document.querySelectorAll('.font-btn');
    const themeBtns = document.querySelectorAll('.theme-btn');
    const navMethodToggle = document.getElementById('nav-method-toggle');

    // State
    let state = {
        currentView: 'navigator', // 'navigator' or 'reading'
        currentIndex: 0,
        settings: {
            language: 'geez',
            font: 'sans',
            theme: 'light',
            swipeEnabled: true
        }
    };

    // Load Settings from LocalStorage
    function loadSettings() {
        const saved = localStorage.getItem('wudaseSettings');
        if (saved) {
            state.settings = { ...state.settings, ...JSON.parse(saved) };
            applySettings();
        }
    }

    function saveSettings() {
        localStorage.setItem('wudaseSettings', JSON.stringify(state.settings));
    }

    function applySettings() {
        // Apply Language
        languageSelect.value = state.settings.language;

        // Apply Font
        document.body.classList.remove('font-sans', 'font-serif');
        document.body.classList.add(`font-${state.settings.font}`);
        fontBtns.forEach(btn => {
            if (btn.dataset.font === state.settings.font) btn.classList.add('active');
            else btn.classList.remove('active');
        });

        // Apply Theme
        document.body.classList.remove('theme-light', 'theme-dark', 'theme-sepia');
        document.body.classList.add(`theme-${state.settings.theme}`);
        themeBtns.forEach(btn => {
            if (btn.dataset.theme === state.settings.theme) btn.classList.add('active');
            else btn.classList.remove('active');
        });

        // Apply Navigation Method
        navMethodToggle.checked = state.settings.swipeEnabled;
        updateNavControlsVisibility();
    }

    function updateNavControlsVisibility() {
        // Toggle Logic:
        // If Swipe Enabled (Checked) -> Hide Buttons
        // If Button Enabled (Unchecked) -> Show Buttons
        // This is applied only when in Reading View

        if (state.currentView === 'reading') {
            if (state.settings.swipeEnabled) {
                bottomNav.classList.add('hidden');
            } else {
                bottomNav.classList.remove('hidden');
            }
        }
    }

    // Navigation Logic
    window.openChapter = function(index) {
        if (index < 0 || index >= chapters.length) return;
        state.currentIndex = index;
        state.currentView = 'reading';

        // Hide Navigator, Show Reading
        navigatorView.classList.remove('active');
        readingView.classList.add('active');

        // Show Home Button
        homeBtn.style.display = 'block';

        // Show correct chapter
        chapters.forEach((ch, i) => {
            if (i === index) ch.classList.add('active');
            else ch.classList.remove('active');
        });

        // Update Nav visibility based on settings
        updateNavControlsVisibility();

        // Scroll top
        readingView.scrollTop = 0;
    };

    function goHome() {
        state.currentView = 'navigator';
        readingView.classList.remove('active');
        navigatorView.classList.add('active');

        // Hide Home Button on Home Screen
        homeBtn.style.display = 'none';
    }

    function nextChapter() {
        if (state.currentIndex < chapters.length - 1) {
            openChapter(state.currentIndex + 1);
        }
    }

    function prevChapter() {
        if (state.currentIndex > 0) {
            openChapter(state.currentIndex - 1);
        }
    }

    // Event Listeners
    homeBtn.addEventListener('click', goHome);

    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('open');
    });

    closeModal.addEventListener('click', () => {
        settingsModal.classList.remove('open');
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove('open');
        }
    });

    // Settings Change Listeners
    languageSelect.addEventListener('change', (e) => {
        state.settings.language = e.target.value;
        saveSettings();
        applySettings();
    });

    fontBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            state.settings.font = btn.dataset.font;
            saveSettings();
            applySettings();
        });
    });

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            state.settings.theme = btn.dataset.theme;
            saveSettings();
            applySettings();
        });
    });

    navMethodToggle.addEventListener('change', (e) => {
        state.settings.swipeEnabled = e.target.checked;
        saveSettings();
        applySettings();
    });

    // Button Navigation
    prevBtn.addEventListener('click', prevChapter);
    nextBtn.addEventListener('click', nextChapter);

    // Smart Swipe Logic
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndTime = 0;

    readingView.addEventListener('touchstart', e => {
        // Only track if swipe is enabled
        if (!state.settings.swipeEnabled) return;

        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
        touchEndTime = new Date().getTime();
    }, {passive: true});

    readingView.addEventListener('touchend', e => {
        if (!state.settings.swipeEnabled) return;

        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;
        const timeNow = new Date().getTime();

        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;

        // "Smart" logic: horizontal distance must be significant AND greater than vertical distance
        // This prevents scrolling from triggering a swipe
        // Threshold > 50px
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
            // It is a swipe
            if (deltaX < 0) {
                // Swipe Left -> Next
                nextChapter();
            } else {
                // Swipe Right -> Prev
                prevChapter();
            }
        }
    }, {passive: true});

    // Initialize
    loadSettings();

    // Initial View State
    if (state.currentView === 'navigator') {
        navigatorView.classList.add('active');
        readingView.classList.remove('active');
        homeBtn.style.display = 'none';
    } else {
        openChapter(state.currentIndex);
    }
});
