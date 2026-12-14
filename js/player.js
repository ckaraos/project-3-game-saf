
// Algemene instellingen van de speler
const PLAYER_SPEED = 180;
const PLAYER_RADIUS = 12;

// Afmetingen van de gamewereld
const WORLD_WIDTH = 800;
const WORLD_HEIGHT = 480;

// Controleert of de speler op een geldige positie staat
function isValidPosition(x, y, walls) {
    // Controleert of de speler binnen de gamewereld blijft
    const withinBounds =
        x >= PLAYER_RADIUS &&
        x <= WORLD_WIDTH - PLAYER_RADIUS &&
        y >= PLAYER_RADIUS &&
        y <= WORLD_HEIGHT - PLAYER_RADIUS;

    // Controleert of de speler tegen een muur botst
    const collidesWithWall = walls.some((wall) =>
        x + PLAYER_RADIUS > wall.x &&
        x - PLAYER_RADIUS < wall.x + wall.w &&
        y + PLAYER_RADIUS > wall.y &&
        y - PLAYER_RADIUS < wall.y + wall.h
    );

    return withinBounds && !collidesWithWall;
}

// Verplaatst de speler op basis van ingedrukte toetsen
export function movePlayer(player, keys, walls, dt) {
    // Berekent de horizontale bewegingsrichting
    let movementX =
        Number(keys.has('d') || keys.has('arrowright')) -
        Number(keys.has('a') || keys.has('arrowleft'));

    // Berekent de verticale bewegingsrichting
    let movementY =
        Number(keys.has('s') || keys.has('arrowdown')) -
        Number(keys.has('w') || keys.has('arrowup'));

    // Voorkomt dat de speler diagonaal sneller beweegt
    const movementLength = Math.hypot(movementX, movementY) || 1;

    // Berekent de verplaatsing op basis van snelheid en tijd
    movementX *= (PLAYER_SPEED * dt) / movementLength;
    movementY *= (PLAYER_SPEED * dt) / movementLength;

    // Berekent de nieuwe positie van de speler
    const nextX = player.x + movementX;
    const nextY = player.y + movementY;

    // Verplaatst de speler horizontaal als er geen botsing is
    if (isValidPosition(nextX, player.y, walls)) {
        player.x = nextX;
    }

    // Verplaatst de speler verticaal als er geen botsing is
    if (isValidPosition(player.x, nextY, walls)) {
        player.y = nextY;
    }
}
