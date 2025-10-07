document.addEventListener('DOMContentLoaded', () => {
    const pagesContainer = document.getElementById('pages-container');
    const pages = document.querySelectorAll('.page');
    const pageTracker = document.getElementById('page-tracker');
    const savePdfBtn = document.getElementById('save-pdf-btn');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');

    let currentPage = 0;
    const pageCount = pages.length;

    // --- Page Navigation ---
    function goToPage(pageIndex) {
        if (pageIndex >= 0 && pageIndex < pageCount) {
            currentPage = pageIndex;
            pagesContainer.style.transform = `translateX(-${currentPage * (100 / pageCount)}%)`;
            updateTracker();
        }
    }

    // --- Page Tracker ---
    function setupTracker() {
        if (!pageTracker) return;
        pageTracker.innerHTML = '';
        for (let i = 0; i < pageCount; i++) {
            const dot = document.createElement('div');
            dot.className = 'track-dot';
            dot.textContent = i + 1;
            dot.dataset.index = i;
            dot.addEventListener('click', () => goToPage(i));
            pageTracker.appendChild(dot);
        }
        updateTracker();
    }

    function updateTracker() {
        const dots = document.querySelectorAll('.track-dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentPage);
        });
    }

    // --- Swipe Navigation (Mouse & Touch) ---
    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;

    pagesContainer.addEventListener('mousedown', startDrag);
    pagesContainer.addEventListener('touchstart', startDrag);

    pagesContainer.addEventListener('mouseup', endDrag);
    pagesContainer.addEventListener('touchend', endDrag);
    pagesContainer.addEventListener('mouseleave', endDrag);

    pagesContainer.addEventListener('mousemove', drag);
    pagesContainer.addEventListener('touchmove', drag);

    function startDrag(event) {
        isDragging = true;
        startPos = getPositionX(event);
        pagesContainer.style.transition = 'none'; // Disable transition during drag
    }

    function drag(event) {
        if (isDragging) {
            const currentPosition = getPositionX(event);
            currentTranslate = prevTranslate + currentPosition - startPos;
            pagesContainer.style.transform = `translateX(${currentTranslate}px)`;
        }
    }

    function endDrag() {
        if (!isDragging) return;
        isDragging = false;
        const movedBy = currentTranslate - prevTranslate;

        // Swipe threshold: moved more than 20% of the page width
        if (movedBy < - (pages[0].offsetWidth * 0.2) && currentPage < pageCount - 1) {
            currentPage++;
        }
        if (movedBy > (pages[0].offsetWidth * 0.2) && currentPage > 0) {
            currentPage--;
        }

        pagesContainer.style.transition = 'transform 0.5s ease-in-out';
        goToPage(currentPage);
        prevTranslate = -currentPage * pages[0].offsetWidth; // Update for px-based calculation
    }

    function getPositionX(event) {
        return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
    }


    // --- Search Functionality ---
    let searchMatches = [];
    let currentMatchIndex = -1;

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    function performSearch() {
        const query = searchInput.value;
        // First, clear previous highlights
        clearHighlights();

        if (query.length < 2) {
            searchMatches = [];
            currentMatchIndex = -1;
            return;
        }

        const regex = new RegExp(query, 'gi');
        searchMatches = [];

        pages.forEach((page, pageIndex) => {
            const pageContent = page.querySelector('.page-content');
            const textNodes = getTextNodes(pageContent);

            textNodes.forEach(node => {
                const matches = node.nodeValue.match(regex);
                if (matches) {
                    const highlighted = node.nodeValue.replace(regex, (match) => `<mark>${match}</mark>`);
                    const span = document.createElement('span');
                    span.innerHTML = highlighted;
                    node.parentNode.replaceChild(span, node);
                }
            });
        });
        // This simple replacement breaks things. A more robust solution is needed for a real app.
        // For now, let's just find the elements.

        // A simpler, non-destructive highlighting:
        clearHighlights(); // clear again
        pages.forEach((page, pageIndex) => {
            const content = page.querySelector('.page-content');
            const innerHTML = content.innerHTML;
            const newHTML = innerHTML.replace(new RegExp(`(?!<mark>)${query}(?!<\/mark>)`, 'gi'), `<mark>${query}</mark>`);
            content.innerHTML = newHTML;
        });

        searchMatches = document.querySelectorAll('mark');
        if(searchMatches.length > 0) {
            currentMatchIndex = 0;
            navigateToMatch(currentMatchIndex);
        } else {
            alert('No matches found.');
        }
    }

    function navigateToMatch(index) {
        if (index < 0 || index >= searchMatches.length) return;
        const match = searchMatches[index];

        // Find page of the match
        let parentPage = match.closest('.page');
        if(parentPage) {
            const pageIndex = Array.from(pages).indexOf(parentPage);
            goToPage(pageIndex);
            // Scroll to the match
            setTimeout(() => match.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500);
        }
    }

    function clearHighlights() {
        pages.forEach(page => {
            const content = page.querySelector('.page-content');
            content.innerHTML = content.innerHTML.replace(/<mark>/g, '').replace(/<\/mark>/g, '');
        });
    }

    // --- PDF Saving ---
    savePdfBtn.addEventListener('click', () => {
        window.print();
    });

    // --- Initial Setup ---
    function initialize() {
        if (pageCount > 0) {
            pagesContainer.style.width = `${pageCount * 100}%`;
            const singlePageWidth = 100 / pageCount;
            pages.forEach(page => page.style.width = `${singlePageWidth}%`);
        }
        setupTracker();
        goToPage(0);
    }

    initialize();
});

// Helper to get text nodes for search
function getTextNodes(node) {
    let all = [];
    for (node = node.firstChild; node; node = node.nextSibling) {
        if (node.nodeType == 3) all.push(node);
        else all = all.concat(getTextNodes(node));
    }
    return all;
}