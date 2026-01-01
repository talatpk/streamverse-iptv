/**
 * StreamVerse IPTV Player
 * A premium IPTV streaming application
 */

// ============================================
// Configuration & State
// ============================================

const API_BASE = 'https://iptv-org.github.io/api';
const ENDPOINTS = {
    channels: `${API_BASE}/channels.json`,
    streams: `${API_BASE}/streams.json`,
    countries: `${API_BASE}/countries.json`,
    categories: `${API_BASE}/categories.json`,
    languages: `${API_BASE}/languages.json`,
    logos: `${API_BASE}/logos.json`,
    guides: `${API_BASE}/guides.json`,
    regions: `${API_BASE}/regions.json`
};

const state = {
    // Data
    channels: [],
    streams: [],
    countries: [],
    categories: [],
    languages: [],
    logos: [],

    // UI State
    currentTab: 'countries',
    currentFilter: null,
    searchQuery: '',
    viewMode: 'grid',
    sortBy: 'name',

    // Pagination
    page: 1,
    perPage: 30,

    // Favorites
    favorites: JSON.parse(localStorage.getItem('streamverse_favorites') || '[]'),

    // Current playing
    currentChannel: null,
    hls: null
};

// Category icons mapping
const categoryIcons = {
    animation: 'fa-wand-magic-sparkles',
    auto: 'fa-car',
    business: 'fa-briefcase',
    classic: 'fa-film',
    comedy: 'fa-face-laugh-squint',
    cooking: 'fa-utensils',
    culture: 'fa-masks-theater',
    documentary: 'fa-video',
    education: 'fa-graduation-cap',
    entertainment: 'fa-star',
    family: 'fa-people-roof',
    general: 'fa-tv',
    kids: 'fa-child',
    legislative: 'fa-landmark',
    lifestyle: 'fa-heart',
    movies: 'fa-clapperboard',
    music: 'fa-music',
    news: 'fa-newspaper',
    outdoor: 'fa-mountain-sun',
    relax: 'fa-spa',
    religious: 'fa-place-of-worship',
    science: 'fa-flask',
    series: 'fa-rectangle-list',
    shop: 'fa-cart-shopping',
    sports: 'fa-futbol',
    travel: 'fa-plane',
    weather: 'fa-cloud-sun',
    xxx: 'fa-ban'
};

// ============================================
// DOM Elements
// ============================================

const elements = {
    loader: document.getElementById('loader'),
    progressBar: document.getElementById('progressBar'),
    app: document.getElementById('app'),
    searchInput: document.getElementById('searchInput'),
    searchClear: document.getElementById('searchClear'),
    totalChannels: document.getElementById('totalChannels'),
    totalCountries: document.getElementById('totalCountries'),
    favoritesBtn: document.getElementById('favoritesBtn'),
    favoritesCount: document.getElementById('favoritesCount'),
    navTabs: document.querySelectorAll('.nav-tab'),
    sidebarTitle: document.getElementById('sidebarTitle'),
    sidebarContent: document.getElementById('sidebarContent'),
    filterSearch: document.getElementById('filterSearch'),
    channelsTitle: document.getElementById('channelsTitle'),
    channelsSubtitle: document.getElementById('channelsSubtitle'),
    channelsGrid: document.getElementById('channelsGrid'),
    viewBtns: document.querySelectorAll('.view-btn'),
    sortSelect: document.getElementById('sortSelect'),
    loadMoreContainer: document.getElementById('loadMoreContainer'),
    loadMoreBtn: document.getElementById('loadMoreBtn'),
    noResults: document.getElementById('noResults'),
    playerModal: document.getElementById('playerModal'),
    playerBackdrop: document.getElementById('playerBackdrop'),
    playerLogo: document.getElementById('playerLogo'),
    playerTitle: document.getElementById('playerTitle'),
    playerMeta: document.getElementById('playerMeta'),
    playerFavorite: document.getElementById('playerFavorite'),
    playerShare: document.getElementById('playerShare'),
    playerClose: document.getElementById('playerClose'),
    videoPlayer: document.getElementById('videoPlayer'),
    playerLoading: document.getElementById('playerLoading'),
    playerError: document.getElementById('playerError'),
    playerQuality: document.getElementById('playerQuality'),
    retryBtn: document.getElementById('retryBtn'),
    toastContainer: document.getElementById('toastContainer')
};

// ============================================
// Initialization
// ============================================

async function init() {
    try {
        await loadAllData();
        setupEventListeners();
        renderUI();
        hideLoader();
    } catch (error) {
        console.error('Initialization error:', error);
        showToast('error', 'Error', 'Failed to load data. Please refresh the page.');
    }
}

async function loadAllData() {
    const updateProgress = (percent) => {
        elements.progressBar.style.width = `${percent}%`;
    };

    try {
        updateProgress(10);

        // Fetch all data in parallel
        const [channelsRes, streamsRes, countriesRes, categoriesRes, languagesRes, logosRes] = await Promise.all([
            fetch(ENDPOINTS.channels),
            fetch(ENDPOINTS.streams),
            fetch(ENDPOINTS.countries),
            fetch(ENDPOINTS.categories),
            fetch(ENDPOINTS.languages),
            fetch(ENDPOINTS.logos)
        ]);

        updateProgress(50);

        const [channels, streams, countries, categories, languages, logos] = await Promise.all([
            channelsRes.json(),
            streamsRes.json(),
            countriesRes.json(),
            categoriesRes.json(),
            languagesRes.json(),
            logosRes.json()
        ]);

        updateProgress(80);

        // Process and store data
        state.channels = channels.filter(ch => !ch.is_nsfw);
        state.streams = streams;
        state.countries = countries;
        state.categories = categories;
        state.languages = languages;
        state.logos = logos;

        // Create lookup maps for better performance
        state.streamsMap = new Map();
        streams.forEach(stream => {
            const key = stream.channel;
            if (!state.streamsMap.has(key)) {
                state.streamsMap.set(key, []);
            }
            state.streamsMap.get(key).push(stream);
        });

        state.logosMap = new Map();
        logos.forEach(logo => {
            const key = logo.channel;
            if (!state.logosMap.has(key)) {
                state.logosMap.set(key, logo);
            }
        });

        // Count channels per country
        state.channelsPerCountry = new Map();
        state.channels.forEach(ch => {
            const country = ch.country;
            state.channelsPerCountry.set(country, (state.channelsPerCountry.get(country) || 0) + 1);
        });

        // Count channels per category
        state.channelsPerCategory = new Map();
        state.channels.forEach(ch => {
            (ch.categories || []).forEach(cat => {
                state.channelsPerCategory.set(cat, (state.channelsPerCategory.get(cat) || 0) + 1);
            });
        });

        updateProgress(100);

    } catch (error) {
        throw new Error('Failed to fetch data from API');
    }
}

function hideLoader() {
    setTimeout(() => {
        elements.loader.classList.add('hidden');
        elements.app.classList.remove('hidden');
    }, 500);
}

// ============================================
// Event Listeners
// ============================================

function setupEventListeners() {
    // Search
    elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
    elements.searchClear.addEventListener('click', clearSearch);

    // Navigation tabs
    elements.navTabs.forEach(tab => {
        tab.addEventListener('click', () => handleTabChange(tab.dataset.tab));
    });

    // Filter search
    elements.filterSearch.addEventListener('input', debounce(handleFilterSearch, 200));

    // View toggle
    elements.viewBtns.forEach(btn => {
        btn.addEventListener('click', () => handleViewChange(btn.dataset.view));
    });

    // Sort
    elements.sortSelect.addEventListener('change', handleSortChange);

    // Load more
    elements.loadMoreBtn.addEventListener('click', loadMoreChannels);

    // Favorites button
    elements.favoritesBtn.addEventListener('click', () => handleTabChange('favorites'));

    // Player events
    elements.playerBackdrop.addEventListener('click', closePlayer);
    elements.playerClose.addEventListener('click', closePlayer);
    elements.playerFavorite.addEventListener('click', toggleCurrentChannelFavorite);
    elements.playerShare.addEventListener('click', shareCurrentChannel);
    elements.retryBtn.addEventListener('click', retryStream);

    // Video player events
    elements.videoPlayer.addEventListener('loadeddata', handleVideoLoaded);
    elements.videoPlayer.addEventListener('error', handleVideoError);
    elements.videoPlayer.addEventListener('waiting', () => elements.playerLoading.classList.remove('hidden'));
    elements.videoPlayer.addEventListener('playing', () => elements.playerLoading.classList.add('hidden'));

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyPress);
}

// ============================================
// Tab & Navigation
// ============================================

function handleTabChange(tab) {
    state.currentTab = tab;
    state.currentFilter = null;
    state.page = 1;

    // Update active tab
    elements.navTabs.forEach(t => {
        t.classList.toggle('active', t.dataset.tab === tab);
    });

    // Update sidebar
    renderSidebar();

    // Update channels
    renderChannels();
}

// ============================================
// Sidebar Rendering
// ============================================

function renderSidebar() {
    const tab = state.currentTab;
    let title = '';
    let items = [];

    switch (tab) {
        case 'countries':
            title = '<i class="fas fa-globe-americas"></i> Countries';
            items = state.countries
                .filter(c => state.channelsPerCountry.get(c.code))
                .map(c => ({
                    id: c.code,
                    name: c.name,
                    icon: c.flag,
                    count: state.channelsPerCountry.get(c.code) || 0
                }))
                .sort((a, b) => b.count - a.count);
            break;

        case 'categories':
            title = '<i class="fas fa-layer-group"></i> Categories';
            items = state.categories
                .filter(c => state.channelsPerCategory.get(c.id))
                .map(c => ({
                    id: c.id,
                    name: c.name,
                    icon: categoryIcons[c.id] || 'fa-tv',
                    count: state.channelsPerCategory.get(c.id) || 0,
                    isIcon: true
                }))
                .sort((a, b) => b.count - a.count);
            break;

        case 'languages':
            title = '<i class="fas fa-language"></i> Languages';
            // Count channels per language (based on country's primary language would be complex, so we skip for now)
            items = state.languages
                .slice(0, 50) // Limit to most common
                .map(l => ({
                    id: l.code,
                    name: l.name,
                    icon: 'fa-language',
                    count: '',
                    isIcon: true
                }));
            break;

        case 'all':
        case 'favorites':
            // No sidebar for these
            elements.sidebarTitle.innerHTML = tab === 'favorites'
                ? '<i class="fas fa-heart"></i> Your Favorites'
                : '<i class="fas fa-th-large"></i> All Channels';
            elements.sidebarContent.innerHTML = `
                <div style="padding: 20px; text-align: center; color: var(--text-secondary);">
                    <i class="fas ${tab === 'favorites' ? 'fa-heart' : 'fa-broadcast-tower'}" style="font-size: 2rem; margin-bottom: 10px; opacity: 0.5;"></i>
                    <p>${tab === 'favorites' ? 'Your favorite channels appear here' : 'Browse all available channels'}</p>
                </div>
            `;
            return;
    }

    elements.sidebarTitle.innerHTML = title;
    renderFilterItems(items);
}

function renderFilterItems(items) {
    const filterQuery = elements.filterSearch.value.toLowerCase();
    const filtered = items.filter(item =>
        item.name.toLowerCase().includes(filterQuery)
    );

    if (filtered.length === 0) {
        elements.sidebarContent.innerHTML = `
            <div style="padding: 30px; text-align: center; color: var(--text-muted);">
                No results found
            </div>
        `;
        return;
    }

    elements.sidebarContent.innerHTML = filtered.map(item => `
        <button class="filter-item ${state.currentFilter === item.id ? 'active' : ''}" 
                data-id="${item.id}">
            ${item.isIcon
            ? `<div class="icon"><i class="fas ${item.icon}"></i></div>`
            : `<span class="flag">${item.icon}</span>`}
            <span class="name">${item.name}</span>
            ${item.count ? `<span class="count">${formatNumber(item.count)}</span>` : ''}
        </button>
    `).join('');

    // Add click handlers
    elements.sidebarContent.querySelectorAll('.filter-item').forEach(btn => {
        btn.addEventListener('click', () => handleFilterSelect(btn.dataset.id));
    });
}

function handleFilterSelect(filterId) {
    state.currentFilter = state.currentFilter === filterId ? null : filterId;
    state.page = 1;

    // Update active state
    elements.sidebarContent.querySelectorAll('.filter-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.id === state.currentFilter);
    });

    renderChannels();
}

function handleFilterSearch() {
    renderSidebar();
}

// ============================================
// Channels Rendering
// ============================================

function renderChannels() {
    const channels = getFilteredChannels();

    // Update header
    updateChannelsHeader(channels.length);

    // Check if no results
    if (channels.length === 0) {
        elements.channelsGrid.innerHTML = '';
        elements.noResults.classList.remove('hidden');
        elements.loadMoreContainer.classList.add('hidden');
        return;
    }

    elements.noResults.classList.add('hidden');

    // Get paginated channels
    const start = 0;
    const end = state.page * state.perPage;
    const paginatedChannels = channels.slice(start, end);

    // Render channel cards
    elements.channelsGrid.innerHTML = paginatedChannels.map(channel =>
        createChannelCard(channel)
    ).join('');

    // Update view mode
    elements.channelsGrid.classList.toggle('list-view', state.viewMode === 'list');

    // Add click handlers
    elements.channelsGrid.querySelectorAll('.channel-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.channel-action-btn')) {
                const channelId = card.dataset.channelId;
                playChannel(channelId);
            }
        });
    });

    // Add action button handlers
    elements.channelsGrid.querySelectorAll('.play-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            playChannel(btn.dataset.channelId);
        });
    });

    elements.channelsGrid.querySelectorAll('.favorite-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(btn.dataset.channelId);
        });
    });

    // Show/hide load more
    if (channels.length > end) {
        elements.loadMoreContainer.classList.remove('hidden');
    } else {
        elements.loadMoreContainer.classList.add('hidden');
    }
}

function getFilteredChannels() {
    let channels = [...state.channels];

    // Filter by tab
    switch (state.currentTab) {
        case 'countries':
            if (state.currentFilter) {
                channels = channels.filter(ch => ch.country === state.currentFilter);
            }
            break;

        case 'categories':
            if (state.currentFilter) {
                channels = channels.filter(ch =>
                    ch.categories && ch.categories.includes(state.currentFilter)
                );
            }
            break;

        case 'languages':
            // Would need to match channel language or country language
            break;

        case 'favorites':
            channels = channels.filter(ch => state.favorites.includes(ch.id));
            break;
    }

    // Filter only channels with streams
    channels = channels.filter(ch => state.streamsMap.has(ch.id));

    // Apply search query
    if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase();
        channels = channels.filter(ch =>
            ch.name.toLowerCase().includes(query) ||
            (ch.alt_names && ch.alt_names.some(n => n.toLowerCase().includes(query))) ||
            ch.country.toLowerCase().includes(query)
        );
    }

    // Sort channels
    switch (state.sortBy) {
        case 'name':
            channels.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'country':
            channels.sort((a, b) => a.country.localeCompare(b.country));
            break;
        case 'category':
            channels.sort((a, b) => {
                const catA = (a.categories || [])[0] || '';
                const catB = (b.categories || [])[0] || '';
                return catA.localeCompare(catB);
            });
            break;
    }

    return channels;
}

function createChannelCard(channel) {
    const logo = state.logosMap.get(channel.id);
    const country = state.countries.find(c => c.code === channel.country);
    const streams = state.streamsMap.get(channel.id) || [];
    const isFavorite = state.favorites.includes(channel.id);
    const quality = streams[0]?.quality || '';

    return `
        <div class="channel-card" data-channel-id="${channel.id}">
            <div class="channel-card-inner">
                <div class="channel-logo-container">
                    ${logo
            ? `<img src="${logo.url}" alt="${channel.name}" class="channel-logo" loading="lazy" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-tv channel-logo-placeholder\\'></i>'">`
            : `<i class="fas fa-tv channel-logo-placeholder"></i>`
        }
                </div>
                <div class="channel-info">
                    <h3 class="channel-name" title="${channel.name}">${channel.name}</h3>
                    <div class="channel-meta">
                        ${country ? `<span class="channel-tag"><span>${country.flag}</span> ${country.name}</span>` : ''}
                        ${channel.categories && channel.categories[0]
            ? `<span class="channel-tag"><i class="fas ${categoryIcons[channel.categories[0]] || 'fa-tv'}"></i> ${capitalizeFirst(channel.categories[0])}</span>`
            : ''}
                        ${quality ? `<span class="channel-tag"><i class="fas fa-signal"></i> ${quality}</span>` : ''}
                    </div>
                    <div class="channel-actions">
                        <button class="channel-action-btn play-btn" data-channel-id="${channel.id}">
                            <i class="fas fa-play"></i> Play
                        </button>
                        <button class="channel-action-btn favorite-btn ${isFavorite ? 'active' : ''}" data-channel-id="${channel.id}">
                            <i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function updateChannelsHeader(count) {
    let title = 'All Channels';
    let subtitle = 'Browse all available channels';

    if (state.currentTab === 'countries' && state.currentFilter) {
        const country = state.countries.find(c => c.code === state.currentFilter);
        title = country ? `${country.flag} ${country.name}` : state.currentFilter;
        subtitle = `${formatNumber(count)} channels available`;
    } else if (state.currentTab === 'categories' && state.currentFilter) {
        const category = state.categories.find(c => c.id === state.currentFilter);
        title = category ? capitalizeFirst(category.name) : state.currentFilter;
        subtitle = `${formatNumber(count)} channels in this category`;
    } else if (state.currentTab === 'favorites') {
        title = '❤️ Favorites';
        subtitle = `${formatNumber(count)} favorite channels`;
    } else if (state.searchQuery) {
        title = 'Search Results';
        subtitle = `${formatNumber(count)} channels found for "${state.searchQuery}"`;
    } else {
        subtitle = `${formatNumber(count)} channels available`;
    }

    elements.channelsTitle.textContent = title;
    elements.channelsSubtitle.textContent = subtitle;
}

function loadMoreChannels() {
    state.page++;
    renderChannels();
}

// ============================================
// Search
// ============================================

function handleSearch(e) {
    state.searchQuery = e.target.value.trim();
    state.page = 1;

    elements.searchClear.classList.toggle('hidden', !state.searchQuery);

    renderChannels();
}

function clearSearch() {
    elements.searchInput.value = '';
    state.searchQuery = '';
    state.page = 1;
    elements.searchClear.classList.add('hidden');
    renderChannels();
}

// ============================================
// View & Sort
// ============================================

function handleViewChange(view) {
    state.viewMode = view;

    elements.viewBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === view);
    });

    elements.channelsGrid.classList.toggle('list-view', view === 'list');
}

function handleSortChange(e) {
    state.sortBy = e.target.value;
    state.page = 1;
    renderChannels();
}

// ============================================
// Video Player
// ============================================

function playChannel(channelId) {
    const channel = state.channels.find(ch => ch.id === channelId);
    if (!channel) return;

    const streams = state.streamsMap.get(channelId);
    if (!streams || streams.length === 0) {
        showToast('error', 'No Stream', 'No stream available for this channel');
        return;
    }

    state.currentChannel = channel;
    const stream = streams[0];
    const logo = state.logosMap.get(channelId);
    const country = state.countries.find(c => c.code === channel.country);

    // Update player UI
    elements.playerLogo.src = logo?.url || '';
    elements.playerLogo.onerror = function () {
        this.style.display = 'none';
    };
    elements.playerTitle.textContent = channel.name;
    elements.playerMeta.textContent = `${country?.name || ''} • ${capitalizeFirst(channel.categories?.[0] || 'General')}`;

    // Update favorite button
    const isFavorite = state.favorites.includes(channelId);
    elements.playerFavorite.innerHTML = `<i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>`;
    elements.playerFavorite.classList.toggle('active', isFavorite);

    // Update quality badge
    elements.playerQuality.querySelector('.quality-badge').textContent = stream.quality || 'SD';

    // Show modal
    elements.playerModal.classList.remove('hidden');
    elements.playerError.classList.add('hidden');
    elements.playerLoading.classList.remove('hidden');

    // Load stream
    loadStream(stream.url, stream.referrer, stream.user_agent);
}

function loadStream(url, referrer, userAgent) {
    // Clean up previous HLS instance
    if (state.hls) {
        state.hls.destroy();
        state.hls = null;
    }

    // Check if HLS stream
    if (url.includes('.m3u8') || url.includes('m3u')) {
        if (Hls.isSupported()) {
            state.hls = new Hls({
                enableWorker: true,
                lowLatencyMode: true,
                xhrSetup: function (xhr, url) {
                    if (referrer) {
                        xhr.setRequestHeader('Referer', referrer);
                    }
                    if (userAgent) {
                        xhr.setRequestHeader('User-Agent', userAgent);
                    }
                }
            });

            state.hls.loadSource(url);
            state.hls.attachMedia(elements.videoPlayer);

            state.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                elements.videoPlayer.play().catch(console.error);
                elements.playerLoading.classList.add('hidden');
            });

            state.hls.on(Hls.Events.ERROR, (event, data) => {
                if (data.fatal) {
                    console.error('HLS Error:', data);
                    handleVideoError();
                }
            });
        } else if (elements.videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
            // Native HLS support (Safari)
            elements.videoPlayer.src = url;
            elements.videoPlayer.play().catch(console.error);
        } else {
            handleVideoError();
        }
    } else {
        // Direct video URL
        elements.videoPlayer.src = url;
        elements.videoPlayer.play().catch(console.error);
    }
}

function handleVideoLoaded() {
    elements.playerLoading.classList.add('hidden');
}

function handleVideoError() {
    elements.playerLoading.classList.add('hidden');
    elements.playerError.classList.remove('hidden');
}

function retryStream() {
    if (state.currentChannel) {
        const streams = state.streamsMap.get(state.currentChannel.id);
        if (streams && streams.length > 0) {
            elements.playerError.classList.add('hidden');
            elements.playerLoading.classList.remove('hidden');
            loadStream(streams[0].url, streams[0].referrer, streams[0].user_agent);
        }
    }
}

function closePlayer() {
    elements.playerModal.classList.add('hidden');

    // Stop video
    elements.videoPlayer.pause();
    elements.videoPlayer.src = '';

    // Clean up HLS
    if (state.hls) {
        state.hls.destroy();
        state.hls = null;
    }

    state.currentChannel = null;
}

function toggleCurrentChannelFavorite() {
    if (state.currentChannel) {
        toggleFavorite(state.currentChannel.id);

        // Update player favorite button
        const isFavorite = state.favorites.includes(state.currentChannel.id);
        elements.playerFavorite.innerHTML = `<i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>`;
        elements.playerFavorite.classList.toggle('active', isFavorite);
    }
}

function shareCurrentChannel() {
    if (state.currentChannel) {
        const channel = state.currentChannel;
        const text = `Watch ${channel.name} on StreamVerse!`;

        if (navigator.share) {
            navigator.share({
                title: channel.name,
                text: text,
                url: window.location.href
            }).catch(console.error);
        } else {
            navigator.clipboard.writeText(text).then(() => {
                showToast('success', 'Copied!', 'Channel info copied to clipboard');
            }).catch(console.error);
        }
    }
}

// ============================================
// Favorites
// ============================================

function toggleFavorite(channelId) {
    const index = state.favorites.indexOf(channelId);

    if (index === -1) {
        state.favorites.push(channelId);
        showToast('success', 'Added to Favorites', 'Channel added to your favorites');
    } else {
        state.favorites.splice(index, 1);
        showToast('info', 'Removed from Favorites', 'Channel removed from your favorites');
    }

    // Save to localStorage
    localStorage.setItem('streamverse_favorites', JSON.stringify(state.favorites));

    // Update UI
    updateFavoritesCount();

    // Update channel card if visible
    const card = elements.channelsGrid.querySelector(`[data-channel-id="${channelId}"]`);
    if (card) {
        const btn = card.querySelector('.favorite-btn');
        const isFavorite = state.favorites.includes(channelId);
        btn.classList.toggle('active', isFavorite);
        btn.innerHTML = `<i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>`;
    }

    // Re-render if on favorites tab
    if (state.currentTab === 'favorites') {
        renderChannels();
    }
}

function updateFavoritesCount() {
    elements.favoritesCount.textContent = state.favorites.length;
    elements.favoritesBtn.classList.toggle('active', state.favorites.length > 0);
}

// ============================================
// Keyboard Shortcuts
// ============================================

function handleKeyPress(e) {
    // Close player with Escape
    if (e.key === 'Escape' && !elements.playerModal.classList.contains('hidden')) {
        closePlayer();
    }

    // Focus search with /
    if (e.key === '/' && !e.target.matches('input')) {
        e.preventDefault();
        elements.searchInput.focus();
    }

    // Space to toggle play/pause in player
    if (e.key === ' ' && !e.target.matches('input') && !elements.playerModal.classList.contains('hidden')) {
        e.preventDefault();
        if (elements.videoPlayer.paused) {
            elements.videoPlayer.play();
        } else {
            elements.videoPlayer.pause();
        }
    }
}

// ============================================
// Toast Notifications
// ============================================

function showToast(type, title, message) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: 'fa-check',
        error: 'fa-times',
        info: 'fa-info'
    };

    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas ${icons[type] || icons.info}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    elements.toastContainer.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// UI Rendering
// ============================================

function renderUI() {
    // Update stats
    const channelsWithStreams = state.channels.filter(ch => state.streamsMap.has(ch.id));
    elements.totalChannels.textContent = formatNumber(channelsWithStreams.length);
    elements.totalCountries.textContent = formatNumber(state.countries.length);

    // Update favorites count
    updateFavoritesCount();

    // Render sidebar and channels
    renderSidebar();
    renderChannels();
}

// ============================================
// Utility Functions
// ============================================

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function formatNumber(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// ============================================
// Initialize App
// ============================================

document.addEventListener('DOMContentLoaded', init);
