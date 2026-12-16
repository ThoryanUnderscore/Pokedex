<?php
// Étape 7 : POST save-team.php (le formulaire « Enregistrer l'équipe ») enregistre l'équipe, puis redirige.
// Niveaux : ★ facile, ★★ moyen. Fais les TODO dans l'ordre de leurs numéros (les TODO 3 et 4 sont dans my-teams.php).

require __DIR__ . '/src/db.php';
require __DIR__ . '/src/team.php';

session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.html');
    exit;
}

$team = getTeam();

// TODO 1 ★ : validation du nom et de l'équipe
$name = trim($_POST['name'] ?? '');

if ($name === '' || mb_strlen($name) > 40 || $team === []) {
    header('Location: my-teams.php?error=1');
    exit;
}

// TODO 2 ★★ : enregistrement en base de données
$db = getDb();
$statement = $db->prepare('INSERT INTO team (name) VALUES (:name)');
$statement->execute(['name' => $name]);
$teamId = (int) $db->lastInsertId();

$memberStatement = $db->prepare(
    'INSERT INTO team_member (team_id, pokemon_id, position) VALUES (:team_id, :pokemon_id, :position)'
);

foreach ($team as $index => $pokemonId) {
    $memberStatement->execute([
        'team_id' => $teamId,
        'pokemon_id' => $pokemonId,
        'position' => $index + 1,
    ]);
}

header('Location: my-teams.php?saved=' . $teamId);
exit;