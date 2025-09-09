class Synergies {
    constructor(scene) {
        this.scene = scene;
        this.skills = {};
        this.synergies = {};
        this.activeSynergies = new Map();
        this.synergyTiers = {
            BASIC: 1,
            ADVANCED: 2,
            MASTER: 3
        };
        this.synergyEffects = {};
        // Initialize synergies logic here
        this.initializeSkills();
        this.initializeSynergyDefinitions();
        this.initializeSynergyEffects();
    }

    initializeSkills() {
        // Comprehensive skill structure with synergies
        this.skills = {
            // Combat Skills
            StreetFighting: {
                level: 1,
                subSkills: ['Brawler', 'Dodger', 'Ripper'],
                perks: ['Basic Punch', 'Ripper Rage', 'Alley King', 'Chrome Fury'],
                synergies: ['Augmentation', 'CyberDefense'],
                synergyTier: this.synergyTiers.BASIC,
                category: 'combat'
            },
            Marksmanship: {
                level: 1,
                subSkills: ['Sniper', 'Drone Master', 'Trick Shot'],
                perks: ['Basic Shot', 'Sniper\'s Focus', 'Drone Swarm', 'Critical Hit'],
                synergies: ['Netrunning', 'Assembly'],
                synergyTier: this.synergyTiers.BASIC,
                category: 'combat'
            },
            CyberDefense: {
                level: 1,
                subSkills: ['Firewall', 'Implant Specialist', 'System Hardening'],
                perks: ['Defensive Matrix', 'Implant Boost', 'Counter Hack', 'Iron Will'],
                synergies: ['Augmentation', 'Netrunning', 'StreetFighting'],
                synergyTier: this.synergyTiers.ADVANCED,
                category: 'cyber'
            },
            Netrunning: {
                level: 1,
                subSkills: ['Hacker', 'Corporate Access', 'Ghost Protocol'],
                perks: ['System Infiltration', 'Data Breach', 'ICE Breaker', 'Neural Override'],
                synergies: ['Marksmanship', 'CyberDefense', 'blockchainEngineering'],
                synergyTier: this.synergyTiers.ADVANCED,
                category: 'cyber'
            },
            Augmentation: {
                level: 1,
                subSkills: ['Cybernetic Implants', 'Neural Enhancements', 'Body Modifications'],
                perks: ['Enhanced Reflexes', 'Pain Suppression', 'Combat Boost', 'Adaptive Systems'],
                synergies: ['StreetFighting', 'CyberDefense', 'Assembly'],
                synergyTier: this.synergyTiers.ADVANCED,
                category: 'cyber'
            },

            // Crypto Skills
            blockchainEngineering: {
                level: 1,
                subSkills: ['Smart Contracts', 'Oracle Integration', 'DeFi Protocols'],
                perks: ['Contract Optimization', 'Oracle Mastery', 'Yield Farming', 'Liquidity Mining'],
                synergies: ['Netrunning', 'Assembly', 'defiTrading'],
                synergyTier: this.synergyTiers.ADVANCED,
                category: 'crypto'
            },
            defiTrading: {
                level: 1,
                subSkills: ['Arbitrage', 'Market Analysis', 'Bot Trading'],
                perks: ['Flash Loans', 'MEV Protection', 'Automated Trading', 'Risk Management'],
                synergies: ['blockchainEngineering', 'cryptoForging', 'Netrunning'],
                synergyTier: this.synergyTiers.ADVANCED,
                category: 'crypto'
            },
            cryptoForging: {
                level: 1,
                subSkills: ['NFT Creation', 'Token Minting', 'Staking Pools'],
                perks: ['Rare Minting', 'Collection Building', 'Yield Optimization', 'Market Timing'],
                synergies: ['defiTrading', 'blockchainEngineering', 'Crafting'],
                synergyTier: this.synergyTiers.BASIC,
                category: 'crypto'
            },

            // Fabrication & Survival Skills
            Assembly: {
                level: 1,
                subSkills: ['Precision Assembly', 'Rapid Construction', 'Modular Design'],
                perks: ['Quality Control', 'Speed Assembly', 'Component Integration', 'Innovation'],
                synergies: ['Augmentation', 'Crafting', 'ResourceProcessing'],
                synergyTier: this.synergyTiers.BASIC,
                category: 'fabrication'
            },
            Crafting: {
                level: 1,
                subSkills: ['Weaponsmith', 'Toolmaking', 'Armor Crafting'],
                perks: ['Material Efficiency', 'Quality Enhancement', 'Customization', 'Masterwork'],
                synergies: ['Assembly', 'ResourceProcessing', 'Foraging'],
                synergyTier: this.synergyTiers.BASIC,
                category: 'fabrication'
            },
            ResourceProcessing: {
                level: 1,
                subSkills: ['Refining', 'Purification', 'Material Science'],
                perks: ['Yield Optimization', 'Quality Preservation', 'Efficient Processing', 'Advanced Techniques'],
                synergies: ['Crafting', 'Foraging', 'Assembly'],
                synergyTier: this.synergyTiers.BASIC,
                category: 'fabrication'
            },
            Foraging: {
                level: 1,
                subSkills: ['Resource Detection', 'Efficient Harvesting', 'Danger Awareness'],
                perks: ['Treasure Hunter', 'Resource Magnet', 'Safe Exploration', 'Rare Finds'],
                synergies: ['Survival', 'ResourceProcessing', 'Marksmanship'],
                synergyTier: this.synergyTiers.BASIC,
                category: 'survival'
            },
            Survival: {
                level: 1,
                subSkills: ['Shelter Construction', 'Fire Starting', 'Water Purification'],
                perks: ['Environmental Adaptation', 'Resource Conservation', 'Emergency Preparedness', 'Self Sufficiency'],
                synergies: ['Foraging', 'Crafting', 'StreetFighting'],
                synergyTier: this.synergyTiers.ADVANCED,
                category: 'survival'
            }
        };
    }

    initializeSynergyDefinitions() {
        // Define specific synergy combinations and their effects
        this.synergyDefinitions = {
            // Combat Synergies
            'StreetFighting+Augmentation': {
                name: 'Cyber Brawler',
                description: 'Enhanced unarmed combat with cybernetic boosts',
                requirements: { StreetFighting: 10, Augmentation: 5 },
                effects: ['damage_boost', 'stamina_regen', 'critical_chance'],
                tier: this.synergyTiers.BASIC
            },
            'Marksmanship+Netrunning': {
                name: 'Smart Gun System',
                description: 'AI-assisted targeting and hacking countermeasures',
                requirements: { Marksmanship: 15, Netrunning: 10 },
                effects: ['accuracy_boost', 'hack_resistance', 'targeting_assist'],
                tier: this.synergyTiers.ADVANCED
            },
            'CyberDefense+Augmentation': {
                name: 'Fortress Body',
                description: 'Impenetrable cybernetic defenses',
                requirements: { CyberDefense: 20, Augmentation: 15 },
                effects: ['damage_reduction', 'hack_immunity', 'regeneration'],
                tier: this.synergyTiers.MASTER
            },

            // Crypto Synergies
            'Netrunning+blockchainEngineering': {
                name: 'Blockchain Hacker',
                description: 'Advanced cyber attacks on decentralized systems',
                requirements: { Netrunning: 20, blockchainEngineering: 15 },
                effects: ['crypto_hack_boost', 'blockchain_manipulation', 'defi_exploit'],
                tier: this.synergyTiers.ADVANCED
            },
            'defiTrading+cryptoForging': {
                name: 'Market Manipulator',
                description: 'Control market movements through strategic forging',
                requirements: { defiTrading: 15, cryptoForging: 10 },
                effects: ['trading_efficiency', 'market_influence', 'yield_boost'],
                tier: this.synergyTiers.ADVANCED
            },

            // Fabrication Synergies
            'Assembly+Augmentation': {
                name: 'Self-Repairing Tech',
                description: 'Equipment that repairs itself using cybernetic tech',
                requirements: { Assembly: 15, Augmentation: 10 },
                effects: ['durability_boost', 'self_repair', 'efficiency_gain'],
                tier: this.synergyTiers.ADVANCED
            },
            'Crafting+ResourceProcessing': {
                name: 'Master Craftsman',
                description: 'Superior crafting with optimized material use',
                requirements: { Crafting: 20, ResourceProcessing: 15 },
                effects: ['quality_boost', 'material_efficiency', 'crafting_speed'],
                tier: this.synergyTiers.MASTER
            },

            // Cross-Category Synergies
            'Survival+Foraging': {
                name: 'Resource Master',
                description: 'Expert survivalist with unparalleled resource gathering',
                requirements: { Survival: 15, Foraging: 15 },
                effects: ['resource_yield', 'survival_bonus', 'exploration_speed'],
                tier: this.synergyTiers.ADVANCED
            },
            'Marksmanship+Foraging': {
                name: 'Hunter-Gatherer',
                description: 'Precision hunting and efficient resource collection',
                requirements: { Marksmanship: 10, Foraging: 10 },
                effects: ['hunting_bonus', 'resource_detection', 'stealth_movement'],
                tier: this.synergyTiers.BASIC
            }
        };
    }

    initializeSynergyEffects() {
        // Define the actual bonus effects for synergies
        this.synergyEffects = {
            damage_boost: { type: 'combat', stat: 'damage', multiplier: 1.25, description: '+25% damage' },
            stamina_regen: { type: 'combat', stat: 'staminaRegen', multiplier: 1.5, description: '+50% stamina regeneration' },
            critical_chance: { type: 'combat', stat: 'criticalChance', bonus: 0.15, description: '+15% critical chance' },
            accuracy_boost: { type: 'combat', stat: 'accuracy', multiplier: 1.3, description: '+30% accuracy' },
            hack_resistance: { type: 'cyber', stat: 'hackResistance', multiplier: 1.4, description: '+40% hack resistance' },
            targeting_assist: { type: 'combat', stat: 'targeting', bonus: 20, description: '+20 targeting assist' },
            damage_reduction: { type: 'defense', stat: 'damageReduction', multiplier: 0.8, description: '-20% damage taken' },
            hack_immunity: { type: 'cyber', stat: 'hackImmunity', chance: 0.25, description: '25% chance to immune to hacks' },
            regeneration: { type: 'defense', stat: 'regeneration', multiplier: 1.6, description: '+60% regeneration rate' },
            crypto_hack_boost: { type: 'crypto', stat: 'hackEfficiency', multiplier: 1.35, description: '+35% crypto hack efficiency' },
            blockchain_manipulation: { type: 'crypto', stat: 'blockchainControl', bonus: 0.2, description: '+20% blockchain manipulation' },
            defi_exploit: { type: 'crypto', stat: 'exploitChance', bonus: 0.1, description: '+10% exploit success rate' },
            trading_efficiency: { type: 'crypto', stat: 'tradingSpeed', multiplier: 1.4, description: '+40% trading speed' },
            market_influence: { type: 'crypto', stat: 'marketControl', bonus: 0.15, description: '+15% market influence' },
            yield_boost: { type: 'crypto', stat: 'yieldMultiplier', multiplier: 1.25, description: '+25% yield boost' },
            durability_boost: { type: 'fabrication', stat: 'durability', multiplier: 1.3, description: '+30% equipment durability' },
            self_repair: { type: 'fabrication', stat: 'repairRate', multiplier: 2.0, description: '2x self-repair rate' },
            efficiency_gain: { type: 'fabrication', stat: 'efficiency', multiplier: 1.2, description: '+20% efficiency' },
            quality_boost: { type: 'fabrication', stat: 'quality', multiplier: 1.5, description: '+50% item quality' },
            material_efficiency: { type: 'fabrication', stat: 'materialUse', multiplier: 0.85, description: '-15% material usage' },
            crafting_speed: { type: 'fabrication', stat: 'craftingSpeed', multiplier: 1.3, description: '+30% crafting speed' },
            resource_yield: { type: 'survival', stat: 'resourceYield', multiplier: 1.4, description: '+40% resource yield' },
            survival_bonus: { type: 'survival', stat: 'survivalRate', multiplier: 1.25, description: '+25% survival rate' },
            exploration_speed: { type: 'survival', stat: 'explorationSpeed', multiplier: 1.2, description: '+20% exploration speed' },
            hunting_bonus: { type: 'combat', stat: 'huntingEfficiency', multiplier: 1.35, description: '+35% hunting efficiency' },
            resource_detection: { type: 'survival', stat: 'detectionRange', multiplier: 1.5, description: '+50% detection range' },
            stealth_movement: { type: 'combat', stat: 'stealth', multiplier: 1.2, description: '+20% stealth effectiveness' }
        };
    }

    checkSynBuff(playerSkills, playerSkillLevels = {}) {
        // Enhanced synergy checking with requirements and effects
        this.activeSynergies.clear();
        const activatedSynergies = [];

        // Check each synergy definition
        for (const [synergyKey, synergyDef] of Object.entries(this.synergyDefinitions)) {
            const [skill1, skill2] = synergyKey.split('+');

            // Check if player has both skills
            if (playerSkills.includes(skill1) && playerSkills.includes(skill2)) {
                // Check level requirements
                const meetsRequirements = this.checkSynergyRequirements(
                    synergyDef.requirements,
                    playerSkillLevels
                );

                if (meetsRequirements) {
                    // Calculate synergy strength based on skill levels
                    const synergyStrength = this.calculateSynergyStrength(
                        skill1, skill2,
                        playerSkillLevels[skill1] || 1,
                        playerSkillLevels[skill2] || 1,
                        synergyDef.tier
                    );

                    // Apply synergy effects
                    const synergyData = {
                        key: synergyKey,
                        name: synergyDef.name,
                        description: synergyDef.description,
                        tier: synergyDef.tier,
                        strength: synergyStrength,
                        effects: synergyDef.effects,
                        skills: [skill1, skill2]
                    };

                    this.activeSynergies.set(synergyKey, synergyData);
                    activatedSynergies.push(synergyData);

                    console.log(`Synergy activated: ${synergyDef.name} (Tier ${synergyDef.tier}, Strength: ${synergyStrength.toFixed(2)})`);
                }
            }
        }

        return activatedSynergies;
    }

    checkSynergyRequirements(requirements, playerSkillLevels) {
        // Check if player meets all skill level requirements for synergy
        for (const [skillName, requiredLevel] of Object.entries(requirements)) {
            const playerLevel = playerSkillLevels[skillName] || 0;
            if (playerLevel < requiredLevel) {
                return false;
            }
        }
        return true;
    }

    calculateSynergyStrength(skill1, skill2, level1, level2, synergyTier) {
        // Calculate synergy strength based on skill levels and synergy tier
        const avgLevel = (level1 + level2) / 2;
        const tierMultiplier = synergyTier === this.synergyTiers.BASIC ? 1.0 :
                              synergyTier === this.synergyTiers.ADVANCED ? 1.5 :
                              synergyTier === this.synergyTiers.MASTER ? 2.0 : 1.0;

        // Base strength from average level, modified by tier
        let strength = Math.min(avgLevel / 50, 1.0) * tierMultiplier;

        // Add bonus for high-level skills
        if (level1 >= 25 && level2 >= 25) {
            strength += 0.2;
        }

        return Math.min(strength, 3.0); // Cap at 3.0 for balance
    }

    calculateSynergyBonuses() {
        // Calculate total bonuses from all active synergies
        const totalBonuses = {};

        for (const [synergyKey, synergyData] of this.activeSynergies) {
            const strength = synergyData.strength;

            for (const effectKey of synergyData.effects) {
                const effect = this.synergyEffects[effectKey];
                if (!effect) continue;

                if (!totalBonuses[effect.stat]) {
                    totalBonuses[effect.stat] = {
                        baseValue: 0,
                        multipliers: [],
                        bonuses: [],
                        type: effect.type,
                        description: effect.description
                    };
                }

                // Apply multipliers
                if (effect.multiplier) {
                    const adjustedMultiplier = 1 + ((effect.multiplier - 1) * strength);
                    totalBonuses[effect.stat].multipliers.push(adjustedMultiplier);
                }

                // Apply flat bonuses
                if (effect.bonus) {
                    const adjustedBonus = effect.bonus * strength;
                    totalBonuses[effect.stat].bonuses.push(adjustedBonus);
                }

                // Apply chance-based effects
                if (effect.chance) {
                    const adjustedChance = effect.chance * strength;
                    totalBonuses[effect.stat].bonuses.push(adjustedChance);
                }
            }
        }

        return this.consolidateBonuses(totalBonuses);
    }

    consolidateBonuses(bonuses) {
        // Consolidate multiple bonuses for the same stat
        const consolidated = {};

        for (const [stat, bonusData] of Object.entries(bonuses)) {
            consolidated[stat] = {
                totalMultiplier: bonusData.multipliers.reduce((acc, mult) => acc * mult, 1),
                totalBonus: bonusData.bonuses.reduce((acc, bonus) => acc + bonus, 0),
                type: bonusData.type,
                description: bonusData.description,
                sources: this.activeSynergies.size
            };
        }

        return consolidated;
    }

    getAvailableSynergies(playerSkills, playerSkillLevels = {}) {
        // Get all synergies that could potentially be unlocked
        const availableSynergies = [];

        for (const [synergyKey, synergyDef] of Object.entries(this.synergyDefinitions)) {
            const [skill1, skill2] = synergyKey.split('+');

            if (playerSkills.includes(skill1) && playerSkills.includes(skill2)) {
                const meetsRequirements = this.checkSynergyRequirements(
                    synergyDef.requirements,
                    playerSkillLevels
                );

                availableSynergies.push({
                    key: synergyKey,
                    ...synergyDef,
                    unlocked: meetsRequirements,
                    skills: [skill1, skill2],
                    currentLevels: {
                        [skill1]: playerSkillLevels[skill1] || 0,
                        [skill2]: playerSkillLevels[skill2] || 0
                    }
                });
            }
        }

        return availableSynergies;
    }

    getSynergyProgress(skill1, skill2, playerSkillLevels = {}) {
        // Get progress towards unlocking a specific synergy
        const synergyKey = `${skill1}+${skill2}`;
        const synergyDef = this.synergyDefinitions[synergyKey];

        if (!synergyDef) return null;

        const progress = {
            synergyKey,
            requirements: {},
            overallProgress: 0,
            requirementsMet: 0,
            totalRequirements: Object.keys(synergyDef.requirements).length
        };

        for (const [reqSkill, reqLevel] of Object.entries(synergyDef.requirements)) {
            const currentLevel = playerSkillLevels[reqSkill] || 0;
            const skillProgress = Math.min(currentLevel / reqLevel, 1);

            progress.requirements[reqSkill] = {
                required: reqLevel,
                current: currentLevel,
                progress: skillProgress,
                met: currentLevel >= reqLevel
            };

            if (currentLevel >= reqLevel) {
                progress.requirementsMet++;
            }
            progress.overallProgress += skillProgress;
        }

        progress.overallProgress /= progress.totalRequirements;
        progress.unlocked = progress.requirementsMet === progress.totalRequirements;

        return progress;
    }

    applySynergyBonuses(targetStats) {
        // Apply calculated synergy bonuses to target stats object
        const bonuses = this.calculateSynergyBonuses();

        for (const [stat, bonusData] of Object.entries(bonuses)) {
            if (targetStats[stat] !== undefined) {
                // Apply multipliers
                if (bonusData.totalMultiplier > 1) {
                    targetStats[stat] *= bonusData.totalMultiplier;
                }

                // Apply flat bonuses
                if (bonusData.totalBonus > 0) {
                    targetStats[stat] += bonusData.totalBonus;
                }
            }
        }

        return targetStats;
    }

    getSynergyStats() {
        // Get comprehensive synergy statistics
        return {
            activeSynergies: this.activeSynergies.size,
            totalPossibleSynergies: Object.keys(this.synergyDefinitions).length,
            synergyBonuses: this.calculateSynergyBonuses(),
            synergiesByTier: this.getSynergiesByTier(),
            synergiesByCategory: this.getSynergiesByCategory()
        };
    }

    getSynergiesByTier() {
        // Group active synergies by tier
        const byTier = {
            [this.synergyTiers.BASIC]: [],
            [this.synergyTiers.ADVANCED]: [],
            [this.synergyTiers.MASTER]: []
        };

        for (const [key, synergy] of this.activeSynergies) {
            byTier[synergy.tier].push(synergy);
        }

        return byTier;
    }

    getSynergiesByCategory() {
        // Group synergies by category combinations
        const byCategory = {};

        for (const [key, synergy] of this.activeSynergies) {
            const categories = synergy.skills.map(skill =>
                this.skills[skill]?.category || 'unknown'
            ).sort().join('+');

            if (!byCategory[categories]) {
                byCategory[categories] = [];
            }
            byCategory[categories].push(synergy);
        }

        return byCategory;
    }

    update(playerSkills, playerSkillLevels = {}) {
        // Update synergies based on current player state
        this.checkSynBuff(playerSkills, playerSkillLevels);

        // Check for new synergy unlocks
        const newUnlocks = this.checkForNewSynergyUnlocks(playerSkills, playerSkillLevels);

        if (newUnlocks.length > 0) {
            console.log('New synergies unlocked:', newUnlocks.map(s => s.name));
        }

        // Update synergy strengths if levels changed
        this.updateSynergyStrengths(playerSkillLevels);
    }

    checkForNewSynergyUnlocks(playerSkills, playerSkillLevels) {
        // Check for synergies that just became available
        const newUnlocks = [];

        for (const [synergyKey, synergyDef] of Object.entries(this.synergyDefinitions)) {
            if (this.activeSynergies.has(synergyKey)) continue;

            const [skill1, skill2] = synergyKey.split('+');

            if (playerSkills.includes(skill1) && playerSkills.includes(skill2)) {
                if (this.checkSynergyRequirements(synergyDef.requirements, playerSkillLevels)) {
                    newUnlocks.push(synergyDef);
                }
            }
        }

        return newUnlocks;
    }

    updateSynergyStrengths(playerSkillLevels) {
        // Update strength of existing synergies based on new skill levels
        for (const [synergyKey, synergyData] of this.activeSynergies) {
            const [skill1, skill2] = synergyData.skills;
            const newStrength = this.calculateSynergyStrength(
                skill1, skill2,
                playerSkillLevels[skill1] || 1,
                playerSkillLevels[skill2] || 1,
                synergyData.tier
            );

            if (Math.abs(newStrength - synergyData.strength) > 0.01) {
                synergyData.strength = newStrength;
                console.log(`Synergy strength updated: ${synergyData.name} (${newStrength.toFixed(2)})`);
            }
        }
    }

    // Utility methods for UI and debugging
    getSynergyInfo(synergyKey) {
        // Get detailed information about a specific synergy
        return this.synergyDefinitions[synergyKey] || null;
    }

    getActiveSynergyInfo(synergyKey) {
        // Get information about an active synergy including current strength
        return this.activeSynergies.get(synergyKey) || null;
    }

    getAllSynergiesForSkill(skillName) {
        // Get all synergies that involve a specific skill
        const relatedSynergies = [];

        for (const [synergyKey, synergyDef] of Object.entries(this.synergyDefinitions)) {
            if (synergyKey.includes(skillName)) {
                const [skill1, skill2] = synergyKey.split('+');
                const otherSkill = skill1 === skillName ? skill2 : skill1;

                relatedSynergies.push({
                    synergyKey,
                    otherSkill,
                    ...synergyDef,
                    isActive: this.activeSynergies.has(synergyKey)
                });
            }
        }

        return relatedSynergies;
    }

    getRecommendedSynergies(playerSkills, playerSkillLevels = {}) {
        // Get synergies that the player could work towards unlocking
        const recommendations = [];

        for (const [synergyKey, synergyDef] of Object.entries(this.synergyDefinitions)) {
            const [skill1, skill2] = synergyKey.split('+');

            // Skip if already active
            if (this.activeSynergies.has(synergyKey)) continue;

            // Check if player has both skills
            if (playerSkills.includes(skill1) && playerSkills.includes(skill2)) {
                const progress = this.getSynergyProgress(skill1, skill2, playerSkillLevels);

                if (progress && !progress.unlocked) {
                    recommendations.push({
                        synergyKey,
                        ...synergyDef,
                        progress: progress.overallProgress,
                        missingRequirements: Object.entries(progress.requirements)
                            .filter(([_, req]) => !req.met)
                            .map(([skill, req]) => ({
                                skill,
                                current: req.current,
                                needed: req.required,
                                deficit: req.required - req.current
                            }))
                    });
                }
            }
        }

        // Sort by progress (closest to unlocking first)
        return recommendations.sort((a, b) => b.progress - a.progress);
    }

    exportSynergyData() {
        // Export synergy data for saving/loading
        return {
            activeSynergies: Array.from(this.activeSynergies.entries()),
            synergyDefinitions: this.synergyDefinitions,
            synergyEffects: this.synergyEffects,
            synergyTiers: this.synergyTiers
        };
    }

    importSynergyData(data) {
        // Import synergy data for loading
        if (data.activeSynergies) {
            this.activeSynergies = new Map(data.activeSynergies);
        }
        if (data.synergyDefinitions) {
            this.synergyDefinitions = data.synergyDefinitions;
        }
        if (data.synergyEffects) {
            this.synergyEffects = data.synergyEffects;
        }
        if (data.synergyTiers) {
            this.synergyTiers = data.synergyTiers;
        }
    }

    resetSynergies() {
        // Reset all active synergies (useful for testing or character reset)
        this.activeSynergies.clear();
        console.log('All synergies have been reset');
    }

    getSynergyEffectivenessReport() {
        // Generate a report on synergy effectiveness
        const report = {
            totalActiveSynergies: this.activeSynergies.size,
            synergiesByEffectiveness: {
                low: [],    // strength < 1.0
                medium: [], // strength 1.0-2.0
                high: []    // strength > 2.0
            },
            mostEffectiveSynergy: null,
            leastEffectiveSynergy: null,
            averageStrength: 0
        };

        let totalStrength = 0;
        let maxStrength = -1;
        let minStrength = Infinity;

        for (const [key, synergy] of this.activeSynergies) {
            totalStrength += synergy.strength;

            if (synergy.strength < 1.0) {
                report.synergiesByEffectiveness.low.push(synergy);
            } else if (synergy.strength <= 2.0) {
                report.synergiesByEffectiveness.medium.push(synergy);
            } else {
                report.synergiesByEffectiveness.high.push(synergy);
            }

            if (synergy.strength > maxStrength) {
                maxStrength = synergy.strength;
                report.mostEffectiveSynergy = synergy;
            }

            if (synergy.strength < minStrength) {
                minStrength = synergy.strength;
                report.leastEffectiveSynergy = synergy;
            }
        }

        if (this.activeSynergies.size > 0) {
            report.averageStrength = totalStrength / this.activeSynergies.size;
        }

        return report;
    }
}

// Usage Example:
//
// const synergies = new Synergies(scene);
//
// // Initialize with player skills and levels
// const playerSkills = ['StreetFighting', 'Augmentation', 'Marksmanship'];
// const playerSkillLevels = {
//     StreetFighting: 15,
//     Augmentation: 8,
//     Marksmanship: 12
// };
//
// // Update synergies
// synergies.update(playerSkills, playerSkillLevels);
//
// // Get active synergies
// const activeSynergies = synergies.checkSynBuff(playerSkills, playerSkillLevels);
// console.log('Active synergies:', activeSynergies);
//
// // Apply synergy bonuses to player stats
// const playerStats = { damage: 100, accuracy: 0.8 };
// const boostedStats = synergies.applySynergyBonuses(playerStats);
// console.log('Boosted stats:', boostedStats);
//
// // Get synergy recommendations
// const recommendations = synergies.getRecommendedSynergies(playerSkills, playerSkillLevels);
// console.log('Recommended synergies:', recommendations);

export default Synergies;