// Étape 1 : récupérer les Pokémon et transformer les données brutes en objets propres.

// const DATA_URL = 'data/';
const DATA_URL = 'https://mickaellambert-training.github.io/pokedex-data/';

/** Les libellés français des statistiques, dans l'ordre d'affichage (fourni, pour getStats). */
const STAT_LABELS = {
  hp: 'PV',
  attack: 'ATQ',
  defense: 'DÉF',
  'special-attack': 'ATQ SPÉ',
  'special-defense': 'DÉF SPÉ',
  speed: 'VIT',
};

// ---------- ★ Les petites transformations ----------

/**
 * ★ formatNumber : le numéro du Pokémon sur trois chiffres.
 */
function formatNumber(id) {
  return String(id).padStart(3, '0');
}

/**
 * ★ getFrenchName : le nom français, parmi les noms dans toutes les langues.
 */
function getFrenchName(names) {
  const entry = names.find((item) => item.language === 'fr');
  return entry ? entry.name : '';
}

/**
 * ★ getImage : l'adresse de la grande illustration officielle.
 */
function getImage(sprites) {
  return sprites.other['official-artwork'].front_default;
}

// ---------- ★★ Une fonction par champ, puis l'assemblage ----------

/**
 * ★★ formatHeight : la taille en mètres, à la française.
 */
function formatHeight(decimeters) {
  const meters = (decimeters / 10).toFixed(1).replace('.', ',');
  return `${meters} m`;
}

/**
 * ★★ formatWeight : le poids en kilos, à la française.
 */
function formatWeight(hectograms) {
  const kilos = (hectograms / 10).toFixed(1).replace('.', ',');
  return `${kilos} kg`;
}

/**
 * ★★ getDescription : la description la plus récente, en français, sur une seule ligne.
 */
function getDescription(descriptions) {
  const frenchEntries = descriptions.filter((entry) => entry.language === 'fr');
  const latest = frenchEntries.at(-1);
  if (!latest) return '';
  return latest.flavor_text.replace(/\s+/g, ' ').trim();
}

/**
 * Utilitaire (bonus) : transforme une liste [{ name, names: { fr } }] en dictionnaire { [name]: fr }.
 */
function toLabels(list) {
  return Object.fromEntries(list.map((item) => [item.name, item.names.fr]));
}

/**
 * ★★ getTypes : les types du Pokémon, avec leur nom français.
 */
function getTypes(rawTypes, typesList) {
  const typeLabels = toLabels(typesList);
  return rawTypes.map((entry) => ({
    key: entry.type,
    label: typeLabels[entry.type] || entry.type,
  }));
}

/**
 * ★★ getAbilities : les noms français des capacités du Pokémon.
 */
function getAbilities(rawAbilities, abilitiesList) {
  const abilityLabels = toLabels(abilitiesList);
  return rawAbilities.map((entry) => abilityLabels[entry.ability] || entry.ability);
}

/**
 * ★★ getStats : les six statistiques, avec leur libellé français.
 */
function getStats(rawStats) {
  return rawStats.map((entry) => ({
    key: entry.stat,
    label: STAT_LABELS[entry.stat] || entry.stat,
    value: entry.base_stat,
  }));
}

/**
 * ★★ toPokemon : l'assemblage. Transforme un Pokémon brut en Pokémon propre.
 */
function toPokemon(rawPokemon, typesList, abilitiesList) {
  return {
    id: rawPokemon.id,
    number: formatNumber(rawPokemon.id),
    name: getFrenchName(rawPokemon.names),
    types: getTypes(rawPokemon.types, typesList),
    height: formatHeight(rawPokemon.height),
    weight: formatWeight(rawPokemon.weight),
    abilities: getAbilities(rawPokemon.abilities, abilitiesList),
    description: getDescription(rawPokemon.flavor_text_entries),
    image: getImage(rawPokemon.sprites),
    stats: getStats(rawPokemon.stats),
  };
}

// ---------- ★★★ Le chargement ----------

/**
 * ★★★ fetchJson : télécharge un fichier JSON du jeu de données et renvoie son contenu.
 */
async function fetchJson(fileName) {
  const response = await fetch(`${DATA_URL}${fileName}`);
  if (!response.ok) {
    throw new Error(`Impossible de charger ${fileName} (statut HTTP ${response.status})`);
  }
  return await response.json();
}

/**
 * ★★★ loadPokedex : charge les trois fichiers et renvoie les 151 Pokémon propres.
 */
async function loadPokedex() {
  const [rawPokemons, typesList, abilitiesList] = await Promise.all([
    fetchJson('pokemons.json'),
    fetchJson('types.json'),
    fetchJson('abilities.json'),
  ]);

  return rawPokemons.map((rawPokemon) => toPokemon(rawPokemon, typesList, abilitiesList));
}

/**
 * Un Pokémon propre, celui que l'écran affiche. Par exemple le n° 7 :
 * @typedef {object} Pokemon
 * @property {number} id 7
 * @property {string} number "007"
 * @property {string} name "Carapuce"
 * @property {{key: string, label: string}[]} types [{ key: "water", label: "Eau" }]
 * @property {string} height "0,5 m"
 * @property {string} weight "9,0 kg"
 * @property {string[]} abilities ["Torrent", "Cuvette"]
 * @property {string} description "Il se protège en se réfugiant dans sa carapace…"
 * @property {string} image l'adresse de l'illustration officielle
 * @property {{key: string, label: string, value: number}[]} stats [{ key: "hp", label: "PV", value: 44 }, …]
 */