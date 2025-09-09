class SkillsEnhTech {
    constructor(scene) {
        this.scene = scene;

        // Enhancement and Tech skill definitions with base properties
        this.skillDefinitions = {
            'Augmentation': {
                name: 'Augmentation',
                description: 'Cybernetic body modifications and enhancements',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.4,
                statBonuses: { strength: 0.12, agility: 0.12, intelligence: 0.12 },
                abilities: ['neural_boost', 'chrome_fury', 'system_override'],
                specializations: ['combat_cybernetics', 'stealth_implants'],
                riskFactor: 0.15
            },
            'NeuralInterface': {
                name: 'Neural Interface',
                description: 'Direct brain-computer interface systems',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.35,
                statBonuses: { intelligence: 0.20, perception: 0.15, reaction: 0.10 },
                abilities: ['mind_link', 'data_stream', 'neural_hack'],
                specializations: ['corporate_access', 'shadow_runner'],
                riskFactor: 0.20
            },
            'CyberneticEngineering': {
                name: 'Cybernetic Engineering',
                description: 'Building and modifying cybernetic implants',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.25,
                statBonuses: { intelligence: 0.18, dexterity: 0.15, resilience: 0.12 },
                abilities: ['implant_mod', 'emergency_repair', 'system_diagnostics'],
                specializations: ['combat_specialist', 'stealth_specialist'],
                riskFactor: 0.12
            },
            'TechHacking': {
                name: 'Tech Hacking',
                description: 'Electronic warfare and system infiltration',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.3,
                statBonuses: { intelligence: 0.15, perception: 0.18, stealth: 0.12 },
                abilities: ['bypass_security', 'system_control', 'data_extraction'],
                specializations: ['corporate_hacker', 'black_hat'],
                riskFactor: 0.18
            },
            'Nanotech': {
                name: 'Nanotech',
                description: 'Nanotechnology applications and swarm control',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.45,
                statBonuses: { intelligence: 0.16, agility: 0.10, resilience: 0.14 },
                abilities: ['nano_swarm', 'self_repair', 'adaptive_shield'],
                specializations: ['medical_nano', 'combat_nano'],
                riskFactor: 0.25
            },
            'EnergySystems': {
                name: 'Energy Systems',
                description: 'Power management and energy weapon systems',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.2,
                statBonuses: { resilience: 0.15, damage: 0.12, efficiency: 0.18 },
                abilities: ['energy_burst', 'power_surge', 'emergency_charge'],
                specializations: ['energy_weapons', 'power_management'],
                riskFactor: 0.10
            }
        };

        // Initialize skill levels and experience
        this.skillLevels = {};
        this.skillXP = {};
        this.skillSpecializations = {};

        // Initialize all skills at level 1 with base XP
        Object.keys(this.skillDefinitions).forEach(skill => {
            this.skillLevels[skill] = 1;
            this.skillXP[skill] = 0;
            this.skillSpecializations[skill] = null;
        });

        // Enhancement activity tracking
        this.enhancementTracker = {
            augmentations: 0,
            failedInstallations: 0,
            neuralLinks: 0,
            hackedSystems: 0,
            nanoDeployments: 0,
            energySurges: 0
        };

        // Active enhancements and implants
        this.activeEnhancements = [];
        this.installedImplants = [];
        this.neuralConnections = [];
        this.nanoSwarms = [];

        // Resource management system
        this.resources = {
            credits: 1000, // Universal currency
            techScrap: 50, // Basic crafting material
            neuralCircuits: 10, // Neural interface components
            cybernetics: 5, // Augmentation materials
            nanoMaterials: 3, // Nanotech components
            energyCells: 20, // Power sources
            rareMinerals: 2, // High-value materials
            dataChips: 15, // Information storage
            biotechSamples: 8, // Biological materials
            quantumCrystals: 1 // Rare quantum tech
        };

        // Training cost system
        this.trainingCosts = {
            'Augmentation': {
                baseCost: 100,
                costMultiplier: 1.5,
                resourceRequirements: {
                    credits: 50,
                    cybernetics: 2,
                    biotechSamples: 1
                }
            },
            'NeuralInterface': {
                baseCost: 150,
                costMultiplier: 1.6,
                resourceRequirements: {
                    credits: 75,
                    neuralCircuits: 3,
                    dataChips: 2
                }
            },
            'CyberneticEngineering': {
                baseCost: 125,
                costMultiplier: 1.4,
                resourceRequirements: {
                    credits: 60,
                    techScrap: 5,
                    cybernetics: 1
                }
            },
            'TechHacking': {
                baseCost: 120,
                costMultiplier: 1.5,
                resourceRequirements: {
                    credits: 55,
                    dataChips: 3,
                    neuralCircuits: 1
                }
            },
            'Nanotech': {
                baseCost: 200,
                costMultiplier: 1.8,
                resourceRequirements: {
                    credits: 100,
                    nanoMaterials: 2,
                    quantumCrystals: 1
                }
            },
            'EnergySystems': {
                baseCost: 110,
                costMultiplier: 1.3,
                resourceRequirements: {
                    credits: 45,
                    energyCells: 3,
                    rareMinerals: 1
                }
            }
        };

        // Enhancement material costs
        this.enhancementCosts = {
            'Augmentation': {
                basic: { credits: 200, cybernetics: 3, biotechSamples: 2 },
                standard: { credits: 400, cybernetics: 5, biotechSamples: 4, neuralCircuits: 1 },
                premium: { credits: 800, cybernetics: 8, biotechSamples: 6, neuralCircuits: 2, rareMinerals: 1 }
            },
            'NeuralInterface': {
                basic: { credits: 300, neuralCircuits: 4, dataChips: 3 },
                standard: { credits: 600, neuralCircuits: 7, dataChips: 5, energyCells: 2 },
                premium: { credits: 1200, neuralCircuits: 10, dataChips: 8, energyCells: 4, quantumCrystals: 1 }
            },
            'CyberneticEngineering': {
                basic: { credits: 250, techScrap: 8, cybernetics: 2 },
                standard: { credits: 500, techScrap: 12, cybernetics: 4, energyCells: 2 },
                premium: { credits: 1000, techScrap: 18, cybernetics: 6, energyCells: 4, rareMinerals: 2 }
            },
            'TechHacking': {
                basic: { credits: 180, dataChips: 5, neuralCircuits: 2 },
                standard: { credits: 360, dataChips: 8, neuralCircuits: 4, techScrap: 3 },
                premium: { credits: 720, dataChips: 12, neuralCircuits: 6, techScrap: 5, quantumCrystals: 1 }
            },
            'Nanotech': {
                basic: { credits: 400, nanoMaterials: 3, biotechSamples: 3 },
                standard: { credits: 800, nanoMaterials: 5, biotechSamples: 5, quantumCrystals: 1 },
                premium: { credits: 1600, nanoMaterials: 8, biotechSamples: 8, quantumCrystals: 2, rareMinerals: 1 }
            },
            'EnergySystems': {
                basic: { credits: 150, energyCells: 5, techScrap: 3 },
                standard: { credits: 300, energyCells: 8, techScrap: 5, rareMinerals: 1 },
                premium: { credits: 600, energyCells: 12, techScrap: 8, rareMinerals: 2, quantumCrystals: 1 }
            }
        };

        // Market prices for trading
        this.marketPrices = {
            techScrap: { buy: 10, sell: 8 },
            neuralCircuits: { buy: 25, sell: 20 },
            cybernetics: { buy: 40, sell: 32 },
            nanoMaterials: { buy: 60, sell: 48 },
            energyCells: { buy: 15, sell: 12 },
            rareMinerals: { buy: 80, sell: 64 },
            dataChips: { buy: 12, sell: 9 },
            biotechSamples: { buy: 35, sell: 28 },
            quantumCrystals: { buy: 150, sell: 120 }
        };

        // Training progress tracking
        this.trainingProgress = {};

        // Implant failure and repair system
        this.implantFailures = {
            degradationRate: 0.001, // 0.1% degradation per hour
            failureThreshold: 0.8, // Implants fail when durability drops below 80%
            criticalThreshold: 0.5, // Critical failure below 50%
            repairCosts: {
                basic: { credits: 100, techScrap: 5, energyCells: 2 },
                standard: { credits: 250, techScrap: 10, energyCells: 5, rareMinerals: 1 },
                premium: { credits: 500, techScrap: 15, energyCells: 8, rareMinerals: 2, quantumCrystals: 1 }
            },
            maintenanceSchedule: {
                basic: 168, // 7 days in hours
                standard: 336, // 14 days in hours
                premium: 672 // 28 days in hours
            }
        };

        // Neural feedback and cyberpsychosis tracking
        this.neuralHealth = {
            stability: 100, // Neural stability (0-100)
            feedback: 0, // Accumulated neural feedback
            psychosisThreshold: 75, // Risk of cyberpsychosis above this
            adaptation: 0, // Neural adaptation level
            lastDive: null // Timestamp of last neural dive
        };

        console.log('Enhancement and Tech skills system initialized');
    }

    // Get skill level
    getSkillLevel(skillName) {
        return this.skillLevels[skillName] || 1;
    }

    // Get skill experience
    getSkillXP(skillName) {
        return this.skillXP[skillName] || 0;
    }

    // Calculate XP required for next level
    getXPForNextLevel(skillName) {
        const currentLevel = this.getSkillLevel(skillName);
        const baseXP = this.skillDefinitions[skillName].baseXP;
        const multiplier = this.skillDefinitions[skillName].xpMultiplier;

        // XP formula: baseXP + (currentLevel * multiplier ^ currentLevel)
        return Math.floor(baseXP + (currentLevel * Math.pow(multiplier, currentLevel)));
    }

    // Add experience to a skill
    addSkillXP(skillName, xpAmount) {
        if (!this.skillDefinitions[skillName]) {
            console.warn(`Unknown skill: ${skillName}`);
            return false;
        }

        this.skillXP[skillName] += xpAmount;
        console.log(`Added ${xpAmount} XP to ${skillName}. Total: ${this.skillXP[skillName]}`);

        // Check for level up
        this.checkLevelUp(skillName);
        return true;
    }

    // Check if skill can level up
    checkLevelUp(skillName) {
        const currentLevel = this.getSkillLevel(skillName);
        const currentXP = this.getSkillXP(skillName);
        const requiredXP = this.getXPForNextLevel(skillName);
        const maxLevel = this.skillDefinitions[skillName].maxLevel;

        if (currentLevel >= maxLevel) {
            return false; // Already at max level
        }

        if (currentXP >= requiredXP) {
            this.levelUpSkill(skillName);
            return true;
        }

        return false;
    }

    // Level up a skill
    levelUpSkill(skillName) {
        const oldLevel = this.skillLevels[skillName];
        this.skillLevels[skillName] += 1;
        const newLevel = this.skillLevels[skillName];

        console.log(`${skillName} leveled up! ${oldLevel} → ${newLevel}`);

        // Apply level-up bonuses
        this.applyLevelUpBonuses(skillName, newLevel);

        // Unlock new abilities at certain levels
        this.unlockAbilities(skillName, newLevel);

        // Check for specialization unlocks
        this.checkSpecializationUnlock(skillName, newLevel);

        return true;
    }

    // Apply stat bonuses from skill level
    applyLevelUpBonuses(skillName, newLevel) {
        const skillDef = this.skillDefinitions[skillName];
        const bonuses = skillDef.statBonuses;

        if (this.scene.player && this.scene.player.stats) {
            Object.keys(bonuses).forEach(stat => {
                if (this.scene.player.stats[stat] !== undefined) {
                    const bonusIncrease = bonuses[stat];
                    this.scene.player.stats[stat] += bonusIncrease;
                    console.log(`${skillName} increased ${stat} by ${bonusIncrease}`);
                }
            });
        }
    }

    // Unlock abilities based on skill level
    unlockAbilities(skillName, level) {
        const skillDef = this.skillDefinitions[skillName];
        const abilities = skillDef.abilities;

        // Unlock abilities at specific levels
        const abilityUnlocks = {
            5: abilities[0],   // First ability at level 5
            15: abilities[1],  // Second ability at level 15
            30: abilities[2]   // Third ability at level 30
        };

        if (abilityUnlocks[level]) {
            console.log(`Unlocked ability: ${abilityUnlocks[level]} for ${skillName}`);
            // In a real implementation, this would add the ability to player's available abilities
        }
    }

    // Check for specialization unlocks
    checkSpecializationUnlock(skillName, level) {
        if (level >= 25 && !this.skillSpecializations[skillName]) {
            const specializations = this.skillDefinitions[skillName].specializations;
            console.log(`${skillName} can now choose a specialization: ${specializations.join(' or ')}`);
            // In a real implementation, this would present choices to the player
        }
    }

    // Set skill specialization
    setSpecialization(skillName, specialization) {
        const skillDef = this.skillDefinitions[skillName];
        if (skillDef.specializations.includes(specialization)) {
            this.skillSpecializations[skillName] = specialization;
            console.log(`${skillName} specialized as ${specialization}`);
            this.applySpecializationBonuses(skillName, specialization);
            return true;
        }
        return false;
    }

    // Apply specialization bonuses
    applySpecializationBonuses(skillName, specialization) {
        const bonuses = {
            // Augmentation specializations
            'combat_cybernetics': { damage: 0.2, armor: 0.15, intimidation: 0.1 },
            'stealth_implants': { stealth: 0.25, evasion: 0.2, detection: 0.15 },

            // Neural Interface specializations
            'corporate_access': { hack_speed: 0.3, data_value: 0.2, stealth: 0.15 },
            'shadow_runner': { mobility: 0.2, evasion: 0.25, backstab: 0.2 },

            // Cybernetic Engineering specializations
            'combat_specialist': { weapon_damage: 0.2, repair_speed: 0.25, mod_slots: 1 },
            'stealth_specialist': { cloaking: 0.3, silent_movement: 0.2, detection_avoidance: 0.15 },

            // Tech Hacking specializations
            'corporate_hacker': { system_access: 0.25, data_extraction: 0.2, trace_avoidance: 0.15 },
            'black_hat': { destructive_hack: 0.3, virus_deployment: 0.25, chaos_bonus: 0.2 },

            // Nanotech specializations
            'medical_nano': { healing: 0.3, regeneration: 0.25, poison_resistance: 0.2 },
            'combat_nano': { damage_over_time: 0.25, armor_penetration: 0.2, swarm_control: 0.15 },

            // Energy Systems specializations
            'energy_weapons': { energy_damage: 0.3, critical_chance: 0.2, overcharge: 0.15 },
            'power_management': { energy_efficiency: 0.25, battery_life: 0.3, emergency_power: 0.2 }
        };

        const specBonuses = bonuses[specialization];
        if (specBonuses && this.scene.player) {
            console.log(`Applied ${specialization} bonuses:`, specBonuses);
            // Apply bonuses to player (implementation depends on player stat system)
        }
    }

    // Enhanced augmentation installation with resource costs
    installAugmentation(augType, quality = 'standard', riskLevel = 'normal') {
        const cost = this.getEnhancementCost('Augmentation', quality);

        if (!cost || !this.hasResources(cost)) {
            console.log('Cannot afford augmentation installation');
            return false;
        }

        // Consume resources first
        if (!this.consumeResources(cost)) {
            return false;
        }

        // Original augmentation logic
        const skillLevel = this.getSkillLevel('Augmentation');
        const riskFactor = this.skillDefinitions.Augmentation.riskFactor;

        // Adjust risk based on parameters
        let adjustedRisk = riskFactor;
        if (riskLevel === 'high') adjustedRisk += 0.1;
        if (riskLevel === 'low') adjustedRisk -= 0.05;

        // Success calculation with quality bonus
        const baseSuccess = 1 - adjustedRisk;
        const skillBonus = skillLevel * 0.02;
        const qualityBonus = quality === 'premium' ? 0.15 : quality === 'standard' ? 0.05 : -0.1;
        const successRate = Math.min(baseSuccess + skillBonus + qualityBonus, 0.95);

        if (Math.random() > successRate) {
            console.log(`Augmentation installation failed! ${augType} rejected by body.`);
            this.enhancementTracker.failedInstallations++;

            // Return partial resources on failure (50%)
            const refund = {};
            Object.entries(cost).forEach(([resource, amount]) => {
                refund[resource] = Math.floor(amount * 0.5);
            });
            this.addResources(Object.keys(refund)[0], refund[Object.keys(refund)[0]]);
            return false;
        }

        // Successful installation
        const xpGained = 25 + (quality === 'premium' ? 15 : 0);
        this.addSkillXP('Augmentation', xpGained);

        // Add to active enhancements
        this.activeEnhancements.push({
            type: augType,
            quality,
            installed: Date.now(),
            riskLevel
        });

        this.enhancementTracker.augmentations++;
        console.log(`Successfully installed ${quality} ${augType} augmentation! +${xpGained} XP`);
        return true;
    }

    // Neural interface dive
    neuralDive(targetSystem, diveDepth = 1) {
        const skillLevel = this.getSkillLevel('NeuralInterface');
        const riskFactor = this.skillDefinitions.NeuralInterface.riskFactor;

        // Success calculation with depth penalty
        const baseSuccess = 1 - riskFactor;
        const skillBonus = skillLevel * 0.015;
        const depthPenalty = (diveDepth - 1) * 0.1;
        const successRate = Math.max(baseSuccess + skillBonus - depthPenalty, 0.1);

        if (Math.random() > successRate) {
            console.log(`Neural dive failed! System rejected connection to ${targetSystem}.`);
            return false;
        }

        // Successful dive
        const xpGained = 30 * diveDepth;
        this.addSkillXP('NeuralInterface', xpGained);

        // Add neural connection
        this.neuralConnections.push({
            target: targetSystem,
            depth: diveDepth,
            connected: Date.now(),
            dataStream: true
        });

        this.enhancementTracker.neuralLinks++;
        console.log(`Successfully established neural link to ${targetSystem} (depth: ${diveDepth})! +${xpGained} XP`);
        return true;
    }

    // Cybernetic engineering
    engineerImplant(implantType, complexity = 1) {
        const skillLevel = this.getSkillLevel('CyberneticEngineering');
        const riskFactor = this.skillDefinitions.CyberneticEngineering.riskFactor;

        // Success calculation
        const baseSuccess = 1 - riskFactor;
        const skillBonus = skillLevel * 0.025;
        const complexityPenalty = (complexity - 1) * 0.08;
        const successRate = Math.max(baseSuccess + skillBonus - complexityPenalty, 0.15);

        if (Math.random() > successRate) {
            console.log(`Implant engineering failed! ${implantType} design flawed.`);
            return false;
        }

        // Successful engineering
        const xpGained = 40 * complexity;
        this.addSkillXP('CyberneticEngineering', xpGained);

        // Add to installed implants
        this.installedImplants.push({
            type: implantType,
            complexity,
            engineered: Date.now(),
            functional: true
        });

        console.log(`Successfully engineered ${implantType} implant (complexity: ${complexity})! +${xpGained} XP`);
        return true;
    }

    // Tech hacking attempt
    hackSystem(systemType, securityLevel = 1) {
        const skillLevel = this.getSkillLevel('TechHacking');
        const riskFactor = this.skillDefinitions.TechHacking.riskFactor;

        // Success calculation
        const baseSuccess = 1 - riskFactor;
        const skillBonus = skillLevel * 0.02;
        const securityPenalty = securityLevel * 0.12;
        const successRate = Math.max(baseSuccess + skillBonus - securityPenalty, 0.05);

        if (Math.random() > successRate) {
            console.log(`Hack failed! ${systemType} security breached attempt.`);
            return false;
        }

        // Successful hack
        const xpGained = 35 * securityLevel;
        this.addSkillXP('TechHacking', xpGained);

        this.enhancementTracker.hackedSystems++;
        console.log(`Successfully hacked ${systemType} (security level: ${securityLevel})! +${xpGained} XP`);
        return true;
    }

    // Nanotech deployment
    deployNanites(target, swarmSize = 1) {
        const skillLevel = this.getSkillLevel('Nanotech');
        const riskFactor = this.skillDefinitions.Nanotech.riskFactor;

        // Success calculation
        const baseSuccess = 1 - riskFactor;
        const skillBonus = skillLevel * 0.015;
        const sizePenalty = (swarmSize - 1) * 0.15;
        const successRate = Math.max(baseSuccess + skillBonus - sizePenalty, 0.1);

        if (Math.random() > successRate) {
            console.log(`Nanite deployment failed! Swarm destabilized targeting ${target}.`);
            return false;
        }

        // Successful deployment
        const xpGained = 50 * swarmSize;
        this.addSkillXP('Nanotech', xpGained);

        // Add to nano swarms
        this.nanoSwarms.push({
            target,
            size: swarmSize,
            deployed: Date.now(),
            active: true
        });

        this.enhancementTracker.nanoDeployments++;
        console.log(`Successfully deployed nanite swarm on ${target} (size: ${swarmSize})! +${xpGained} XP`);
        return true;
    }

    // Energy system surge
    energySurge(systemType, intensity = 1) {
        const skillLevel = this.getSkillLevel('EnergySystems');
        const riskFactor = this.skillDefinitions.EnergySystems.riskFactor;

        // Success calculation
        const baseSuccess = 1 - riskFactor;
        const skillBonus = skillLevel * 0.03;
        const intensityPenalty = (intensity - 1) * 0.05;
        const successRate = Math.max(baseSuccess + skillBonus - intensityPenalty, 0.2);

        if (Math.random() > successRate) {
            console.log(`Energy surge failed! ${systemType} overloaded.`);
            return false;
        }

        // Successful surge
        const xpGained = 20 * intensity;
        this.addSkillXP('EnergySystems', xpGained);

        this.enhancementTracker.energySurges++;
        console.log(`Successfully executed energy surge on ${systemType} (intensity: ${intensity})! +${xpGained} XP`);
        return true;
    }

    // Legacy method aliases for compatibility
    installAug() {
        return this.installAugmentation('basic_implant', 'standard', 'normal');
    }

    diveNet() {
        return this.neuralDive('local_network', 1);
    }

    // Calculate skill effectiveness modifier
    getSkillEffectiveness(skillName) {
        const level = this.getSkillLevel(skillName);
        const specialization = this.skillSpecializations[skillName];

        let effectiveness = 1.0 + (level * 0.02); // 2% per level

        // Specialization bonus
        if (specialization) {
            effectiveness += 0.25; // 25% bonus for specialization
        }

        return effectiveness;
    }

    // Get skill synergy bonuses
    calculateSkillSynergies(activeSkills) {
        let totalBonus = 0;

        // Define skill synergy pairs
        const synergies = {
            'Augmentation': {
                'NeuralInterface': 0.15,
                'CyberneticEngineering': 0.20
            },
            'NeuralInterface': {
                'TechHacking': 0.25,
                'Nanotech': 0.15
            },
            'CyberneticEngineering': {
                'Augmentation': 0.20,
                'EnergySystems': 0.15
            },
            'TechHacking': {
                'NeuralInterface': 0.20,
                'EnergySystems': 0.15
            },
            'Nanotech': {
                'Augmentation': 0.18,
                'EnergySystems': 0.22
            },
            'EnergySystems': {
                'CyberneticEngineering': 0.15,
                'TechHacking': 0.20
            }
        };

        // Calculate synergy bonuses
        activeSkills.forEach(skill1 => {
            if (synergies[skill1]) {
                activeSkills.forEach(skill2 => {
                    if (synergies[skill1][skill2]) {
                        const synergyBonus = synergies[skill1][skill2];
                        const skill1Level = this.getSkillLevel(skill1);
                        const skill2Level = this.getSkillLevel(skill2);
                        const averageLevel = (skill1Level + skill2Level) / 2;

                        totalBonus += synergyBonus * (averageLevel / 50); // Scale with average level
                    }
                });
            }
        });

        return totalBonus;
    }

    // Get available enhancement abilities
    getAvailableAbilities() {
        const abilities = [];
        const playerSkills = Object.keys(this.skillLevels).filter(skill =>
            this.getSkillLevel(skill) > 1
        );

        playerSkills.forEach(skill => {
            const level = this.getSkillLevel(skill);
            const skillDef = this.skillDefinitions[skill];

            // Add abilities based on level
            if (level >= 5) {
                abilities.push({
                    name: skillDef.abilities[0],
                    skill: skill,
                    level: level,
                    description: this.getAbilityDescription(skillDef.abilities[0])
                });
            }
            if (level >= 15) {
                abilities.push({
                    name: skillDef.abilities[1],
                    skill: skill,
                    level: level,
                    description: this.getAbilityDescription(skillDef.abilities[1])
                });
            }
            if (level >= 30) {
                abilities.push({
                    name: skillDef.abilities[2],
                    skill: skill,
                    level: level,
                    description: this.getAbilityDescription(skillDef.abilities[2])
                });
            }
        });

        return abilities;
    }

    // Get ability descriptions
    getAbilityDescription(abilityName) {
        const descriptions = {
            'neural_boost': 'Temporarily enhance intelligence and reaction time',
            'chrome_fury': 'All cybernetics provide double benefits for duration',
            'system_override': 'Bypass system restrictions and security protocols',
            'mind_link': 'Establish direct neural connection to target',
            'data_stream': 'Continuously extract data from connected systems',
            'neural_hack': 'Hack into neural networks and override commands',
            'implant_mod': 'Temporarily enhance installed implant performance',
            'emergency_repair': 'Rapidly repair damaged cybernetic systems',
            'system_diagnostics': 'Analyze and optimize all connected systems',
            'bypass_security': 'Circumvent electronic security measures',
            'system_control': 'Take control of electronic systems remotely',
            'data_extraction': 'Extract valuable data from compromised systems',
            'nano_swarm': 'Deploy self-replicating nanite swarm',
            'self_repair': 'Nanites automatically repair damage over time',
            'adaptive_shield': 'Nanites form protective barrier against attacks',
            'energy_burst': 'Release stored energy in devastating burst',
            'power_surge': 'Overcharge systems for temporary boost',
            'emergency_charge': 'Rapidly recharge depleted energy reserves'
        };

        return descriptions[abilityName] || 'Unknown ability';
    }

    // Get skill training requirements
    getTrainingRequirements(skillName) {
        const level = this.getSkillLevel(skillName);
        const requiredXP = this.getXPForNextLevel(skillName);

        return {
            currentLevel: level,
            currentXP: this.getSkillXP(skillName),
            requiredXP: requiredXP,
            progressPercent: Math.min(100, (this.getSkillXP(skillName) / requiredXP) * 100)
        };
    }

    // Get all skill information for UI
    getSkillInfo() {
        const skillInfo = {};

        Object.keys(this.skillDefinitions).forEach(skill => {
            skillInfo[skill] = {
                name: this.skillDefinitions[skill].name,
                description: this.skillDefinitions[skill].description,
                level: this.getSkillLevel(skill),
                xp: this.getSkillXP(skill),
                maxLevel: this.skillDefinitions[skill].maxLevel,
                specialization: this.skillSpecializations[skill],
                availableSpecializations: this.skillDefinitions[skill].specializations,
                training: this.getTrainingRequirements(skill),
                effectiveness: this.getSkillEffectiveness(skill)
            };
        });

        return skillInfo;
    }

    // Get enhancement tracker data
    getEnhancementStats() {
        return {
            ...this.enhancementTracker,
            activeEnhancements: this.activeEnhancements.length,
            installedImplants: this.installedImplants.length,
            neuralConnections: this.neuralConnections.length,
            nanoSwarms: this.nanoSwarms.length
        };
    }

    // Trading methods
    buyResource(resourceType, amount) {
        const price = this.marketPrices[resourceType];
        if (!price) {
            console.log(`Unknown resource: ${resourceType}`);
            return false;
        }

        const totalCost = price.buy * amount;
        if (this.resources.credits < totalCost) {
            console.log('Insufficient credits for purchase');
            return false;
        }

        this.resources.credits -= totalCost;
        this.addResources(resourceType, amount);

        console.log(`Bought ${amount} ${resourceType} for ${totalCost} credits`);
        return true;
    }

    sellResource(resourceType, amount) {
        const price = this.marketPrices[resourceType];
        if (!price) {
            console.log(`Unknown resource: ${resourceType}`);
            return false;
        }

        if (this.getResource(resourceType) < amount) {
            console.log('Insufficient resources to sell');
            return false;
        }

        const totalValue = price.sell * amount;
        this.resources.credits += totalValue;
        this.resources[resourceType] -= amount;

        console.log(`Sold ${amount} ${resourceType} for ${totalValue} credits`);
        return true;
    }

    // Gather resources (simplified resource generation)
    gatherResources(resourceType, amount) {
        const skillName = this.getResourceGatheringSkill(resourceType);
        if (!skillName) {
            console.log(`Cannot gather ${resourceType} - no associated skill`);
            return false;
        }

        const skillLevel = this.getSkillLevel(skillName);
        const effectiveness = this.getSkillEffectiveness(skillName);

        // Base gathering rate modified by skill
        const baseAmount = amount;
        const skillBonus = Math.floor(baseAmount * (effectiveness - 1) * 0.5);
        const totalAmount = baseAmount + skillBonus;

        this.addResources(resourceType, totalAmount);

        // Gain XP for gathering
        const xpGain = Math.floor(10 * effectiveness);
        this.addSkillXP(skillName, xpGain);

        console.log(`Gathered ${totalAmount} ${resourceType} (+${skillBonus} bonus) +${xpGain} XP`);
        return totalAmount;
    }

    // Get skill associated with resource gathering
    getResourceGatheringSkill(resourceType) {
        const skillMap = {
            techScrap: 'CyberneticEngineering',
            neuralCircuits: 'NeuralInterface',
            cybernetics: 'Augmentation',
            nanoMaterials: 'Nanotech',
            energyCells: 'EnergySystems',
            rareMinerals: 'TechHacking',
            dataChips: 'TechHacking',
            biotechSamples: 'Augmentation',
            quantumCrystals: 'Nanotech'
        };

        return skillMap[resourceType];
    }

    // Get resource management data for UI
    getResourceData() {
        return {
            resources: { ...this.resources },
            marketPrices: { ...this.marketPrices },
            trainingCosts: this.getAllTrainingCosts(),
            enhancementCosts: { ...this.enhancementCosts },
            canAfford: this.getAffordabilityStatus()
        };
    }

    // Get all training costs
    getAllTrainingCosts() {
        const costs = {};
        Object.keys(this.skillDefinitions).forEach(skillName => {
            costs[skillName] = this.getTrainingCost(skillName);
        });
        return costs;
    }

    // Get affordability status for all enhancements
    getAffordabilityStatus() {
        const status = {};

        Object.keys(this.skillDefinitions).forEach(skillName => {
            status[skillName] = {
                basic: this.canAffordEnhancement(skillName, 'basic'),
                standard: this.canAffordEnhancement(skillName, 'standard'),
                premium: this.canAffordEnhancement(skillName, 'premium'),
                training: this.hasResources(this.getTrainingCost(skillName))
            };
        });

        return status;
    }

    // Implant Failure and Repair Mechanics

    // Update implant durability (called periodically)
    updateImplantDurability(deltaTimeHours = 1) {
        this.installedImplants.forEach((implant, index) => {
            if (!implant.durability) {
                implant.durability = 1.0; // Initialize durability
                implant.lastMaintenance = Date.now();
            }

            // Degrade durability over time
            const degradation = this.implantFailures.degradationRate * deltaTimeHours;
            implant.durability = Math.max(0, implant.durability - degradation);

            // Check for failures
            if (implant.durability < this.implantFailures.failureThreshold) {
                this.handleImplantFailure(implant, index);
            }
        });
    }

    // Handle implant failure
    handleImplantFailure(implant, index) {
        const failureSeverity = implant.durability < this.implantFailures.criticalThreshold ? 'critical' : 'standard';

        console.log(`${failureSeverity} implant failure: ${implant.type}`);

        if (failureSeverity === 'critical') {
            // Critical failure - remove implant and apply penalties
            this.applyCriticalFailurePenalties(implant);
            this.installedImplants.splice(index, 1);
            this.enhancementTracker.failedInstallations++;
        } else {
            // Standard failure - disable implant temporarily
            implant.functional = false;
            this.applyStandardFailurePenalties(implant);
        }

        // Add to failure tracking
        if (!this.enhancementTracker.implantFailures) {
            this.enhancementTracker.implantFailures = [];
        }
        this.enhancementTracker.implantFailures.push({
            implant: implant.type,
            severity: failureSeverity,
            timestamp: Date.now(),
            durability: implant.durability
        });
    }

    // Apply critical failure penalties
    applyCriticalFailurePenalties(implant) {
        // Apply stat penalties based on implant type
        const penalties = {
            'combat_implant': { strength: -5, agility: -3 },
            'neural_booster': { intelligence: -8, perception: -5 },
            'stealth_module': { stealth: -10, evasion: -7 },
            'default': { resilience: -5, health: -10 }
        };

        const penalty = penalties[implant.type] || penalties.default;

        if (this.scene.player && this.scene.player.stats) {
            Object.entries(penalty).forEach(([stat, value]) => {
                if (this.scene.player.stats[stat] !== undefined) {
                    this.scene.player.stats[stat] += value; // Negative value reduces stat
                    console.log(`Critical failure penalty: ${stat} ${value}`);
                }
            });
        }

        console.log(`Critical implant failure! ${implant.type} permanently lost.`);
    }

    // Apply standard failure penalties
    applyStandardFailurePenalties(implant) {
        // Temporary penalties until repair
        console.log(`Implant failure: ${implant.type} disabled until repair.`);
    }

    // Repair implant
    repairImplant(implantIndex, repairQuality = 'standard') {
        if (implantIndex < 0 || implantIndex >= this.installedImplants.length) {
            console.log('Invalid implant index');
            return false;
        }

        const implant = this.installedImplants[implantIndex];
        const repairCost = this.implantFailures.repairCosts[repairQuality];

        if (!repairCost || !this.hasResources(repairCost)) {
            console.log('Cannot afford implant repair');
            return false;
        }

        // Consume repair resources
        if (!this.consumeResources(repairCost)) {
            return false;
        }

        // Calculate repair success
        const engineeringSkill = this.getSkillLevel('CyberneticEngineering');
        const successRate = Math.min(0.95, 0.7 + (engineeringSkill * 0.02) + (repairQuality === 'premium' ? 0.2 : repairQuality === 'standard' ? 0.1 : 0));

        if (Math.random() > successRate) {
            console.log('Repair failed! Implant condition worsened.');
            implant.durability = Math.max(0.1, implant.durability - 0.2); // Repair failure reduces durability
            return false;
        }

        // Successful repair
        const repairAmount = repairQuality === 'premium' ? 0.8 : repairQuality === 'standard' ? 0.6 : 0.4;
        implant.durability = Math.min(1.0, implant.durability + repairAmount);
        implant.functional = true;
        implant.lastMaintenance = Date.now();

        console.log(`Successfully repaired ${implant.type} (Quality: ${repairQuality})`);
        return true;
    }

    // Schedule maintenance for implants
    scheduleMaintenance() {
        const currentTime = Date.now();

        this.installedImplants.forEach(implant => {
            const timeSinceMaintenance = (currentTime - (implant.lastMaintenance || 0)) / (1000 * 60 * 60); // Hours
            const maintenanceInterval = this.implantFailures.maintenanceSchedule[implant.quality || 'standard'];

            if (timeSinceMaintenance > maintenanceInterval) {
                console.log(`Maintenance required for ${implant.type}`);
                // Could trigger UI notification here
            }
        });
    }

    // Get implant status data
    getImplantStatus() {
        const status = {
            totalImplants: this.installedImplants.length,
            functionalImplants: 0,
            failedImplants: 0,
            criticalFailures: 0,
            maintenanceRequired: 0
        };

        this.installedImplants.forEach(implant => {
            if (implant.functional) {
                status.functionalImplants++;
            } else {
                status.failedImplants++;
            }

            if (implant.durability < this.implantFailures.criticalThreshold) {
                status.criticalFailures++;
            }

            const timeSinceMaintenance = (Date.now() - (implant.lastMaintenance || 0)) / (1000 * 60 * 60);
            const maintenanceInterval = this.implantFailures.maintenanceSchedule[implant.quality || 'standard'];

            if (timeSinceMaintenance > maintenanceInterval) {
                status.maintenanceRequired++;
            }
        });

        return status;
    }

    // Neural Feedback and Cyberpsychosis Mechanics

    // Update neural health (called periodically)
    updateNeuralHealth(deltaTimeHours = 1) {
        // Recovery over time
        const recoveryRate = 0.5; // 0.5% per hour
        this.neuralHealth.stability = Math.min(100, this.neuralHealth.stability + (recoveryRate * deltaTimeHours));

        // Adaptation increases slowly
        const adaptationRate = 0.1; // 0.1% per hour
        this.neuralHealth.adaptation = Math.min(50, this.neuralHealth.adaptation + (adaptationRate * deltaTimeHours));

        // Check for cyberpsychosis risk
        if (this.neuralHealth.feedback > this.neuralHealth.psychosisThreshold) {
            this.checkCyberpsychosisRisk();
        }
    }

    // Apply neural feedback from dives
    applyNeuralFeedback(diveDepth, diveDuration = 1) {
        const baseFeedback = diveDepth * diveDuration * 2;
        const adaptationBonus = this.neuralHealth.adaptation * 0.1;
        const neuralSkill = this.getSkillLevel('NeuralInterface');

        const feedbackAmount = Math.max(0, baseFeedback - adaptationBonus - (neuralSkill * 0.5));
        this.neuralHealth.feedback += feedbackAmount;
        this.neuralHealth.stability -= feedbackAmount * 0.5;

        this.neuralHealth.lastDive = Date.now();

        console.log(`Neural feedback: +${feedbackAmount.toFixed(1)} (${this.neuralHealth.feedback.toFixed(1)} total)`);

        // Immediate effects of high feedback
        if (this.neuralHealth.feedback > 50) {
            this.applyNeuralStressEffects();
        }
    }

    // Apply neural stress effects
    applyNeuralStressEffects() {
        const stressLevel = Math.min(5, Math.floor(this.neuralHealth.feedback / 20));

        // Temporary stat penalties
        const penalties = {
            perception: -stressLevel,
            reaction: -stressLevel,
            intelligence: -Math.floor(stressLevel * 0.5)
        };

        if (this.scene.player && this.scene.player.stats) {
            Object.entries(penalties).forEach(([stat, penalty]) => {
                if (this.scene.player.stats[stat] !== undefined) {
                    this.scene.player.stats[stat] += penalty; // Apply penalty
                    console.log(`Neural stress: ${stat} ${penalty}`);
                }
            });
        }
    }

    // Check for cyberpsychosis risk
    checkCyberpsychosisRisk() {
        const riskLevel = Math.min(100, (this.neuralHealth.feedback - this.neuralHealth.psychosisThreshold) * 2);
        const randomRoll = Math.random() * 100;

        if (randomRoll < riskLevel) {
            this.triggerCyberpsychosis();
        }
    }

    // Trigger cyberpsychosis event
    triggerCyberpsychosis() {
        console.log('CYBERPSYCHOSIS TRIGGERED!');

        // Severe penalties
        const psychosisPenalties = {
            intelligence: -15,
            perception: -10,
            resilience: -8,
            stability: -20
        };

        if (this.scene.player && this.scene.player.stats) {
            Object.entries(psychosisPenalties).forEach(([stat, penalty]) => {
                if (this.scene.player.stats[stat] !== undefined) {
                    this.scene.player.stats[stat] += penalty;
                    console.log(`Cyberpsychosis penalty: ${stat} ${penalty}`);
                }
            });
        }

        // Disable neural connections temporarily
        this.neuralConnections.forEach(conn => {
            conn.dataStream = false;
        });

        // Reset feedback but keep some permanent damage
        this.neuralHealth.feedback = Math.max(20, this.neuralHealth.feedback * 0.3);
        this.neuralHealth.stability = Math.max(30, this.neuralHealth.stability - 30);

        // Could trigger game event or quest here
        console.log('Neural network destabilized. Seek immediate medical attention.');
    }

    // Treat cyberpsychosis (requires medical intervention)
    treatCyberpsychosis() {
        const treatmentCost = {
            credits: 2000,
            biotechSamples: 10,
            neuralCircuits: 5,
            rareMinerals: 3
        };

        if (!this.hasResources(treatmentCost)) {
            console.log('Cannot afford cyberpsychosis treatment');
            return false;
        }

        if (!this.consumeResources(treatmentCost)) {
            return false;
        }

        // Successful treatment
        this.neuralHealth.feedback = Math.max(0, this.neuralHealth.feedback - 40);
        this.neuralHealth.stability = Math.min(100, this.neuralHealth.stability + 30);
        this.neuralHealth.adaptation += 5;

        // Restore neural connections
        this.neuralConnections.forEach(conn => {
            conn.dataStream = true;
        });

        console.log('Cyberpsychosis treatment successful. Neural stability restored.');
        return true;
    }

    // Get neural health status
    getNeuralHealthStatus() {
        const feedbackPercent = (this.neuralHealth.feedback / 100) * 100;
        const stabilityPercent = this.neuralHealth.stability;
        const adaptationPercent = (this.neuralHealth.adaptation / 50) * 100;

        let psychosisRisk = 'low';
        if (this.neuralHealth.feedback > this.neuralHealth.psychosisThreshold) {
            const riskLevel = Math.min(100, (this.neuralHealth.feedback - this.neuralHealth.psychosisThreshold) * 2);
            psychosisRisk = riskLevel > 50 ? 'high' : 'medium';
        }

        return {
            stability: stabilityPercent,
            feedback: feedbackPercent,
            adaptation: adaptationPercent,
            psychosisRisk: psychosisRisk,
            lastDive: this.neuralHealth.lastDive,
            status: stabilityPercent < 50 ? 'critical' : stabilityPercent < 75 ? 'unstable' : 'stable'
        };
    }

    // Enhanced neural dive with feedback tracking
    neuralDive(targetSystem, diveDepth = 1) {
        const cost = this.getEnhancementCost('NeuralInterface', 'basic'); // Basic cost for neural dive

        if (cost && !this.hasResources(cost)) {
            console.log('Cannot afford neural dive');
            return false;
        }

        if (cost && !this.consumeResources(cost)) {
            return false;
        }

        // Check neural stability before diving
        if (this.neuralHealth.stability < 30) {
            console.log('Neural stability too low for safe diving!');
            return false;
        }

        // Original neural dive logic
        const skillLevel = this.getSkillLevel('NeuralInterface');
        const riskFactor = this.skillDefinitions.NeuralInterface.riskFactor;

        // Success calculation with depth penalty
        const baseSuccess = 1 - riskFactor;
        const skillBonus = skillLevel * 0.015;
        const depthPenalty = (diveDepth - 1) * 0.1;
        const stabilityBonus = (this.neuralHealth.stability / 100) * 0.1; // Bonus from stability
        const successRate = Math.max(baseSuccess + skillBonus - depthPenalty + stabilityBonus, 0.1);

        if (Math.random() > successRate) {
            console.log(`Neural dive failed! System rejected connection to ${targetSystem}.`);

            // Failed dive causes extra feedback
            this.applyNeuralFeedback(diveDepth * 0.5, 1);
            return false;
        }

        // Successful dive
        const xpGained = 30 * diveDepth;
        this.addSkillXP('NeuralInterface', xpGained);

        // Add neural connection
        this.neuralConnections.push({
            target: targetSystem,
            depth: diveDepth,
            connected: Date.now(),
            dataStream: true
        });

        this.enhancementTracker.neuralLinks++;

        // Apply neural feedback from successful dive
        this.applyNeuralFeedback(diveDepth, 1);

        console.log(`Successfully established neural link to ${targetSystem} (depth: ${diveDepth})! +${xpGained} XP`);
        return true;
    }

    // Save skill data (updated with resource and failure data)
    getSaveData() {
        return {
            skillLevels: this.skillLevels,
            skillXP: this.skillXP,
            skillSpecializations: this.skillSpecializations,
            enhancementTracker: this.enhancementTracker,
            activeEnhancements: this.activeEnhancements,
            installedImplants: this.installedImplants,
            neuralConnections: this.neuralConnections,
            nanoSwarms: this.nanoSwarms,
            resources: this.resources,
            trainingProgress: this.trainingProgress,
            neuralHealth: this.neuralHealth
        };
    }

    // Load skill data (updated with resource data)
    loadSaveData(data) {
        if (data.skillLevels) {
            this.skillLevels = { ...this.skillLevels, ...data.skillLevels };
        }
        if (data.skillXP) {
            this.skillXP = { ...this.skillXP, ...data.skillXP };
        }
        if (data.skillSpecializations) {
            this.skillSpecializations = { ...this.skillSpecializations, ...data.skillSpecializations };
        }
        if (data.enhancementTracker) {
            this.enhancementTracker = { ...this.enhancementTracker, ...data.enhancementTracker };
        }
        if (data.activeEnhancements) {
            this.activeEnhancements = data.activeEnhancements;
        }
        if (data.installedImplants) {
            this.installedImplants = data.installedImplants;
        }
        if (data.neuralConnections) {
            this.neuralConnections = data.neuralConnections;
        }
        if (data.nanoSwarms) {
            this.nanoSwarms = data.nanoSwarms;
        }
        if (data.resources) {
            this.resources = { ...this.resources, ...data.resources };
        }
        if (data.trainingProgress) {
            this.trainingProgress = { ...this.trainingProgress, ...data.trainingProgress };
        }
        if (data.neuralHealth) {
            this.neuralHealth = { ...this.neuralHealth, ...data.neuralHealth };
        }

        console.log('Enhancement and Tech skills data loaded');
    }

    // Update method called each frame (enhanced with failure mechanics)
    update(deltaTime = 1/60) { // Assuming 60 FPS, deltaTime in seconds
        // Update passive effects
        this.updatePassiveEffects();

        // Update implant durability (convert deltaTime to hours)
        const deltaTimeHours = deltaTime / 3600; // Convert seconds to hours
        this.updateImplantDurability(deltaTimeHours);

        // Update neural health
        this.updateNeuralHealth(deltaTimeHours);

        // Schedule maintenance checks (daily)
        if (Math.random() < 0.001) { // ~1% chance per update
            this.scheduleMaintenance();
        }

        // Clean up expired enhancements (older than 24 hours for demo)
        const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);

        this.activeEnhancements = this.activeEnhancements.filter(enh =>
            enh.installed > oneDayAgo
        );

        this.neuralConnections = this.neuralConnections.filter(conn =>
            conn.connected > oneDayAgo
        );

        this.nanoSwarms = this.nanoSwarms.filter(swarm =>
            swarm.deployed > oneDayAgo
        );
    }

    // Update passive skill effects
    updatePassiveEffects() {
        // Apply passive bonuses based on skill levels
        const player = this.scene.player;
        if (!player || !player.stats) return;

        // Reset skill bonuses (they'll be reapplied)
        Object.keys(this.skillDefinitions).forEach(skill => {
            const bonuses = this.skillDefinitions[skill].statBonuses;
            const level = this.getSkillLevel(skill) - 1; // -1 because base level gives no bonus

            Object.keys(bonuses).forEach(stat => {
                // This would need to be integrated with the player's stat system
                // For now, just log the passive bonuses
                if (level > 0) {
                    console.log(`${skill} passive bonus: ${stat} +${bonuses[stat] * level}`);
                }
            });
        });
    }

    // Get enhancement skill summary for debugging
    getEnhancementSkillSummary() {
        return {
            totalSkills: Object.keys(this.skillLevels).length,
            averageLevel: Object.values(this.skillLevels).reduce((a, b) => a + b, 0) / Object.keys(this.skillLevels).length,
            specializationsChosen: Object.values(this.skillSpecializations).filter(s => s !== null).length,
            totalXP: Object.values(this.skillXP).reduce((a, b) => a + b, 0),
            enhancementStats: this.getEnhancementStats()
        };
    }

    // Resource Management Methods

    // Get resource amount
    getResource(resourceType) {
        return this.resources[resourceType] || 0;
    }

    // Check if player has enough resources
    hasResources(requirements) {
        for (const [resource, amount] of Object.entries(requirements)) {
            if (this.getResource(resource) < amount) {
                return false;
            }
        }
        return true;
    }

    // Consume resources
    consumeResources(requirements) {
        if (!this.hasResources(requirements)) {
            console.log('Insufficient resources');
            return false;
        }

        for (const [resource, amount] of Object.entries(requirements)) {
            this.resources[resource] -= amount;
        }

        console.log('Resources consumed:', requirements);
        return true;
    }

    // Add resources
    addResources(resourceType, amount) {
        if (this.resources[resourceType] !== undefined) {
            this.resources[resourceType] += amount;
            console.log(`Added ${amount} ${resourceType}`);
            return true;
        }
        return false;
    }

    // Calculate training cost for a skill
    getTrainingCost(skillName) {
        const level = this.getSkillLevel(skillName);
        const costData = this.trainingCosts[skillName];

        if (!costData) return null;

        const creditCost = Math.floor(costData.baseCost * Math.pow(costData.costMultiplier, level - 1));
        const resourceCosts = {};

        // Scale resource requirements with level
        Object.entries(costData.resourceRequirements).forEach(([resource, baseAmount]) => {
            resourceCosts[resource] = Math.floor(baseAmount * Math.pow(1.2, level - 1));
        });

        return {
            credits: creditCost,
            resources: resourceCosts,
            total: creditCost
        };
    }

    // Train a skill (consume resources and gain XP)
    trainSkill(skillName) {
        const trainingCost = this.getTrainingCost(skillName);

        if (!trainingCost) {
            console.log(`Unknown skill: ${skillName}`);
            return false;
        }

        // Check if player can afford training
        const fullCost = { credits: trainingCost.credits, ...trainingCost.resources };
        if (!this.hasResources(fullCost)) {
            console.log('Cannot afford skill training');
            return false;
        }

        // Consume resources
        if (!this.consumeResources(fullCost)) {
            return false;
        }

        // Calculate XP gained from training
        const level = this.getSkillLevel(skillName);
        const baseXP = 50;
        const xpGain = Math.floor(baseXP * Math.pow(1.1, level - 1));

        // Add XP
        this.addSkillXP(skillName, xpGain);

        // Track training progress
        if (!this.trainingProgress[skillName]) {
            this.trainingProgress[skillName] = 0;
        }
        this.trainingProgress[skillName] += xpGain;

        console.log(`Trained ${skillName} for ${xpGain} XP`);
        return true;
    }

    // Get enhancement cost
    getEnhancementCost(skillName, quality = 'standard') {
        const costs = this.enhancementCosts[skillName];
        return costs ? costs[quality] : null;
    }

    // Check if can afford enhancement
    canAffordEnhancement(skillName, quality = 'standard') {
        const cost = this.getEnhancementCost(skillName, quality);
        return cost ? this.hasResources(cost) : false;
    }

    // UI Integration Methods

    // Get skill display data for UI
    getSkillDisplayData(skillName) {
        const skillDef = this.skillDefinitions[skillName];
        if (!skillDef) return null;

        const level = this.getSkillLevel(skillName);
        const xp = this.getSkillXP(skillName);
        const xpToNext = this.getXPForNextLevel(skillName);
        const progressPercent = Math.min(100, (xp / xpToNext) * 100);
        const specialization = this.skillSpecializations[skillName];
        const effectiveness = this.getSkillEffectiveness(skillName);

        return {
            name: skillDef.name,
            description: skillDef.description,
            level: level,
            maxLevel: skillDef.maxLevel,
            currentXP: xp,
            xpToNext: xpToNext,
            progressPercent: progressPercent,
            specialization: specialization,
            availableSpecializations: level >= 25 ? skillDef.specializations : [],
            effectiveness: effectiveness,
            statBonuses: skillDef.statBonuses,
            abilities: this.getSkillAbilities(skillName),
            riskFactor: skillDef.riskFactor,
            canSpecialize: level >= 25 && !specialization,
            canLevelUp: xp >= xpToNext
        };
    }

    // Get all skills display data for UI
    getAllSkillsDisplayData() {
        const displayData = {};

        Object.keys(this.skillDefinitions).forEach(skillName => {
            displayData[skillName] = this.getSkillDisplayData(skillName);
        });

        return displayData;
    }

    // Get skill abilities for UI
    getSkillAbilities(skillName) {
        const skillDef = this.skillDefinitions[skillName];
        if (!skillDef) return [];

        const level = this.getSkillLevel(skillName);
        const abilities = [];

        if (level >= 5) {
            abilities.push({
                name: skillDef.abilities[0],
                description: this.getAbilityDescription(skillDef.abilities[0]),
                unlocked: true,
                level: 5
            });
        } else {
            abilities.push({
                name: skillDef.abilities[0],
                description: this.getAbilityDescription(skillDef.abilities[0]),
                unlocked: false,
                level: 5
            });
        }

        if (level >= 15) {
            abilities.push({
                name: skillDef.abilities[1],
                description: this.getAbilityDescription(skillDef.abilities[1]),
                unlocked: true,
                level: 15
            });
        } else {
            abilities.push({
                name: skillDef.abilities[1],
                description: this.getAbilityDescription(skillDef.abilities[1]),
                unlocked: false,
                level: 15
            });
        }

        if (level >= 30) {
            abilities.push({
                name: skillDef.abilities[2],
                description: this.getAbilityDescription(skillDef.abilities[2]),
                unlocked: true,
                level: 30
            });
        } else {
            abilities.push({
                name: skillDef.abilities[2],
                description: this.getAbilityDescription(skillDef.abilities[2]),
                unlocked: false,
                level: 30
            });
        }

        return abilities;
    }

    // Get enhancement status for UI
    getEnhancementStatus() {
        return {
            activeEnhancements: this.activeEnhancements.map(enh => ({
                type: enh.type,
                quality: enh.quality,
                riskLevel: enh.riskLevel,
                timeActive: Date.now() - enh.installed,
                status: 'active'
            })),
            installedImplants: this.installedImplants.map(implant => ({
                type: implant.type,
                complexity: implant.complexity,
                functional: implant.functional,
                timeInstalled: Date.now() - implant.engineered,
                status: 'installed'
            })),
            neuralConnections: this.neuralConnections.map(conn => ({
                target: conn.target,
                depth: conn.depth,
                timeConnected: Date.now() - conn.connected,
                dataStreaming: conn.dataStream,
                status: 'connected'
            })),
            nanoSwarms: this.nanoSwarms.map(swarm => ({
                target: swarm.target,
                size: swarm.size,
                timeDeployed: Date.now() - swarm.deployed,
                active: swarm.active,
                status: 'deployed'
            }))
        };
    }

    // Get UI notifications for skill events
    getUINotifications() {
        const notifications = [];

        // Check for level up notifications
        Object.keys(this.skillDefinitions).forEach(skillName => {
            const level = this.getSkillLevel(skillName);
            const xp = this.getSkillXP(skillName);
            const xpToNext = this.getXPForNextLevel(skillName);

            if (xp >= xpToNext && level < this.skillDefinitions[skillName].maxLevel) {
                notifications.push({
                    type: 'level_up_available',
                    skill: skillName,
                    message: `${this.skillDefinitions[skillName].name} can be leveled up!`,
                    priority: 'high'
                });
            }

            // Check for specialization unlock
            if (level >= 25 && !this.skillSpecializations[skillName]) {
                notifications.push({
                    type: 'specialization_available',
                    skill: skillName,
                    message: `${this.skillDefinitions[skillName].name} specialization available!`,
                    priority: 'medium'
                });
            }

            // Check for ability unlocks
            const abilityUnlocks = [5, 15, 30];
            abilityUnlocks.forEach(abilityLevel => {
                if (level === abilityLevel) {
                    const skillDef = this.skillDefinitions[skillName];
                    const abilityIndex = abilityUnlocks.indexOf(abilityLevel);
                    if (skillDef.abilities[abilityIndex]) {
                        notifications.push({
                            type: 'ability_unlocked',
                            skill: skillName,
                            ability: skillDef.abilities[abilityIndex],
                            message: `New ability unlocked: ${skillDef.abilities[abilityIndex]}`,
                            priority: 'medium'
                        });
                    }
                }
            });
        });

        // Check for enhancement warnings
        if (this.enhancementTracker.failedInstallations > 5) {
            notifications.push({
                type: 'enhancement_warning',
                message: 'High failure rate detected. Consider skill training.',
                priority: 'high'
            });
        }

        // Check for implant maintenance
        const oldImplants = this.installedImplants.filter(implant =>
            (Date.now() - implant.engineered) > (30 * 24 * 60 * 60 * 1000) // 30 days
        );
        if (oldImplants.length > 0) {
            notifications.push({
                type: 'maintenance_required',
                message: `${oldImplants.length} implant(s) require maintenance.`,
                priority: 'medium'
            });
        }

        return notifications;
    }

    // Get skill progression data for UI charts/graphs
    getSkillProgressionData() {
        const progressionData = {};

        Object.keys(this.skillDefinitions).forEach(skillName => {
            const level = this.getSkillLevel(skillName);
            const xp = this.getSkillXP(skillName);
            const maxLevel = this.skillDefinitions[skillName].maxLevel;

            // Calculate XP progress through levels
            let totalXPNeeded = 0;
            let currentLevelXP = 0;

            for (let i = 1; i <= maxLevel; i++) {
                const levelXP = Math.floor(this.skillDefinitions[skillName].baseXP +
                    (i * Math.pow(this.skillDefinitions[skillName].xpMultiplier, i)));
                totalXPNeeded += levelXP;

                if (i < level) {
                    currentLevelXP += levelXP;
                } else if (i === level) {
                    currentLevelXP += xp;
                }
            }

            progressionData[skillName] = {
                currentLevel: level,
                maxLevel: maxLevel,
                currentXP: xp,
                totalXPProgress: currentLevelXP,
                totalXPNeeded: totalXPNeeded,
                progressPercent: (currentLevelXP / totalXPNeeded) * 100,
                specialization: this.skillSpecializations[skillName],
                effectiveness: this.getSkillEffectiveness(skillName)
            };
        });

        return progressionData;
    }

    // Get enhancement comparison data for UI
    getEnhancementComparison() {
        const comparison = {
            bySkill: {},
            byType: {
                augmentations: this.enhancementTracker.augmentations,
                neuralLinks: this.enhancementTracker.neuralLinks,
                implants: this.installedImplants.length,
                hacks: this.enhancementTracker.hackedSystems,
                nanites: this.enhancementTracker.nanoDeployments,
                surges: this.enhancementTracker.energySurges
            },
            bySuccess: {
                totalAttempts: this.enhancementTracker.augmentations +
                             this.enhancementTracker.neuralLinks +
                             this.installedImplants.length +
                             this.enhancementTracker.hackedSystems +
                             this.enhancementTracker.nanoDeployments +
                             this.enhancementTracker.energySurges,
                failures: this.enhancementTracker.failedInstallations,
                successRate: 0
            }
        };

        // Calculate success rate
        if (comparison.bySuccess.totalAttempts > 0) {
            comparison.bySuccess.successRate =
                ((comparison.bySuccess.totalAttempts - comparison.bySuccess.failures) /
                 comparison.bySuccess.totalAttempts) * 100;
        }

        // Per-skill breakdown
        Object.keys(this.skillDefinitions).forEach(skillName => {
            comparison.bySkill[skillName] = {
                level: this.getSkillLevel(skillName),
                xp: this.getSkillXP(skillName),
                specialization: this.skillSpecializations[skillName],
                effectiveness: this.getSkillEffectiveness(skillName),
                riskFactor: this.skillDefinitions[skillName].riskFactor
            };
        });

        return comparison;
    }

    // Get quick action buttons data for UI
    getQuickActions() {
        const actions = [];

        // Add quick enhancement actions based on skill levels
        Object.keys(this.skillDefinitions).forEach(skillName => {
            const level = this.getSkillLevel(skillName);
            const skillDef = this.skillDefinitions[skillName];

            if (level >= 1) {
                switch (skillName) {
                    case 'Augmentation':
                        actions.push({
                            id: `augment_${skillName.toLowerCase()}`,
                            label: `Install ${skillDef.name}`,
                            action: 'installAugmentation',
                            skill: skillName,
                            description: 'Install a cybernetic enhancement',
                            energyCost: 10,
                            cooldown: 30000 // 30 seconds
                        });
                        break;
                    case 'NeuralInterface':
                        actions.push({
                            id: `neural_${skillName.toLowerCase()}`,
                            label: `Neural ${skillDef.name}`,
                            action: 'neuralDive',
                            skill: skillName,
                            description: 'Establish neural connection',
                            energyCost: 15,
                            cooldown: 45000 // 45 seconds
                        });
                        break;
                    case 'TechHacking':
                        actions.push({
                            id: `hack_${skillName.toLowerCase()}`,
                            label: `Hack System`,
                            action: 'hackSystem',
                            skill: skillName,
                            description: 'Attempt to hack a system',
                            energyCost: 20,
                            cooldown: 60000 // 1 minute
                        });
                        break;
                    case 'Nanotech':
                        actions.push({
                            id: `nano_${skillName.toLowerCase()}`,
                            label: `Deploy Nanites`,
                            action: 'deployNanites',
                            skill: skillName,
                            description: 'Deploy nanite swarm',
                            energyCost: 25,
                            cooldown: 90000 // 1.5 minutes
                        });
                        break;
                    case 'EnergySystems':
                        actions.push({
                            id: `energy_${skillName.toLowerCase()}`,
                            label: `Energy Surge`,
                            action: 'energySurge',
                            skill: skillName,
                            description: 'Execute energy surge',
                            energyCost: 30,
                            cooldown: 120000 // 2 minutes
                        });
                        break;
                }
            }
        });

        return actions;
    }

    // Get skill tutorial data for new players
    getSkillTutorials() {
        return {
            'Augmentation': {
                title: 'Cybernetic Enhancement',
                steps: [
                    'Start with basic implants to build skill',
                    'Higher quality augmentations reduce failure risk',
                    'Specialize at level 25 for unique bonuses',
                    'Monitor failure rate to optimize success'
                ],
                tips: [
                    'Train your skill before attempting high-risk installations',
                    'Quality materials reduce failure chance significantly',
                    'Failed augmentations can cause temporary debuffs'
                ]
            },
            'NeuralInterface': {
                title: 'Neural Connection',
                steps: [
                    'Begin with shallow connections to local networks',
                    'Increase depth gradually to avoid neural damage',
                    'Monitor connection stability during dives',
                    'Data streams provide passive benefits'
                ],
                tips: [
                    'Higher depth increases XP but raises failure risk',
                    'Neural connections can be maintained passively',
                    'System compatibility affects success rates'
                ]
            },
            'TechHacking': {
                title: 'Electronic Warfare',
                steps: [
                    'Start with low-security systems to build confidence',
                    'Study target systems before attempting hacks',
                    'Use specialized tools to improve success rates',
                    'Cover your tracks to avoid detection'
                ],
                tips: [
                    'Security level directly impacts difficulty',
                    'Failed hacks can trigger countermeasures',
                    'Successful hacks provide valuable data and resources'
                ]
            },
            'Nanotech': {
                title: 'Nanotechnology',
                steps: [
                    'Deploy small swarms initially to test control',
                    'Larger swarms provide more power but harder to control',
                    'Monitor swarm stability during deployment',
                    'Different targets require different swarm compositions'
                ],
                tips: [
                    'Experimental technology has higher failure rates',
                    'Swarm size affects both power and stability',
                    'Failed deployments can cause unintended effects'
                ]
            },
            'EnergySystems': {
                title: 'Power Management',
                steps: [
                    'Start with basic energy surges to understand mechanics',
                    'Monitor system capacity before high-intensity surges',
                    'Different systems respond differently to energy input',
                    'Overloading can cause permanent damage'
                ],
                tips: [
                    'Energy systems are more reliable than other enhancements',
                    'Intensity affects both power and risk',
                    'Proper calibration reduces failure chance significantly'
                ]
            }
        };
    }

    // UI state management (updated with resource and failure data)
    getUIState() {
        return {
            skills: this.getAllSkillsDisplayData(),
            enhancements: this.getEnhancementStatus(),
            notifications: this.getUINotifications(),
            progression: this.getSkillProgressionData(),
            comparison: this.getEnhancementComparison(),
            quickActions: this.getQuickActions(),
            tutorials: this.getSkillTutorials(),
            summary: this.getEnhancementSkillSummary(),
            resources: this.getResourceData(),
            implants: this.getImplantStatus(),
            neuralHealth: this.getNeuralHealthStatus()
        };
    }
}

export default SkillsEnhTech;