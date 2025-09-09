// Dungeon System Demo
import Dungeons from './dungeons.js';

console.log('=== CryptoScape Dungeon System Demo ===\n');

// Create a new dungeon instance
const dungeon = new Dungeons(null); // No scene needed for demo

// Generate a corporate tower dungeon
console.log('Generating Corporate Tower - Level 1...');
const summary = dungeon.genProcedural('corporate_tower', 1);
console.log('Dungeon Summary:', summary);

// Show debug information
console.log('\nDungeon Debug Info:');
console.log(dungeon.getDebugInfo());

// Print the dungeon map
console.log('\nDungeon Map:');
dungeon.printDungeonMap();

// Simulate player movement and interactions
console.log('\n=== Player Movement Demo ===');

// Set player at entrance
const entranceRoom = dungeon.rooms.find(room => room.isEntrance);
if (entranceRoom) {
    dungeon.playerPosition = { x: entranceRoom.centerX, y: entranceRoom.centerY };
    console.log(`Player starts at entrance: (${dungeon.playerPosition.x}, ${dungeon.playerPosition.y})`);

    // Move north
    console.log('\nMoving north...');
    if (dungeon.movePlayer('north')) {
        console.log(`Player moved to: (${dungeon.playerPosition.x}, ${dungeon.playerPosition.y})`);
    }

    // Try to open a chest if there are any in the current room
    const currentRoom = dungeon.getCurrentRoom();
    if (currentRoom && currentRoom.chests.length > 0) {
        console.log('\nOpening chest...');
        const chest = currentRoom.chests[0];
        dungeon.openChest(chest);
    }
}

// Show updated debug info
console.log('\n=== After Exploration ===');
console.log('Updated Debug Info:');
console.log(dungeon.getDebugInfo());

console.log('\n=== Demo Complete ===');
