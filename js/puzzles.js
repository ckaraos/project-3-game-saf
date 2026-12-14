
// De juiste code om de uitgang te openen
const CORRECT_CODE = '1947';

// Controleert of de ingevoerde code geldig en correct is
export function validateCode(code) {
    // Controleert of de code uit precies vier cijfers bestaat
    const isValidFormat = /^\d{4}$/.test(code);

    // Controleert of de ingevoerde code overeenkomt met de juiste code
    const isCorrectCode = code === CORRECT_CODE;

    return isValidFormat && isCorrectCode;
}
