class SkillsFabSurv {
    constructor(scene) {
        this.scene = scene;

        // Fabrication and Survival skill definitions with base properties
        this.skillDefinitions = {
            'Assembly': {
                name: 'Assembly',
                description: 'Building and constructing items from components',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.15,
                statBonuses: { intelligence: 0.12, dexterity: 0.18 },
                abilities: ['precision_assembly', 'rapid_construction', 'modular_design'],
                specializations: ['fabricator', 'engineer']
            },
            'Crafting': {
                name: 'Crafting',
                description: 'Creating tools, weapons, and equipment',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.2,
                statBonuses: { dexterity: 0.15, strength: 0.10, intelligence: 0.10 },
                abilities: ['tool_mastery', 'material_efficiency', 'innovative_design'],
                specializations: ['weaponsmith', 'toolmaker']
            },
            'Foraging': {
                name: 'Foraging',
                description: 'Finding and gathering natural resources',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.1,
                statBonuses: { perception: 0.20, agility: 0.10 },
                abilities: ['resource_detection', 'efficient_harvesting', 'danger_awareness'],
                specializations: ['gatherer', 'scavenger']
            },
            'Survival': {
                name: 'Survival',
                description: 'Environmental adaptation and resource management',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.25,
                statBonuses: { resilience: 0.18, intelligence: 0.12 },
                abilities: ['shelter_construction', 'fire_starting', 'water_purification'],
                specializations: ['outdoorsman', 'urban_survivor']
            },
            'ResourceProcessing': {
                name: 'Resource Processing',
                description: 'Refining and processing raw materials',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.18,
                statBonuses: { intelligence: 0.15, dexterity: 0.15 },
                abilities: ['material_refining', 'quality_control', 'bulk_processing'],
                specializations: ['refiner', 'chemist']
            },
            'EnvironmentalAdaptation': {
                name: 'Environmental Adaptation',
                description: 'Adapting to different environmental conditions',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.22,
                statBonuses: { resilience: 0.20, perception: 0.15 },
                abilities: ['climate_resistance', 'hazard_detection', 'terrain_mastery'],
                specializations: ['desert_nomad', 'arctic_explorer']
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

        // Fabrication and survival tracking
        this.fabSurvTracker = {
            itemsAssembled: 0,
            resourcesGathered: 0,
            toolsCrafted: 0,
            sheltersBuilt: 0,
            firesStarted: 0,
            recipesDiscovered: 0,
            environmentalHazardsAvoided: 0,
            rareMaterialsFound: 0
        };

        // Current crafting and survival state
        this.activeProjects = [];
        this.knownRecipes = new Set(['basic_shelter', 'simple_tool', 'campfire']);
        this.resourceInventory = {};
        this.environmentalConditions = {
            temperature: 20,
            weather: 'clear',
            terrain: 'urban',
            hazards: []
        };

        // Survival needs
        this.survivalNeeds = {
            hunger: 100,
            thirst: 100,
            fatigue: 0,
            health: 100
        };

        console.log('Fabrication and Survival skills system initialized');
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
            // Assembly specializations
            'fabricator': { assembly_speed: 0.25, material_efficiency: 0.2, automation: 0.15 },
            'engineer': { complexity_handling: 0.3, blueprint_accuracy: 0.25, innovation: 0.2 },

            // Crafting specializations
            'weaponsmith': { weapon_damage: 0.2, durability: 0.25, mod_slots: 1 },
            'toolmaker': { tool_efficiency: 0.3, repair_speed: 0.2, versatility: 0.15 },

            // Foraging specializations
            'gatherer': { find_rate: 0.3, quality_bonus: 0.2, rare_chance: 0.25 },
            'scavenger': { search_speed: 0.25, junk_valuation: 0.3, hazard_resistance: 0.2 },

            // Survival specializations
            'outdoorsman': { shelter_quality: 0.25, fire_starting: 0.2, navigation: 0.15 },
            'urban_survivor': { resource_location: 0.3, security: 0.2, adaptation: 0.25 },

            // Resource Processing specializations
            'refiner': { purity_bonus: 0.3, yield_increase: 0.25, speed_bonus: 0.15 },
            'chemist': { reaction_efficiency: 0.25, new_compounds: 0.2, stability: 0.3 },

            // Environmental Adaptation specializations
            'desert_nomad': { heat_resistance: 0.4, water_conservation: 0.3, sand_navigation: 0.2 },
            'arctic_explorer': { cold_resistance: 0.4, snow_movement: 0.3, ice_detection: 0.2 }
        };

        const specBonuses = bonuses[specialization];
        if (specBonuses && this.scene.player) {
            console.log(`Applied ${specialization} bonuses:`, specBonuses);
            // Apply bonuses to player (implementation depends on player stat system)
        }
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

    // Enhanced assembly method
    assemble(itemType, components) {
        const assemblySkill = this.getSkillLevel('Assembly');
        const effectiveness = this.getSkillEffectiveness('Assembly');

        // Check if player has required components
        const hasComponents = this.checkComponents(components);
        if (!hasComponents) {
            console.log('Missing required components for assembly');
            return false;
        }

        // Calculate success chance based on skill
        const successChance = Math.min(0.95, 0.5 + (assemblySkill * 0.01) + (effectiveness - 1) * 0.2);
        const success = Math.random() < successChance;

        if (success) {
            // Consume components
            this.consumeComponents(components);

            // Add item to inventory (would integrate with inventory system)
            console.log(`Successfully assembled ${itemType}`);

            // Gain XP
            const baseXP = 25;
            const xpGain = Math.floor(baseXP * effectiveness);
            this.addSkillXP('Assembly', xpGain);

            // Update tracker
            this.fabSurvTracker.itemsAssembled += 1;

            // Chance to discover new recipe
            if (Math.random() < 0.1 * effectiveness) {
                this.discoverRecipe(itemType);
            }

            return true;
        } else {
            console.log('Assembly failed');
            // Lose some components on failure
            this.loseComponentsOnFailure(components);
            return false;
        }
    }

    // Enhanced crafting method
    craft(itemType, materials) {
        const craftingSkill = this.getSkillLevel('Crafting');
        const effectiveness = this.getSkillEffectiveness('Crafting');

        // Check materials
        const hasMaterials = this.checkMaterials(materials);
        if (!hasMaterials) {
            console.log('Missing required materials for crafting');
            return false;
        }

        // Calculate crafting time and quality
        const baseTime = 30; // seconds
        const craftingTime = Math.max(5, baseTime - (craftingSkill * 0.3));
        const quality = Math.min(1.0, 0.7 + (craftingSkill * 0.005) + (effectiveness - 1) * 0.1);

        // Start crafting project
        const project = {
            type: 'crafting',
            item: itemType,
            timeRemaining: craftingTime,
            quality: quality,
            materials: materials
        };

        this.activeProjects.push(project);

        console.log(`Started crafting ${itemType}. Time: ${craftingTime}s, Quality: ${(quality * 100).toFixed(1)}%`);

        return true;
    }

    // Enhanced foraging method
    forage(area, duration = 60) {
        const foragingSkill = this.getSkillLevel('Foraging');
        const effectiveness = this.getSkillEffectiveness('Foraging');

        // Calculate foraging results
        const baseResources = 5;
        const resourceMultiplier = 1 + (foragingSkill * 0.02) + (effectiveness - 1) * 0.3;
        const resourcesFound = Math.floor(baseResources * resourceMultiplier);

        // Chance to find rare materials
        const rareChance = Math.min(0.2, 0.05 + (foragingSkill * 0.002));
        const foundRare = Math.random() < rareChance;

        // Environmental factors
        const weatherMultiplier = this.getWeatherForagingMultiplier();
        const terrainMultiplier = this.getTerrainForagingMultiplier();

        const totalResources = Math.floor(resourcesFound * weatherMultiplier * terrainMultiplier);

        // Add resources to inventory
        this.addResources('common_materials', totalResources);
        if (foundRare) {
            this.addResources('rare_materials', 1);
            this.fabSurvTracker.rareMaterialsFound += 1;
        }

        // Gain XP
        const baseXP = 15;
        const xpGain = Math.floor(baseXP * effectiveness * weatherMultiplier);
        this.addSkillXP('Foraging', xpGain);

        // Update tracker
        this.fabSurvTracker.resourcesGathered += totalResources;

        console.log(`Foraged ${totalResources} resources${foundRare ? ' + 1 rare material' : ''}`);

        return { resources: totalResources, rare: foundRare };
    }

    // Build shelter method
    buildShelter(shelterType) {
        const survivalSkill = this.getSkillLevel('Survival');
        const effectiveness = this.getSkillEffectiveness('Survival');

        const shelterTypes = {
            'basic_shelter': { materials: { wood: 5, cloth: 2 }, time: 45 },
            'advanced_shelter': { materials: { wood: 10, metal: 3, cloth: 5 }, time: 90 },
            'fortified_shelter': { materials: { wood: 15, metal: 8, concrete: 5 }, time: 120 }
        };

        const shelter = shelterTypes[shelterType];
        if (!shelter) {
            console.log('Unknown shelter type');
            return false;
        }

        // Check materials
        if (!this.checkMaterials(shelter.materials)) {
            console.log('Missing materials for shelter');
            return false;
        }

        // Calculate build time with skill bonus
        const buildTime = Math.max(15, shelter.time - (survivalSkill * 0.5));

        // Start shelter project
        const project = {
            type: 'shelter',
            shelterType: shelterType,
            timeRemaining: buildTime,
            materials: shelter.materials,
            quality: effectiveness
        };

        this.activeProjects.push(project);

        console.log(`Started building ${shelterType}. Time: ${buildTime}s`);

        return true;
    }

    // Process resources method
    processResource(resourceType, amount, method = 'basic') {
        const processingSkill = this.getSkillLevel('ResourceProcessing');
        const effectiveness = this.getSkillEffectiveness('ResourceProcessing');

        const processingMethods = {
            'basic': { efficiency: 0.7, time: 20 },
            'advanced': { efficiency: 0.85, time: 35 },
            'expert': { efficiency: 0.95, time: 50 }
        };

        const methodData = processingMethods[method];
        if (!methodData) {
            console.log('Unknown processing method');
            return false;
        }

        // Check if player has the resource
        if (!this.hasResource(resourceType, amount)) {
            console.log('Not enough resources to process');
            return false;
        }

        // Calculate processing results
        const efficiency = Math.min(1.0, methodData.efficiency + (processingSkill * 0.005));
        const outputAmount = Math.floor(amount * efficiency * effectiveness);
        const wasteAmount = amount - Math.floor(amount * efficiency);

        // Remove input resources
        this.removeResource(resourceType, amount);

        // Add processed output
        const processedType = `processed_${resourceType}`;
        this.addResources(processedType, outputAmount);

        // Gain XP
        const baseXP = 20;
        const xpGain = Math.floor(baseXP * effectiveness);
        this.addSkillXP('ResourceProcessing', xpGain);

        console.log(`Processed ${amount} ${resourceType} → ${outputAmount} ${processedType} (${wasteAmount} waste)`);

        return { output: outputAmount, waste: wasteAmount };
    }

    // Environmental adaptation method
    adaptToEnvironment(environmentType) {
        const adaptationSkill = this.getSkillLevel('EnvironmentalAdaptation');
        const effectiveness = this.getSkillEffectiveness('EnvironmentalAdaptation');

        const environments = {
            'desert': { heat_resistance: 0.3, water_conservation: 0.4 },
            'arctic': { cold_resistance: 0.3, movement_speed: 0.2 },
            'urban': { hazard_avoidance: 0.25, resource_location: 0.3 },
            'forest': { navigation: 0.3, foraging_bonus: 0.25 }
        };

        if (!environments[environmentType]) {
            console.log('Unknown environment type');
            return false;
        }

        // Apply environmental bonuses
        const bonuses = environments[environmentType];
        const adaptedBonuses = {};

        Object.keys(bonuses).forEach(bonus => {
            adaptedBonuses[bonus] = bonuses[bonus] * effectiveness;
        });

        // Update environmental conditions
        this.environmentalConditions.terrain = environmentType;

        // Gain XP for adaptation
        const baseXP = 10;
        const xpGain = Math.floor(baseXP * effectiveness);
        this.addSkillXP('EnvironmentalAdaptation', xpGain);

        console.log(`Adapted to ${environmentType} environment with bonuses:`, adaptedBonuses);

        return adaptedBonuses;
    }

    // Helper methods for resource and material management
    checkComponents(components) {
        // Would integrate with inventory system
        return true; // Placeholder
    }

    consumeComponents(components) {
        // Would integrate with inventory system
        console.log('Consumed components:', components);
    }

    checkMaterials(materials) {
        // Would integrate with inventory system
        return true; // Placeholder
    }

    loseComponentsOnFailure(components) {
        // Would integrate with inventory system
        console.log('Lost some components due to failure');
    }

    hasResource(resourceType, amount) {
        return (this.resourceInventory[resourceType] || 0) >= amount;
    }

    addResources(resourceType, amount) {
        this.resourceInventory[resourceType] = (this.resourceInventory[resourceType] || 0) + amount;
    }

    removeResource(resourceType, amount) {
        if (this.resourceInventory[resourceType]) {
            this.resourceInventory[resourceType] = Math.max(0, this.resourceInventory[resourceType] - amount);
        }
    }

    discoverRecipe(recipeName) {
        if (!this.knownRecipes.has(recipeName)) {
            this.knownRecipes.add(recipeName);
            this.fabSurvTracker.recipesDiscovered += 1;
            console.log(`Discovered new recipe: ${recipeName}`);
        }
    }

    getWeatherForagingMultiplier() {
        const weatherMultipliers = {
            'clear': 1.0,
            'rainy': 1.2,
            'stormy': 0.7,
            'foggy': 0.8
        };
        return weatherMultipliers[this.environmentalConditions.weather] || 1.0;
    }

    getTerrainForagingMultiplier() {
        const terrainMultipliers = {
            'forest': 1.3,
            'desert': 0.6,
            'urban': 0.8,
            'mountain': 0.9
        };
        return terrainMultipliers[this.environmentalConditions.terrain] || 1.0;
    }

    // Get skill synergy bonuses
    calculateSkillSynergies(activeSkills) {
        let totalBonus = 0;

        // Define skill synergy pairs
        const synergies = {
            'Assembly': {
                'Crafting': 0.15,
                'ResourceProcessing': 0.20
            },
            'Crafting': {
                'Assembly': 0.15,
                'Foraging': 0.10
            },
            'Foraging': {
                'Survival': 0.20,
                'EnvironmentalAdaptation': 0.15
            },
            'Survival': {
                'EnvironmentalAdaptation': 0.25,
                'Foraging': 0.15
            },
            'ResourceProcessing': {
                'Assembly': 0.20,
                'Crafting': 0.15
            },
            'EnvironmentalAdaptation': {
                'Survival': 0.30,
                'Foraging': 0.20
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

    // Enhanced update method called each frame
    update(deltaTime) {
        // Update active projects
        this.updateActiveProjects(deltaTime);

        // Update survival needs
        this.updateSurvivalNeeds(deltaTime);

        // Apply passive skill effects
        this.updatePassiveEffects();
    }

    // Update active projects (crafting, building, etc.)
    updateActiveProjects(deltaTime) {
        this.activeProjects.forEach((project, index) => {
            project.timeRemaining -= deltaTime;

            if (project.timeRemaining <= 0) {
                this.completeProject(project);
                this.activeProjects.splice(index, 1);
            }
        });
    }

    // Complete a project
    completeProject(project) {
        switch (project.type) {
            case 'crafting':
                this.completeCrafting(project);
                break;
            case 'shelter':
                this.completeShelter(project);
                break;
            default:
                console.log('Unknown project type completed');
        }
    }

    // Complete crafting project
    completeCrafting(project) {
        // Consume materials
        this.consumeMaterials(project.materials);

        // Add crafted item to inventory
        console.log(`Crafting completed: ${project.item} (Quality: ${(project.quality * 100).toFixed(1)}%)`);

        // Gain XP
        const baseXP = 30;
        const xpGain = Math.floor(baseXP * project.quality);
        this.addSkillXP('Crafting', xpGain);

        // Update tracker
        this.fabSurvTracker.toolsCrafted += 1;

        // Quality-based bonuses
        if (project.quality > 0.9) {
            console.log('Exceptional quality! Item has enhanced properties.');
        }
    }

    // Complete shelter project
    completeShelter(project) {
        // Consume materials
        this.consumeMaterials(project.materials);

        console.log(`Shelter completed: ${project.shelterType} (Quality: ${(project.quality * 100).toFixed(1)}%)`);

        // Gain XP
        const baseXP = 40;
        const xpGain = Math.floor(baseXP * project.quality);
        this.addSkillXP('Survival', xpGain);

        // Update tracker
        this.fabSurvTracker.sheltersBuilt += 1;

        // Apply shelter benefits
        this.applyShelterBenefits(project.shelterType, project.quality);
    }

    // Apply shelter benefits
    applyShelterBenefits(shelterType, quality) {
        const benefits = {
            'basic_shelter': { protection: 0.3, comfort: 0.2 },
            'advanced_shelter': { protection: 0.5, comfort: 0.4 },
            'fortified_shelter': { protection: 0.7, comfort: 0.3 }
        };

        const shelterBenefits = benefits[shelterType];
        if (shelterBenefits) {
            const scaledBenefits = {};
            Object.keys(shelterBenefits).forEach(benefit => {
                scaledBenefits[benefit] = shelterBenefits[benefit] * quality;
            });
            console.log(`Shelter benefits applied:`, scaledBenefits);
        }
    }

    // Consume materials (placeholder for inventory integration)
    consumeMaterials(materials) {
        console.log('Consumed materials:', materials);
    }

    // Update survival needs
    updateSurvivalNeeds(deltaTime) {
        // Hunger decreases over time
        this.survivalNeeds.hunger = Math.max(0, this.survivalNeeds.hunger - deltaTime * 0.5);

        // Thirst decreases faster
        this.survivalNeeds.thirst = Math.max(0, this.survivalNeeds.thirst - deltaTime * 0.8);

        // Fatigue increases when active
        if (this.activeProjects.length > 0) {
            this.survivalNeeds.fatigue = Math.min(100, this.survivalNeeds.fatigue + deltaTime * 0.2);
        } else {
            // Recover fatigue when resting
            this.survivalNeeds.fatigue = Math.max(0, this.survivalNeeds.fatigue - deltaTime * 0.3);
        }

        // Health effects from survival needs
        if (this.survivalNeeds.hunger < 20 || this.survivalNeeds.thirst < 20) {
            this.survivalNeeds.health = Math.max(0, this.survivalNeeds.health - deltaTime * 0.1);
        } else if (this.survivalNeeds.hunger > 80 && this.survivalNeeds.thirst > 80) {
            // Recover health when well-fed and hydrated
            this.survivalNeeds.health = Math.min(100, this.survivalNeeds.health + deltaTime * 0.05);
        }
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
                if (level > 0) {
                    console.log(`${skill} passive bonus: ${stat} +${bonuses[stat] * level}`);
                }
            });
        });
    }

    // Get available fabrication and survival abilities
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
            'precision_assembly': 'Increases assembly success rate and reduces material waste',
            'rapid_construction': 'Speeds up construction and assembly times',
            'modular_design': 'Allows creation of customizable modular components',
            'tool_mastery': 'Improves tool effectiveness and durability',
            'material_efficiency': 'Reduces material requirements for crafting',
            'innovative_design': 'Chance to create superior quality items',
            'resource_detection': 'Increases chance of finding rare resources while foraging',
            'efficient_harvesting': 'Gathers more resources with less time spent',
            'danger_awareness': 'Detects environmental hazards before they become dangerous',
            'shelter_construction': 'Builds more effective shelters with better protection',
            'fire_starting': 'Starts fires quickly and maintains them longer',
            'water_purification': 'Purifies water more effectively and quickly',
            'material_refining': 'Improves resource processing efficiency',
            'quality_control': 'Reduces defects in processed materials',
            'bulk_processing': 'Process larger batches of materials at once',
            'climate_resistance': 'Better resistance to extreme temperatures',
            'hazard_detection': 'Advanced detection of environmental dangers',
            'terrain_mastery': 'Improved movement and resource gathering in difficult terrain'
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

    // Get all fabrication and survival skill information for UI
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

    // Save skill data
    getSaveData() {
        return {
            skillLevels: this.skillLevels,
            skillXP: this.skillXP,
            skillSpecializations: this.skillSpecializations,
            fabSurvTracker: this.fabSurvTracker,
            knownRecipes: Array.from(this.knownRecipes),
            resourceInventory: this.resourceInventory,
            environmentalConditions: this.environmentalConditions,
            survivalNeeds: this.survivalNeeds
        };
    }

    // Load skill data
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
        if (data.fabSurvTracker) {
            this.fabSurvTracker = { ...this.fabSurvTracker, ...data.fabSurvTracker };
        }
        if (data.knownRecipes) {
            this.knownRecipes = new Set(data.knownRecipes);
        }
        if (data.resourceInventory) {
            this.resourceInventory = { ...this.resourceInventory, ...data.resourceInventory };
        }
        if (data.environmentalConditions) {
            this.environmentalConditions = { ...this.environmentalConditions, ...data.environmentalConditions };
        }
        if (data.survivalNeeds) {
            this.survivalNeeds = { ...this.survivalNeeds, ...data.survivalNeeds };
        }

        console.log('Fabrication and Survival skills data loaded');
    }

    // Get fabrication and survival skill summary for debugging
    getFabSurvSkillSummary() {
        return {
            totalSkills: Object.keys(this.skillLevels).length,
            averageLevel: Object.values(this.skillLevels).reduce((a, b) => a + b, 0) / Object.keys(this.skillLevels).length,
            specializationsChosen: Object.values(this.skillSpecializations).filter(s => s !== null).length,
            totalXP: Object.values(this.skillXP).reduce((a, b) => a + b, 0),
            fabSurvStats: this.fabSurvTracker,
            activeProjects: this.activeProjects.length,
            knownRecipes: this.knownRecipes.size,
            survivalStatus: this.survivalNeeds
        };
    }
}

export default SkillsFabSurv;