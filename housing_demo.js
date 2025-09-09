import Housing from './housing.js';

// Create a mock scene for demo purposes
const mockScene = {
    player: {
        currency: 1000000,
        name: 'DemoPlayer'
    }
};

const housingSystem = new Housing(mockScene);

function demonstrateHousingSystem() {
    console.log('=== CryptoScape Housing System Demo ===\n');

    // Show initial state
    console.log('Initial player currency:', mockScene.player.currency);
    console.log('Available property types:', Object.keys(housingSystem.housingTypes).join(', '));

    // Purchase first property
    console.log('\n--- Purchasing Street Apartment ---');
    const apartment = housingSystem.purchaseProperty('street_apartment');
    console.log('Purchase successful:', apartment ? true : false);
    console.log('Remaining currency:', mockScene.player.currency);

    // Add tenants
    console.log('\n--- Adding Tenants ---');
    if (apartment) {
        housingSystem.addTenants(apartment.id, 2);
        console.log('Property after adding tenants:', housingSystem.getPropertyById(apartment.id));
    }

    // Purchase second property
    console.log('\n--- Purchasing Mid-Rise Unit ---');
    const midrise = housingSystem.purchaseProperty('midrise_unit');
    console.log('Purchase successful:', midrise ? true : false);
    console.log('Remaining currency:', mockScene.player.currency);

    // Upgrade first property
    console.log('\n--- Upgrading Street Apartment ---');
    if (apartment) {
        const upgradeSuccess = housingSystem.upgradeProperty(apartment.id);
        console.log('Upgrade successful:', upgradeSuccess);
        console.log('Upgraded property:', housingSystem.getPropertyById(apartment.id));
        console.log('Farming bonus after upgrade:', housingSystem.farmingBonus);
    }

    // Simulate some farming
    console.log('\n--- Farming Synthesis Demo ---');
    for (let i = 0; i < 5; i++) {
        const yield1 = housingSystem.farmSynth('basic');
        console.log(`Farm ${i + 1} yield: ${yield1}`);
    }

    // Upgrade to unlock special resources
    console.log('\n--- Upgrading to Level 3 for Neural Enhancers ---');
    if (apartment) {
        housingSystem.upgradeProperty(apartment.id);
        housingSystem.upgradeProperty(apartment.id);
        console.log('Special resources unlocked:', housingSystem.farmingBonus.specialResources);

        // Test special resource farming
        console.log('\n--- Testing Special Resource Farming ---');
        const neuralYield = housingSystem.farmSynth('neural');
        console.log(`Neural farming yield: ${neuralYield}`);
    }

    // Simulate market fluctuations
    console.log('\n--- Market Fluctuations Demo ---');
    const initialValue = apartment ? apartment.currentValue : 0;
    housingSystem.updateMarketTrends();
    const newValue = apartment ? housingSystem.getPropertyById(apartment.id).currentValue : 0;
    console.log(`Property value change: ${initialValue} -> ${newValue}`);

    // Collect rent
    console.log('\n--- Rent Collection ---');
    housingSystem.collectRent();
    console.log('Currency after rent collection:', mockScene.player.currency);

    // Show comprehensive report
    console.log('\n--- Housing System Report ---');
    const report = housingSystem.getHousingReport();
    console.log('Report:', JSON.stringify(report, null, 2));

    // Maintenance demo
    console.log('\n--- Maintenance Demo ---');
    if (apartment) {
        housingSystem.applyPropertyDeterioration();
        console.log('Property condition after deterioration:', housingSystem.getPropertyById(apartment.id).condition);
        housingSystem.performMaintenance(apartment.id);
        console.log('Property condition after maintenance:', housingSystem.getPropertyById(apartment.id).condition);
        console.log('Currency after maintenance:', mockScene.player.currency);
    }

    console.log('\n=== Demo Complete ===');
}

// Run the demo
demonstrateHousingSystem();

export default housingSystem;
