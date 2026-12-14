
// Instellingen voor de vijand
const ENEMY_START_X = 660;
const ENEMY_START_Y = 240;
const ATTACK_DISTANCE = 27;
const ATTACK_COOLDOWN = 2;

// Werkt de beweging en aanvallen van de vijand bij
export function updateEnemy(state, dt) {
    // Laat de vijand volgens een vast bewegingspatroon bewegen
    state.enemy.x = ENEMY_START_X + Math.sin(state.time * 1.5) * 65;
    state.enemy.y = ENEMY_START_Y + Math.cos(state.time) * 130;

    // Vermindert de wachttijd tussen aanvallen
    state.cooldown = Math.max(0, state.cooldown - dt);

    // Berekent de afstand tussen de speler en de vijand
    const distance = Math.hypot(
        state.player.x - state.enemy.x,
        state.player.y - state.enemy.y
    );

    // Controleert of de vijand de speler kan aanvallen
    if (
        state.room > 0 &&
        state.cooldown === 0 &&
        distance < ATTACK_DISTANCE
    ) {
        // Vermindert het aantal levens van de speler
        state.health--;

        // Voorkomt dat de speler direct opnieuw schade krijgt
        state.cooldown = ATTACK_COOLDOWN;
    }
}
