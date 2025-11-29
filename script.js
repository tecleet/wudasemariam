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
        // Apply Language (Placeholder logic - primarily UI labels if we had them)
        languageSelect.value = state.settings.language;
        // In a real app with translations, we would swap content here.
        // For now, we keep the content as is.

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
        if (state.settings.swipeEnabled) {
            bottomNav.classList.add('hidden'); // User wants swipe, hide buttons? Or maybe user wants BOTH?
            // "option for next previous button vs swipe .swipe is the default"
            // Usually means exclusive or preference. I will hide buttons if swipe is preferred to declutter.
            // Wait, "swipe is the default" implies it's ON. Buttons can be optional.
            // Let's interpret the toggle as "Show Buttons" vs "Swipe Only".
            // Actually, usually accessibility requires buttons. Let's make the toggle "Enable Buttons".
            // If the toggle is checked (Swipe), maybe buttons are hidden?
            // Re-reading: "option for next previous button vs swipe" -> Toggle between them.
            // If checked (Swipe), buttons hidden. If unchecked (Buttons), buttons shown.
        } else {
            bottomNav.classList.remove('hidden');
        }

        // Correct logic based on switch UI:
        // Text says "Buttons" [Switch] "Swipe"
        // If checked -> Swipe is Active (Buttons Hidden)
        // If unchecked -> Buttons Active (Swipe logic disabled?)

        if (navMethodToggle.checked) {
             // Swipe Mode
             bottomNav.classList.add('hidden');
        } else {
             // Button Mode
             bottomNav.classList.remove('hidden');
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

        // Show correct chapter
        chapters.forEach((ch, i) => {
            if (i === index) ch.classList.add('active');
            else ch.classList.remove('active');
        });

        // Scroll top
        readingView.scrollTop = 0;
    };

    function goHome() {
        state.currentView = 'navigator';
        readingView.classList.remove('active');
        navigatorView.classList.add('active');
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

        // Time Threshold (ignore slow drags tracking as reads)
        // Adjust as needed. > 500ms might be a scroll/read action.
        // Actually, for page swipe, quick is better.

        const duration = timeNow - touchEndTime;

        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;

        // "Smart" logic: horizontal distance must be significant AND greater than vertical distance
        // This prevents scrolling from triggering a swipe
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
    // Default view is Navigator (defined in HTML structure active class, but ensured here)
    if (state.currentView === 'navigator') {
        navigatorView.classList.add('active');
        readingView.classList.remove('active');
    }
});
