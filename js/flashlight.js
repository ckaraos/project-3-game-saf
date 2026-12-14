
// Batterijverbruik per seconde
const BATTERY_DRAIN_RATE = 1.5;

// Werkt het batterijniveau van de zaklamp bij
export function updateBattery(state, dt) {
    // Verbruikt alleen batterij wanneer de zaklamp aanstaat
    if (state.light) {
        state.battery = Math.max(
            0,
            state.battery - dt * BATTERY_DRAIN_RATE
        );

        // Schakelt de zaklamp automatisch uit bij een lege batterij
        if (state.battery === 0) {
            state.light = false;
        }
    }
}

// Schakelt de zaklamp aan of uit
export function toggleLight(state) {
    // De zaklamp kan alleen worden ingeschakeld met voldoende batterij
    if (state.battery > 0) {
        state.light = !state.light;
    }
}
