// Étape 2 : la liste, la recherche, le tri et la fiche détaillée.

let allPokemons = [];

const criteria = {
  query: '', // le texte tapé dans la recherche, "" au départ
  sort: 'number', // 'number' (par numéro) ou 'name' (par nom)
};

/** Le Pokémon affiché dans la fiche détaillée (null tant qu'aucune fiche n'est ouverte). */
let currentPokemon = null;

// Les éléments de la page dont tu as besoin, déjà récupérés une fois pour toutes : utilise-les.
const listElement = document.querySelector('#pokemon-list'); // la liste des cartes (<ul>)
const listStatus = document.querySelector('#list-status'); // le message sous la liste
const searchInput = document.querySelector('#search'); // le champ de recherche
const sortButton = document.querySelector('#sort'); // le bouton de tri (# ou A)

/**
 * ★ createCard : la carte d'un Pokémon, prête à être ajoutée à la liste.
 */
function createCard(pokemon) {
  const li = document.createElement('li');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'card';
  button.dataset.id = String(pokemon.id);

  const numberSpan = document.createElement('span');
  numberSpan.className = 'card-number';
  numberSpan.textContent = `#${pokemon.number}`;

  const img = document.createElement('img');
  img.className = 'card-image';
  img.src = pokemon.image;
  img.alt = '';
  img.width = 72;
  img.height = 72;

  const nameSpan = document.createElement('span');
  nameSpan.className = 'card-name';
  nameSpan.textContent = pokemon.name;

  button.append(numberSpan, img, nameSpan);
  li.append(button);

  return li;
}

/**
 * ★ renderList : affiche la liste de Pokémon qu'on lui donne, une carte par Pokémon.
 */
function renderList(pokemons) {
  listElement.innerHTML = '';

  const cards = pokemons.map((pokemon) => createCard(pokemon));
  listElement.append(...cards);

  if (pokemons.length === 0) {
    listStatus.textContent = 'Aucun Pokémon ne correspond à votre recherche.';
  } else {
    listStatus.textContent = '';
  }
}

/**
 * Fourni : met un texte en minuscules et sans accents.
 */
function normalize(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/**
 * ★★ getVisiblePokemons : les Pokémon à afficher, d'après les critères de l'utilisateur.
 * Inclut la recherche par nom (sans accents/casse) et le bonus recherche par numéro (25, 025, #025).
 */
function getVisiblePokemons() {
  const cleanQuery = normalize(criteria.query.trim());
  const numberQuery = cleanQuery.replace(/^#/, '');

  const filtered = allPokemons.filter((pokemon) => {
    if (!cleanQuery) return true;
    const matchName = normalize(pokemon.name).includes(cleanQuery);
    const matchNumber =
      numberQuery !== '' &&
      (pokemon.number.includes(numberQuery) || String(pokemon.id) === numberQuery);
    return matchName || matchNumber;
  });

  // On copie le tableau avant de trier pour ne jamais muter allPokemons
  return [...filtered].sort((a, b) => {
    if (criteria.sort === 'name') {
      return a.name.localeCompare(b.name, 'fr');
    }
    return a.id - b.id;
  });
}

/** Fourni : affiche la liste selon les critères actuels. */
function refreshList() {
  renderList(getVisiblePokemons());
}

/**
 * ★★ & ★★★ setupList : branche les événements de la liste et de la fiche.
 */
function setupList() {
  // 1. La recherche
  searchInput.addEventListener('input', (event) => {
    criteria.query = event.target.value;
    refreshList();
  });

  // 2. Le tri
  sortButton.addEventListener('click', () => {
    if (criteria.sort === 'number') {
      criteria.sort = 'name';
      sortButton.textContent = 'A';
      sortButton.setAttribute('aria-label', 'Trier par numéro');
    } else {
      criteria.sort = 'number';
      sortButton.textContent = '#';
      sortButton.setAttribute('aria-label', 'Trier par nom');
    }
    refreshList();
  });

  // 3. Le clic sur une carte (délégation d'événements)
  listElement.addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (!card) return;

    const id = Number(card.dataset.id);
    showDetail(id);
  });

  // ★★★ Les flèches de la fiche (#detail-prev et #detail-next)
  const prevButton = document.querySelector('#detail-prev');
  const nextButton = document.querySelector('#detail-next');

  prevButton.addEventListener('click', () => {
    if (currentPokemon && currentPokemon.id > 1) {
      showDetail(currentPokemon.id - 1);
    }
  });

  nextButton.addEventListener('click', () => {
    if (currentPokemon && currentPokemon.id < allPokemons.length) {
      showDetail(currentPokemon.id + 1);
    }
  });
}

/**
 * Fourni : la pastille d'un type, pour la fiche.
 */
function createTypePill(type) {
  const pill = document.createElement('li');
  pill.className = 'type-pill';
  pill.dataset.type = type.key;
  pill.textContent = type.label;
  return pill;
}

/**
 * Fourni : la ligne d'une statistique, pour la fiche.
 */
function createStatRow(stat) {
  const label = document.createElement('span');
  label.className = 'stat-label';
  label.textContent = stat.label;

  const value = document.createElement('span');
  value.className = 'stat-value';
  value.textContent = String(stat.value).padStart(3, '0');

  const fill = document.createElement('span');
  fill.className = 'stat-fill';
  fill.style.width = `${Math.round((stat.value / 255) * 100)}%`;
  const bar = document.createElement('span');
  bar.className = 'stat-bar';
  bar.append(fill);

  const row = document.createElement('li');
  row.className = 'stat';
  row.append(label, value, bar);
  return row;
}

/**
 * ★★★ showDetail : remplit la fiche d'un Pokémon.
 */
function showDetail(id) {
  // Fourni : retrouver le Pokémon cliqué, et le garder pour les flèches.
  const pokemon = allPokemons.find((item) => item.id === id);
  if (!pokemon) {
    return;
  }
  currentPokemon = pokemon;

  // Remplissage des textes et de l'image
  document.querySelector('#detail-name').textContent = pokemon.name;
  document.querySelector('#detail-number').textContent = `#${pokemon.number}`;

  const detailImage = document.querySelector('#detail-image');
  detailImage.src = pokemon.image;
  detailImage.alt = pokemon.name;

  document.querySelector('#detail-weight').textContent = pokemon.weight;
  document.querySelector('#detail-height').textContent = pokemon.height;
  document.querySelector('#detail-description').textContent = pokemon.description;
  document.querySelector('#detail-abilities').textContent = pokemon.abilities.join('\n');

  // Couleur de fond de la fiche selon le type principal
  document.querySelector('#view-detail').dataset.type = pokemon.types[0].key;

  // Pastilles de types (on vide d'abord l'ancien contenu)
  const typesListElement = document.querySelector('#detail-types');
  typesListElement.innerHTML = '';
  const typePills = pokemon.types.map((type) => createTypePill(type));
  typesListElement.append(...typePills);

  // Barres de statistiques (on vide d'abord l'ancien contenu)
  const statsListElement = document.querySelector('#detail-stats');
  statsListElement.innerHTML = '';
  const statRows = pokemon.stats.map((stat) => createStatRow(stat));
  statsListElement.append(...statRows);

  // État des flèches précédent / suivant
  document.querySelector('#detail-prev').disabled = pokemon.id <= 1;
  document.querySelector('#detail-next').disabled = pokemon.id >= allPokemons.length;

  // Fourni : le bouton de l'équipe (étape 3), puis l'affichage de la fiche.
  updateTeamButton(pokemon);
  showView('detail');
}