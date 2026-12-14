
// Voegt een voorwerp toe aan de inventaris
export function collect(inventory, item) {
    // Voorkomt dat hetzelfde voorwerp meerdere keren wordt toegevoegd
    if (!hasItem(inventory, item)) {
        inventory.push(item);
    }
}

// Controleert of een voorwerp aanwezig is in de inventaris
export function hasItem(inventory, item) {
    return inventory.includes(item);
}
