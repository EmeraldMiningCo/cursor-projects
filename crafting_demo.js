import { Crafting, PlayerSkills } from './crafting.js';
import Inventory from './inventory.js';

// Mock character data for demonstration
const mockCharacterData = {
    name: 'DemoPlayer',
    skills: {
        HardwareFabrication: { level: 3, xp: 150 },
        SynthSynthesis: { level: 2, xp: 80 },
        BlockchainEngineering: { level: 1, xp: 0 },
        CryptoForging: { level: 1, xp: 25 }
    }
};

// Create instances
const inventory = new Inventory(null); // null scene for demo
const crafting = new Crafting(null, inventory, mockCharacterData); // null scene for demo

console.log('=== CryptoScape Enhanced Crafting System Demo ===\n');

// Show initial inventory
console.log('Initial Inventory:');
console.log(inventory.getInventorySummary());
console.log();

// Show available recipes
console.log('Available Recipes:');
const availableRecipes = crafting.getAvailableRecipes();
availableRecipes.forEach(recipe => {
    if (recipe.canCraft) {
        console.log(`✓ ${recipe.name} (Level ${recipe.levelRequired} ${recipe.skill})`);
        console.log(`  Materials: ${recipe.materials.map(m => `${m.quantity}x ${m.item}`).join(', ')}`);
        console.log(`  Time: ${recipe.craftingTime/1000}s, Success: ${(recipe.successRate*100).toFixed(1)}%`);
        console.log();
    }
});

// Demonstrate crafting
console.log('=== Crafting Demonstration ===');

// Try to craft a basic processor
console.log('Attempting to craft Basic Neural Processor...');
const craftResult = crafting.startCrafting('basic_processor');
if (craftResult) {
    console.log('Crafting started successfully!\n');
} else {
    console.log('Failed to start crafting.\n');
}

// Try to craft something that requires higher level
console.log('Attempting to craft Cybernetic Arm (requires level 5)...');
const craftResult2 = crafting.startCrafting('cybernetic_arm');
if (!craftResult2) {
    console.log('Cannot craft - insufficient skill level.\n');
}

// Simulate crafting completion (normally this would happen over time)
console.log('=== Simulating Crafting Completion ===');
setTimeout(() => {
    crafting.update(); // This would complete the crafting

    console.log('\nFinal Inventory:');
    console.log(inventory.getInventorySummary());

    console.log('\nFinal Skills:');
    console.log('Hardware Fabrication:', mockCharacterData.skills.HardwareFabrication);
}, 31000); // Wait for crafting to complete

export { crafting, inventory, mockCharacterData };
