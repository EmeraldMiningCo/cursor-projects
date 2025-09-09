class PlayerSkills {
    constructor(characterData) {
        this.characterData = characterData;
        this.skillXPTable = this.generateXPTable();
    }

    generateXPTable() {
        // XP required for each level (cumulative)
        const xpTable = {};
        let xp = 0;
        for (let level = 1; level <= 99; level++) {
            xp += Math.floor(level * 100 + Math.pow(level, 1.5) * 10);
            xpTable[level] = xp;
        }
        return xpTable;
    }

    getSkillLevel(skillName) {
        const skill = this.characterData.skills[skillName];
        return skill ? skill.level : 1;
    }

    getSkillXP(skillName) {
        const skill = this.characterData.skills[skillName];
        return skill ? skill.xp : 0;
    }

    getXPForLevel(level) {
        return this.skillXPTable[level] || 0;
    }

    getXPForNextLevel(skillName) {
        const currentLevel = this.getSkillLevel(skillName);
        return this.getXPForLevel(currentLevel + 1);
    }

    addExperience(skillName, xpAmount) {
        if (!this.characterData.skills[skillName]) {
            console.log(`Skill ${skillName} not found`);
            return false;
        }

        const skill = this.characterData.skills[skillName];
        skill.xp += xpAmount;

        // Check for level up
        while (skill.xp >= this.getXPForNextLevel(skillName) && skill.level < 99) {
            skill.level += 1;
            console.log(`${skillName} leveled up to ${skill.level}!`);
        }

        return true;
    }

    canUseSkill(skillName, requiredLevel) {
        return this.getSkillLevel(skillName) >= requiredLevel;
    }

    getSkillProgress(skillName) {
        const currentXP = this.getSkillXP(skillName);
        const currentLevelXP = this.getXPForLevel(this.getSkillLevel(skillName));
        const nextLevelXP = this.getXPForNextLevel(skillName);

        const progressXP = currentXP - currentLevelXP;
        const requiredXP = nextLevelXP - currentLevelXP;

        return {
            currentLevel: this.getSkillLevel(skillName),
            currentXP: currentXP,
            progressXP: progressXP,
            requiredXP: requiredXP,
            progressPercent: requiredXP > 0 ? (progressXP / requiredXP) * 100 : 100
        };
    }

    getAllSkillLevels() {
        const skillLevels = {};
        for (const skillName in this.characterData.skills) {
            skillLevels[skillName] = this.getSkillLevel(skillName);
        }
        return skillLevels;
    }

    // Enhanced Crafting Methods

    // Purchase and manage crafting stations
    purchaseCraftingStation(stationType) {
        const station = this.craftingStations[stationType];
        if (!station) return { success: false, message: 'Station not found' };

        if (this.playerStations.has(stationType)) {
            return { success: false, message: 'Already own this station' };
        }

        const playerCurrency = this.scene.player?.currency || 0;
        if (playerCurrency < station.cost) {
            return { success: false, message: 'Insufficient funds' };
        }

        // Deduct cost
        this.scene.player.currency -= station.cost;

        // Add station
        this.playerStations.set(stationType, {
            ...station,
            purchasedAt: Date.now(),
            condition: 100,
            upgrades: []
        });

        return { success: true, message: `Purchased ${station.name}!` };
    }

    getAvailableStations() {
        const playerLevel = this.scene.player?.level || 1;
        const available = [];

        Object.entries(this.craftingStations).forEach(([key, station]) => {
            if (playerLevel >= station.level && !this.playerStations.has(key)) {
                available.push({ key, ...station });
            }
        });

        return available;
    }

    // Crafting specializations
    unlockSpecialization(category, specialization) {
        const categoryData = this.categories[category];
        if (!categoryData || !categoryData.specializations.includes(specialization)) {
            return { success: false, message: 'Invalid specialization' };
        }

        const skillLevel = this.playerSkills.getSkillLevel(category);
        const requiredLevel = categoryData.specializations.indexOf(specialization) * 5 + 5;

        if (skillLevel < requiredLevel) {
            return { success: false, message: `Requires ${category} level ${requiredLevel}` };
        }

        if (!this.specializations.has(category)) {
            this.specializations.set(category, new Set());
        }

        const categorySpecs = this.specializations.get(category);
        if (categorySpecs.has(specialization)) {
            return { success: false, message: 'Already unlocked' };
        }

        categorySpecs.add(specialization);

        return { success: true, message: `Unlocked ${specialization} specialization!` };
    }

    getSpecializationBonus(category, specialization) {
        if (!this.specializations.has(category)) return 1.0;

        const categorySpecs = this.specializations.get(category);
        if (!categorySpecs.has(specialization)) return 1.0;

        return this.categories[category].masteryBonus;
    }

    // Enhanced crafting with quality system
    craftItemEnhanced(recipeId, stationType, materialQuality = 'standard') {
        const recipe = this.recipes[recipeId];
        if (!recipe) return { success: false, message: 'Recipe not found' };

        // Check if player owns the station
        if (!this.playerStations.has(stationType)) {
            return { success: false, message: 'Station not owned' };
        }

        const station = this.playerStations.get(stationType);

        // Check station compatibility
        if (!station.categories.includes(recipe.category)) {
            return { success: false, message: 'Station incompatible with recipe' };
        }

        // Check skill requirements
        const skillLevel = this.playerSkills.getSkillLevel(recipe.category);
        if (skillLevel < recipe.level) {
            return { success: false, message: `Requires ${recipe.category} level ${recipe.level}` };
        }

        // Check materials with quality considerations
        const materialCheck = this.checkMaterialsWithQuality(recipe.materials, materialQuality);
        if (!materialCheck.success) {
            return materialCheck;
        }

        // Calculate crafting parameters
        const craftingParams = this.calculateCraftingParameters(recipe, station, materialQuality, skillLevel);

        // Determine crafting outcome
        const outcome = this.determineCraftingOutcome(craftingParams);

        if (outcome.success) {
            // Consume materials
            this.consumeMaterials(recipe.materials, materialQuality);

            // Create item with determined quality
            const craftedItem = this.createCraftedItem(recipe, outcome.quality);

            // Add to inventory
            this.inventory.addItem(craftedItem);

            // Award experience
            const xpGained = Math.floor(recipe.xp * craftingParams.xpMultiplier);
            this.playerSkills.addExperience(recipe.category, xpGained);

            // Check for specialization bonuses
            this.applySpecializationEffects(recipe, outcome.quality);

            return {
                success: true,
                item: craftedItem,
                quality: outcome.quality,
                message: `Successfully crafted ${craftedItem.name} (${outcome.quality})!`
            };
        } else {
            // Failed crafting - consume some materials
            this.consumeMaterialsOnFailure(recipe.materials);

            // Small chance to create salvage
            if (Math.random() < 0.3) {
                const salvage = this.createSalvage(recipe.category);
                this.inventory.addItem(salvage);
                return { success: false, message: 'Crafting failed, but created salvage', salvage };
            }

            return { success: false, message: 'Crafting failed' };
        }
    }

    checkMaterialsWithQuality(materials, quality) {
        const qualityMultiplier = this.materialSystem.qualities[quality]?.multiplier || 1.0;

        for (const [material, amount] of Object.entries(materials)) {
            const requiredAmount = Math.ceil(amount * qualityMultiplier);
            const available = this.inventory.getItemCount(material);

            if (available < requiredAmount) {
                return {
                    success: false,
                    message: `Not enough ${material}. Need ${requiredAmount}, have ${available}`
                };
            }
        }

        return { success: true };
    }

    calculateCraftingParameters(recipe, station, materialQuality, skillLevel) {
        const qualityData = this.materialSystem.qualities[materialQuality];

        // Base success rate
        let successRate = 0.7; // Base 70%

        // Station bonuses
        successRate *= station.bonuses.successRate;

        // Skill level bonus
        const skillBonus = Math.min(0.3, skillLevel * 0.02); // Max 30% from skill
        successRate += skillBonus;

        // Material quality bonus
        successRate *= qualityData.successRate;

        // Specialization bonus
        const specBonus = this.getSpecializationBonus(recipe.category, recipe.specialization || 'general');
        successRate *= specBonus;

        // Recipe tier bonus
        const tierData = this.getRecipeTier(recipe.level);
        successRate += tierData.successBonus;

        // Cap success rate
        successRate = Math.min(0.95, successRate);

        // Calculate XP multiplier
        const xpMultiplier = 1.0 + (station.bonuses.qualityBonus || 0) + (qualityData.multiplier - 1.0) * 0.5;

        return {
            successRate,
            xpMultiplier,
            qualityPotential: qualityData.multiplier,
            stationBonus: station.bonuses.qualityBonus || 0
        };
    }

    determineCraftingOutcome(params) {
        const success = Math.random() < params.successRate;

        if (!success) {
            return { success: false };
        }

        // Determine quality based on various factors
        let qualityScore = params.qualityPotential + params.stationBonus;

        // Random quality variation
        qualityScore *= (0.8 + Math.random() * 0.4); // 80-120% variation

        // Determine final quality
        let quality;
        if (qualityScore >= 1.8) quality = 'masterpiece';
        else if (qualityScore >= 1.4) quality = 'excellent';
        else if (qualityScore >= 1.1) quality = 'good';
        else if (qualityScore >= 0.9) quality = 'standard';
        else quality = 'poor';

        return { success: true, quality };
    }

    getRecipeTier(level) {
        const tiers = Object.entries(this.recipeTiers).sort(([,a], [,b]) => b.levelReq - a.levelReq);

        for (const [tierName, tierData] of tiers) {
            if (level >= tierData.levelReq) {
                return { ...tierData, name: tierName };
            }
        }

        return this.recipeTiers.novice;
    }

    consumeMaterials(materials, quality) {
        const qualityMultiplier = this.materialSystem.qualities[quality]?.multiplier || 1.0;

        for (const [material, amount] of Object.entries(materials)) {
            const consumeAmount = Math.ceil(amount * qualityMultiplier);
            this.inventory.removeItem(material, consumeAmount);
        }
    }

    consumeMaterialsOnFailure(materials) {
        // Consume 50% of materials on failure
        for (const [material, amount] of Object.entries(materials)) {
            const consumeAmount = Math.ceil(amount * 0.5);
            this.inventory.removeItem(material, consumeAmount);
        }
    }

    createCraftedItem(recipe, quality) {
        const qualityData = this.materialSystem.qualities[quality];

        return {
            id: `${recipe.id}_${quality}_${Date.now()}`,
            name: recipe.name,
            type: recipe.type,
            quality: quality,
            durability: Math.floor(recipe.durability * qualityData.durability),
            stats: this.calculateItemStats(recipe.baseStats, quality),
            rarity: recipe.rarity,
            category: recipe.category,
            level: recipe.level
        };
    }

    calculateItemStats(baseStats, quality) {
        const qualityData = this.materialSystem.qualities[quality];
        const stats = {};

        for (const [stat, value] of Object.entries(baseStats)) {
            stats[stat] = Math.floor(value * qualityData.multiplier);
        }

        return stats;
    }

    createSalvage(category) {
        const salvageTypes = {
            hardware: 'Scrap Metal',
            synth: 'Chemical Residue',
            blockchain: 'Data Fragment',
            crypto: 'Ether Crystal'
        };

        return {
            id: `salvage_${Date.now()}`,
            name: salvageTypes[category] || 'Salvage',
            type: 'material',
            quantity: Math.floor(Math.random() * 3) + 1,
            rarity: 'common'
        };
    }

    applySpecializationEffects(recipe, quality) {
        // Apply specialization-specific effects
        const specialization = recipe.specialization;
        if (!specialization) return;

        // Could add special effects based on specialization
        console.log(`Applied ${specialization} specialization effects to ${quality} quality item`);
    }

    // Quality enhancement system
    enhanceItemQuality(itemId, enhancerType) {
        const item = this.inventory.getItem(itemId);
        if (!item) return { success: false, message: 'Item not found' };

        const enhancers = {
            quality_crystal: { cost: 100, successRate: 0.6, qualityGain: 1 },
            master_enhancer: { cost: 500, successRate: 0.3, qualityGain: 2 },
            legendary_catalyst: { cost: 2000, successRate: 0.1, qualityGain: 3 }
        };

        const enhancer = enhancers[enhancerType];
        if (!enhancer) return { success: false, message: 'Enhancer not found' };

        // Check if player has enhancer
        if (this.inventory.getItemCount(enhancerType) < 1) {
            return { success: false, message: 'Enhancer not available' };
        }

        // Check if player has enough currency
        if (this.scene.player.currency < enhancer.cost) {
            return { success: false, message: 'Insufficient funds' };
        }

        const qualityLevels = ['poor', 'standard', 'good', 'excellent', 'masterpiece'];
        const currentIndex = qualityLevels.indexOf(item.quality);

        if (currentIndex === -1 || currentIndex === qualityLevels.length - 1) {
            return { success: false, message: 'Cannot enhance this item further' };
        }

        // Attempt enhancement
        const success = Math.random() < enhancer.successRate;

        if (success) {
            // Consume enhancer and currency
            this.inventory.removeItem(enhancerType, 1);
            this.scene.player.currency -= enhancer.cost;

            // Upgrade quality
            const newQualityIndex = Math.min(currentIndex + enhancer.qualityGain, qualityLevels.length - 1);
            item.quality = qualityLevels[newQualityIndex];

            // Upgrade stats
            const qualityMultiplier = this.materialSystem.qualities[item.quality].multiplier /
                                    this.materialSystem.qualities[qualityLevels[currentIndex]].multiplier;

            if (item.stats) {
                for (const stat in item.stats) {
                    item.stats[stat] = Math.floor(item.stats[stat] * qualityMultiplier);
                }
            }

            return {
                success: true,
                message: `Successfully enhanced ${item.name} to ${item.quality}!`,
                newQuality: item.quality
            };
        } else {
            // Enhancement failed
            this.inventory.removeItem(enhancerType, 1);
            this.scene.player.currency -= enhancer.cost;

            // Chance to degrade quality
            if (Math.random() < 0.2 && currentIndex > 0) {
                item.quality = qualityLevels[currentIndex - 1];
                return {
                    success: false,
                    message: `Enhancement failed! ${item.name} degraded to ${item.quality}`,
                    degraded: true
                };
            }

            return { success: false, message: 'Enhancement failed' };
        }
    }

    // Crafting competition system
    createCraftingCompetition(category, duration = 3600000) {
        const competition = {
            id: `competition_${Date.now()}`,
            category: category,
            startTime: Date.now(),
            endTime: Date.now() + duration,
            participants: new Map(),
            submissions: new Map(),
            theme: this.generateCompetitionTheme(category),
            rewards: this.generateCompetitionRewards(category)
        };

        this.craftingCompetitions = this.craftingCompetitions || new Map();
        this.craftingCompetitions.set(competition.id, competition);

        return competition;
    }

    generateCompetitionTheme(category) {
        const themes = {
            hardware: ['Cybernetic Enhancements', 'Urban Survival Gear', 'High-Tech Weapons'],
            synth: ['Performance Boosters', 'Healing Compounds', 'Combat Drugs'],
            blockchain: ['Security Systems', 'Mining Rigs', 'Smart Contracts'],
            crypto: ['Magical Artifacts', 'Enchanted Weapons', 'Mystic Armor']
        };

        const categoryThemes = themes[category] || ['General Crafting'];
        return categoryThemes[Math.floor(Math.random() * categoryThemes.length)];
    }

    generateCompetitionRewards(category) {
        const baseRewards = {
            hardware: { currency: 1000, reputation: 25 },
            synth: { currency: 800, reputation: 20 },
            blockchain: { currency: 1200, reputation: 30 },
            crypto: { currency: 1500, reputation: 35 }
        };

        return baseRewards[category] || { currency: 1000, reputation: 25 };
    }

    submitCompetitionEntry(competitionId, itemId) {
        const competition = this.craftingCompetitions?.get(competitionId);
        if (!competition) return { success: false, message: 'Competition not found' };

        const item = this.inventory.getItem(itemId);
        if (!item) return { success: false, message: 'Item not found' };

        if (item.category !== competition.category) {
            return { success: false, message: 'Item category does not match competition' };
        }

        const playerName = this.scene.player?.name || 'Player';
        competition.submissions.set(playerName, {
            item: item,
            submittedAt: Date.now(),
            score: this.scoreCompetitionEntry(item, competition.theme)
        });

        return { success: true, message: 'Entry submitted successfully!' };
    }

    scoreCompetitionEntry(item, theme) {
        let score = 50; // Base score

        // Quality bonus
        const qualityScores = { poor: 10, standard: 20, good: 30, excellent: 40, masterpiece: 50 };
        score += qualityScores[item.quality] || 0;

        // Stats bonus
        if (item.stats) {
            const totalStats = Object.values(item.stats).reduce((sum, stat) => sum + stat, 0);
            score += Math.min(totalStats / 10, 30);
        }

        // Theme relevance (simplified)
        score += Math.random() * 20;

        return Math.floor(score);
    }

    // Get crafting system information
    getCraftingInfo() {
        return {
            stations: Object.fromEntries(this.playerStations),
            availableStations: this.getAvailableStations(),
            specializations: Object.fromEntries(this.specializations),
            categories: this.categories,
            materialSystem: this.materialSystem,
            recipeTiers: this.recipeTiers
        };
    }

    // Update crafting system
    update() {
        // Update crafting queue
        this.updateCraftingQueue();

        // Check for competition endings
        this.checkCompetitionEndings();
    }

    checkCompetitionEndings() {
        if (!this.craftingCompetitions) return;

        const now = Date.now();
        this.craftingCompetitions.forEach((competition, id) => {
            if (now >= competition.endTime && !competition.ended) {
                this.endCompetition(id);
            }
        });
    }

    endCompetition(competitionId) {
        const competition = this.craftingCompetitions.get(competitionId);
        if (!competition) return;

        competition.ended = true;

        // Determine winners
        const sortedEntries = Array.from(competition.submissions.entries())
            .sort(([,a], [,b]) => b.score - a.score);

        if (sortedEntries.length > 0) {
            const winner = sortedEntries[0][0];
            console.log(`Competition winner: ${winner} with score ${sortedEntries[0][1].score}`);

            // Award prizes (would integrate with player system)
        }
    }
}

class Crafting {
    constructor(scene, inventory, characterData) {
        this.scene = scene;
        this.inventory = inventory;
        this.playerSkills = new PlayerSkills(characterData);

        // Enhanced Crafting categories with specializations
        this.categories = {
            hardware: {
                name: 'Hardware Fabrication',
                specializations: ['Weapons', 'Armor', 'Tools', 'Implants'],
                masteryBonus: 1.1
            },
            synth: {
                name: 'Synth Synthesis',
                specializations: ['Potions', 'Enhancers', 'Toxins', 'Catalysts'],
                masteryBonus: 1.15
            },
            blockchain: {
                name: 'Blockchain Engineering',
                specializations: ['Security', 'Mining', 'Wallets', 'Contracts'],
                masteryBonus: 1.2
            },
            crypto: {
                name: 'Crypto Forging',
                specializations: ['Weapons', 'Armor', 'Artifacts', 'Runes'],
                masteryBonus: 1.25
            }
        };

        // Material rarity and quality system
        this.materialSystem = {
            rarities: {
                common: { multiplier: 1.0, dropRate: 0.6, color: '#FFFFFF' },
                uncommon: { multiplier: 1.2, dropRate: 0.25, color: '#00FF00' },
                rare: { multiplier: 1.5, dropRate: 0.1, color: '#0080FF' },
                epic: { multiplier: 2.0, dropRate: 0.04, color: '#8000FF' },
                legendary: { multiplier: 3.0, dropRate: 0.01, color: '#FFD700' }
            },
            qualities: {
                poor: { multiplier: 0.8, durability: 0.7, successRate: 0.9 },
                standard: { multiplier: 1.0, durability: 1.0, successRate: 1.0 },
                good: { multiplier: 1.1, durability: 1.2, successRate: 1.05 },
                excellent: { multiplier: 1.25, durability: 1.4, successRate: 1.1 },
                masterpiece: { multiplier: 1.5, durability: 1.8, successRate: 1.2 }
            }
        };

        // Crafting stations with enhanced capabilities
        this.craftingStations = {
            basic_workbench: {
                name: 'Basic Workbench',
                level: 1,
                bonuses: { successRate: 1.0, qualityBonus: 0, speedBonus: 1.0 },
                categories: ['hardware'],
                cost: 100
            },
            advanced_fabricator: {
                name: 'Advanced Fabricator',
                level: 5,
                bonuses: { successRate: 1.1, qualityBonus: 0.1, speedBonus: 0.9 },
                categories: ['hardware', 'synth'],
                cost: 1000
            },
            quantum_assembler: {
                name: 'Quantum Assembler',
                level: 10,
                bonuses: { successRate: 1.2, qualityBonus: 0.2, speedBonus: 0.8 },
                categories: ['hardware', 'synth', 'blockchain'],
                cost: 5000
            },
            nano_forge: {
                name: 'Nano Forge',
                level: 15,
                bonuses: { successRate: 1.3, qualityBonus: 0.3, speedBonus: 0.7 },
                categories: ['hardware', 'synth', 'blockchain', 'crypto'],
                cost: 15000
            },
            legendary_workshop: {
                name: 'Legendary Workshop',
                level: 20,
                bonuses: { successRate: 1.5, qualityBonus: 0.5, speedBonus: 0.6 },
                categories: ['hardware', 'synth', 'blockchain', 'crypto'],
                cost: 50000
            }
        };

        // Player crafting stations
        this.playerStations = new Map();

        // Crafting specializations and masteries
        this.specializations = new Map();
        this.masteries = new Map();

        // Enhanced recipe system
        this.recipeTiers = {
            novice: { levelReq: 1, successBonus: 0, qualityCap: 'good' },
            apprentice: { levelReq: 5, successBonus: 0.05, qualityCap: 'excellent' },
            journeyman: { levelReq: 10, successBonus: 0.1, qualityCap: 'masterpiece' },
            expert: { levelReq: 15, successBonus: 0.15, qualityCap: 'masterpiece' },
            master: { levelReq: 20, successBonus: 0.2, qualityCap: 'masterpiece' },
            grandmaster: { levelReq: 25, successBonus: 0.25, qualityCap: 'masterpiece' }
        };

        // Active crafting queue
        this.craftingQueue = [];
        this.maxQueueSize = 3;

        // Initialize recipes
        this.initializeRecipes();

        // Enhanced crafting features
        this.craftingStations = new Map();
        this.discoveredRecipes = new Set();
        this.specializations = new Map();
        this.masteryLevels = new Map();

        // Initialize crafting stations
        this.initializeCraftingStations();

        // Recipe discovery system
        this.initializeRecipeDiscovery();

        // Crafting specializations
        this.initializeSpecializations();
    }

    initializeRecipes() {
        this.recipes = {
            hardware: [
                {
                    id: 'basic_processor',
                    name: 'Basic Neural Processor',
                    description: 'A fundamental computing component for cybernetic implants',
                    skill: 'Hardware Fabrication',
                    levelRequired: 1,
                    materials: [
                        { item: 'scrap_metal', quantity: 5 },
                        { item: 'basic_circuit', quantity: 2 },
                        { item: 'power_cell', quantity: 1 }
                    ],
                    craftingTime: 30000, // 30 seconds
                    successRate: 0.95,
                    xpReward: 25,
                    output: { item: 'neural_processor', quantity: 1 }
                },
                {
                    id: 'cybernetic_arm',
                    name: 'Basic Cybernetic Arm',
                    description: 'A prosthetic limb with basic functionality',
                    skill: 'Hardware Fabrication',
                    levelRequired: 5,
                    materials: [
                        { item: 'scrap_metal', quantity: 10 },
                        { item: 'advanced_circuit', quantity: 3 },
                        { item: 'neural_processor', quantity: 1 },
                        { item: 'synthetic_fiber', quantity: 5 }
                    ],
                    craftingTime: 120000, // 2 minutes
                    successRate: 0.85,
                    xpReward: 75,
                    output: { item: 'cybernetic_arm', quantity: 1 }
                }
            ],
            synth: [
                {
                    id: 'stim_pack',
                    name: 'Stimulant Pack',
                    description: 'Boosts energy and reduces fatigue temporarily',
                    skill: 'Synth Synthesis',
                    levelRequired: 1,
                    materials: [
                        { item: 'chemical_compound', quantity: 3 },
                        { item: 'bio_fluid', quantity: 2 },
                        { item: 'empty_syringe', quantity: 1 }
                    ],
                    craftingTime: 45000, // 45 seconds
                    successRate: 0.90,
                    xpReward: 30,
                    output: { item: 'stim_pack', quantity: 1 }
                },
                {
                    id: 'nano_repair',
                    name: 'Nano Repair Serum',
                    description: 'Accelerates healing of cybernetic implants',
                    skill: 'Synth Synthesis',
                    levelRequired: 8,
                    materials: [
                        { item: 'rare_chemical', quantity: 2 },
                        { item: 'nano_particles', quantity: 5 },
                        { item: 'bio_fluid', quantity: 3 },
                        { item: 'stabilizer', quantity: 1 }
                    ],
                    craftingTime: 180000, // 3 minutes
                    successRate: 0.75,
                    xpReward: 100,
                    output: { item: 'nano_repair_serum', quantity: 1 }
                }
            ],
            blockchain: [
                {
                    id: 'basic_contract',
                    name: 'Smart Contract Template',
                    description: 'A basic programmable contract for blockchain transactions',
                    skill: 'Blockchain Engineering',
                    levelRequired: 1,
                    materials: [
                        { item: 'data_crystal', quantity: 2 },
                        { item: 'code_fragment', quantity: 5 },
                        { item: 'encryption_key', quantity: 1 }
                    ],
                    craftingTime: 60000, // 1 minute
                    successRate: 0.88,
                    xpReward: 35,
                    output: { item: 'smart_contract', quantity: 1 }
                },
                {
                    id: 'defi_oracle',
                    name: 'DeFi Price Oracle',
                    description: 'Provides real-time price data for decentralized exchanges',
                    skill: 'Blockchain Engineering',
                    levelRequired: 12,
                    materials: [
                        { item: 'quantum_crystal', quantity: 1 },
                        { item: 'advanced_code', quantity: 8 },
                        { item: 'network_adapter', quantity: 2 },
                        { item: 'smart_contract', quantity: 3 }
                    ],
                    craftingTime: 300000, // 5 minutes
                    successRate: 0.70,
                    xpReward: 150,
                    output: { item: 'defi_oracle', quantity: 1 }
                }
            ],
            crypto: [
                {
                    id: 'fake_token',
                    name: 'Forged Crypto Token',
                    description: 'A counterfeit cryptocurrency token',
                    skill: 'Crypto Forging',
                    levelRequired: 1,
                    materials: [
                        { item: 'data_crystal', quantity: 1 },
                        { item: 'hacked_code', quantity: 3 },
                        { item: 'digital_signature', quantity: 2 }
                    ],
                    craftingTime: 25000, // 25 seconds
                    successRate: 0.92,
                    xpReward: 20,
                    output: { item: 'forged_token', quantity: 1 }
                },
                {
                    id: 'liquidity_token',
                    name: 'Liquidity Pool Token',
                    description: 'A token representing liquidity in a fake trading pool',
                    skill: 'Crypto Forging',
                    levelRequired: 6,
                    materials: [
                        { item: 'quantum_crystal', quantity: 2 },
                        { item: 'advanced_hack', quantity: 5 },
                        { item: 'forged_token', quantity: 10 },
                        { item: 'market_data', quantity: 3 }
                    ],
                    craftingTime: 90000, // 1.5 minutes
                    successRate: 0.80,
                    xpReward: 85,
                    output: { item: 'liquidity_token', quantity: 1 }
                }
            ]
        };
    }

    getRecipesByCategory(category) {
        return this.recipes[category] || [];
    }

    getRecipeById(recipeId) {
        for (const category in this.recipes) {
            const recipe = this.recipes[category].find(r => r.id === recipeId);
            if (recipe) return recipe;
        }
        return null;
    }

    canCraftRecipe(recipeId) {
        const recipe = this.getRecipeById(recipeId);
        if (!recipe) return { canCraft: false, reason: 'Recipe not found' };

        // Check skill level
        const skillLevel = this.playerSkills.getSkillLevel(recipe.skill);
        if (skillLevel < recipe.levelRequired) {
            return {
                canCraft: false,
                reason: `Requires ${recipe.skill} level ${recipe.levelRequired}, you have level ${skillLevel}`
            };
        }

        // Check materials
        const materialCheck = this.hasRequiredMaterials(recipe);
        if (!materialCheck.hasMaterials) {
            return {
                canCraft: false,
                reason: `Missing materials: ${materialCheck.missingMaterials.join(', ')}`
            };
        }

        // Check queue space
        if (this.craftingQueue.length >= this.maxQueueSize) {
            return {
                canCraft: false,
                reason: `Crafting queue full (${this.maxQueueSize} max)`
            };
        }

        return { canCraft: true };
    }

    startCrafting(recipeId) {
        const check = this.canCraftRecipe(recipeId);
        if (!check.canCraft) {
            console.log(`Cannot craft: ${check.reason}`);
            return false;
        }

        const recipe = this.getRecipeById(recipeId);
        const craftJob = {
            id: Date.now() + Math.random(),
            recipe: recipe,
            startTime: Date.now(),
            endTime: Date.now() + recipe.craftingTime,
            status: 'crafting'
        };

        this.craftingQueue.push(craftJob);

        // Consume materials immediately
        this.consumeMaterials(recipe);

        console.log(`Started crafting: ${recipe.name}`);
        return true;
    }

    hasRequiredMaterials(recipe) {
        const missingMaterials = [];
        let hasAllMaterials = true;

        for (const material of recipe.materials) {
            const inventoryItem = this.inventory.items.find(item =>
                item.id === material.item || item.name === material.item
            );

            if (!inventoryItem || inventoryItem.quantity < material.quantity) {
                missingMaterials.push(`${material.item} (${material.quantity})`);
                hasAllMaterials = false;
            }
        }

        return {
            hasMaterials: hasAllMaterials,
            missingMaterials: missingMaterials
        };
    }

    consumeMaterials(recipe) {
        for (const material of recipe.materials) {
            const inventoryItem = this.inventory.items.find(item =>
                item.id === material.item || item.name === material.item
            );

            if (inventoryItem) {
                inventoryItem.quantity -= material.quantity;
                if (inventoryItem.quantity <= 0) {
                    // Remove item from inventory if quantity is 0
                    const index = this.inventory.items.indexOf(inventoryItem);
                    this.inventory.items.splice(index, 1);
                }
            }
        }
    }

    update() {
        const currentTime = Date.now();

        // Check for completed crafts
        for (let i = this.craftingQueue.length - 1; i >= 0; i--) {
            const job = this.craftingQueue[i];

            if (currentTime >= job.endTime) {
                this.completeCrafting(job);
                this.craftingQueue.splice(i, 1);
            }
        }

        // Update crafting progress for UI
        this.updateCraftingProgress();
    }

    completeCrafting(job) {
        const recipe = job.recipe;

        // Calculate modified success rate based on skill level
        const skillLevel = this.playerSkills.getSkillLevel(recipe.skill);
        const skillBonus = Math.min(skillLevel * 0.005, 0.25); // Up to 25% bonus at high levels
        const modifiedSuccessRate = Math.min(recipe.successRate + skillBonus, 0.95);

        // Roll for success
        const roll = Math.random();
        const success = roll < modifiedSuccessRate;

        // Check for critical success/failure
        const criticalThreshold = 0.05;
        const isCriticalSuccess = roll < criticalThreshold;
        const isCriticalFailure = roll > (1 - criticalThreshold);

        if (success) {
            // Add crafted item to inventory
            const craftedItem = {
                id: recipe.output.item,
                name: recipe.output.item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                quantity: recipe.output.quantity,
                type: 'crafted',
                rarity: this.calculateItemRarity(recipe, skillLevel, isCriticalSuccess)
            };

            this.inventory.addItem(craftedItem);

            // Award experience (bonus for critical success)
            const xpMultiplier = isCriticalSuccess ? 1.5 : 1.0;
            this.playerSkills.addExperience(recipe.skill, Math.floor(recipe.xpReward * xpMultiplier));

            if (isCriticalSuccess) {
                console.log(`CRITICAL SUCCESS! Masterfully crafted: ${recipe.name} (+${Math.floor(recipe.xpReward * 0.5)} bonus XP)`);
            } else {
                console.log(`Successfully crafted: ${recipe.name}`);
            }
        } else {
            // Handle failure mechanics
            this.handleCraftingFailure(recipe, isCriticalFailure);
        }
    }

    calculateItemRarity(recipe, skillLevel, isCriticalSuccess) {
        if (isCriticalSuccess) {
            return 'rare'; // Critical successes always produce rare items
        }

        // Base rarity based on recipe difficulty
        const baseRarity = recipe.levelRequired >= 10 ? 'uncommon' : 'common';

        // Chance for improved rarity based on skill level
        const rarityUpgradeChance = (skillLevel - recipe.levelRequired) * 0.02;
        if (Math.random() < rarityUpgradeChance && baseRarity === 'common') {
            return 'uncommon';
        }

        return baseRarity;
    }

    handleCraftingFailure(recipe, isCriticalFailure) {
        const failureType = this.determineFailureType(recipe, isCriticalFailure);

        switch (failureType) {
            case 'material_loss':
                // Lose some materials (but not all)
                this.handleMaterialLoss(recipe);
                console.log(`Crafting failed: ${recipe.name} - Some materials were wasted`);
                break;

            case 'partial_success':
                // Create a lower-quality version of the item
                this.handlePartialSuccess(recipe);
                console.log(`Partial success: Created a flawed ${recipe.name}`);
                break;

            case 'complete_failure':
                // Lose all materials and get no XP
                console.log(`Complete failure: ${recipe.name} - All materials lost, no experience gained`);
                break;

            case 'critical_failure':
                // Lose materials and possibly damage equipment
                this.handleCriticalFailure(recipe);
                console.log(`CRITICAL FAILURE: ${recipe.name} - Disaster struck!`);
                break;
        }

        // Award reduced XP for failures (except complete failure)
        if (failureType !== 'complete_failure') {
            const failureXP = Math.floor(recipe.xpReward * 0.3); // 30% of normal XP
            this.playerSkills.addExperience(recipe.skill, failureXP);
        }
    }

    determineFailureType(recipe, isCriticalFailure) {
        if (isCriticalFailure) {
            return 'critical_failure';
        }

        const skillLevel = this.playerSkills.getSkillLevel(recipe.skill);
        const skillDifference = skillLevel - recipe.levelRequired;

        // Higher skill level reduces chance of bad failures
        const materialLossChance = Math.max(0.2 - skillDifference * 0.05, 0.05);
        const partialSuccessChance = Math.max(0.3 - skillDifference * 0.03, 0.1);
        const completeFailureChance = Math.max(0.1 - skillDifference * 0.02, 0.02);

        const roll = Math.random();

        if (roll < completeFailureChance) {
            return 'complete_failure';
        } else if (roll < completeFailureChance + partialSuccessChance) {
            return 'partial_success';
        } else if (roll < completeFailureChance + partialSuccessChance + materialLossChance) {
            return 'material_loss';
        } else {
            // Minor failure - just lose some materials
            return 'material_loss';
        }
    }

    handleMaterialLoss(recipe) {
        // Lose 25-50% of materials randomly
        for (const material of recipe.materials) {
            const lossChance = 0.25 + Math.random() * 0.25; // 25-50% chance
            if (Math.random() < lossChance) {
                const lossAmount = Math.max(1, Math.floor(material.quantity * (0.3 + Math.random() * 0.4)));
                this.inventory.removeItem(material.item, lossAmount);
            }
        }
    }

    handlePartialSuccess(recipe) {
        // Create a "flawed" version of the item with reduced stats
        const flawedItem = {
            id: `${recipe.output.item}_flawed`,
            name: `Flawed ${recipe.output.item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}`,
            quantity: recipe.output.quantity,
            type: 'crafted',
            rarity: 'common',
            quality: 'flawed' // Could affect item stats
        };

        this.inventory.addItem(flawedItem);
    }

    handleCriticalFailure(recipe) {
        // Lose all materials
        for (const material of recipe.materials) {
            this.inventory.removeItem(material.item, material.quantity);
        }

        // Chance to damage a random tool or equipment
        if (Math.random() < 0.3) { // 30% chance
            this.damageRandomEquipment();
        }
    }

    damageRandomEquipment() {
        // This would damage a random piece of equipment in the player's inventory
        // For now, just log the event
        console.log('Critical failure caused equipment damage!');
    }

    updateCraftingProgress() {
        const currentTime = Date.now();

        this.craftingQueue.forEach(job => {
            const progress = Math.min(1, (currentTime - job.startTime) / (job.endTime - job.startTime));
            job.progress = progress;
        });
    }

    getCraftingQueue() {
        return this.craftingQueue;
    }

    cancelCrafting(jobId) {
        const jobIndex = this.craftingQueue.findIndex(job => job.id === jobId);
        if (jobIndex !== -1) {
            const job = this.craftingQueue[jobIndex];
            // Could refund partial materials here
            this.craftingQueue.splice(jobIndex, 1);
            console.log(`Cancelled crafting: ${job.recipe.name}`);
            return true;
        }
        return false;
    }

    getAvailableRecipes() {
        const availableRecipes = [];

        for (const category in this.recipes) {
            for (const recipe of this.recipes[category]) {
                const canCraft = this.canCraftRecipe(recipe.id);
                if (canCraft.canCraft) {
                    availableRecipes.push({
                        ...recipe,
                        category: category,
                        canCraft: true
                    });
                } else {
                    availableRecipes.push({
                        ...recipe,
                        category: category,
                        canCraft: false,
                        reason: canCraft.reason
                    });
                }
            }
        }

        return availableRecipes;
    }

    // ===== ENHANCED CRAFTING FEATURES =====

    initializeCraftingStations() {
        this.craftingStations.set('basic_workbench', {
            id: 'basic_workbench',
            name: 'Basic Workbench',
            description: 'A simple workbench for basic crafting',
            bonuses: {
                successRate: 0.05, // +5% success rate
                craftingSpeed: 0.1, // +10% faster crafting
                quality: 0 // No quality bonus
            },
            requirements: [],
            unlocked: true,
            level: 1
        });

        this.craftingStations.set('advanced_fabricator', {
            id: 'advanced_fabricator',
            name: 'Advanced Fabricator',
            description: 'High-tech fabrication unit with automation',
            bonuses: {
                successRate: 0.15, // +15% success rate
                craftingSpeed: 0.25, // +25% faster crafting
                quality: 1 // +1 quality tier
            },
            requirements: [
                { skill: 'Hardware Fabrication', level: 10 },
                { item: 'advanced_circuit', quantity: 5 }
            ],
            unlocked: false,
            level: 1
        });

        this.craftingStations.set('quantum_assembler', {
            id: 'quantum_assembler',
            name: 'Quantum Assembler',
            description: 'Cutting-edge quantum assembly system',
            bonuses: {
                successRate: 0.30, // +30% success rate
                craftingSpeed: 0.50, // +50% faster crafting
                quality: 2 // +2 quality tiers
            },
            requirements: [
                { skill: 'Hardware Fabrication', level: 25 },
                { skill: 'Quantum Computing', level: 15 },
                { item: 'quantum_processor', quantity: 3 }
            ],
            unlocked: false,
            level: 1
        });

        this.craftingStations.set('synth_lab', {
            id: 'synth_lab',
            name: 'Synth Laboratory',
            description: 'Specialized lab for chemical synthesis',
            bonuses: {
                successRate: 0.20, // +20% success rate for synth recipes
                craftingSpeed: 0.30, // +30% faster for synth recipes
                quality: 1,
                specialization: 'synth' // Bonus only for synth recipes
            },
            requirements: [
                { skill: 'Synth Synthesis', level: 15 },
                { item: 'lab_equipment', quantity: 8 }
            ],
            unlocked: false,
            level: 1
        });

        this.craftingStations.set('blockchain_terminal', {
            id: 'blockchain_terminal',
            name: 'Blockchain Terminal',
            description: 'Secure terminal for smart contract development',
            bonuses: {
                successRate: 0.25, // +25% success rate for blockchain recipes
                craftingSpeed: 0.20,
                quality: 1,
                specialization: 'blockchain'
            },
            requirements: [
                { skill: 'Blockchain Engineering', level: 20 },
                { item: 'secure_terminal', quantity: 1 }
            ],
            unlocked: false,
            level: 1
        });

        this.craftingStations.set('crypto_forge', {
            id: 'crypto_forge',
            name: 'Crypto Forge',
            description: 'Specialized equipment for cryptocurrency manipulation',
            bonuses: {
                successRate: 0.35, // +35% success rate for crypto recipes
                craftingSpeed: 0.40,
                quality: 2,
                specialization: 'crypto'
            },
            requirements: [
                { skill: 'Crypto Forging', level: 20 },
                { item: 'quantum_computer', quantity: 1 }
            ],
            unlocked: false,
            level: 1
        });
    }

    initializeRecipeDiscovery() {
        // Start with basic recipes discovered
        const basicRecipes = [
            'basic_processor', 'stim_pack', 'basic_contract', 'fake_token'
        ];

        basicRecipes.forEach(recipeId => {
            this.discoveredRecipes.add(recipeId);
        });

        // Initialize discovery requirements for advanced recipes
        this.recipeDiscoveryRequirements = {
            'cybernetic_arm': {
                type: 'skill',
                requirement: { skill: 'Hardware Fabrication', level: 5 }
            },
            'nano_repair': {
                type: 'item',
                requirement: { item: 'rare_chemical', quantity: 1 }
            },
            'defi_oracle': {
                type: 'quest',
                requirement: { questId: 'blockchain_mission' }
            },
            'liquidity_token': {
                type: 'reputation',
                requirement: { faction: 'hacker', level: 50 }
            },
            'neural_implant_advanced': {
                type: 'specialization',
                requirement: { specialization: 'cybernetics', level: 10 }
            }
        };
    }

    initializeSpecializations() {
        const specializations = {
            cybernetics: {
                name: 'Cybernetics Specialist',
                description: 'Master of implant and prosthetic technology',
                skill: 'Hardware Fabrication',
                bonuses: {
                    successRate: 0.15,
                    quality: 1,
                    xpMultiplier: 1.25
                },
                recipes: ['cybernetic_arm', 'neural_implant', 'advanced_prosthetic']
            },
            pharmaceuticals: {
                name: 'Pharmaceutical Engineer',
                description: 'Expert in synthetic drug production',
                skill: 'Synth Synthesis',
                bonuses: {
                    successRate: 0.20,
                    craftingSpeed: 0.15,
                    xpMultiplier: 1.30
                },
                recipes: ['advanced_stims', 'nano_repair', 'combat_drugs']
            },
            smart_contracts: {
                name: 'Smart Contract Architect',
                description: 'Specialist in programmable blockchain contracts',
                skill: 'Blockchain Engineering',
                bonuses: {
                    successRate: 0.18,
                    quality: 1,
                    xpMultiplier: 1.35
                },
                recipes: ['defi_oracle', 'security_contract', 'automated_market']
            },
            crypto_manipulation: {
                name: 'Crypto Manipulator',
                description: 'Master of digital currency manipulation',
                skill: 'Crypto Forging',
                bonuses: {
                    successRate: 0.25,
                    craftingSpeed: 0.20,
                    xpMultiplier: 1.40
                },
                recipes: ['liquidity_token', 'fake_exchange', 'market_manipulator']
            }
        };

        Object.keys(specializations).forEach(specId => {
            this.specializations.set(specId, {
                ...specializations[specId],
                level: 0,
                experience: 0,
                unlocked: false
            });
        });
    }

    // Crafting station methods
    unlockCraftingStation(stationId) {
        const station = this.craftingStations.get(stationId);
        if (!station) return false;

        // Check requirements
        for (const requirement of station.requirements) {
            if (requirement.skill) {
                const skillLevel = this.playerSkills.getSkillLevel(requirement.skill);
                if (skillLevel < requirement.level) {
                    console.log(`Cannot unlock ${station.name}: Requires ${requirement.skill} level ${requirement.level}`);
                    return false;
                }
            }
            if (requirement.item) {
                const hasItem = this.inventory.hasItem(requirement.item, requirement.quantity);
                if (!hasItem) {
                    console.log(`Cannot unlock ${station.name}: Requires ${requirement.quantity} ${requirement.item}`);
                    return false;
                }
            }
        }

        // Consume required items
        station.requirements.forEach(requirement => {
            if (requirement.item) {
                this.inventory.removeItem(requirement.item, requirement.quantity);
            }
        });

        station.unlocked = true;
        console.log(`Unlocked crafting station: ${station.name}`);
        return true;
    }

    getAvailableCraftingStations() {
        return Array.from(this.craftingStations.values()).filter(station => {
            if (station.unlocked) return true;

            // Check if requirements are met
            return station.requirements.every(requirement => {
                if (requirement.skill) {
                    const skillLevel = this.playerSkills.getSkillLevel(requirement.skill);
                    return skillLevel >= requirement.level;
                }
                if (requirement.item) {
                    return this.inventory.hasItem(requirement.item, requirement.quantity);
                }
                return true;
            });
        });
    }

    getCraftingStationBonus(stationId, recipe) {
        const station = this.craftingStations.get(stationId);
        if (!station || !station.unlocked) return {};

        let bonus = { ...station.bonuses };

        // Specialization bonus
        if (station.bonuses.specialization) {
            const category = this.getRecipeCategory(recipe.id);
            if (station.bonuses.specialization === category) {
                bonus.successRate += 0.10; // Additional 10% for specialization match
                bonus.quality += 1; // Additional quality tier
            }
        }

        return bonus;
    }

    // Recipe discovery methods
    discoverRecipe(recipeId) {
        if (this.discoveredRecipes.has(recipeId)) {
            return false; // Already discovered
        }

        const recipe = this.getRecipeById(recipeId);
        if (!recipe) return false;

        const discoveryReq = this.recipeDiscoveryRequirements[recipeId];
        if (!discoveryReq) {
            // No special requirements, just discover it
            this.discoveredRecipes.add(recipeId);
            console.log(`Discovered recipe: ${recipe.name}`);
            return true;
        }

        // Check discovery requirements
        switch (discoveryReq.type) {
            case 'skill':
                const skillLevel = this.playerSkills.getSkillLevel(discoveryReq.requirement.skill);
                if (skillLevel >= discoveryReq.requirement.level) {
                    this.discoveredRecipes.add(recipeId);
                    console.log(`Discovered recipe: ${recipe.name} (via skill level)`);
                    return true;
                }
                break;
            case 'item':
                if (this.inventory.hasItem(discoveryReq.requirement.item, discoveryReq.requirement.quantity)) {
                    this.discoveredRecipes.add(recipeId);
                    console.log(`Discovered recipe: ${recipe.name} (via item discovery)`);
                    return true;
                }
                break;
            case 'quest':
                // This would integrate with the quest system
                console.log(`Recipe ${recipe.name} requires quest completion: ${discoveryReq.requirement.questId}`);
                return false;
            case 'reputation':
                // This would integrate with faction reputation
                console.log(`Recipe ${recipe.name} requires faction reputation`);
                return false;
        }

        return false;
    }

    getDiscoveredRecipes() {
        const discovered = [];
        this.discoveredRecipes.forEach(recipeId => {
            const recipe = this.getRecipeById(recipeId);
            if (recipe) {
                discovered.push(recipe);
            }
        });
        return discovered;
    }

    getUndiscoveredRecipes() {
        const undiscovered = [];
        for (const category in this.recipes) {
            this.recipes[category].forEach(recipe => {
                if (!this.discoveredRecipes.has(recipe.id)) {
                    const discoveryReq = this.recipeDiscoveryRequirements[recipe.id];
                    undiscovered.push({
                        ...recipe,
                        discoveryRequirement: discoveryReq,
                        canDiscover: this.canDiscoverRecipe(recipe.id)
                    });
                }
            });
        }
        return undiscovered;
    }

    canDiscoverRecipe(recipeId) {
        const discoveryReq = this.recipeDiscoveryRequirements[recipeId];
        if (!discoveryReq) return true;

        switch (discoveryReq.type) {
            case 'skill':
                const skillLevel = this.playerSkills.getSkillLevel(discoveryReq.requirement.skill);
                return skillLevel >= discoveryReq.requirement.level;
            case 'item':
                return this.inventory.hasItem(discoveryReq.requirement.item, discoveryReq.requirement.quantity);
            default:
                return false;
        }
    }

    // Specialization methods
    unlockSpecialization(specId) {
        const specialization = this.specializations.get(specId);
        if (!specialization) return false;

        if (specialization.unlocked) return false;

        // Check requirements (would need to be defined)
        specialization.unlocked = true;
        console.log(`Unlocked specialization: ${specialization.name}`);
        return true;
    }

    gainSpecializationXP(specId, xpAmount) {
        const specialization = this.specializations.get(specId);
        if (!specialization || !specialization.unlocked) return;

        specialization.experience += xpAmount;

        // Check for level up
        const xpForNextLevel = specialization.level * 1000 + 1000;
        while (specialization.experience >= xpForNextLevel && specialization.level < 20) {
            specialization.level++;
            console.log(`${specialization.name} leveled up to ${specialization.level}!`);

            // Apply level bonuses
            this.applySpecializationBonuses(specialization);
        }
    }

    applySpecializationBonuses(specialization) {
        // Specialization bonuses scale with level
        const levelBonus = specialization.level * 0.02; // 2% per level
        specialization.bonuses.successRate += levelBonus;
        specialization.bonuses.xpMultiplier += levelBonus * 0.5;
    }

    getSpecializationBonus(recipe) {
        const category = this.getRecipeCategory(recipe.id);
        let totalBonus = { successRate: 0, quality: 0, xpMultiplier: 1.0 };

        this.specializations.forEach(spec => {
            if (spec.unlocked && spec.skill === recipe.skill) {
                // Base specialization bonus
                totalBonus.successRate += spec.bonuses.successRate;
                totalBonus.quality += spec.bonuses.quality;
                totalBonus.xpMultiplier *= spec.bonuses.xpMultiplier;

                // Category-specific bonus
                if (spec.recipes && spec.recipes.some(r => recipe.id.includes(r.replace('_', '')))) {
                    totalBonus.successRate += 0.05; // Additional 5% for relevant recipes
                }
            }
        });

        return totalBonus;
    }

    getRecipeCategory(recipeId) {
        for (const category in this.recipes) {
            if (this.recipes[category].some(recipe => recipe.id === recipeId)) {
                return category;
            }
        }
        return null;
    }

    // Enhanced crafting with stations and specializations
    startCraftingEnhanced(recipeId, stationId = null) {
        const check = this.canCraftRecipe(recipeId);
        if (!check.canCraft) {
            console.log(`Cannot craft: ${check.reason}`);
            return false;
        }

        const recipe = this.getRecipeById(recipeId);
        if (!recipe) return false;

        // Check if recipe is discovered
        if (!this.discoveredRecipes.has(recipeId)) {
            console.log(`Recipe not discovered: ${recipe.name}`);
            return false;
        }

        // Get station bonuses
        let stationBonus = {};
        if (stationId) {
            stationBonus = this.getCraftingStationBonus(stationId, recipe);
        }

        // Get specialization bonuses
        const specBonus = this.getSpecializationBonus(recipe);

        // Calculate modified crafting parameters
        const modifiedRecipe = { ...recipe };
        modifiedRecipe.successRate = Math.min(
            recipe.successRate + stationBonus.successRate + specBonus.successRate,
            0.98 // Cap at 98%
        );

        modifiedRecipe.craftingTime = Math.max(
            Math.floor(recipe.craftingTime * (1 - (stationBonus.craftingSpeed || 0))),
            1000 // Minimum 1 second
        );

        modifiedRecipe.xpReward = Math.floor(
            recipe.xpReward * specBonus.xpMultiplier
        );

        // Quality bonus for the output
        const qualityBonus = (stationBonus.quality || 0) + (specBonus.quality || 0);

        const craftJob = {
            id: Date.now() + Math.random(),
            recipe: modifiedRecipe,
            originalRecipe: recipe,
            startTime: Date.now(),
            endTime: Date.now() + modifiedRecipe.craftingTime,
            status: 'crafting',
            stationId: stationId,
            qualityBonus: qualityBonus,
            specBonus: specBonus
        };

        this.craftingQueue.push(craftJob);

        // Consume materials
        this.consumeMaterials(recipe);

        console.log(`Started enhanced crafting: ${recipe.name} (Station: ${stationId || 'None'}, Quality Bonus: +${qualityBonus})`);
        return true;
    }

    // Enhanced completion with quality bonuses
    completeCraftingEnhanced(job) {
        const recipe = job.originalRecipe || job.recipe;

        // Calculate success with enhanced bonuses
        const skillLevel = this.playerSkills.getSkillLevel(recipe.skill);
        const skillBonus = Math.min(skillLevel * 0.005, 0.25);
        const modifiedSuccessRate = Math.min(job.recipe.successRate + skillBonus, 0.98);

        const roll = Math.random();
        const success = roll < modifiedSuccessRate;

        const criticalThreshold = 0.05;
        const isCriticalSuccess = roll < criticalThreshold;
        const isCriticalFailure = roll > (1 - criticalThreshold);

        if (success) {
            // Create enhanced item with quality bonuses
            const craftedItem = {
                id: recipe.output.item,
                name: recipe.output.item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                quantity: recipe.output.quantity,
                type: 'crafted',
                rarity: this.calculateEnhancedItemRarity(recipe, skillLevel, job.qualityBonus, isCriticalSuccess),
                quality: this.calculateItemQuality(job.qualityBonus, isCriticalSuccess)
            };

            // Add quality-based stats
            if (job.qualityBonus > 0) {
                craftedItem.stats = this.generateQualityStats(craftedItem.quality, recipe.skill);
            }

            this.inventory.addItem(craftedItem);

            // Award enhanced experience
            const xpMultiplier = isCriticalSuccess ? 1.5 : 1.0;
            const finalXP = Math.floor(job.recipe.xpReward * xpMultiplier);
            this.playerSkills.addExperience(recipe.skill, finalXP);

            // Award specialization XP
            this.awardSpecializationXP(recipe, finalXP);

            const qualityText = job.qualityBonus > 0 ? ` (${craftedItem.quality} quality)` : '';
            if (isCriticalSuccess) {
                console.log(`CRITICAL SUCCESS! Masterfully crafted: ${recipe.name}${qualityText} (+${Math.floor(finalXP * 0.5)} bonus XP)`);
            } else {
                console.log(`Successfully crafted: ${recipe.name}${qualityText}`);
            }
        } else {
            this.handleCraftingFailure(recipe, isCriticalFailure);
        }
    }

    calculateEnhancedItemRarity(recipe, skillLevel, qualityBonus, isCriticalSuccess) {
        if (isCriticalSuccess) {
            return 'epic'; // Critical successes can create epic items
        }

        if (qualityBonus >= 2) {
            return 'rare'; // High quality items are at least rare
        }

        // Base rarity calculation with quality bonus
        const baseRarity = recipe.levelRequired >= 15 ? 'rare' :
                          recipe.levelRequired >= 8 ? 'uncommon' : 'common';

        // Chance for improved rarity based on skill level and quality bonus
        const rarityUpgradeChance = (skillLevel - recipe.levelRequired) * 0.02 + qualityBonus * 0.1;

        if (Math.random() < rarityUpgradeChance) {
            if (baseRarity === 'common') return 'uncommon';
            if (baseRarity === 'uncommon') return 'rare';
            if (baseRarity === 'rare') return 'epic';
        }

        return baseRarity;
    }

    calculateItemQuality(qualityBonus, isCriticalSuccess) {
        if (isCriticalSuccess) return 'masterwork';
        if (qualityBonus >= 3) return 'superior';
        if (qualityBonus >= 2) return 'good';
        if (qualityBonus >= 1) return 'fair';
        return 'standard';
    }

    generateQualityStats(quality, skill) {
        const qualityMultipliers = {
            standard: 1.0,
            fair: 1.1,
            good: 1.2,
            superior: 1.4,
            masterwork: 1.8
        };

        const multiplier = qualityMultipliers[quality] || 1.0;

        // Generate stats based on crafting skill
        const stats = {};

        switch (skill) {
            case 'Hardware Fabrication':
                stats.durability = Math.floor(100 * multiplier);
                stats.efficiency = Math.floor(10 * multiplier);
                break;
            case 'Synth Synthesis':
                stats.potency = Math.floor(15 * multiplier);
                stats.duration = Math.floor(30 * multiplier);
                break;
            case 'Blockchain Engineering':
                stats.complexity = Math.floor(20 * multiplier);
                stats.security = Math.floor(25 * multiplier);
                break;
            case 'Crypto Forging':
                stats.value = Math.floor(50 * multiplier);
                stats.legitimacy = Math.floor(10 * multiplier);
                break;
        }

        return stats;
    }

    awardSpecializationXP(recipe, xpAmount) {
        // Award XP to relevant specializations
        this.specializations.forEach((spec, specId) => {
            if (spec.unlocked && spec.skill === recipe.skill) {
                const specXP = Math.floor(xpAmount * 0.3); // 30% of crafting XP goes to specialization
                this.gainSpecializationXP(specId, specXP);
            }
        });
    }

    // Override the original update method to use enhanced completion
    update() {
        const currentTime = Date.now();

        // Check for completed crafts
        for (let i = this.craftingQueue.length - 1; i >= 0; i--) {
            const job = this.craftingQueue[i];

            if (currentTime >= job.endTime) {
                this.completeCraftingEnhanced(job);
                this.craftingQueue.splice(i, 1);
            }
        }

        // Update crafting progress for UI
        this.updateCraftingProgress();

        // Check for new recipe discoveries
        this.checkForRecipeDiscoveries();
    }

    checkForRecipeDiscoveries() {
        // Periodically check for new recipe discoveries
        if (Math.random() < 0.001) { // 0.1% chance per update
            const undiscovered = this.getUndiscoveredRecipes();
            const available = undiscovered.filter(recipe => recipe.canDiscover);

            if (available.length > 0) {
                const randomRecipe = available[Math.floor(Math.random() * available.length)];
                this.discoverRecipe(randomRecipe.id);
            }
        }
    }

    // Enhanced recipe availability with discoveries
    getAvailableRecipes() {
        const availableRecipes = [];

        for (const category in this.recipes) {
            for (const recipe of this.recipes[category]) {
                if (!this.discoveredRecipes.has(recipe.id)) {
                    continue; // Skip undiscovered recipes
                }

                const canCraft = this.canCraftRecipe(recipe.id);
                if (canCraft.canCraft) {
                    availableRecipes.push({
                        ...recipe,
                        category: category,
                        canCraft: true
                    });
                } else {
                    availableRecipes.push({
                        ...recipe,
                        category: category,
                        canCraft: false,
                        reason: canCraft.reason
                    });
                }
            }
        }

        return availableRecipes;
    }

    // Save/Load functionality for enhanced features
    getSaveData() {
        return {
            craftingStations: Array.from(this.craftingStations.entries()),
            discoveredRecipes: Array.from(this.discoveredRecipes),
            specializations: Array.from(this.specializations.entries()),
            masteryLevels: Array.from(this.masteryLevels.entries())
        };
    }

    loadSaveData(saveData) {
        if (!saveData) return;

        if (saveData.craftingStations) {
            this.craftingStations = new Map(saveData.craftingStations);
        }
        if (saveData.discoveredRecipes) {
            this.discoveredRecipes = new Set(saveData.discoveredRecipes);
        }
        if (saveData.specializations) {
            this.specializations = new Map(saveData.specializations);
        }
        if (saveData.masteryLevels) {
            this.masteryLevels = new Map(saveData.masteryLevels);
        }
    }
}

export { Crafting, PlayerSkills };
export default Crafting;