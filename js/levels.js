
// Bevat de gegevens van alle kamers in de game
export const levels = [
    // Kamer 1: De opslagruimte
    {
        name: 'De opslagruimte',

        // Posities en afmetingen van de muren
        walls: [
            {
                x: 260,
                y: 0,
                w: 28,
                h: 320
            },
            {
                x: 500,
                y: 160,
                w: 28,
                h: 320
            }
        ],

        // Sleutel die de speler moet verzamelen
        item: {
            x: 390,
            y: 80,
            type: 'sleutel'
        },

        // Positie van de deur naar de volgende kamer
        door: {
            x: 760,
            y: 220
        }
    },

    // Kamer 2: De verlaten gang
    {
        name: 'De verlaten gang',

        // Posities en afmetingen van de muren
        walls: [
            {
                x: 230,
                y: 130,
                w: 28,
                h: 350
            },
            {
                x: 520,
                y: 0,
                w: 28,
                h: 300
            }
        ],

        // Aanwijzing voor de code van de uitgang
        item: {
            x: 390,
            y: 390,
            type: 'aanwijzing'
        },

        // Positie van de deur naar de volgende kamer
        door: {
            x: 760,
            y: 220
        }
    },

    // Kamer 3: De uitgang
    {
        name: 'De uitgang',

        // Posities en afmetingen van de muren
        walls: [
            {
                x: 280,
                y: 0,
                w: 28,
                h: 300
            },
            {
                x: 510,
                y: 180,
                w: 28,
                h: 300
            }
        ],

        // In deze kamer hoeft de speler niets te verzamelen
        item: null,

        // Positie van de uitgang met het codepaneel
        door: {
            x: 760,
            y: 220
        }
    }
];
