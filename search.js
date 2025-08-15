// search.js

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.querySelector('.search-bar input');
    const searchButton = document.querySelector('.search-bar button');
    const featuredProductsSection = document.getElementById('featured-products');
    const newArrivalsSection = document.getElementById('new-arrivals');
    const allProductCards = Array.from(document.querySelectorAll('.product-card'));
    const mainContent = document.querySelector('main');

    function filterProducts() {
        const searchTerm = searchInput.value.toLowerCase();

        // Remove previous search results
        const existingSearchResults = mainContent.querySelector('.search-results-section');
        if (existingSearchResults) {
            mainContent.removeChild(existingSearchResults);
        }

        if (searchTerm) {
            featuredProductsSection.style.display = 'none';
            newArrivalsSection.style.display = 'none';

            const searchResultsSection = document.createElement('div');
            searchResultsSection.className = 'mb-12 search-results-section';
            searchResultsSection.innerHTML = `
                <div class="flex justify-between items-center mb-6">
                    <h2 class="text-2xl font-bold text-gray-900">Search Results</h2>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                </div>
            `;

            const searchResultsGrid = searchResultsSection.querySelector('.grid');
            const filteredProducts = allProductCards.filter(card => {
                const productName = card.querySelector('h3').textContent.toLowerCase();
                return productName.includes(searchTerm);
            });

            if (filteredProducts.length > 0) {
                filteredProducts.forEach(card => {
                    searchResultsGrid.appendChild(card.cloneNode(true));
                });
            } else {
                searchResultsGrid.innerHTML = '<p class="text-gray-500">No products found.</p>';
            }

            mainContent.appendChild(searchResultsSection);

        } else {
            featuredProductsSection.style.display = 'block';
            newArrivalsSection.style.display = 'block';
        }
    }

    searchButton.addEventListener('click', filterProducts);
    searchInput.addEventListener('keyup', (event) => {
        if (event.key === 'Enter') {
            filterProducts();
        }
    });
});
