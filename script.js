const API_KEY = '5f657e2eb528486e989f6e53d51da646';
const BASE_URL = 'https://newsapi.org/v2';

let currentCategory = 'general';
let currentSearchTerm = '';

const newsContainer = document.getElementById('news-container');
const loader = document.getElementById('loader');
const categoryButtons = document.querySelectorAll('.cat-btn');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
        categoryButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        currentCategory = button.dataset.category;
        currentSearchTerm = '';
        searchInput.value = '';
        fetchNews();
    });
});

searchBtn.addEventListener('click', () => {
    currentSearchTerm = searchInput.value.trim();
    if (currentSearchTerm) {
        categoryButtons.forEach(btn => btn.classList.remove('active'));
        fetchNews();
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

async function fetchNews() {
    showLoader();
    
    try {
        let url;
        if (currentSearchTerm) {
            url = `${BASE_URL}/everything?q=${encodeURIComponent(currentSearchTerm)}&apiKey=${API_KEY}&language=en&pageSize=12`;
        } else {
            url = `${BASE_URL}/top-headlines?category=${currentCategory}&apiKey=${API_KEY}&language=en&pageSize=12`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.articles && data.articles.length > 0) {
            displayNews(data.articles);
        } else {
            showNoNews();
        }
    } catch (error) {
        console.error('Error fetching news:', error);
        showError(error.message);
    }
}

function displayNews(articles) {
    newsContainer.innerHTML = '';
    
    articles.forEach(article => {
        if (!article.title || article.title === '[Removed]') return;
        
        const newsCard = document.createElement('div');
        newsCard.className = 'news-card';
        
        const imageUrl = article.urlToImage || 'https://via.placeholder.com/300x200?text=No+Image';
        const description = article.description || 'There is no explanation for this news.';
        const sourceName = article.source.name || 'Anonymous source';
        const publishedAt = new Date(article.publishedAt).toLocaleDateString('en-US');
        
        newsCard.innerHTML = `
            <img src="${imageUrl}" alt="${article.title}" class="news-image" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
            <div class="news-content">
                <h3 class="news-title">
                    <a href="${article.url}" target="_blank">${article.title}</a>
                </h3>
                <p class="news-description">${description.substring(0, 120)}${description.length > 120 ? '...' : ''}</p>
                <div class="news-meta">
                    <span class="source-name">${sourceName}</span>
                    <span class="publish-date">${publishedAt}</span>
                </div>
                <a href="${article.url}" target="_blank" class="read-more">Read More</a>
            </div>
        `;
        
        newsContainer.appendChild(newsCard);
    });
}

function showLoader() {
    newsContainer.innerHTML = '<div class="loader"><i class="fas fa-spinner fa-spin"></i> Loading News...</div>';
}

function showError(message) {
    newsContainer.innerHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-circle"></i>
            Error retrieving news: ${message}
        </div>
    `;
}

// نمایش پیام بدون خبر
function showNoNews() {
    newsContainer.innerHTML = `
        <div class="error-message">
            <i class="fas fa-info-circle"></i>
            No news found..
        </div>
    `;
}

fetchNews();