// Forge System Demonstration
// This file showcases all the enhanced forge functionality

import Forge from './forge.js';
import Economy from './economy.js';

// Create a mock scene for demonstration
const mockScene = {
    player: {
        currency: 1000,
        name: 'DemoPlayer'
    },
    economy: null
};

// Initialize systems
const economy = new Economy(mockScene);
const forge = new Forge(mockScene);
mockScene.economy = economy;

console.log('='.repeat(60));
console.log('🛠️  CRYPTOSCAPE ENHANCED FORGE SYSTEM DEMO');
console.log('='.repeat(60));

function demoForgeSystem() {
    console.log('\n📊 INITIAL FORGE STATE:');
    console.log(JSON.stringify(forge.getStats(), null, 2));

    console.log('\n🏭 AVAILABLE FORGE TIERS:');
    const forgeInfo = forge.getForgeInfo();
    forgeInfo.tiers.forEach(tier => {
        console.log(`- ${tier.name} (Level ${tier.level}/${tier.maxLevel})`);
        console.log(`  Efficiency: ${tier.efficiency}, Cooldown: ${tier.cooldown}ms`);
        console.log(`  Max Quality: ${tier.maxQuality}, Description: ${tier.description}`);
    });

    console.log('\n🪙 AVAILABLE TOKEN TYPES:');
    forgeInfo.tokenTypes.forEach(token => {
        console.log(`- ${token.name} (${token.rarity})`);
        console.log(`  Value: ${token.baseValue}, Cost: ${token.mintingCost}`);
        console.log(`  Success Rate: ${(token.successRate * 100).toFixed(1)}%`);
    });

    console.log('\n⚡ QUALITY LEVELS:');
    Object.entries(forgeInfo.qualityLevels).forEach(([level, data]) => {
        console.log(`- Level ${level}: ${data.name} (${(data.multiplier * 100).toFixed(0)}% value, ${data.color})`);
    });

    console.log('\n🔨 CRAFTING RECIPES:');
    forgeInfo.recipes.forEach(recipe => {
        console.log(`- ${recipe.name}: ${recipe.description}`);
        console.log(`  Materials: ${JSON.stringify(recipe.materials)}`);
        console.log(`  Result: ${recipe.quantity}x ${recipe.result}`);
    });

    console.log('\n' + '='.repeat(40));
    console.log('🧪 TESTING FORGE FUNCTIONALITY');
    console.log('='.repeat(40));

    // Test minting different tokens
    console.log('\n🪙 TESTING TOKEN MINTING:');

    ['common', 'uncommon', 'rare', 'epic', 'legendary'].forEach(tokenType => {
        console.log(`\n--- Minting ${tokenType.toUpperCase()} token ---`);
        const result = forge.mintToken(tokenType);
        if (result.success) {
            console.log(`✅ Success! ${result.message}`);
            console.log(`   Quality: ${result.qualityName} (${result.quality})`);
            console.log(`   Value: ${result.value}`);
        } else {
            console.log(`❌ Failed: ${result.message}`);
        }
    });

    // Test forge upgrades
    console.log('\n⬆️ TESTING FORGE UPGRADES:');
    ['basic', 'advanced', 'quantum'].forEach(tier => {
        console.log(`\n--- Upgrading ${tier.toUpperCase()} forge ---`);
        const result = forge.upgradeForge(tier);
        if (result.success) {
            console.log(`✅ ${result.message}`);
        } else {
            console.log(`❌ ${result.message}`);
        }
    });

    // Test crafting
    console.log('\n🔧 TESTING CRAFTING:');
    forgeInfo.recipes.forEach(recipe => {
        console.log(`\n--- Crafting ${recipe.name} ---`);
        const result = forge.craftItem(recipe.id);
        if (result.success) {
            console.log(`✅ ${result.message}`);
        } else {
            console.log(`❌ ${result.message}`);
        }
    });

    // Test market integration
    console.log('\n💰 TESTING MARKET INTEGRATION:');
    const prices = forge.getMarketPrices();
    console.log('Market Prices:', JSON.stringify(prices, null, 2));

    // Test selling tokens
    console.log('\n--- Selling tokens ---');
    Object.entries(forge.tokens).forEach(([tokenType, count]) => {
        if (count > 0) {
            console.log(`Selling 1x ${tokenType}...`);
            const result = forge.sellToken(tokenType, 1);
            if (result.success) {
                console.log(`✅ ${result.message} (Tax: ${result.tax})`);
            }
        }
    });

    // Test buying materials
    console.log('\n--- Buying materials ---');
    ['metal', 'energy', 'rare_metal'].forEach(material => {
        const result = forge.buyMaterials(material, 5);
        if (result.success) {
            console.log(`✅ ${result.message}`);
        } else {
            console.log(`❌ ${result.message}`);
        }
    });

    // Show achievements
    console.log('\n🏆 ACHIEVEMENTS UNLOCKED:');
    const stats = forge.getStats();
    if (stats.achievements.length > 0) {
        stats.achievements.forEach(achievement => {
            console.log(`✅ ${achievement}`);
        });
    } else {
        console.log('No achievements unlocked yet');
    }

    console.log('\n📈 FINAL STATISTICS:');
    console.log(`Total Minted: ${stats.totalMinted}`);
    console.log(`Success Rate: ${stats.successRate}%`);
    console.log(`Current Tier: ${stats.currentTier} (Level ${stats.tierLevel})`);
    console.log(`Efficiency: ${stats.efficiency}`);
    console.log(`Materials:`, stats.materials);
    console.log(`Tokens:`, stats.tokens);

    console.log('\n💾 TESTING SAVE/LOAD FUNCTIONALITY:');
    const saveData = forge.saveState();
    console.log('Forge state saved');

    // Create new forge instance and load state
    const newForge = new Forge(mockScene);
    newForge.loadState(saveData);
    console.log('Forge state loaded successfully');

    console.log('\n' + '='.repeat(60));
    console.log('🎉 FORGE SYSTEM DEMO COMPLETE!');
    console.log('='.repeat(60));
}

// Run the demonstration
demoForgeSystem();

export default demoForgeSystem;
