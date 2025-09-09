import Synergies from './synergies.js';

class Combat {
    constructor(scene) {
        this.scene = scene;
        this.synergies = new Synergies(scene);
        
        // Combat state
        this.isInCombat = false;
        this.currentTarget = null;
        this.combatQueue = [];
        this.statusEffects = new Map();
        
        // Combat configuration
        this.combatConfig = {
            baseDamage: 10,
            criticalMultiplier: 2.0,
            statusEffectDuration: 5000, // 5 seconds
            combatRange: 5.0,
            attackCooldown: 1000 // 1 second
        };
        
        // Weapon types and their properties
        this.weaponTypes = {
            // Melee Weapons
            'improvised_knife': {
                baseDamage: 8,
                damageType: 'physical',
                criticalChance: 0.15,
                range: 1.5,
                speed: 1.2,
                skills: ['StreetFighting'],
                weight: 0.5,
                category: 'melee',
                comboPotential: 3
            },
            'combat_knife': {
                baseDamage: 12,
                damageType: 'physical',
                criticalChance: 0.20,
                range: 1.8,
                speed: 1.3,
                skills: ['StreetFighting'],
                weight: 0.8,
                category: 'melee',
                comboPotential: 4,
                special: 'bleed'
            },
            'cyber_claws': {
                baseDamage: 18,
                damageType: 'physical',
                criticalChance: 0.25,
                range: 2.0,
                speed: 1.4,
                skills: ['Augmentation', 'StreetFighting'],
                weight: 1.2,
                category: 'melee',
                comboPotential: 5,
                special: 'ripper_rage',
                statusEffect: 'bleeding'
            },

            // Energy Weapons
            'stun_baton': {
                baseDamage: 12,
                damageType: 'electric',
                criticalChance: 0.10,
                range: 2.0,
                speed: 1.0,
                skills: ['StreetFighting', 'Augmentation'],
                weight: 1.5,
                category: 'melee',
                comboPotential: 2,
                statusEffect: 'stunned',
                special: 'charge_attack'
            },
            'plasma_cutter': {
                baseDamage: 15,
                damageType: 'energy',
                criticalChance: 0.20,
                range: 3.0,
                speed: 0.8,
                skills: ['HardwareFabrication', 'Augmentation'],
                weight: 2.0,
                category: 'ranged',
                comboPotential: 1,
                statusEffect: 'burning',
                special: 'overcharge'
            },
            'laser_pistol': {
                baseDamage: 20,
                damageType: 'energy',
                criticalChance: 0.18,
                range: 8.0,
                speed: 1.1,
                skills: ['HardwareFabrication', 'Marksmanship'],
                weight: 1.0,
                category: 'ranged',
                comboPotential: 3,
                special: 'rapid_fire'
            },
            'railgun': {
                baseDamage: 35,
                damageType: 'energy',
                criticalChance: 0.30,
                range: 15.0,
                speed: 0.5,
                skills: ['HardwareFabrication', 'Marksmanship'],
                weight: 4.0,
                category: 'ranged',
                comboPotential: 1,
                special: 'sniper_shot',
                statusEffect: 'armor_piercing'
            },

            // Cyber Weapons
            'data_spike': {
                baseDamage: 6,
                damageType: 'cyber',
                criticalChance: 0.25,
                range: 1.0,
                speed: 1.5,
                skills: ['Netrunning', 'CyberDefense'],
                weight: 0.3,
                category: 'melee',
                comboPotential: 4,
                statusEffect: 'data_corruption',
                special: 'hack_on_hit'
            },
            'neural_whip': {
                baseDamage: 14,
                damageType: 'cyber',
                criticalChance: 0.22,
                range: 4.0,
                speed: 1.2,
                skills: ['Netrunning', 'Augmentation'],
                weight: 1.8,
                category: 'melee',
                comboPotential: 3,
                statusEffect: 'neural_disruption',
                special: 'pull_target'
            },
            'ice_breaker': {
                baseDamage: 25,
                damageType: 'cyber',
                criticalChance: 0.35,
                range: 2.0,
                speed: 0.9,
                skills: ['Netrunning', 'CyberDefense'],
                weight: 2.5,
                category: 'melee',
                comboPotential: 2,
                special: 'system_shutdown',
                statusEffect: 'frozen'
            },

            // Heavy Weapons
            'shotgun': {
                baseDamage: 28,
                damageType: 'physical',
                criticalChance: 0.15,
                range: 6.0,
                speed: 0.7,
                skills: ['StreetFighting', 'Marksmanship'],
                weight: 3.5,
                category: 'ranged',
                comboPotential: 1,
                special: 'knockback',
                statusEffect: 'stunned'
            },
            'grenade_launcher': {
                baseDamage: 40,
                damageType: 'explosive',
                criticalChance: 0.12,
                range: 12.0,
                speed: 0.4,
                skills: ['HardwareFabrication', 'Marksmanship'],
                weight: 5.0,
                category: 'ranged',
                comboPotential: 1,
                special: 'area_damage',
                statusEffect: 'burning'
            },

            // Exotic Weapons
            'nano_sword': {
                baseDamage: 22,
                damageType: 'nano',
                criticalChance: 0.28,
                range: 2.2,
                speed: 1.6,
                skills: ['Augmentation', 'SynthSynthesis'],
                weight: 1.0,
                category: 'melee',
                comboPotential: 6,
                special: 'self_repair',
                statusEffect: 'nano_poison'
            },
            'gravity_hammer': {
                baseDamage: 32,
                damageType: 'physical',
                criticalChance: 0.18,
                range: 1.8,
                speed: 0.6,
                skills: ['HardwareFabrication', 'StreetFighting'],
                weight: 6.0,
                category: 'melee',
                comboPotential: 2,
                special: 'stun_wave',
                statusEffect: 'immobilized'
            }
        };
        
        // Armor types and their properties
        this.armorTypes = {
            'basic_clothes': { 
                defense: 0, 
                resistance: { physical: 0, electric: 0, cyber: 0, energy: 0 },
                mobility: 1.0
            },
            'leather_jacket': { 
                defense: 3, 
                resistance: { physical: 0.1, electric: 0, cyber: 0, energy: 0 },
                mobility: 0.95
            },
            'corporate_suit': { 
                defense: 5, 
                resistance: { physical: 0.05, electric: 0.15, cyber: 0.2, energy: 0.05 },
                mobility: 0.9
            },
            'hacker_hoodie': { 
                defense: 2, 
                resistance: { physical: 0.05, electric: 0.1, cyber: 0.3, energy: 0.1 },
                mobility: 0.98
            },
            'tech_vest': { 
                defense: 8, 
                resistance: { physical: 0.1, electric: 0.2, cyber: 0.1, energy: 0.25 },
                mobility: 0.85
            }
        };
        
        // Status effects
        this.statusEffectTypes = {
            'stunned': { 
                duration: 3000, 
                effects: { canAct: false, speed: 0.5 },
                description: 'Temporarily stunned and unable to act'
            },
            'data_corruption': { 
                duration: 4000, 
                effects: { accuracy: 0.7, intelligence: 0.8 },
                description: 'Data corruption affecting accuracy and intelligence'
            },
            'burning': { 
                duration: 6000, 
                effects: { damageOverTime: 2, speed: 0.9 },
                description: 'Burning damage over time'
            },
            'cyber_boost': { 
                duration: 8000, 
                effects: { strength: 1.2, speed: 1.1 },
                description: 'Cybernetic enhancement boost'
            },
            'ripper_rage': {
                duration: 10000,
                effects: { damage: 1.5, speed: 1.3 },
                description: 'Ripper rage increases damage and attack speed'
            },
            'firewall_reflect': {
                duration: 8000,
                effects: { reflect: 0.5 },
                description: 'Firewall reflects 50% of incoming damage'
            },
            'implant_boost': {
                duration: 12000,
                effects: { intelligence: 1.3, agility: 1.2 },
                description: 'Cybernetic implants are enhanced'
            },
            'ghost_protocol': {
                duration: 5000,
                effects: { invisible: true, nextAttack: 2.0 },
                description: 'Invisible and next attack deals double damage'
            },
            'chrome_fury': {
                duration: 12000,
                effects: { cybernetics: 2.0 },
                description: 'All cybernetic enhancements provide double benefits'
            },
            'neural_boost': {
                duration: 15000,
                effects: { intelligence: 1.4, reaction: 1.3 },
                description: 'Neural enhancement increases intelligence and reaction time'
            },
            'bleeding': {
                duration: 8000,
                effects: { damageOverTime: 3, speed: 0.85 },
                description: 'Bleeding damage over time and reduced movement speed'
            },
            'armor_piercing': {
                duration: 1000,
                effects: { armorReduction: 0.5 },
                description: 'Temporarily reduces target armor effectiveness'
            },
            'neural_disruption': {
                duration: 6000,
                effects: { accuracy: 0.7, intelligence: 0.8, speed: 0.9 },
                description: 'Neural disruption affects accuracy, intelligence, and speed'
            },
            'frozen': {
                duration: 5000,
                effects: { canAct: false, speed: 0.0 },
                description: 'Target is frozen and cannot move or act'
            },
            'immobilized': {
                duration: 4000,
                effects: { speed: 0.0, canAct: false },
                description: 'Target is immobilized and cannot move or act'
            },
            'nano_poison': {
                duration: 10000,
                effects: { damageOverTime: 4, regeneration: 0.0 },
                description: 'Nanites prevent healing and deal damage over time'
            },
            'regeneration': {
                duration: 12000,
                effects: { healOverTime: 2 },
                description: 'Gradually restores health over time'
            },
            'emp_shock': {
                duration: 3000,
                effects: { energyDrain: 5, speed: 0.8 },
                description: 'EMP shock drains energy and slows movement'
            },
            'stealth': {
                duration: 8000,
                effects: { visibility: 0.3, nextAttack: 1.5 },
                description: 'Stealth mode reduces visibility, next attack deals bonus damage'
            },
            'berserk': {
                duration: 12000,
                effects: { damage: 1.4, defense: 0.7, speed: 1.2 },
                description: 'Berserk rage increases damage and speed but reduces defense'
            }
        };
        
        this.initializeCombat();

        // Combo attack system
        this.comboSystem = {
            currentCombo: [],
            comboTimeout: 3000, // 3 seconds to continue combo
            lastComboTime: 0,
            maxComboLength: 6,
            comboBonuses: {
                2: { damageMultiplier: 1.1, criticalBonus: 0.05 },
                3: { damageMultiplier: 1.2, criticalBonus: 0.08 },
                4: { damageMultiplier: 1.35, criticalBonus: 0.12 },
                5: { damageMultiplier: 1.5, criticalBonus: 0.15 },
                6: { damageMultiplier: 1.75, criticalBonus: 0.20 }
            }
        };

        // Tactical positioning system
        this.tacticalPositions = {
            player: {
                position: 'neutral', // neutral, high_ground, low_ground, flanking, behind_cover, exposed
                cover: 0, // 0-1, percentage of damage reduction from cover
                elevation: 0, // relative elevation advantage
                flanking: false
            },
            enemy: {
                position: 'neutral',
                cover: 0,
                elevation: 0,
                flanking: false
            }
        };

        // Environmental combat effects
        this.environmentalEffects = {
            currentWeather: 'clear',
            terrainType: 'urban',
            timeOfDay: 'day',
            lightLevel: 1.0, // affects visibility and accuracy
            weatherEffects: {
                rain: { accuracyModifier: 0.9, movementModifier: 0.95, visibilityModifier: 0.8 },
                fog: { accuracyModifier: 0.7, movementModifier: 0.9, visibilityModifier: 0.6 },
                storm: { accuracyModifier: 0.8, movementModifier: 0.85, visibilityModifier: 0.7 },
                clear: { accuracyModifier: 1.0, movementModifier: 1.0, visibilityModifier: 1.0 }
            },
            terrainEffects: {
                urban: { movementModifier: 1.0, coverBonus: 0.2 },
                forest: { movementModifier: 0.9, coverBonus: 0.4 },
                desert: { movementModifier: 0.95, coverBonus: 0.1 },
                mountain: { movementModifier: 0.8, coverBonus: 0.3 }
            }
        };

        // Weapon upgrade system
        this.weaponUpgrades = {
            mods: {
                'damage_booster': { type: 'damage', multiplier: 1.2, weightPenalty: 0.2 },
                'accuracy_enhancer': { type: 'accuracy', bonus: 0.15, energyCost: 2 },
                'speed_mod': { type: 'speed', multiplier: 1.3, stabilityPenalty: 0.1 },
                'silencer': { type: 'stealth', visibilityReduction: 0.5, damagePenalty: 0.1 },
                'bayonet': { type: 'melee', damageBonus: 5, rangeBonus: 0.5 },
                'scope': { type: 'ranged', accuracyBonus: 0.25, weightPenalty: 0.5 },
                'extended_magazine': { type: 'capacity', multiplier: 1.5, weightPenalty: 0.3 }
            },
            equippedMods: new Map()
        };
    }

    initializeCombat() {
        console.log('Combat system initialized');
        this.lastAttackTime = 0;
        this.combatLog = [];
    }

    // Start combat with a target
    startCombat(target, player) {
        this.isInCombat = true;
        this.currentTarget = target;
        this.player = player;
        this.combatLog = [];
        this.combatStartTime = Date.now();
        
        // Add AI to enemy if it doesn't have one
        if (target && !target.ai) {
            this.addEnemy(target);
        }
        
        console.log(`Combat started: ${player.name} vs ${target.name}`);
        this.addCombatLog(`Combat initiated with ${target.name}`);
    }

    // End combat
    endCombat() {
        this.isInCombat = false;
        this.currentTarget = null;
        this.statusEffects.clear();
        this.combatQueue = [];
        
        console.log('Combat ended');
        this.addCombatLog('Combat ended');
    }

    // Calculate base damage based on stats and weapon
    calculateBaseDamage(attacker, weaponType) {
        const weapon = this.weaponTypes[weaponType] || this.weaponTypes['improvised_knife'];
        const baseDamage = weapon.baseDamage;
        
        // Get relevant stats for damage calculation
        const strength = attacker.stats?.strength || 10;
        const agility = attacker.stats?.agility || 10;
        const intelligence = attacker.stats?.intelligence || 10;
        
        // Calculate stat bonus based on weapon type
        let statBonus = 0;
        if (weapon.skills.includes('StreetFighting')) {
            statBonus += strength * 0.5;
        }
        if (weapon.skills.includes('Marksmanship')) {
            statBonus += agility * 0.6;
        }
        if (weapon.skills.includes('Netrunning') || weapon.skills.includes('CyberDefense')) {
            statBonus += intelligence * 0.7;
        }
        
        return Math.floor(baseDamage + statBonus);
    }

    // Calculate skill damage with synergies
    skillDmg(playerSkills, weaponType = 'improvised_knife') {
        this.synergies.checkSynBuff(playerSkills);
        
        // Get synergy bonuses
        const synergyBonus = this.calculateSynergyBonus(playerSkills);
        
        // Calculate base damage
        const baseDamage = this.calculateBaseDamage(this.player, weaponType);
        
        // Apply synergy bonuses
        const totalDamage = Math.floor(baseDamage * (1 + synergyBonus));
        
        console.log(`Skill damage calculated: ${totalDamage} (base: ${baseDamage}, synergy: ${synergyBonus * 100}%)`);
        return totalDamage;
    }

    // Calculate synergy bonus for damage
    calculateSynergyBonus(playerSkills) {
        let totalBonus = 0;
        
        // Check for specific skill synergies
        const skillSynergies = {
            'StreetFighting': { 'Augmentation': 0.15 },
            'Marksmanship': { 'Netrunning': 0.20 },
            'CyberDefense': { 'BlockchainEngineering': 0.10 },
            'Augmentation': { 'HardwareFabrication': 0.15 },
            'Netrunning': { 'DataMining': 0.20 },
            'DataMining': { 'DeFiTrading': 0.15 },
            'HardwareFabrication': { 'UrbanForaging': 0.10 },
            'UrbanForaging': { 'SynthSynthesis': 0.15 },
            'SynthSynthesis': { 'CyberDefense': 0.10 },
            'BlockchainEngineering': { 'Netrunning': 0.10 },
            'DeFiTrading': { 'DataMining': 0.15 },
            'CryptoForging': { 'HardwareFabrication': 0.10 }
        };
        
        for (const skill in skillSynergies) {
            if (playerSkills.includes(skill)) {
                for (const synergy in skillSynergies[skill]) {
                    if (playerSkills.includes(synergy)) {
                        totalBonus += skillSynergies[skill][synergy];
                        console.log(`Synergy bonus: ${skill} + ${synergy} = ${skillSynergies[skill][synergy] * 100}%`);
                    }
                }
            }
        }
        
        return totalBonus;
    }

    // Perform an attack with enhanced mechanics
    performAttack(attacker, target, weaponType = 'improvised_knife') {
        const currentTime = Date.now();

        // Check attack cooldown
        if (currentTime - this.lastAttackTime < this.combatConfig.attackCooldown) {
            return { success: false, message: 'Attack on cooldown' };
        }

        // Check if target is in range
        if (!this.isInRange(attacker, target, weaponType)) {
            return { success: false, message: 'Target out of range' };
        }

        const weapon = this.weaponTypes[weaponType];
        if (!weapon) {
            return { success: false, message: 'Invalid weapon type' };
        }

        // Calculate base damage with weapon upgrades
        let baseDamage = this.calculateBaseDamage(attacker, weaponType);
        baseDamage = this.applyWeaponUpgrades(baseDamage, weaponType);

        // Apply combo bonuses
        const comboBonus = this.calculateComboBonus();
        baseDamage *= comboBonus.damageMultiplier;

        // Apply tactical positioning modifiers
        const tacticalModifier = this.calculateTacticalModifier(attacker, target, weapon);
        baseDamage *= tacticalModifier.damageMultiplier;

        // Apply environmental effects
        const environmentalModifier = this.calculateEnvironmentalModifier(weapon);
        baseDamage *= environmentalModifier;

        // Check for critical hit with combo and tactical bonuses
        const criticalChance = weapon.criticalChance +
                             comboBonus.criticalBonus +
                             tacticalModifier.criticalBonus;
        const criticalHit = Math.random() < criticalChance;
        const damage = criticalHit ? Math.floor(baseDamage * this.combatConfig.criticalMultiplier) : baseDamage;

        // Apply armor reduction with tactical considerations
        const finalDamage = this.applyArmorReduction(damage, target, weapon.damageType, tacticalModifier);

        // Apply damage to target
        this.applyDamage(target, finalDamage);

        // Apply status effects
        if (weapon.statusEffect) {
            this.applyStatusEffect(target, weapon.statusEffect);
        }

        // Apply weapon special abilities
        this.applyWeaponSpecial(attacker, target, weapon, criticalHit);

        // Update combo system
        this.updateComboSystem(weapon);

        // Update last attack time
        this.lastAttackTime = currentTime;

        // Log combat action with enhanced details
        const attackType = criticalHit ? 'Critical Hit' : 'Attack';
        const comboText = this.comboSystem.currentCombo.length > 1 ? ` (Combo x${this.comboSystem.currentCombo.length})` : '';
        const tacticalText = tacticalModifier.description ? ` [${tacticalModifier.description}]` : '';
        this.addCombatLog(`${attacker.name} ${attackType}${comboText}${tacticalText} for ${finalDamage} damage`);

        return {
            success: true,
            damage: finalDamage,
            critical: criticalHit,
            statusEffect: weapon.statusEffect,
            comboLength: this.comboSystem.currentCombo.length,
            tacticalBonus: tacticalModifier.damageMultiplier
        };
    }

    // Check if target is in range
    isInRange(attacker, target, weaponType) {
        const weapon = this.weaponTypes[weaponType];
        const distance = this.calculateDistance(attacker, target);
        return distance <= weapon.range;
    }

    // Calculate distance between two entities
    calculateDistance(entity1, entity2) {
        // Simplified distance calculation - in a real game this would use 3D coordinates
        return Math.random() * 5; // Placeholder
    }

    // Check for critical hit
    checkCriticalHit(attacker, weapon) {
        const luck = attacker.stats?.luck || 10;
        const criticalChance = weapon.criticalChance + (luck * 0.01);
        return Math.random() < criticalChance;
    }

    // Apply armor damage reduction
    applyArmorReduction(damage, target, damageType) {
        const armor = this.armorTypes[target.equipment?.armor] || this.armorTypes['basic_clothes'];
        const resistance = armor.resistance[damageType] || 0;
        const defense = armor.defense || 0;
        
        const reducedDamage = Math.max(1, Math.floor(damage * (1 - resistance) - defense));
        return reducedDamage;
    }

    // Apply damage to target
    applyDamage(target, damage) {
        if (!target.health) target.health = 100;
        target.health = Math.max(0, target.health - damage);
        
        if (target.health <= 0) {
            this.handleTargetDefeated(target);
        }
    }

    // Handle target defeat
    handleTargetDefeated(target) {
        this.addCombatLog(`${target.name} has been defeated!`);
        this.endCombat();
    }

    // Apply status effect to target
    applyStatusEffect(target, effectType) {
        const effect = this.statusEffectTypes[effectType];
        if (!effect) return;
        
        const effectId = `${target.id}_${effectType}_${Date.now()}`;
        this.statusEffects.set(effectId, {
            target: target,
            effect: effect,
            startTime: Date.now(),
            id: effectId
        });
        
        this.addCombatLog(`${target.name} is affected by ${effectType}`);
    }

    // Update status effects
    updateStatusEffects() {
        const currentTime = Date.now();
        const expiredEffects = [];
        
        for (const [effectId, statusEffect] of this.statusEffects) {
            if (currentTime - statusEffect.startTime >= statusEffect.effect.duration) {
                expiredEffects.push(effectId);
                this.addCombatLog(`${statusEffect.target.name} is no longer affected by ${statusEffect.effect.description}`);
            }
        }
        
        // Remove expired effects
        expiredEffects.forEach(effectId => {
            this.statusEffects.delete(effectId);
        });
    }

    // Override slot logic for special abilities
    overrideSlot(slotType, player) {
        // Implement special ability overrides based on slot type
        switch (slotType) {
            case 'cyber_boost':
                this.applyStatusEffect(player, 'cyber_boost');
                this.addCombatLog(`${player.name} activated cyber boost`);
                break;
            case 'data_spike':
                // Special data spike ability
                this.addCombatLog(`${player.name} used data spike ability`);
                break;
            default:
                console.log(`Unknown slot type: ${slotType}`);
        }
    }

    // Skill-specific combat abilities
    getSkillAbilities(playerSkills) {
        const abilities = [];
        
        // Street Fighting abilities
        if (playerSkills.includes('StreetFighting')) {
            abilities.push({
                name: 'Ripper Rage',
                description: 'Increases damage and attack speed for 10 seconds',
                cooldown: 30000,
                cost: 0,
                effect: () => this.activateRipperRage()
            });
            
            abilities.push({
                name: 'Alley King',
                description: 'Next attack has 100% critical chance',
                cooldown: 20000,
                cost: 0,
                effect: () => this.activateAlleyKing()
            });
        }
        
        // Marksmanship abilities
        if (playerSkills.includes('Marksmanship')) {
            abilities.push({
                name: 'Sniper\'s Focus',
                description: 'Next shot deals 3x damage but takes 3 seconds to charge',
                cooldown: 25000,
                cost: 0,
                effect: () => this.activateSnipersFocus()
            });
            
            abilities.push({
                name: 'Drone Swarm',
                description: 'Summon 3 combat drones for 15 seconds',
                cooldown: 45000,
                cost: 0,
                effect: () => this.activateDroneSwarm()
            });
        }
        
        // Cyber Defense abilities
        if (playerSkills.includes('CyberDefense')) {
            abilities.push({
                name: 'Firewall Reflect',
                description: 'Reflect 50% of incoming damage for 8 seconds',
                cooldown: 30000,
                cost: 0,
                effect: () => this.activateFirewallReflect()
            });
            
            abilities.push({
                name: 'Implant Boost',
                description: 'Temporarily enhance all cybernetic implants',
                cooldown: 40000,
                cost: 0,
                effect: () => this.activateImplantBoost()
            });
        }
        
        // Netrunning abilities
        if (playerSkills.includes('Netrunning')) {
            abilities.push({
                name: 'Corporate Access',
                description: 'Hack into corporate systems for intel and resources',
                cooldown: 60000,
                cost: 0,
                effect: () => this.activateCorporateAccess()
            });
            
            abilities.push({
                name: 'Ghost Protocol',
                description: 'Become invisible for 5 seconds, next attack deals 2x damage',
                cooldown: 35000,
                cost: 0,
                effect: () => this.activateGhostProtocol()
            });
        }
        
        // Augmentation abilities
        if (playerSkills.includes('Augmentation')) {
            abilities.push({
                name: 'Chrome Fury',
                description: 'All cybernetic enhancements provide double benefits for 12 seconds',
                cooldown: 50000,
                cost: 0,
                effect: () => this.activateChromeFury()
            });
            
            abilities.push({
                name: 'Neural Boost',
                description: 'Increase intelligence and reaction time for 15 seconds',
                cooldown: 30000,
                cost: 0,
                effect: () => this.activateNeuralBoost()
            });
        }
        
        return abilities;
    }

    // Activate Ripper Rage ability
    activateRipperRage() {
        this.applyStatusEffect(this.player, 'ripper_rage');
        this.addCombatLog(`${this.player.name} activated Ripper Rage!`);
    }

    // Activate Alley King ability
    activateAlleyKing() {
        this.player.nextAttackCritical = true;
        this.addCombatLog(`${this.player.name} activated Alley King - next attack will be critical!`);
    }

    // Activate Sniper's Focus ability
    activateSnipersFocus() {
        this.player.snipersFocus = true;
        this.addCombatLog(`${this.player.name} is focusing for a sniper shot...`);
        
        // Auto-fire after 3 seconds
        setTimeout(() => {
            if (this.player.snipersFocus && this.currentTarget) {
                this.performSniperShot();
            }
        }, 3000);
    }

    // Perform sniper shot
    performSniperShot() {
        if (!this.currentTarget) return;
        
        const baseDamage = this.calculateBaseDamage(this.player, 'plasma_cutter');
        const sniperDamage = Math.floor(baseDamage * 3);
        const finalDamage = this.applyArmorReduction(sniperDamage, this.currentTarget, 'energy');
        
        this.applyDamage(this.currentTarget, finalDamage);
        this.player.snipersFocus = false;
        
        this.addCombatLog(`${this.player.name} fired a focused sniper shot for ${finalDamage} damage!`);
    }

    // Activate Drone Swarm ability
    activateDroneSwarm() {
        this.player.droneSwarm = {
            count: 3,
            duration: 15000,
            startTime: Date.now()
        };
        this.addCombatLog(`${this.player.name} deployed 3 combat drones!`);
    }

    // Activate Firewall Reflect ability
    activateFirewallReflect() {
        this.applyStatusEffect(this.player, 'firewall_reflect');
        this.addCombatLog(`${this.player.name} activated Firewall Reflect!`);
    }

    // Activate Implant Boost ability
    activateImplantBoost() {
        this.applyStatusEffect(this.player, 'implant_boost');
        this.addCombatLog(`${this.player.name} activated Implant Boost!`);
    }

    // Activate Corporate Access ability
    activateCorporateAccess() {
        // Simulate hacking corporate systems
        const resources = Math.floor(Math.random() * 100) + 50;
        this.player.resources.ebits += resources;
        this.addCombatLog(`${this.player.name} hacked corporate systems and gained ${resources} ebits!`);
    }

    // Activate Ghost Protocol ability
    activateGhostProtocol() {
        this.applyStatusEffect(this.player, 'ghost_protocol');
        this.addCombatLog(`${this.player.name} activated Ghost Protocol - invisible for 5 seconds!`);
    }

    // Activate Chrome Fury ability
    activateChromeFury() {
        this.applyStatusEffect(this.player, 'chrome_fury');
        this.addCombatLog(`${this.player.name} activated Chrome Fury!`);
    }

    // Activate Neural Boost ability
    activateNeuralBoost() {
        this.applyStatusEffect(this.player, 'neural_boost');
        this.addCombatLog(`${this.player.name} activated Neural Boost!`);
    }

    // Check for special attack conditions
    checkSpecialAttacks(attacker, target, weaponType) {
        const result = { modified: false, damage: 0, effects: [] };
        
        // Check for Alley King critical
        if (attacker.nextAttackCritical) {
            result.modified = true;
            result.damage = this.calculateBaseDamage(attacker, weaponType) * this.combatConfig.criticalMultiplier;
            result.effects.push('critical');
            attacker.nextAttackCritical = false;
        }
        
        // Check for Ghost Protocol bonus
        if (attacker.statusEffects && attacker.statusEffects.some(e => e.effect === 'ghost_protocol')) {
            result.modified = true;
            result.damage = this.calculateBaseDamage(attacker, weaponType) * 2;
            result.effects.push('ghost_protocol');
        }
        
        return result;
    }

    // Update drone swarm
    updateDroneSwarm() {
        if (this.player.droneSwarm) {
            const currentTime = Date.now();
            if (currentTime - this.player.droneSwarm.startTime >= this.player.droneSwarm.duration) {
                this.addCombatLog('Combat drones have been destroyed');
                this.player.droneSwarm = null;
            } else if (this.currentTarget && Math.random() < 0.3) {
                // Drones attack occasionally
                const droneDamage = Math.floor(Math.random() * 5) + 3;
                this.applyDamage(this.currentTarget, droneDamage);
                this.addCombatLog(`Combat drone dealt ${droneDamage} damage`);
            }
        }
    }

    // Add entry to combat log
    addCombatLog(message) {
        const timestamp = new Date().toLocaleTimeString();
        this.combatLog.push(`[${timestamp}] ${message}`);
        
        // Keep only last 50 entries
        if (this.combatLog.length > 50) {
            this.combatLog.shift();
        }
    }

    // Get combat log
    getCombatLog() {
        return this.combatLog;
    }

    // Get current combat status
    getCombatStatus() {
        return {
            isInCombat: this.isInCombat,
            currentTarget: this.currentTarget,
            statusEffects: Array.from(this.statusEffects.values()),
            combatLog: this.combatLog.slice(-10) // Last 10 entries
        };
    }

    // Update combat system
    update() {
        this.synergies.update();
        this.updateStatusEffects();
        this.updateDroneSwarm();
        this.updateEnemyAI();
        
        // Process combat queue if in combat
        if (this.isInCombat && this.combatQueue.length > 0) {
            const action = this.combatQueue.shift();
            this.processCombatAction(action);
        }
        
        // Update damage over time effects
        this.updateDamageOverTime();
    }

    // Update damage over time effects
    updateDamageOverTime() {
        const currentTime = Date.now();
        
        for (const [effectId, statusEffect] of this.statusEffects) {
            if (statusEffect.effect.effects.damageOverTime) {
                // Apply damage over time every second
                if (currentTime - statusEffect.lastDamageTime >= 1000) {
                    const target = statusEffect.target;
                    const damage = statusEffect.effect.effects.damageOverTime;
                    
                    this.applyDamage(target, damage);
                    this.addCombatLog(`${target.name} takes ${damage} damage from ${statusEffect.effect.description}`);
                    
                    statusEffect.lastDamageTime = currentTime;
                }
            }
        }
    }

    // Process queued combat action
    processCombatAction(action) {
        switch (action.type) {
            case 'attack':
                this.performAttack(action.attacker, action.target, action.weapon);
                break;
            case 'ability':
                this.overrideSlot(action.ability, action.player);
                break;
            default:
                console.log(`Unknown combat action: ${action.type}`);
        }
    }

    // Queue combat action
    queueCombatAction(action) {
        this.combatQueue.push(action);
    }

    // Basic AI for enemy combat behavior
    createEnemyAI(enemy) {
        return {
            enemy: enemy,
            lastActionTime: 0,
            actionCooldown: 2000, // 2 seconds between actions
            behavior: 'aggressive', // aggressive, defensive, tactical
            
            // AI decision making
            decideAction() {
                const currentTime = Date.now();
                if (currentTime - this.lastActionTime < this.actionCooldown) {
                    return null; // Still on cooldown
                }
                
                const distance = this.calculateDistance(this.enemy, this.player);
                const healthPercent = this.enemy.health / 100;
                
                // Different behaviors based on health and situation
                if (healthPercent < 0.3) {
                    return this.defensiveAction();
                } else if (distance > 3) {
                    return this.rangedAction();
                } else {
                    return this.meleeAction();
                }
            },
            
            // Defensive actions when low on health
            defensiveAction() {
                this.lastActionTime = Date.now();
                this.actionCooldown = 3000; // Longer cooldown for defensive actions
                
                const actions = ['heal', 'retreat', 'defensive_stance'];
                const action = actions[Math.floor(Math.random() * actions.length)];
                
                switch (action) {
                    case 'heal':
                        this.enemy.health = Math.min(100, this.enemy.health + 20);
                        this.addCombatLog(`${this.enemy.name} used a healing item!`);
                        break;
                    case 'retreat':
                        this.addCombatLog(`${this.enemy.name} is retreating!`);
                        break;
                    case 'defensive_stance':
                        this.applyStatusEffect(this.enemy, 'defensive_stance');
                        this.addCombatLog(`${this.enemy.name} takes a defensive stance!`);
                        break;
                }
                
                return action;
            },
            
            // Ranged actions when far from player
            rangedAction() {
                this.lastActionTime = Date.now();
                this.actionCooldown = 1500;
                
                // Try to close distance or use ranged attack
                if (Math.random() < 0.7) {
                    return this.performAttack(this.enemy, this.player, 'plasma_cutter');
                } else {
                    this.addCombatLog(`${this.enemy.name} is moving closer to the player`);
                    return 'move_closer';
                }
            },
            
            // Melee actions when close to player
            meleeAction() {
                this.lastActionTime = Date.now();
                this.actionCooldown = 1000;
                
                const actions = ['basic_attack', 'special_attack', 'status_effect'];
                const action = actions[Math.floor(Math.random() * actions.length)];
                
                switch (action) {
                    case 'basic_attack':
                        return this.performAttack(this.enemy, this.player, 'improvised_knife');
                    case 'special_attack':
                        return this.performSpecialAttack();
                    case 'status_effect':
                        return this.applyStatusEffectAttack();
                }
            },
            
            // Perform special attack
            performSpecialAttack() {
                const specialAttacks = ['power_strike', 'combo_attack', 'area_attack'];
                const attack = specialAttacks[Math.floor(Math.random() * specialAttacks.length)];
                
                switch (attack) {
                    case 'power_strike':
                        const damage = this.calculateBaseDamage(this.enemy, 'improvised_knife') * 1.5;
                        this.applyDamage(this.player, damage);
                        this.addCombatLog(`${this.enemy.name} performs a power strike for ${damage} damage!`);
                        break;
                    case 'combo_attack':
                        this.addCombatLog(`${this.enemy.name} begins a combo attack!`);
                        // Queue multiple attacks
                        setTimeout(() => this.performAttack(this.enemy, this.player, 'improvised_knife'), 500);
                        setTimeout(() => this.performAttack(this.enemy, this.player, 'improvised_knife'), 1000);
                        break;
                    case 'area_attack':
                        this.addCombatLog(`${this.enemy.name} performs an area attack!`);
                        // In a real game, this would affect multiple targets
                        break;
                }
                
                return attack;
            },
            
            // Apply status effect attack
            applyStatusEffectAttack() {
                const effects = ['stunned', 'data_corruption', 'burning'];
                const effect = effects[Math.floor(Math.random() * effects.length)];
                
                this.applyStatusEffect(this.player, effect);
                this.addCombatLog(`${this.enemy.name} applies ${effect} to the player!`);
                
                return effect;
            }
        };
    }

    // Update AI for all enemies
    updateEnemyAI() {
        if (this.currentTarget && this.currentTarget.ai) {
            const action = this.currentTarget.ai.decideAction();
            if (action) {
                console.log(`Enemy AI action: ${action}`);
            }
        }
    }

    // Add enemy to combat
    addEnemy(enemy) {
        enemy.ai = this.createEnemyAI(enemy);
        enemy.health = enemy.health || 100;
        this.addCombatLog(`Enemy ${enemy.name} has entered combat`);
    }

    // Calculate combo bonus for current combo chain
    calculateComboBonus() {
        const comboLength = this.comboSystem.currentCombo.length;
        const bonus = this.comboSystem.comboBonuses[comboLength] || { damageMultiplier: 1.0, criticalBonus: 0.0 };

        return {
            damageMultiplier: bonus.damageMultiplier,
            criticalBonus: bonus.criticalBonus
        };
    }

    // Calculate tactical positioning modifiers
    calculateTacticalModifier(attacker, target, weapon) {
        const playerPos = this.tacticalPositions.player;
        const enemyPos = this.tacticalPositions.enemy;

        let damageMultiplier = 1.0;
        let criticalBonus = 0.0;
        let description = '';

        // High ground advantage
        if (playerPos.elevation > enemyPos.elevation) {
            damageMultiplier *= 1.15;
            criticalBonus += 0.1;
            description += 'High Ground';
        } else if (enemyPos.elevation > playerPos.elevation) {
            damageMultiplier *= 0.9;
            description += 'Low Ground';
        }

        // Flanking bonus
        if (playerPos.flanking) {
            damageMultiplier *= 1.25;
            criticalBonus += 0.15;
            description += description ? ' + Flanking' : 'Flanking';
        }

        // Cover penalties
        if (enemyPos.cover > 0) {
            damageMultiplier *= (1 - enemyPos.cover * 0.3);
            description += description ? ' + Target in Cover' : 'Target in Cover';
        }

        // Backstab bonus for melee weapons
        if (weapon.category === 'melee' && playerPos.position === 'behind') {
            damageMultiplier *= 1.5;
            criticalBonus += 0.2;
            description += description ? ' + Backstab' : 'Backstab';
        }

        return {
            damageMultiplier,
            criticalBonus,
            description
        };
    }

    // Calculate environmental modifiers
    calculateEnvironmentalModifier(weapon) {
        const weather = this.environmentalEffects.weatherEffects[this.environmentalEffects.currentWeather];
        const terrain = this.environmentalEffects.terrainEffects[this.environmentalEffects.currentTerrain];

        let modifier = 1.0;

        // Weather effects
        modifier *= weather.accuracyModifier;

        // Terrain movement effects (affects ranged accuracy if moving)
        if (weapon.category === 'ranged') {
            modifier *= terrain.movementModifier;
        }

        // Light level affects accuracy
        modifier *= this.environmentalEffects.lightLevel;

        return modifier;
    }

    // Apply weapon upgrades to damage calculation
    applyWeaponUpgrades(baseDamage, weaponType) {
        let modifiedDamage = baseDamage;
        const equippedMods = this.weaponUpgrades.equippedMods.get(weaponType) || [];

        equippedMods.forEach(modId => {
            const mod = this.weaponUpgrades.mods[modId];
            if (mod.type === 'damage' && mod.multiplier) {
                modifiedDamage *= mod.multiplier;
            } else if (mod.type === 'damage' && mod.damageBonus) {
                modifiedDamage += mod.damageBonus;
            }
        });

        return modifiedDamage;
    }

    // Apply weapon special abilities
    applyWeaponSpecial(attacker, target, weapon, criticalHit) {
        if (!weapon.special) return;

        switch (weapon.special) {
            case 'bleed':
                if (criticalHit) {
                    this.applyStatusEffect(target, 'bleeding');
                }
                break;

            case 'charge_attack':
                // Build up charge for next attack
                attacker.chargeLevel = (attacker.chargeLevel || 0) + 1;
                if (attacker.chargeLevel >= 3) {
                    attacker.chargeLevel = 0;
                    this.addCombatLog(`${attacker.name} unleashes a charged attack!`);
                    // Next attack will be empowered
                    attacker.nextAttackCharged = true;
                }
                break;

            case 'rapid_fire':
                if (Math.random() < 0.3) {
                    // Chance for additional rapid fire shot
                    setTimeout(() => {
                        const rapidDamage = Math.floor(this.calculateBaseDamage(attacker, weapon) * 0.6);
                        this.applyDamage(target, rapidDamage);
                        this.addCombatLog(`${attacker.name} fires a rapid follow-up shot for ${rapidDamage} damage!`);
                    }, 200);
                }
                break;

            case 'sniper_shot':
                if (criticalHit) {
                    // Sniper shots can pierce through cover
                    this.addCombatLog('Sniper shot pierces through cover!');
                }
                break;

            case 'hack_on_hit':
                if (Math.random() < 0.4) {
                    // Chance to disable enemy abilities
                    this.applyStatusEffect(target, 'data_corruption');
                    this.addCombatLog(`${attacker.name} hacks ${target.name}'s systems!`);
                }
                break;

            case 'pull_target':
                // Pull target closer for next attack
                this.addCombatLog(`${attacker.name} pulls ${target.name} closer!`);
                // Would affect positioning in a full implementation
                break;

            case 'system_shutdown':
                if (criticalHit && Math.random() < 0.6) {
                    this.applyStatusEffect(target, 'frozen');
                    this.addCombatLog(`${target.name}'s systems have been shut down!`);
                }
                break;

            case 'knockback':
                // Knock target back, affecting positioning
                this.addCombatLog(`${target.name} is knocked back!`);
                // Would affect enemy positioning
                break;

            case 'area_damage':
                // Damage nearby enemies (simplified)
                this.addCombatLog(`${attacker.name}'s attack hits nearby targets!`);
                break;

            case 'self_repair':
                // Chance to heal on critical hit
                if (criticalHit && Math.random() < 0.3) {
                    const healAmount = Math.floor(attacker.maxHealth * 0.05);
                    attacker.health = Math.min(attacker.maxHealth, attacker.health + healAmount);
                    this.addCombatLog(`${attacker.name} self-repairs for ${healAmount} HP!`);
                }
                break;

            case 'stun_wave':
                // Stun nearby enemies
                this.addCombatLog(`${attacker.name} creates a stunning shockwave!`);
                // Would affect multiple targets
                break;
        }
    }

    // Update combo system after attack
    updateComboSystem(weapon) {
        const currentTime = Date.now();

        // Reset combo if timeout exceeded
        if (currentTime - this.comboSystem.lastComboTime > this.comboSystem.comboTimeout) {
            this.comboSystem.currentCombo = [];
        }

        // Add current attack to combo
        if (this.comboSystem.currentCombo.length < this.comboSystem.maxComboLength) {
            this.comboSystem.currentCombo.push({
                weapon: weapon,
                timestamp: currentTime
            });
        }

        this.comboSystem.lastComboTime = currentTime;
    }

    // Set tactical position
    setTacticalPosition(entity, position, cover = 0, elevation = 0, flanking = false) {
        if (entity === 'player') {
            this.tacticalPositions.player = {
                position,
                cover: Math.max(0, Math.min(1, cover)),
                elevation,
                flanking
            };
        } else {
            this.tacticalPositions.enemy = {
                position,
                cover: Math.max(0, Math.min(1, cover)),
                elevation,
                flanking
            };
        }
    }

    // Set environmental conditions
    setEnvironmentalConditions(weather = 'clear', terrain = 'urban', timeOfDay = 'day') {
        this.environmentalEffects.currentWeather = weather;
        this.environmentalEffects.currentTerrain = terrain;
        this.environmentalEffects.timeOfDay = timeOfDay;

        // Calculate light level based on time of day
        switch (timeOfDay) {
            case 'night':
                this.environmentalEffects.lightLevel = 0.6;
                break;
            case 'dawn':
            case 'dusk':
                this.environmentalEffects.lightLevel = 0.8;
                break;
            default:
                this.environmentalEffects.lightLevel = 1.0;
        }
    }

    // Install weapon mod
    installWeaponMod(weaponType, modId) {
        if (!this.weaponUpgrades.mods[modId]) {
            return false;
        }

        if (!this.weaponUpgrades.equippedMods.has(weaponType)) {
            this.weaponUpgrades.equippedMods.set(weaponType, []);
        }

        const equippedMods = this.weaponUpgrades.equippedMods.get(weaponType);
        if (!equippedMods.includes(modId)) {
            equippedMods.push(modId);
            this.addCombatLog(`Installed ${modId} on ${weaponType}`);
            return true;
        }

        return false;
    }

    // Get combat statistics
    getCombatStats() {
        return {
            totalAttacks: this.combatLog.filter(log => log.includes('Attack')).length,
            totalDamage: this.combatLog
                .filter(log => log.includes('damage'))
                .reduce((total, log) => {
                    const match = log.match(/(\d+) damage/);
                    return total + (match ? parseInt(match[1]) : 0);
                }, 0),
            criticalHits: this.combatLog.filter(log => log.includes('Critical Hit')).length,
            statusEffectsApplied: this.combatLog.filter(log => log.includes('is affected by')).length,
            combatDuration: this.isInCombat ? Date.now() - this.combatStartTime : 0,
            maxComboLength: Math.max(...this.combatLog
                .filter(log => log.includes('Combo x'))
                .map(log => {
                    const match = log.match(/Combo x(\d+)/);
                    return match ? parseInt(match[1]) : 1;
                }), 1)
        };
    }
}

export default Combat;