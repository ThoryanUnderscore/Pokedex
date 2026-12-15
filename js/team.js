// Étape 3 : mon équipe (6 au maximum, sans doublon, avec des messages clairs).

/** Le nombre maximum de Pokémon dans l'équipe. */
const TEAM_MAX = 6;

/**
 * L'équipe : les id de ses membres, dans l'ordre où ils ont été ajoutés. Par exemple [7, 25, 133].
 */
let team = [];

/**
 * ★ isInTeam : ce Pokémon est-il dans l'équipe ?
 */
function isInTeam(id) {
  return team.includes(id);
}

/**
 * ★ removeFromTeam : retire un Pokémon de l'équipe.
 */
function removeFromTeam(id) {
  team = team.filter((memberId) => memberId !== id);
}

/**
 * ★★ addToTeam : ajoute un Pokémon à l'équipe, si les règles le permettent.
 */
function addToTeam(id) {
  const pokemon = allPokemons.find((item) => item.id === id);
  const name = pokemon ? pokemon.name : 'Ce Pokémon';

  if (isInTeam(id)) {
    return { ok: false, message: `${name} est déjà dans votre équipe.` };
  }

  if (team.length >= TEAM_MAX) {
    return {
      ok: false,
      message: 'Équipe complète (6/6) : retirez un Pokémon depuis Mon équipe.',
    };
  }

  team.push(id);
  return { ok: true, message: `${name} rejoint votre équipe !` };
}

/**
 * Fourni : affiche un message sous le bouton de la fiche (caché quand il est vide).
 */
function showDetailMessage(text) {
  const message = document.querySelector('#detail-message');
  message.textContent = text;
  message.hidden = text === '';
}

/**
 * ★★ updateTeamButton : met le bouton #team-toggle de la fiche dans le bon état.
 */
function updateTeamButton(pokemon) {
  const button = document.querySelector('#team-toggle');

  // Remise à l'état initial
  button.classList.remove('button-outline');
  button.disabled = false;
  showDetailMessage('');

  if (isInTeam(pokemon.id)) {
    button.textContent = 'Dans l’équipe · Retirer';
    button.classList.add('button-outline');
  } else if (team.length >= TEAM_MAX) {
    button.textContent = 'Ajouter à l’équipe';
    button.disabled = true;
    showDetailMessage('Équipe complète (6/6) : retirez un Pokémon depuis Mon équipe.');
  } else {
    button.textContent = 'Ajouter à l’équipe';
  }
}

/**
 * ★★ & ★★★ renderTeam : redessine tout ce qui dépend de l'équipe.
 */
function renderTeam() {
  // 1. Compteurs
  document.querySelector('#team-count').textContent = String(team.length);
  document.querySelector('#team-count-badge').textContent = String(team.length);

  // 2. Marquage des cartes visibles dans la liste
  document.querySelectorAll('.card').forEach((card) => {
    const id = Number(card.dataset.id);
    card.classList.toggle('card-in-team', isInTeam(id));
  });

  // 3. Bouton d'enregistrement du formulaire
  const submitButton = document.querySelector('#team-form button');
  if (submitButton) {
    submitButton.disabled = team.length === 0;
  }

  // ★★★ 4. Les emplacements de l'écran « Mon équipe »
  const slotsContainer = document.querySelector('#team-slots');
  slotsContainer.innerHTML = '';

  const members = team
    .map((id) => allPokemons.find((p) => p.id === id))
    .filter(Boolean);

  members.forEach((pokemon) => {
    slotsContainer.append(createSlot(pokemon));
  });

  const emptyCount = TEAM_MAX - members.length;
  for (let i = 0; i < emptyCount; i += 1) {
    slotsContainer.append(createEmptySlot());
  }

  // Bonus ★★★ : résumé des types et moyenne des stats
  renderSummary(members);
}

/**
 * ★★ & ★★★ setupTeam : branche les événements de l'équipe.
 */
function setupTeam() {
  // Clic sur le bouton d'ajout/retrait de la fiche
  const teamToggle = document.querySelector('#team-toggle');
  teamToggle.addEventListener('click', () => {
    if (!currentPokemon) return;

    if (isInTeam(currentPokemon.id)) {
      removeFromTeam(currentPokemon.id);
      renderTeam();
      updateTeamButton(currentPokemon);
    } else {
      const result = addToTeam(currentPokemon.id);
      renderTeam();
      updateTeamButton(currentPokemon);
      showDetailMessage(result.message);
    }
  });

  // ★★★ Délégation d'événements pour les boutons × de « Mon équipe »
  const slotsContainer = document.querySelector('#team-slots');
  slotsContainer.addEventListener('click', (event) => {
    const removeButton = event.target.closest('.slot-remove');
    if (!removeButton) return;

    const id = Number(removeButton.dataset.id);
    removeFromTeam(id);
    renderTeam();

    // Si une fiche est ouverte (ou si l'utilisateur y revient), on synchronise aussi son bouton
    if (currentPokemon) {
      updateTeamButton(currentPokemon);
    }
  });

  // Fourni : mardi, PHP traitera ce formulaire. Pour l'instant, on bloque l'envoi.
  document.querySelector('#team-form').addEventListener('submit', (event) => {
    event.preventDefault();
  });

  // Fourni : un premier affichage, équipe vide.
  renderTeam();
}

/**
 * Fourni : l'emplacement d'un membre de l'équipe, pour l'écran « Mon équipe ».
 */
function createSlot(pokemon) {
  const image = document.createElement('img');
  image.className = 'slot-image';
  image.src = pokemon.image;
  image.alt = '';
  image.width = 40;
  image.height = 40;

  const number = document.createElement('span');
  number.className = 'slot-number';
  number.textContent = `#${pokemon.number}`;

  const name = document.createElement('span');
  name.className = 'slot-name';
  name.textContent = pokemon.name;

  const type = document.createElement('span');
  type.className = 'slot-type type-pill';
  type.textContent = pokemon.types[0].label;
  type.dataset.type = pokemon.types[0].key;

  const text = document.createElement('span');
  text.className = 'slot-text';
  text.append(number, name, type);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'slot-remove';
  remove.textContent = '×';
  remove.dataset.id = pokemon.id;
  remove.setAttribute('aria-label', `Retirer ${pokemon.name} de l'équipe`);

  const slot = document.createElement('li');
  slot.className = 'slot';
  slot.append(image, text, remove);
  return slot;
}

/** Fourni : un emplacement libre, pour l'écran « Mon équipe ». */
function createEmptySlot() {
  const slot = document.createElement('li');
  slot.className = 'slot slot-empty';
  slot.textContent = 'Emplacement libre';
  return slot;
}

/**
 * Bonus ★★★ renderSummary : le résumé de l'équipe, dans #team-summary.
 */
function renderSummary(members) {
  const summaryContainer = document.querySelector('#team-summary');
  if (!summaryContainer) return;

  summaryContainer.innerHTML = '';

  if (members.length === 0) {
    const emptyText = document.createElement('p');
    emptyText.className = 'summary-empty';
    emptyText.textContent = 'Ajoutez des Pokémon depuis le Pokédex pour voir le résumé de votre équipe.';
    summaryContainer.append(emptyText);
    return;
  }

  // Types uniques couverts par l'équipe
  const uniqueTypesMap = new Map();
  members.forEach((pokemon) => {
    pokemon.types.forEach((type) => {
      if (!uniqueTypesMap.has(type.key)) {
        uniqueTypesMap.set(type.key, type);
      }
    });
  });

  const typesList = document.createElement('ul');
  typesList.className = 'summary-types';
  uniqueTypesMap.forEach((type) => {
    typesList.append(createTypePill(type));
  });

  // Moyenne du total des statistiques des membres
  const totalStatsSum = members.reduce((acc, pokemon) => {
    const pokemonTotal = pokemon.stats.reduce((sum, stat) => sum + stat.value, 0);
    return acc + pokemonTotal;
  }, 0);
  const averageTotal = Math.round(totalStatsSum / members.length);

  const avgParagraph = document.createElement('p');
  avgParagraph.className = 'summary-empty';
  avgParagraph.textContent = 'Moyenne du total des statistiques : ';

  const strongValue = document.createElement('strong');
  strongValue.textContent = String(averageTotal);
  avgParagraph.append(strongValue);

  summaryContainer.append(typesList, avgParagraph);
}