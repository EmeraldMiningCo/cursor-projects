// Events System Demo for CryptoScape
// This demonstrates the enhanced events functionality

import Events from './events.js';

// Create a mock scene for demonstration
const mockScene = {
    addEventListener: () => {},
    removeEventListener: () => {}
};

// Initialize the events system
const eventsSystem = new Events(mockScene);

console.log('🚀 CryptoScape Events System Demo');
console.log('==================================');

// Demonstrate event triggering
console.log('\n1. Triggering a Resource Boom event:');
eventsSystem.triggerEvent('resource_boom');

console.log('\n2. Triggering a Corporate Raid event:');
eventsSystem.triggerEvent('corporate_raid');

console.log('\n3. Triggering a Data Breach event:');
eventsSystem.triggerEvent('data_breach');

console.log('\n4. Getting active events:');
const activeEvents = eventsSystem.getActiveEvents();
console.log(`Active events: ${activeEvents.length}`);
activeEvents.forEach(event => {
    console.log(`  - ${event.name} (${event.rarity})`);
});

console.log('\n5. Getting upcoming events:');
const upcomingEvents = eventsSystem.getUpcomingEvents();
console.log(`Next ${upcomingEvents.length} upcoming events:`);
upcomingEvents.slice(0, 3).forEach(event => {
    const minutesUntil = Math.floor(event.timeUntil / 60000);
    console.log(`  - ${event.name} in ${minutesUntil} minutes (${event.rarity})`);
});

console.log('\n6. Getting current effects:');
const currentEffects = eventsSystem.getCurrentEffects();
console.log('Current active effects:');
Object.keys(currentEffects).forEach(category => {
    const effects = Object.keys(currentEffects[category]);
    if (effects.length > 0) {
        console.log(`  ${category}: ${effects.join(', ')}`);
    }
});

console.log('\n7. Event history:');
const history = eventsSystem.getEventHistory(5);
console.log(`Last ${history.length} events:`);
history.forEach(event => {
    const status = event.active ? 'Active' : 'Ended';
    console.log(`  - ${event.name} (${status})`);
});

// Simulate time passing and event updates
console.log('\n8. Simulating event updates (checking for expired events):');
setTimeout(() => {
    eventsSystem.update();
    console.log('Events updated. Check console for any ended events.');
}, 1000);

// Demonstrate legacy method compatibility
console.log('\n9. Testing legacy methods:');
console.log('Calling boomSpawn() (now triggers resource_boom):');
eventsSystem.boomSpawn();

console.log('Calling seasonalGen() (now triggers festival_neon):');
eventsSystem.seasonalGen();

console.log('\nDemo complete! The events system is now much more robust with:');
console.log('- 10 different cyberpunk-themed event types');
console.log('- Automated scheduling with rarity-based intervals');
console.log('- Event effects that can impact gameplay');
console.log('- Notification system for players');
console.log('- Event history and state management');
console.log('- Integration with game economy and mechanics');
