document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.querySelector('.sidebar');
    const menuToggle = document.querySelector('.menu-toggle');
    const navButtons = document.querySelectorAll('.nav-btn');
    const chapters = document.querySelectorAll('.chapter');
    const prevBtn = document.getElementById('prev-chapter');
    const nextBtn = document.getElementById('next-chapter');

    let currentIndex = 0;

    // Toggle Sidebar on Mobile
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            }
        }
    });

    // Navigation Logic
    function showChapter(index) {
        // Validate index
        if (index < 0 || index >= chapters.length) return;

        currentIndex = index;

        // Update Nav Buttons
        navButtons.forEach((btn, i) => {
            if (i === index) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Update Content
        chapters.forEach((chapter, i) => {
            if (i === index) {
                chapter.classList.add('active');
            } else {
                chapter.classList.remove('active');
            }
        });

        // Scroll to top of content
        document.querySelector('.content-area').scrollTop = 0;

        // Close sidebar on mobile after selection
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('open');
        }

        // Update Prev/Next Buttons state
        // Assuming the first 8 items are the main book content (0-7)
        // Adjust this logic if the ordering changes
        updateNavControls();
    }

    function updateNavControls() {
         // Logic to disable prev/next if at ends
         // Note: We might have non-sequential items like 'About' or 'Mezmur'
         // For now, simple index traversal
         if (prevBtn && nextBtn) {
             prevBtn.disabled = currentIndex === 0;
             nextBtn.disabled = currentIndex === chapters.length - 1;
         }
    }

    // Attach click events to nav buttons
    navButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            showChapter(index);
        });
    });

    // Prev/Next Button Events
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) showChapter(currentIndex - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentIndex < chapters.length - 1) showChapter(currentIndex + 1);
        });
    }

    // Initialize first view
    showChapter(0);

    // Swipe Support
    let touchStartX = 0;
    let touchEndX = 0;
    const contentArea = document.querySelector('.content-area');

    contentArea.addEventListener('touchstart', e => {
        touchStartX = e.changedTouches[0].screenX;
    }, {passive: true});

    contentArea.addEventListener('touchend', e => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    }, {passive: true});

    function handleSwipe() {
        const threshold = 50; // Minimum distance for a swipe
        const swipeDistance = touchEndX - touchStartX;

        if (Math.abs(swipeDistance) > threshold) {
            if (swipeDistance < 0) {
                // Swipe Left -> Next Chapter
                if (currentIndex < chapters.length - 1) {
                    showChapter(currentIndex + 1);
                }
            } else {
                // Swipe Right -> Previous Chapter
                if (currentIndex > 0) {
                    showChapter(currentIndex - 1);
                }
            }
        }
    }
});
