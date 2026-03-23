// Anson Frontend JS
const API_BASE = 'http://localhost:3000/api';

let allListings = [];
let favorites = JSON.parse(localStorage.getItem('ansonFavorites')) || [];

async function loadListings() {
  try {
    const res = await fetch(API_BASE + '/listings');
    allListings = await res.json();
    renderListings(allListings);
    loadCategories();
  } catch (e) {
    console.log('Server not running? Loading mock...');
    allListings = []; // Fallback to empty, edit data.json manually
    renderListings([]);
  }
}

function loadCategories() {
  fetch(API_BASE + '/categories')
    .then(res => res.json())
    .then(cats => {
      const catDiv = document.getElementById('categories');
      catDiv.innerHTML = '<button class="category-btn active" data-cat="all">All</button>' +
        cats.map(cat => `<button class="category-btn" data-cat="${cat}">${cat.charAt(0).toUpperCase() + cat.slice(1)}</button>`).join('');
      catDiv.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelector('.category-btn.active').classList.remove('active');
          e.target.classList.add('active');
          filterListings(e.target.dataset.cat);
        });
      });
    }).catch(() => {}); // No server ok
}

function renderListings(listings, container = document.getElementById('listings')) {
  container.innerHTML = listings.map(item => `
    <div class="listing-card">
      <img src="${item.image}" alt="${item.name}" class="listing-image">
      <button class="fav-btn" data-id="${item.id}">💖</button>
      <div class="listing-info">
        <div class="listing-name">${item.name}</div>
        <div class="listing-location">📍 ${item.location}</div>
        <div class="listing-price">${item.price}</div>
        <div class="listing-desc">${item.desc}</div>
        <a href="https://wa.me/${item.whatsapp.replace('+', '')}" target="_blank">
          <button class="whatsapp-btn">Chat on WhatsApp 💬</button>
        </a>
      </div>
    </div>
  `).join('');

  // Favorites listeners
  document.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => toggleFavorite(e.target.dataset.id));
  });
}

function filterListings(category) {
  const filtered = category === 'all' 
    ? allListings 
    : allListings.filter(l => l.category === category);
  renderListings(filtered);
}

function searchListings(query) {
  const filtered = allListings.filter(l => 
    l.name.toLowerCase().includes(query.toLowerCase()) ||
    l.location.toLowerCase().includes(query.toLowerCase()) ||
    l.desc.toLowerCase().includes(query.toLowerCase())
  );
  renderListings(filtered);
}

function toggleFavorite(id) {
  const idx = favorites.indexOf(id);
  if (idx > -1) {
    favorites.splice(idx, 1);
  } else {
    favorites.push(id);
  }
  localStorage.setItem('ansonFavorites', JSON.stringify(favorites));
  renderFavorites();
}

function renderFavorites() {
  const favItems = allListings.filter(l => favorites.includes(l.id));
  const favSection = document.getElementById('favorites');
  const favList = document.getElementById('fav-listings');
  if (favorites.length) {
    renderListings(favItems, favList);
    favSection.style.display = 'block';
  } else {
    favSection.style.display = 'none';
  }
}

// Events
document.getElementById('search').addEventListener('input', (e) => {
  searchListings(e.target.value);
});

// Geolocation stub
function nearMe() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      console.log('Your location:', pos.coords);
      // Future: filter by distance
    });
  }
}

// Init
loadListings();
renderFavorites();

