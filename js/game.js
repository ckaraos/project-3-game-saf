
// =========================================
// Imports van JavaScript-modules
// =========================================

import { renderWorld } from './render.js';
import { levels } from './levels.js';
import { movePlayer } from './player.js';
import { collect, hasItem } from './inventory.js';
import { validateCode } from './puzzles.js';
import { updateBattery, toggleLight } from './flashlight.js';
import { updateEnemy } from './enemies.js';


// =========================================
// Algemene spelinstellingen
// =========================================

const MAX_HEALTH = 3;
const MAX_BATTERY = 100;
const BATTERY_RECHARGE = 35;
const INTERACTION_DISTANCE = 55;
const MAX_DELTA_TIME = 0.05;

const PLAYER_START = {
    x: 60,
    y: 220
};

const ENEMY_START = {
    x: 660,
    y: 240
};

const SCREENS = [
    'menu',
    'instructions',
    'play',
    'overlay',
    'settingsPanel'
];


// =========================================
// DOM-elementen en spelstatus
// =========================================

// Haalt een HTML-element op aan de hand van zijn ID
const $ = (id) => document.getElementById(id);

// Haalt de 2D-context van het canvas op
const ctx = $('world').getContext('2d');

// Houdt ingedrukte toetsen bij
const keys = new Set();

// Algemene variabelen voor de spelstatus
let state;
let mode = 'menu';
let lastFrameTime = 0;
let audioContext;
let settingsFrom = 'menu';


// =========================================
// LocalStorage
// =========================================

// Leest opgeslagen gegevens uit de browser
function read(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

// Slaat gegevens lokaal op in de browser
function save(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // De game blijft werken wanneer opslag niet beschikbaar is
    }
}


// =========================================
// Geluidseffecten
// =========================================

// Speelt een kort geluid af bij een interactie
function beep() {
    if (!$('sound').checked) {
        return;
    }

    try {
        audioContext ||= new AudioContext();

        audioContext.resume().catch(() => {
            // Geluid is mogelijk geblokkeerd door de browser
        });

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.frequency.value = 440;
        gain.gain.value = 0.04;

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.12);
    } catch {
        // De game blijft werken wanneer audio niet beschikbaar is
    }
}

// Speelt een voetstapgeluid af wanneer de speler beweegt
function footstep() {
    if (!$('sound').checked || !audioContext) {
        return;
    }

    try {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const currentTime = audioContext.currentTime;

        oscillator.type = 'triangle';

        oscillator.frequency.setValueAtTime(75, currentTime);

        gain.gain.setValueAtTime(0.035, currentTime);

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            currentTime + 0.09
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(currentTime + 0.1);
    } catch {
        // Voorkomt dat een audiofout de game onderbreekt
    }
}


// =========================================
// Schermbeheer
// =========================================

// Toont het gekozen scherm en verbergt de overige schermen
function show(screen) {
    for (const id of SCREENS) {
        $(id).hidden = id !== screen;
    }
}

// Keert terug naar het hoofdmenu
function home() {
    mode = 'menu';

    keys.clear();

    show('menu');

    // Haalt de beste opgeslagen speeltijd op
    const bestTime = Number(read('escapeBest'));

    $('best').textContent =
        bestTime > 0 && Number.isFinite(bestTime)
            ? `Beste tijd: ${bestTime.toFixed(1)} s`
            : '';
}

// Toont een melding tijdens het spelen
function message(text) {
    $('message').textContent = text;
}

// Toont een pauze-, puzzel-, winst- of verliesscherm
function overlay(type, title, text) {
    mode = type;

    keys.clear();

    show('overlay');

    $('overlayTitle').textContent = title;
    $('overlayText').textContent = text;

    // Bepaalt welke onderdelen zichtbaar moeten zijn
    $('codeForm').hidden = type !== 'puzzle';
    $('hint').hidden = type !== 'puzzle';
    $('pauseSettings').hidden = type !== 'pause';

    $('resume').hidden = !['pause', 'puzzle'].includes(type);

    $('resume').textContent =
        type === 'puzzle' ? 'Annuleren' : 'Verder spelen';

    // Verwijdert eerdere invoer en feedback
    $('feedback').textContent = '';
    $('code').value = '';

    // Plaatst de cursor automatisch in het codeveld
    if (type === 'puzzle') {
        $('code').focus();
    }
}

// Hervat de game
function resume() {
    mode = 'play';

    keys.clear();

    show('play');
}


// =========================================
// Game starten
// =========================================

// Maakt een nieuwe spelstatus aan
function start() {
    beep();

    state = {
        room: 0,

        player: {
            ...PLAYER_START
        },

        inventory: [],

        health: MAX_HEALTH,
        battery: MAX_BATTERY,
        light: true,
        time: 0,

        enemy: {
            ...ENEMY_START
        },

        cooldown: 0
    };

    mode = 'play';

    keys.clear();

    show('play');

    draw();

    message(
        'Je wordt wakker in een verlaten gebouw. ' +
        'Zoek de sleutel. Druk E dichtbij een voorwerp.'
    );
}


// =========================================
// Interactie met voorwerpen en deuren
// =========================================

// Controleert of een voorwerp dichtbij de speler is
function isNearby(object) {
    const distance = Math.hypot(
        state.player.x - object.x,
        state.player.y - object.y
    );

    return distance < INTERACTION_DISTANCE;
}

// Laat de speler voorwerpen verzamelen en deuren gebruiken
function interact() {
    const level = levels[state.room];

    // Controleert of de speler een voorwerp kan verzamelen
    if (
        level.item &&
        isNearby(level.item) &&
        !hasItem(state.inventory, level.item.type)
    ) {
        collect(state.inventory, level.item.type);

        beep();

        if (level.item.type === 'sleutel') {
            message('Sleutel gevonden!');
        } else {
            message(
                'Aanwijzing gevonden! ' +
                'Bekijk je inventaris om de code te lezen.'
            );
        }

        return;
    }

    // Controleert of de speler dichtbij de deur staat
    if (!isNearby(level.door)) {
        message('Ga dichter bij een voorwerp of deur.');

        return;
    }

    // In kamer 1 is een sleutel nodig
    if (
        state.room === 0 &&
        !hasItem(state.inventory, 'sleutel')
    ) {
        message('De deur zit op slot. Zoek de sleutel.');

        return;
    }

    // In kamer 2 is een aanwijzing nodig
    if (
        state.room === 1 &&
        !hasItem(state.inventory, 'aanwijzing')
    ) {
        message('Zoek eerst de aanwijzing.');

        return;
    }

    // Opent het codepaneel in de laatste kamer
    if (state.room === levels.length - 1) {
        overlay(
            'puzzle',
            'Codepaneel',
            'Voer de code van de uitgang in.'
        );

        return;
    }

    // Gaat naar de volgende kamer
    nextRoom();
}


// =========================================
// Kamerovergangen
// =========================================

// Bereidt de volgende kamer voor
function nextRoom() {
    state.room++;

    // Zet de vijand terug op zijn beginpositie
    state.enemy = {
        ...ENEMY_START
    };

    state.cooldown = 0;

    // Laadt een gedeelte van de batterij opnieuw op
    state.battery = Math.min(
        MAX_BATTERY,
        state.battery + BATTERY_RECHARGE
    );

    // Activeert de zaklamp opnieuw
    state.light = true;

    // Zet de speler op de beginpositie van de nieuwe kamer
    state.player = {
        ...PLAYER_START
    };

    message(`Nieuwe kamer: ${levels[state.room].name}`);

    beep();
}


// =========================================
// Grafische weergave en spelinformatie
// =========================================

// Tekent de gamewereld en werkt de interface bij
function draw() {
    const level = levels[state.room];

    // Tekent de kamer, speler, vijanden en voorwerpen
    renderWorld(ctx, state, level, hasItem);

    updateHUD();
}

// Werkt de zichtbare spelinformatie bij
function updateHUD() {
    const level = levels[state.room];

    // Werkt de batterijbalk bij
    $('batteryBar').value = state.battery;

    // Berekent het aantal volle en lege hartjes
    const currentHealth = Math.max(
        0,
        Math.min(MAX_HEALTH, state.health)
    );

    const fullHearts = '♥'.repeat(currentHealth);
    const emptyHearts = '♡'.repeat(MAX_HEALTH - currentHealth);

    $('healthBar').textContent = fullHearts + emptyHearts;

    // Toont de verzamelde voorwerpen
    const inventoryText = state.inventory
        .map((item) => {
            if (item === 'aanwijzing') {
                return 'Aanwijzing: 1947';
            }

            return item;
        })
        .join(' · ');

    $('inventoryText').textContent =
        inventoryText || 'Nog geen voorwerpen';

    // Toont de algemene spelinformatie
    $('hud').textContent =
        `Kamer ${state.room + 1}/${levels.length} · ${level.name} | ` +
        `Levens: ${state.health} | ` +
        `Batterij: ${Math.ceil(state.battery)}% | ` +
        `${state.time.toFixed(1)} s | ` +
        `Inventory: ${state.inventory.join(', ') || 'leeg'}`;
}


// =========================================
// Beweging en animatie
// =========================================

// Werkt de positie en loopanimatie van de speler bij
function updatePlayer(dt) {
    const previousX = state.player.x;
    const previousY = state.player.y;

    // Verplaatst de speler en controleert botsingen
    movePlayer(
        state.player,
        keys,
        levels[state.room].walls,
        dt
    );

    // Berekent hoeveel de speler is verplaatst
    const movementX = state.player.x - previousX;
    const movementY = state.player.y - previousY;

    // Controleert of de speler daadwerkelijk beweegt
    state.player.moving =
        Math.hypot(movementX, movementY) > 0;

    if (state.player.moving) {
        // Berekent de richting waarin de speler kijkt
        state.player.angle = Math.atan2(
            movementY,
            movementX
        );

        // Speelt regelmatig een voetstapgeluid af
        const currentStep = Math.floor(state.time * 3);
        const previousStep = Math.floor((state.time - dt) * 3);

        if (currentStep !== previousStep) {
            footstep();
        }
    }
}


// =========================================
// Game loop
// =========================================

// Wordt uitgevoerd bij ieder nieuw frame
function frame(now) {
    // Berekent de verstreken tijd tussen twee frames
    const dt = lastFrameTime
        ? Math.min(
            (now - lastFrameTime) / 1000,
            MAX_DELTA_TIME
        )
        : 0;

    lastFrameTime = now;

    // Werkt de game alleen bij wanneer deze actief is
    if (mode === 'play') {
        state.time += dt;

        updatePlayer(dt);
        updateBattery(state, dt);
        updateEnemy(state, dt);

        draw();

        // Controleert of de speler alle levens heeft verloren
        if (state.health <= 0) {
            overlay(
                'lost',
                'Game Over',
                'Je hebt geen levens meer.'
            );
        }
    }

    // Vraagt het volgende animatieframe aan
    requestAnimationFrame(frame);
}


// =========================================
// Toetsenbordbediening
// =========================================

// Registreert ingedrukte toetsen
window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();

    if (mode === 'play') {
        const preventedKeys = [
            'arrowup',
            'arrowdown',
            'arrowleft',
            'arrowright',
            ' '
        ];

        // Voorkomt dat de pagina tijdens het spelen scrolt
        if (preventedKeys.includes(key)) {
            event.preventDefault();
        }

        keys.add(key);

        // Voorkomt herhaalde interacties bij ingedrukte toetsen
        if (!event.repeat) {
            if (key === 'e') {
                interact();
            }

            if (key === 'f') {
                toggleLight(state);
            }

            if (key === 'escape') {
                overlay(
                    'pause',
                    'Gepauzeerd',
                    'Neem even de tijd.'
                );
            }
        }
    } else if (
        key === 'escape' &&
        ['pause', 'puzzle'].includes(mode) &&
        $('settingsPanel').hidden
    ) {
        resume();
    }
});

// Verwijdert een toets wanneer deze wordt losgelaten
window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
});

// Voorkomt dat toetsen actief blijven bij verlies van focus
window.addEventListener('blur', () => {
    keys.clear();
});

// Pauzeert automatisch wanneer het tabblad wordt verlaten
document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'play') {
        overlay(
            'pause',
            'Gepauzeerd',
            'Het venster is niet actief.'
        );
    }
});


// =========================================
// Mobiele bediening
// =========================================

// Interactieknop voor mobiele apparaten
$('interact').addEventListener('click', () => {
    if (mode === 'play') {
        interact();
    }
});

// Registreert de mobiele richtingsknoppen
for (const button of document.querySelectorAll('[data-key]')) {
    const key = button.dataset.key;

    // Activeert een richting wanneer de knop wordt ingedrukt
    button.addEventListener('pointerdown', (event) => {
        event.preventDefault();

        button.setPointerCapture(event.pointerId);

        if (mode === 'play') {
            keys.add(key);
        }
    });

    // Stopt de beweging wanneer de knop wordt losgelaten
    const pointerEvents = [
        'pointerup',
        'pointercancel',
        'lostpointercapture'
    ];

    for (const eventType of pointerEvents) {
        button.addEventListener(eventType, () => {
            keys.delete(key);
        });
    }
}


// =========================================
// Hoofdmenu en algemene knoppen
// =========================================

// Start een nieuwe game
$('start').addEventListener('click', start);

// Opent de speluitleg
$('help').addEventListener('click', () => {
    show('instructions');
});

// Keert terug naar het hoofdmenu
$('back').addEventListener('click', home);
$('home').addEventListener('click', home);

// Start de game opnieuw
$('restart').addEventListener('click', start);

// Hervat de game
$('resume').addEventListener('click', resume);

// Pauzeert de game
$('pause').addEventListener('click', () => {
    if (mode === 'play') {
        overlay(
            'pause',
            'Gepauzeerd',
            'Neem even de tijd.'
        );
    }
});

// Schakelt de zaklamp aan of uit
$('light').addEventListener('click', () => {
    if (mode === 'play') {
        toggleLight(state);
    }
});


// =========================================
// Instellingen
// =========================================

// Laadt de opgeslagen geluidsinstelling
$('sound').checked = read('escapeSound') === 'true';

// Slaat wijzigingen van de geluidsinstelling op
$('sound').addEventListener('change', () => {
    save('escapeSound', $('sound').checked);
});

// Opent instellingen vanuit het hoofdmenu
$('settings').addEventListener('click', () => {
    settingsFrom = 'menu';
    mode = 'settings';

    show('settingsPanel');
});

// Opent instellingen vanuit het pauzemenu
$('pauseSettings').addEventListener('click', () => {
    settingsFrom = 'pause';
    mode = 'settings';

    show('settingsPanel');
});

// Keert terug naar het vorige scherm
$('settingsBack').addEventListener('click', () => {
    if (settingsFrom === 'pause') {
        overlay(
            'pause',
            'Gepauzeerd',
            'Neem even de tijd.'
        );
    } else {
        home();
    }
});


// =========================================
// Puzzel en overwinning
// =========================================

// Controleert de ingevoerde uitgangscode
$('codeForm').addEventListener('submit', (event) => {
    event.preventDefault();

    const enteredCode = $('code').value;

    // Controleert of de code correct is
    if (!validateCode(enteredCode)) {
        $('feedback').textContent =
            'Onjuiste code. Probeer opnieuw.';

        return;
    }

    // Haalt de beste opgeslagen speeltijd op
    const bestTime = Number(read('escapeBest'));

    // Slaat de nieuwe tijd op wanneer deze beter is
    if (
        !Number.isFinite(bestTime) ||
        bestTime <= 0 ||
        state.time < bestTime
    ) {
        save('escapeBest', state.time);
    }

    beep();

    // Toont het overwinningsscherm
    overlay(
        'won',
        'Victory – ontsnapt!',
        `Je tijd: ${state.time.toFixed(1)} seconden.`
    );
});

// Geeft de speler een hint voor de uitgangscode
$('hint').addEventListener('click', () => {
    $('feedback').textContent =
        'Bekijk de gevonden aanwijzing in je inventaris: 1947.';
});


// =========================================
// Initialisatie
// =========================================

// Toont het hoofdmenu bij het openen van de game
home();

// Start de game loop
requestAnimationFrame(frame);
