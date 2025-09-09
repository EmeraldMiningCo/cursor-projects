class SkillsCombat {
    constructor(scene) {
        this.scene = scene;

        // Combat skill definitions with base properties
        this.skillDefinitions = {
            'StreetFighting': {
                name: 'Street Fighting',
                description: 'Unarmed combat and improvised weapons',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.2,
                statBonuses: { strength: 0.15, agility: 0.10 },
                abilities: ['ripper_rage', 'alley_king', 'ground_pound'],
                specializations: ['berserker', 'street_samurai']
            },
            'Marksmanship': {
                name: 'Marksmanship',
                description: 'Ranged combat and precision weapons',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.25,
                statBonuses: { agility: 0.20, perception: 0.15 },
                abilities: ['snipers_focus', 'drone_swarm', 'precision_shot'],
                specializations: ['sniper', 'drone_master']
            },
            'CyberDefense': {
                name: 'Cyber Defense',
                description: 'Defensive cybernetic enhancements',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.3,
                statBonuses: { intelligence: 0.18, resilience: 0.12 },
                abilities: ['firewall_reflect', 'implant_boost', 'system_hardening'],
                specializations: ['cyber_security', 'implant_specialist']
            },
            'Netrunning': {
                name: 'Netrunning',
                description: 'Hacking and cyber attacks',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.35,
                statBonuses: { intelligence: 0.25, perception: 0.10 },
                abilities: ['corporate_access', 'ghost_protocol', 'system_infiltration'],
                specializations: ['corporate_hacker', 'shadow_runner']
            },
            'Augmentation': {
                name: 'Augmentation',
                description: 'Cybernetic body modifications',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.4,
                statBonuses: { strength: 0.12, agility: 0.12, intelligence: 0.12 },
                abilities: ['chrome_fury', 'neural_boost', 'combat_adrenaline'],
                specializations: ['chrome_warrior', 'neural_hacker']
            },
            'HardwareFabrication': {
                name: 'Hardware Fabrication',
                description: 'Building and modifying weapons',
                baseXP: 0,
                maxLevel: 100,
                xpMultiplier: 1.15,
                statBonuses: { intelligence: 0.15, dexterity: 0.20 },
                abilities: ['weapon_mod', 'armor_repair', 'field_engineering'],
                specializations: ['weaponsmith', 'armorsmith']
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

        // Combat experience tracking
        this.combatXPTracker = {
            kills: 0,
            damageDealt: 0,
            damageTaken: 0,
            criticalHits: 0,
            abilitiesUsed: 0
        };

        console.log('Combat Skills system initialized');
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
            // Street Fighting specializations
            'berserker': { strength: 0.2, damage: 0.15, health: 0.1 },
            'street_samurai': { agility: 0.2, critical: 0.15, speed: 0.1 },

            // Marksmanship specializations
            'sniper': { accuracy: 0.25, critical: 0.2, range: 0.15 },
            'drone_master': { drone_damage: 0.3, drone_count: 1, control_range: 0.2 },

            // Cyber Defense specializations
            'cyber_security': { defense: 0.2, resistance: 0.15, energy: 0.1 },
            'implant_specialist': { implant_power: 0.25, duration: 0.2, efficiency: 0.15 },

            // Netrunning specializations
            'corporate_hacker': { hack_speed: 0.3, data_value: 0.2, stealth: 0.15 },
            'shadow_runner': { mobility: 0.2, evasion: 0.25, backstab: 0.2 },

            // Augmentation specializations
            'chrome_warrior': { cybernetics: 0.25, durability: 0.15, power: 0.2 },
            'neural_hacker': { processing: 0.2, interface: 0.25, adaptation: 0.15 },

            // Hardware Fabrication specializations
            'weaponsmith': { weapon_damage: 0.2, mod_slots: 1, crafting_speed: 0.15 },
            'armorsmith': { armor_rating: 0.25, repair_speed: 0.2, mod_efficiency: 0.15 }
        };

        const specBonuses = bonuses[specialization];
        if (specBonuses && this.scene.player) {
            console.log(`Applied ${specialization} bonuses:`, specBonuses);
            // Apply bonuses to player (implementation depends on player stat system)
        }
    }

    // Gain XP from combat actions
    gainCombatXP(action, amount = 1) {
        const xpMultipliers = {
            'kill': 50,
            'damage_dealt': 1,
            'damage_taken': 0.5,
            'critical_hit': 10,
            'ability_used': 25,
            'combo_hit': 5
        };

        const baseXP = xpMultipliers[action] || 1;
        const totalXP = Math.floor(baseXP * amount);

        // Distribute XP based on equipped weapons/skills
        if (this.scene.player && this.scene.player.equipment) {
            const weapon = this.scene.player.equipment.weapon;
            if (weapon) {
                const weaponSkills = this.getWeaponSkills(weapon);
                weaponSkills.forEach(skill => {
                    this.addSkillXP(skill, totalXP);
                });
            }
        }

        // Update combat tracker
        this.updateCombatTracker(action, amount);
    }

    // Get skills associated with a weapon
    getWeaponSkills(weaponType) {
        const weaponSkillMap = {
            'improvised_knife': ['StreetFighting'],
            'stun_baton': ['StreetFighting', 'Augmentation'],
            'data_spike': ['Netrunning', 'CyberDefense'],
            'plasma_cutter': ['Marksmanship', 'HardwareFabrication'],
            'cyber_implant': ['Augmentation', 'CyberDefense'],
            'neural_interface': ['Netrunning', 'Augmentation']
        };

        return weaponSkillMap[weaponType] || ['StreetFighting'];
    }

    // Update combat experience tracker
    updateCombatTracker(action, amount) {
        switch (action) {
            case 'kill':
                this.combatXPTracker.kills += amount;
                break;
            case 'damage_dealt':
                this.combatXPTracker.damageDealt += amount;
                break;
            case 'damage_taken':
                this.combatXPTracker.damageTaken += amount;
                break;
            case 'critical_hit':
                this.combatXPTracker.criticalHits += amount;
                break;
            case 'ability_used':
                this.combatXPTracker.abilitiesUsed += amount;
                break;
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

    // Get skill synergy bonuses
    calculateSkillSynergies(activeSkills) {
        let totalBonus = 0;

        // Define skill synergy pairs
        const synergies = {
            'StreetFighting': {
                'Augmentation': 0.15,
                'HardwareFabrication': 0.10
            },
            'Marksmanship': {
                'Netrunning': 0.20,
                'HardwareFabrication': 0.15
            },
            'CyberDefense': {
                'Netrunning': 0.15,
                'Augmentation': 0.20
            },
            'Netrunning': {
                'CyberDefense': 0.25,
                'DataMining': 0.15
            },
            'Augmentation': {
                'StreetFighting': 0.20,
                'CyberDefense': 0.15
            },
            'HardwareFabrication': {
                'Augmentation': 0.15,
                'UrbanForaging': 0.10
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

    // Get available combat abilities based on skills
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
            'ripper_rage': 'Enter a rage state increasing damage and speed',
            'alley_king': 'Next attack guaranteed critical hit',
            'ground_pound': 'Area attack dealing damage to nearby enemies',
            'snipers_focus': 'Charged shot dealing massive damage',
            'drone_swarm': 'Deploy combat drones for additional attacks',
            'precision_shot': 'High accuracy shot with increased critical chance',
            'firewall_reflect': 'Reflect a portion of incoming damage',
            'implant_boost': 'Temporarily enhance all cybernetic implants',
            'system_hardening': 'Reduce incoming cyber damage',
            'corporate_access': 'Hack systems for resources and information',
            'ghost_protocol': 'Become invisible with guaranteed critical next attack',
            'system_infiltration': 'Advanced hacking with multiple targets',
            'chrome_fury': 'All cybernetics provide double benefits',
            'neural_boost': 'Enhanced intelligence and reaction time',
            'combat_adrenaline': 'Combat performance increases over time',
            'weapon_mod': 'Temporarily enhance equipped weapon',
            'armor_repair': 'Emergency armor repair in combat',
            'field_engineering': 'Create temporary defensive structures'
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

    // Save skill data
    getSaveData() {
        return {
            skillLevels: this.skillLevels,
            skillXP: this.skillXP,
            skillSpecializations: this.skillSpecializations,
            combatXPTracker: this.combatXPTracker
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
        if (data.combatXPTracker) {
            this.combatXPTracker = { ...this.combatXPTracker, ...data.combatXPTracker };
        }

        console.log('Combat skills data loaded');
    }

    // Update method called each frame
    update() {
        // Passive skill effects and updates
        this.updatePassiveEffects();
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

    // Get combat skill summary for debugging
    getCombatSkillSummary() {
        return {
            totalSkills: Object.keys(this.skillLevels).length,
            averageLevel: Object.values(this.skillLevels).reduce((a, b) => a + b, 0) / Object.keys(this.skillLevels).length,
            specializationsChosen: Object.values(this.skillSpecializations).filter(s => s !== null).length,
            totalXP: Object.values(this.skillXP).reduce((a, b) => a + b, 0),
            combatStats: this.combatXPTracker
        };
    }
}

export default SkillsCombat;