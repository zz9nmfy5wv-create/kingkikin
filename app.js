document.addEventListener('DOMContentLoaded', () => {
    const gameGrid = document.getElementById('game-grid');
    const catalogView = document.getElementById('catalog-view');
    const playerView = document.getElementById('player-view');
    const iframeContainer = document.getElementById('iframe-container');
    const currentGameTitle = document.getElementById('current-game-title');
    const backBtn = document.getElementById('back-btn');
    const logo = document.getElementById('logo');
    
    const searchInput = document.getElementById('search-input');
    const filterButtons = document.querySelectorAll('.filter-btn');

    let gamesData = [];
    let currentCategory = 'all';
    let searchQuery = '';

    fetch('games.json')
        .then(response => {
            if (!response.ok) throw new Error('Network response failure');
            return response.json();
        })
        .then(data => {
            gamesData = data;
            filterAndRender();
        })
        .catch(error => {
            console.error('Error loading game database:', error);
            gameGrid.innerHTML = `<p style="color:red;">Failed to load catalog.</p>`;
        });

    function filterAndRender() {
        const filtered = gamesData.filter(game => {
            const matchesCategory = currentCategory === 'all' || game.category === currentCategory;
            const matchesSearch = game.title.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
        renderCatalog(filtered);
    }

    function renderCatalog(games) {
        gameGrid.innerHTML = '';
        if (games.length === 0) {
            gameGrid.innerHTML = `<p style="color:#888; grid-column: 1/-1; text-align:center;">No games match your criteria.</p>`;
            return;
        }

        games.forEach(game => {
            const card = document.createElement('div');
            card.className = 'game-card';
            card.innerHTML = `
                <img src="${game.thumbnail}" alt="${game.title}" loading="lazy">
                <h3>${game.title}</h3>
            `;
            card.addEventListener('click', () => launchGame(game));
            gameGrid.appendChild(card);
        });
    }

    function launchGame(game) {
        catalogView.classList.add('hidden-view');
        catalogView.classList.remove('active-view');
        playerView.classList.remove('hidden-view');
        currentGameTitle.textContent = game.title;
        
        iframeContainer.innerHTML = `
            <iframe 
                src="${game.iframeUrl}" 
                allowfullscreen 
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms">
            </iframe>
        `;
    }

    function closePlayer() {
        playerView.classList.add('hidden-view');
        catalogView.classList.remove('hidden-view');
        catalogView.classList.add('active-view');
        iframeContainer.innerHTML = ''; 
    }

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        filterAndRender();
    });

    filterButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.getAttribute('data-category');
            filterAndRender();
        });
    });

    backBtn.addEventListener('click', closePlayer);
    logo.addEventListener('click', closePlayer);
});
