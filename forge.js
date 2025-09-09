class Forge {
    constructor(scene) {
        this.scene = scene;

        // Forge tiers and upgrade system
        this.forgeTiers = {
            basic: {
                level: 1,
                maxLevel: 5,
                name: "Basic Forge",
                upgradeCost: { currency: 500, materials: { metal: 10, energy: 5 } },
                efficiency: 1.0,
                cooldown: 5000,
                maxQuality: 1,
                description: "Basic token minting capabilities"
            },
            advanced: {
                level: 0,
                maxLevel: 10,
                name: "Advanced Forge",
                upgradeCost: { currency: 2500, materials: { metal: 50, energy: 25, rare_metal: 5 } },
                efficiency: 1.5,
                cooldown: 3000,
                maxQuality: 2,
                description: "Enhanced minting with quality control",
                requires: { basic: 3 }
            },
            quantum: {
                level: 0,
                maxLevel: 15,
                name: "Quantum Forge",
                upgradeCost: { currency: 10000, materials: { metal: 200, energy: 100, rare_metal: 25, data_crystal: 10 } },
                efficiency: 2.5,
                cooldown: 1000,
                maxQuality: 3,
                description: "Quantum-enhanced forging with rare materials",
                requires: { advanced: 7 }
            },
            legendary: {
                level: 0,
                maxLevel: 20,
                name: "Legendary Forge",
                upgradeCost: { currency: 50000, materials: { metal: 500, energy: 250, rare_metal: 100, data_crystal: 50, legendary_core: 1 } },
                efficiency: 4.0,
                cooldown: 500,
                maxQuality: 4,
                description: "Legendary forging capabilities",
                requires: { quantum: 12 }
            }
        };

        // Token types with rarities and values
        this.tokenTypes = {
            common: {
                name: "Common Token",
                rarity: "common",
                baseValue: 1,
                materials: { metal: 1 },
                mintingCost: 0.1,
                successRate: 0.95,
                description: "Basic digital token"
            },
            uncommon: {
                name: "Uncommon Token",
                rarity: "uncommon",
                baseValue: 5,
                materials: { metal: 2, energy: 1 },
                mintingCost: 0.5,
                successRate: 0.85,
                description: "Enhanced token with better value"
            },
            rare: {
                name: "Rare Token",
                rarity: "rare",
                baseValue: 25,
                materials: { rare_metal: 3, energy: 2 },
                mintingCost: 2.5,
                successRate: 0.70,
                description: "Rare token with high market value"
            },
            epic: {
                name: "Epic Token",
                rarity: "epic",
                baseValue: 125,
                materials: { rare_metal: 10, data_crystal: 5, energy: 5 },
                mintingCost: 12.5,
                successRate: 0.50,
                description: "Epic token with exceptional value"
            },
            legendary: {
                name: "Legendary Token",
                rarity: "legendary",
                baseValue: 625,
                materials: { legendary_core: 1, data_crystal: 20, energy: 10 },
                mintingCost: 62.5,
                successRate: 0.25,
                description: "Legendary token of immense value"
            }
        };

        // Quality levels
        this.qualityLevels = {
            1: { name: "Poor", multiplier: 0.5, color: "#8B8B8B" },
            2: { name: "Standard", multiplier: 1.0, color: "#FFFFFF" },
            3: { name: "Superior", multiplier: 1.5, color: "#00FF00" },
            4: { name: "Exquisite", multiplier: 2.0, color: "#FFD700" },
            5: { name: "Legendary", multiplier: 3.0, color: "#FF6B35" }
        };

        // Crafting recipes
        this.recipes = {
            energy_cell: {
                name: "Energy Cell",
                materials: { metal: 2, energy: 1 },
                result: "energy_cell",
                quantity: 1,
                description: "Converts materials into usable energy"
            },
            rare_metal_alloy: {
                name: "Rare Metal Alloy",
                materials: { rare_metal: 3, metal: 5 },
                result: "rare_metal_alloy",
                quantity: 1,
                description: "Combines rare metals for advanced crafting"
            },
            data_crystal_enhanced: {
                name: "Enhanced Data Crystal",
                materials: { data_crystal: 2, energy: 3 },
                result: "data_crystal_enhanced",
                quantity: 1,
                description: "Enhances data crystals with energy"
            }
        };

        // Forge state
        this.currentTier = 'basic';
        this.materials = {
            metal: 100,
            energy: 50,
            rare_metal: 10,
            data_crystal: 5,
            legendary_core: 0
        };
        this.tokens = {};
        this.lastMintTime = 0;
        this.totalMinted = 0;
        this.successCount = 0;
        this.failureCount = 0;
        this.achievements = [];

        // Initialize tokens
        Object.keys(this.tokenTypes).forEach(type => {
            this.tokens[type] = 0;
        });

        console.log('Forge initialized with enhanced capabilities');
    }

    // Upgrade forge tier
    upgradeForge(tier) {
        const tierData = this.forgeTiers[tier];
        if (!tierData) {
            console.error(`Unknown forge tier: ${tier}`);
            return { success: false, message: "Unknown forge tier" };
        }

        // Check requirements
        if (tierData.requires) {
            for (const [reqTier, reqLevel] of Object.entries(tierData.requires)) {
                if (this.forgeTiers[reqTier].level < reqLevel) {
                    return {
                        success: false,
                        message: `Requires ${reqTier} forge level ${reqLevel}`
                    };
                }
            }
        }

        // Check current level
        if (tierData.level >= tierData.maxLevel) {
            return { success: false, message: "Maximum level reached" };
        }

        // Check costs
        const costs = tierData.upgradeCost;
        if (!this.checkCosts(costs)) {
            return { success: false, message: "Insufficient resources" };
        }

        // Apply costs
        this.applyCosts(costs);

        // Upgrade tier
        tierData.level += 1;
        console.log(`Forge ${tier} upgraded to level ${tierData.level}`);

        // Unlock achievements
        this.checkAchievements('forge_upgrade', tier);

        return {
            success: true,
            message: `${tierData.name} upgraded to level ${tierData.level}`,
            newLevel: tierData.level
        };
    }

    // Check if player has enough resources
    checkCosts(costs) {
        // Check currency
        if (costs.currency && this.scene.player.currency < costs.currency) {
            return false;
        }

        // Check materials
        if (costs.materials) {
            for (const [material, amount] of Object.entries(costs.materials)) {
                if (!this.materials[material] || this.materials[material] < amount) {
                    return false;
                }
            }
        }

        return true;
    }

    // Apply resource costs
    applyCosts(costs) {
        if (costs.currency) {
            this.scene.player.currency -= costs.currency;
        }

        if (costs.materials) {
            for (const [material, amount] of Object.entries(costs.materials)) {
                this.materials[material] -= amount;
            }
        }
    }

    // Mint token with enhanced logic
    mintToken(tokenType) {
        const tokenData = this.tokenTypes[tokenType];
        if (!tokenData) {
            console.error(`Unknown token type: ${tokenType}`);
            return { success: false, message: "Unknown token type" };
        }

        const tierData = this.forgeTiers[this.currentTier];

        // Check cooldown
        const now = Date.now();
        const timeSinceLastMint = now - this.lastMintTime;
        if (timeSinceLastMint < tierData.cooldown) {
            const remainingTime = Math.ceil((tierData.cooldown - timeSinceLastMint) / 1000);
            return {
                success: false,
                message: `Forge cooling down. ${remainingTime}s remaining`
            };
        }

        // Check materials
        if (!this.checkCosts({ materials: tokenData.materials })) {
            return { success: false, message: "Insufficient materials" };
        }

        // Check currency
        if (this.scene.player.currency < tokenData.mintingCost) {
            return { success: false, message: "Insufficient currency" };
        }

        // Calculate success chance with forge efficiency
        let successRate = tokenData.successRate * tierData.efficiency;
        successRate = Math.min(successRate, 0.95); // Cap at 95%

        const roll = Math.random();
        const success = roll < successRate;

        this.lastMintTime = now;
        this.totalMinted += 1;

        if (success) {
            this.successCount += 1;

            // Calculate quality
            const qualityRoll = Math.random();
            let quality = 1;
            const qualityThresholds = [0.6, 0.8, 0.95, 1.0];

            for (let i = 0; i < qualityThresholds.length; i++) {
                if (qualityRoll < qualityThresholds[i]) {
                    quality = Math.min(i + 2, tierData.maxQuality + 1);
                    break;
                }
            }

            // Apply costs
            this.applyCosts({ materials: tokenData.materials, currency: tokenData.mintingCost });

            // Add token
            this.tokens[tokenType] += 1;

            // Calculate actual value with quality multiplier
            const finalValue = tokenData.baseValue * this.qualityLevels[quality].multiplier;

            console.log(`Successfully minted ${this.qualityLevels[quality].name} ${tokenData.name} (Value: ${finalValue})`);

            // Check achievements
            this.checkAchievements('token_mint', { type: tokenType, quality: quality });

            return {
                success: true,
                token: tokenData.name,
                quality: quality,
                qualityName: this.qualityLevels[quality].name,
                value: finalValue,
                message: `Minted ${this.qualityLevels[quality].name} ${tokenData.name}`
            };
        } else {
            this.failureCount += 1;

            // Partial material loss on failure
            const partialLoss = {};
            for (const [material, amount] of Object.entries(tokenData.materials)) {
                partialLoss[material] = Math.floor(amount * 0.3);
            }
            this.applyCosts({ materials: partialLoss });

            console.log(`Failed to mint ${tokenData.name}`);

            return {
                success: false,
                message: `Failed to mint ${tokenData.name}. Lost some materials.`
            };
        }
    }

    // Add materials to forge
    addMaterials(materialType, amount) {
        if (!this.materials[materialType]) {
            this.materials[materialType] = 0;
        }
        this.materials[materialType] += amount;
        console.log(`Added ${amount} ${materialType} to forge`);

        return {
            success: true,
            material: materialType,
            amount: amount,
            total: this.materials[materialType]
        };
    }

    // Sell token on the market (integrates with economy system)
    sellToken(tokenType, quantity = 1) {
        if (!this.tokens[tokenType] || this.tokens[tokenType] < quantity) {
            return { success: false, message: "Insufficient tokens" };
        }

        const tokenData = this.tokenTypes[tokenType];
        const basePrice = tokenData.baseValue;

        // Get market price from economy system if available
        let marketPrice = basePrice;
        if (this.scene.economy && this.scene.economy.getCommodityPrice) {
            const marketMultiplier = this.scene.economy.getCommodityPrice('crypto_token') / 100;
            marketPrice = basePrice * marketMultiplier;
        }

        // Apply quality bonus (assuming average quality for bulk sales)
        const qualityMultiplier = 1.25; // Average quality multiplier
        const finalPrice = marketPrice * qualityMultiplier;

        // Calculate taxes
        let taxAmount = 0;
        if (this.scene.economy && this.scene.economy.taxation) {
            taxAmount = finalPrice * quantity * this.scene.economy.taxation.transactionTax;
        }

        const netValue = (finalPrice * quantity) - taxAmount;

        // Remove tokens
        this.tokens[tokenType] -= quantity;

        // Add currency (before tax deduction)
        this.scene.player.currency += netValue;

        // Add tax to economy system
        if (this.scene.economy && this.scene.economy.taxation) {
            this.scene.economy.taxation.taxCollected += taxAmount;
            this.scene.economy.statistics.totalTransactions++;
            this.scene.economy.statistics.totalVolume += (finalPrice * quantity);
        }

        console.log(`Sold ${quantity}x ${tokenData.name} for ${netValue} (tax: ${taxAmount})`);

        return {
            success: true,
            token: tokenData.name,
            quantity: quantity,
            pricePerUnit: finalPrice,
            totalValue: netValue,
            tax: taxAmount,
            message: `Sold ${quantity}x ${tokenData.name} for ${netValue}`
        };
    }

    // Buy materials from market (integrates with economy system)
    buyMaterials(materialType, quantity) {
        // Get price from economy system
        let pricePerUnit = 10; // Default price
        if (this.scene.economy && this.scene.economy.getCommodityPrice) {
            // Map forge materials to economy commodities
            const commodityMap = {
                metal: 'rare_metal',
                energy: 'energy_cell',
                rare_metal: 'rare_metal',
                data_crystal: 'data_crystal'
            };

            const commodity = commodityMap[materialType] || 'rare_metal';
            pricePerUnit = this.scene.economy.getCommodityPrice(commodity);
        }

        const totalCost = pricePerUnit * quantity;

        // Check if player has enough currency
        if (this.scene.player.currency < totalCost) {
            return { success: false, message: "Insufficient currency" };
        }

        // Apply transaction tax
        let taxAmount = 0;
        if (this.scene.economy && this.scene.economy.taxation) {
            taxAmount = totalCost * this.scene.economy.taxation.transactionTax;
        }

        const finalCost = totalCost + taxAmount;

        if (this.scene.player.currency < finalCost) {
            return { success: false, message: "Insufficient currency (including tax)" };
        }

        // Complete transaction
        this.scene.player.currency -= finalCost;
        this.addMaterials(materialType, quantity);

        // Update economy statistics
        if (this.scene.economy) {
            this.scene.economy.taxation.taxCollected += taxAmount;
            this.scene.economy.statistics.totalTransactions++;
            this.scene.economy.statistics.totalVolume += totalCost;
        }

        console.log(`Bought ${quantity}x ${materialType} for ${finalCost} (tax: ${taxAmount})`);

        return {
            success: true,
            material: materialType,
            quantity: quantity,
            pricePerUnit: pricePerUnit,
            totalCost: finalCost,
            tax: taxAmount,
            message: `Bought ${quantity}x ${materialType} for ${finalCost}`
        };
    }

    // Get market prices for all forge-related items
    getMarketPrices() {
        const prices = {};

        // Token prices
        Object.keys(this.tokenTypes).forEach(tokenType => {
            const tokenData = this.tokenTypes[tokenType];
            let marketPrice = tokenData.baseValue;

            if (this.scene.economy && this.scene.economy.getCommodityPrice) {
                const marketMultiplier = this.scene.economy.getCommodityPrice('crypto_token') / 100;
                marketPrice = tokenData.baseValue * marketMultiplier;
            }

            prices[`token_${tokenType}`] = {
                name: tokenData.name,
                basePrice: tokenData.baseValue,
                marketPrice: marketPrice,
                rarity: tokenData.rarity
            };
        });

        // Material prices
        Object.keys(this.materials).forEach(material => {
            let price = 10; // Default

            if (this.scene.economy && this.scene.economy.getCommodityPrice) {
                const commodityMap = {
                    metal: 'rare_metal',
                    energy: 'energy_cell',
                    rare_metal: 'rare_metal',
                    data_crystal: 'data_crystal',
                    legendary_core: 'rare_metal'
                };

                const commodity = commodityMap[material] || 'rare_metal';
                price = this.scene.economy.getCommodityPrice(commodity);
            }

            prices[`material_${material}`] = {
                name: material,
                price: price,
                quantity: this.materials[material]
            };
        });

        return prices;
    }

    // Get forge statistics
    getStats() {
        const tierData = this.forgeTiers[this.currentTier];
        const successRate = this.totalMinted > 0 ? (this.successCount / this.totalMinted * 100).toFixed(1) : 0;

        return {
            currentTier: this.currentTier,
            tierLevel: tierData.level,
            efficiency: tierData.efficiency,
            cooldown: tierData.cooldown,
            materials: { ...this.materials },
            tokens: { ...this.tokens },
            totalMinted: this.totalMinted,
            successCount: this.successCount,
            failureCount: this.failureCount,
            successRate: `${successRate}%`,
            achievements: [...this.achievements]
        };
    }

    // Check achievements
    checkAchievements(type, data) {
        switch (type) {
            case 'forge_upgrade':
                if (!this.achievements.includes('first_upgrade')) {
                    this.achievements.push('first_upgrade');
                    console.log('🏆 Achievement Unlocked: First Forge Upgrade!');
                }
                if (data === 'quantum' && !this.achievements.includes('quantum_forge')) {
                    this.achievements.push('quantum_forge');
                    console.log('🏆 Achievement Unlocked: Quantum Forge Owner!');
                }
                break;

            case 'token_mint':
                if (this.successCount >= 10 && !this.achievements.includes('ten_successes')) {
                    this.achievements.push('ten_successes');
                    console.log('🏆 Achievement Unlocked: Master Forger (10 successful mints)!');
                }
                if (data.quality >= 4 && !this.achievements.includes('exquisite_token')) {
                    this.achievements.push('exquisite_token');
                    console.log('🏆 Achievement Unlocked: Exquisite Creation!');
                }
                if (data.type === 'legendary' && data.quality >= 5 && !this.achievements.includes('legendary_master')) {
                    this.achievements.push('legendary_master');
                    console.log('🏆 Achievement Unlocked: Legendary Master Forger!');
                }
                break;
        }
    }

    // Craft item using recipe
    craftItem(recipeName) {
        const recipe = this.recipes[recipeName];
        if (!recipe) {
            return { success: false, message: "Unknown recipe" };
        }

        // Check materials
        if (!this.checkCosts({ materials: recipe.materials })) {
            return { success: false, message: "Insufficient materials" };
        }

        // Apply costs
        this.applyCosts({ materials: recipe.materials });

        // Add crafted item to materials
        if (!this.materials[recipe.result]) {
            this.materials[recipe.result] = 0;
        }
        this.materials[recipe.result] += recipe.quantity;

        console.log(`Crafted ${recipe.quantity}x ${recipe.name}`);

        return {
            success: true,
            item: recipe.result,
            quantity: recipe.quantity,
            message: `Successfully crafted ${recipe.quantity}x ${recipe.name}`
        };
    }

    // Get available recipes
    getAvailableRecipes() {
        return Object.keys(this.recipes).map(key => ({
            id: key,
            ...this.recipes[key]
        }));
    }

    // Get forge info for UI
    getForgeInfo() {
        return {
            tiers: Object.keys(this.forgeTiers).map(tier => ({
                id: tier,
                ...this.forgeTiers[tier]
            })),
            tokenTypes: Object.keys(this.tokenTypes).map(type => ({
                id: type,
                ...this.tokenTypes[type]
            })),
            qualityLevels: this.qualityLevels,
            recipes: this.getAvailableRecipes(),
            stats: this.getStats()
        };
    }

    // Save forge state
    saveState() {
        return {
            forgeTiers: this.forgeTiers,
            currentTier: this.currentTier,
            materials: this.materials,
            tokens: this.tokens,
            lastMintTime: this.lastMintTime,
            totalMinted: this.totalMinted,
            successCount: this.successCount,
            failureCount: this.failureCount,
            achievements: this.achievements,
            recipes: this.recipes
        };
    }

    // Load forge state
    loadState(state) {
        if (state.forgeTiers) this.forgeTiers = state.forgeTiers;
        if (state.currentTier) this.currentTier = state.currentTier;
        if (state.materials) this.materials = state.materials;
        if (state.tokens) this.tokens = state.tokens;
        if (state.lastMintTime) this.lastMintTime = state.lastMintTime;
        if (state.totalMinted) this.totalMinted = state.totalMinted;
        if (state.successCount) this.successCount = state.successCount;
        if (state.failureCount) this.failureCount = state.failureCount;
        if (state.achievements) this.achievements = state.achievements;
        if (state.recipes) this.recipes = state.recipes;

        console.log('Forge state loaded successfully');
    }

    update() {
        // Generate small amounts of energy over time
        if (Math.random() < 0.01) { // 1% chance per update
            this.addMaterials('energy', 1);
        }
    }
}

export default Forge;