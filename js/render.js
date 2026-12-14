
// =========================================
// Algemene grafische instellingen
// =========================================

const WORLD_WIDTH = 800;
const WORLD_HEIGHT = 480;
const TILE_SIZE = 40;
const INTERACTION_DISTANCE = 55;

const ROOM_COLORS = [
    '#343b39',
    '#353b42',
    '#403b35'
];

// Maakt een apart canvas voor de duisternis en lichteffecten
const mask = document.createElement('canvas');

mask.width = WORLD_WIDTH;
mask.height = WORLD_HEIGHT;

const maskContext = mask.getContext('2d');


// =========================================
// Algemene tekenfuncties
// =========================================

// Tekent een rechthoek op het canvas
function drawRectangle(ctx, x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

// Tekent een ellips op het canvas
function drawEllipse(ctx, x, y, radiusX, radiusY, color) {
    ctx.fillStyle = color;

    ctx.beginPath();

    ctx.ellipse(
        x,
        y,
        radiusX,
        radiusY,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();
}


// =========================================
// Achtergrond en vloer
// =========================================

// Tekent de achtergrond en vloertegels van de kamer
function drawFloor(ctx, room) {
    drawRectangle(
        ctx,
        0,
        0,
        WORLD_WIDTH,
        WORLD_HEIGHT,
        ROOM_COLORS[room]
    );

    // Tekent de afzonderlijke vloertegels
    for (let y = 0; y < WORLD_HEIGHT; y += TILE_SIZE) {
        for (let x = 0; x < WORLD_WIDTH; x += TILE_SIZE) {
            const variation = (x * 17 + y * 31) % 23;

            const tileColor = variation > 10
                ? '255,255,255'
                : '0,0,0';

            drawRectangle(
                ctx,
                x + 1,
                y + 1,
                38,
                38,
                `rgba(${tileColor}, 0.045)`
            );

            // Horizontale en verticale lijnen tussen de tegels
            drawRectangle(ctx, x, y, TILE_SIZE, 1, '#202727');
            drawRectangle(ctx, x, y, 1, TILE_SIZE, '#202727');
        }
    }

    // Voegt kleine beschadigingen en details toe aan de vloer
    for (let i = 0; i < 180; i++) {
        const x = (i * 137 + 31) % WORLD_WIDTH;
        const y = (i * 79 + 19) % WORLD_HEIGHT;

        drawRectangle(
            ctx,
            x,
            y,
            2 + i % 4,
            1,
            '#171c1c55'
        );
    }
}


// =========================================
// Muren en decoraties
// =========================================

// Tekent alle muren van de huidige kamer
function drawWalls(ctx, walls) {
    for (const wall of walls) {
        // Schaduw achter de muur
        drawRectangle(
            ctx,
            wall.x + 7,
            wall.y + 8,
            wall.w,
            wall.h,
            '#10151588'
        );

        // Hoofdoppervlak van de muur
        drawRectangle(
            ctx,
            wall.x,
            wall.y,
            wall.w,
            wall.h,
            '#535b57'
        );

        // Lichte bovenkant van de muur
        drawRectangle(
            ctx,
            wall.x,
            wall.y,
            wall.w,
            5,
            '#858a7d'
        );

        // Donkere zijkant van de muur
        drawRectangle(
            ctx,
            wall.x + wall.w - 5,
            wall.y,
            5,
            wall.h,
            '#242b29'
        );

        // Horizontale details op de muur
        for (
            let y = wall.y + 18;
            y < wall.y + wall.h;
            y += 36
        ) {
            drawRectangle(
                ctx,
                wall.x,
                y,
                wall.w,
                2,
                '#303936'
            );
        }
    }
}

// Tekent decoratieve markeringen op de vloer
function drawDecorations(ctx) {
    // Deze decoraties blokkeren de beweging van de speler niet
    for (let i = 0; i < 3; i++) {
        drawRectangle(
            ctx,
            32 + i * 13,
            35,
            7,
            30,
            '#827b5555'
        );

        drawRectangle(
            ctx,
            700 + i * 13,
            425,
            7,
            30,
            '#827b5555'
        );
    }
}


// =========================================
// Deuren
// =========================================

// Tekent de deur van de huidige kamer
function drawDoor(ctx, door) {
    const { x, y } = door;

    // Deurkozijn
    drawRectangle(ctx, x - 20, y - 32, 40, 64, '#141a19');

    // Deur
    drawRectangle(ctx, x - 15, y - 27, 30, 54, '#635043');

    // Bovenste en onderste deurpanelen
    drawRectangle(ctx, x - 12, y - 24, 24, 20, '#382f29');
    drawRectangle(ctx, x - 12, y + 1, 24, 23, '#382f29');

    // Deurknop
    drawEllipse(ctx, x + 8, y, 3, 3, '#d7bd77');
}


// =========================================
// Verzamelbare voorwerpen
// =========================================

// Tekent een sleutel
function drawKey(ctx, x, y) {
    ctx.strokeStyle = '#e7c77b';
    ctx.lineWidth = 4;

    // Ronde bovenkant van de sleutel
    ctx.beginPath();
    ctx.arc(x - 5, y, 6, 0, Math.PI * 2);
    ctx.stroke();

    // Steel en tand van de sleutel
    drawRectangle(ctx, x, y - 2, 16, 4, '#e7c77b');
    drawRectangle(ctx, x + 10, y, 3, 7, '#e7c77b');
}

// Tekent het briefje met de aanwijzing
function drawClue(ctx, x, y) {
    drawRectangle(
        ctx,
        x - 10,
        y - 13,
        20,
        26,
        '#d7c6a0'
    );

    // Tekent de tekstlijnen op het briefje
    for (let i = 0; i < 4; i++) {
        drawRectangle(
            ctx,
            x - 6,
            y - 8 + i * 5,
            12,
            1,
            '#55483b'
        );
    }
}

// Tekent een verzamelbaar voorwerp
function drawItem(ctx, item) {
    const { x, y, type } = item;

    // Lichte gloed rondom het voorwerp
    drawEllipse(ctx, x, y + 5, 16, 8, '#d3b86b33');

    if (type === 'sleutel') {
        drawKey(ctx, x, y);
    } else {
        drawClue(ctx, x, y);
    }
}


// =========================================
// Vijand
// =========================================

// Tekent de vijand en zijn kijkrichting
function drawEnemy(ctx, enemy, player) {
    // Schaduw onder de vijand
    drawEllipse(
        ctx,
        enemy.x,
        enemy.y + 12,
        18,
        8,
        '#08090aaa'
    );

    // Slaat de huidige canvasinstellingen op
    ctx.save();

    ctx.translate(enemy.x, enemy.y);

    // Laat de vijand in de richting van de speler kijken
    const angle = Math.atan2(
        player.y - enemy.y,
        player.x - enemy.x
    );

    ctx.rotate(angle + Math.PI / 2);

    // Benen
    drawEllipse(ctx, -7, 8, 5, 12, '#15171a');
    drawEllipse(ctx, 7, 8, 5, 12, '#15171a');

    // Lichaam
    drawEllipse(ctx, 0, 0, 13, 16, '#29282d');

    // Armen
    drawEllipse(ctx, -12, 1, 4, 11, '#3c3739');
    drawEllipse(ctx, 12, 1, 4, 11, '#3c3739');

    // Hoofd
    drawEllipse(ctx, 0, -10, 9, 10, '#57504e');

    // Oplichtende rode ogen
    drawEllipse(ctx, -3, -13, 2, 2, '#ff765d');
    drawEllipse(ctx, 3, -13, 2, 2, '#ff765d');

    // Herstelt de oorspronkelijke canvasinstellingen
    ctx.restore();
}


// =========================================
// Speler en loopanimatie
// =========================================

// Tekent het personage van de speler
function drawPlayer(ctx, player, time, light) {
    // Berekent de beweging van de benen tijdens het lopen
    const step = player.moving
        ? Math.sin(time * 18) * 5
        : 0;

    // Schaduw onder de speler
    drawEllipse(
        ctx,
        player.x,
        player.y + 9,
        17,
        8,
        '#080b0caa'
    );

    ctx.save();

    // Verplaatst het tekenpunt naar de speler
    ctx.translate(player.x, player.y);

    // Draait het personage naar de bewegingsrichting
    ctx.rotate((player.angle || 0) + Math.PI / 2);

    // Broek en benen
    drawRectangle(ctx, -8, 5 + step, 6, 12, '#252d33');
    drawRectangle(ctx, 2, 5 - step, 6, 12, '#252d33');

    // Schoenen
    drawRectangle(ctx, -9, 13 + step, 7, 5, '#11191c');
    drawRectangle(ctx, 2, 13 - step, 7, 5, '#11191c');

    // Jas en lichaam
    drawEllipse(ctx, 0, 1, 12, 12, '#596b65');

    // Armen
    drawEllipse(ctx, -10, 0, 4, 10, '#76877b');
    drawEllipse(ctx, 10, -2, 4, 10, '#76877b');

    // Rugzak
    drawRectangle(ctx, -7, 2, 14, 10, '#34443f');
    drawRectangle(ctx, -5, 3, 10, 7, '#485a50');
    drawRectangle(ctx, -5, 7, 10, 1, '#9b9275');

    // Hoofd
    drawEllipse(ctx, 0, -9, 8, 9, '#c7ab8e');

    // Haar
    drawEllipse(ctx, 0, -11, 8, 6, '#3a302a');

    // Gezichtsdetail
    drawRectangle(ctx, -5, -5, 10, 2, '#a58a72');

    // Zaklamp in de hand van de speler
    drawRectangle(ctx, 9, -15, 5, 12, '#252b2c');

    const flashlightColor = light
        ? '#f4dfa0'
        : '#666b65';

    drawRectangle(
        ctx,
        8,
        -16,
        7,
        4,
        flashlightColor
    );

    ctx.restore();
}


// =========================================
// Duisternis en zaklamp
// =========================================

// Tekent de beperkte zichtbaarheid rondom de speler
function drawAmbientLight(player, light) {
    const visibilityRadius = light ? 105 : 65;

    // Maakt een geleidelijke overgang van licht naar donker
    const glow = maskContext.createRadialGradient(
        player.x,
        player.y,
        8,
        player.x,
        player.y,
        visibilityRadius
    );

    glow.addColorStop(0, 'rgba(0,0,0,1)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');

    maskContext.fillStyle = glow;

    maskContext.fillRect(
        0,
        0,
        WORLD_WIDTH,
        WORLD_HEIGHT
    );
}

// Tekent de lichtbundel van de zaklamp
function drawFlashlight(player) {
    const beamRadius = 235;
    const beamAngle = 0.52;
    const angle = player.angle || 0;

    // Maakt een lichtbundel die geleidelijk vervaagt
    const beam = maskContext.createRadialGradient(
        player.x,
        player.y,
        10,
        player.x,
        player.y,
        beamRadius
    );

    beam.addColorStop(0, 'rgba(0,0,0,0.98)');
    beam.addColorStop(1, 'rgba(0,0,0,0)');

    maskContext.fillStyle = beam;

    // Tekent de lichtbundel in de kijkrichting van de speler
    maskContext.beginPath();

    maskContext.moveTo(player.x, player.y);

    maskContext.arc(
        player.x,
        player.y,
        beamRadius,
        angle - beamAngle,
        angle + beamAngle
    );

    maskContext.closePath();
    maskContext.fill();
}

// Tekent de donkere laag over de volledige gamewereld
function drawDarkness(ctx, player, light) {
    maskContext.globalCompositeOperation = 'source-over';

    // Verwijdert de donkere laag van het vorige frame
    maskContext.clearRect(
        0,
        0,
        WORLD_WIDTH,
        WORLD_HEIGHT
    );

    // Maakt de gamewereld donker
    maskContext.fillStyle = 'rgba(2,5,8,0.91)';

    maskContext.fillRect(
        0,
        0,
        WORLD_WIDTH,
        WORLD_HEIGHT
    );

    // Verwijdert delen van de donkere laag om licht te maken
    maskContext.globalCompositeOperation = 'destination-out';

    drawAmbientLight(player, light);

    // Tekent alleen een lichtbundel wanneer de zaklamp aanstaat
    if (light) {
        drawFlashlight(player);
    }

    // Plaatst de donkere laag over de gamewereld
    ctx.drawImage(mask, 0, 0);
}


// =========================================
// Teksten en interactieaanwijzingen
// =========================================

// Controleert of een object dichtbij de speler is
function isNearby(player, object) {
    const distance = Math.hypot(
        player.x - object.x,
        player.y - object.y
    );

    return distance < INTERACTION_DISTANCE;
}

// Tekent de naam en het nummer van de huidige kamer
function drawRoomInformation(ctx, room, level) {
    ctx.font = '11px monospace';
    ctx.fillStyle = '#c8c0a9';

    const roomText =
        `SECTOR 0${room + 1}  /  ${level.name.toUpperCase()}`;

    ctx.fillText(roomText, 15, 22);
}

// Toont aanwijzingen wanneer de speler dichtbij een object staat
function drawInteractionHints(ctx, player, level, itemAvailable) {
    // Toont een aanwijzing bij een verzamelbaar voorwerp
    if (itemAvailable && isNearby(player, level.item)) {
        ctx.fillStyle = '#f0dca6';

        ctx.fillText(
            '[E] OPPAKKEN',
            level.item.x - 40,
            level.item.y - 22
        );
    }

    // Toont een aanwijzing bij de deur
    if (isNearby(player, level.door)) {
        ctx.fillStyle = '#e4cf99';

        ctx.fillText(
            '[E] DEUR',
            level.door.x - 52,
            level.door.y - 40
        );
    }
}


// =========================================
// Hoofdfunctie voor de grafische weergave
// =========================================

// Tekent alle grafische onderdelen van de gamewereld
export function renderWorld(ctx, state, level, hasItem) {
    const { player, enemy, time, room, light } = state;

    // Controleert of het voorwerp nog niet is verzameld
    const itemAvailable =
        level.item !== null &&
        level.item !== undefined &&
        !hasItem(state.inventory, level.item.type);

    // Tekent de omgeving
    drawFloor(ctx, room);
    drawWalls(ctx, level.walls);
    drawDecorations(ctx);
    drawDoor(ctx, level.door);

    // Tekent het voorwerp wanneer het nog beschikbaar is
    if (itemAvailable) {
        drawItem(ctx, level.item);
    }

    // Tekent de vijand vanaf de tweede kamer
    if (room > 0) {
        drawEnemy(ctx, enemy, player);
    }

    // Tekent de speler en zijn loopanimatie
    drawPlayer(ctx, player, time, light);

    // Voegt duisternis en lichteffecten toe
    drawDarkness(ctx, player, light);

    // Tekent de kamerinformatie en interactieaanwijzingen
    drawRoomInformation(ctx, room, level);

    drawInteractionHints(
        ctx,
        player,
        level,
        itemAvailable
    );
}
