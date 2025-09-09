import CharacterCreation from './charCreate.js';

class CharacterCustomization {
    constructor(characterCreation) {
        this.charCreate = characterCreation;
        this.customizationData = {
            enhancedAppearance: {},
            cybernetics: {},
            clothing: {},
            personality: {},
            loadout: {},
            faction: {}
        };

        this.initializeCustomizationOptions();
    }

    initializeCustomizationOptions() {
        // Enhanced Appearance Options
        this.appearanceOptions = {
            facialFeatures: {
                faceShape: ['angular', 'round', 'square', 'oval', 'heart'],
                noseType: ['straight', 'button', 'hawk', 'roman', 'pixie'],
                lipShape: ['full', 'thin', 'heart', 'bow', 'natural'],
                jawline: ['sharp', 'soft', 'square', 'round', 'chiseled']
            },
            bodyMods: {
                tattoos: ['circuit_patterns', 'corporate_logo', 'street_art', 'tribal', 'neon_ink', 'barcode', 'none'],
                scars: ['cybernetic_scar', 'combat_wound', 'acid_burn', 'laser_mark', 'none'],
                piercings: ['ear_studs', 'nose_ring', 'lip_ring', 'eyebrow', 'cheek', 'tongue', 'none']
            },
            hairMods: {
                hairExtensions: ['neon_streaks', 'holographic', 'fiber_optic', 'metallic', 'none'],
                headMods: ['data_ports', 'neural_jack', 'dermal_displays', 'cranial_implant', 'none']
            }
        };

        // Cybernetic Enhancement Options
        this.cyberneticOptions = {
            implants: {
                neural: {
                    basic: { name: 'Basic Neural Link', cost: 0, effects: { intelligence: +1 } },
                    advanced: { name: 'Advanced Processor', cost: 5000, effects: { intelligence: +3, processing: +2 } },
                    quantum: { name: 'Quantum Processor', cost: 15000, effects: { intelligence: +5, processing: +5, luck: +1 } }
                },
                ocular: {
                    basic: { name: 'HUD Overlay', cost: 2000, effects: { perception: +2 } },
                    targeting: { name: 'Targeting System', cost: 8000, effects: { marksmanship: +3, critical: +5 } },
                    thermal: { name: 'Thermal Vision', cost: 12000, effects: { nightvision: true, heat_detection: true } }
                },
                muscular: {
                    basic: { name: 'Muscle Enhancement', cost: 3000, effects: { strength: +2 } },
                    reflex: { name: 'Reflex Boosters', cost: 10000, effects: { agility: +4, reaction_time: +3 } },
                    hydraulic: { name: 'Hydraulic Actuators', cost: 18000, effects: { strength: +6, power_lift: true } }
                }
            },
            prosthetics: {
                arms: {
                    basic: { name: 'Basic Arm Prosthetic', cost: 5000, effects: { strength: +1, durability: +2 } },
                    combat: { name: 'Combat Arm', cost: 15000, effects: { strength: +3, weapon_damage: +15 } },
                    utility: { name: 'Utility Arm', cost: 12000, effects: { dexterity: +2, tool_bonus: +3 } }
                },
                legs: {
                    basic: { name: 'Basic Leg Prosthetic', cost: 6000, effects: { agility: +1, speed: +1 } },
                    sprint: { name: 'Sprint Enhancement', cost: 14000, effects: { agility: +3, speed: +4, jump: +2 } },
                    heavy: { name: 'Heavy Duty Legs', cost: 16000, effects: { constitution: +4, carry_weight: +50 } }
                }
            }
        };

        // Clothing and Armor Customization
        this.clothingOptions = {
            style: ['streetwear', 'corporate', 'military', 'hacker', 'nomad', 'luxury'],
            colors: ['neon_blue', 'cyber_green', 'blood_red', 'electric_purple', 'chrome_silver', 'midnight_black'],
            patterns: ['circuit', 'digital', 'urban', 'military', 'corporate', 'street_art'],
            accessories: {
                jackets: ['bomber', 'trench_coat', 'hoodie', 'vest', 'leather', 'smart_fabric'],
                pants: ['cargo', 'combat', 'slim', 'baggy', 'armored', 'smart_pants'],
                shoes: ['combat_boots', 'runners', 'maglev', 'heavy_duty', 'fashion', 'stealth']
            }
        };

        // Personality and Background Customization
        this.personalityOptions = {
            traits: ['aggressive', 'cautious', 'charismatic', 'analytical', 'brutal', 'diplomatic', 'reckless', 'methodical'],
            motivations: ['wealth', 'power', 'knowledge', 'survival', 'justice', 'chaos', 'redemption', 'dominance'],
            ethics: ['lawful', 'neutral', 'chaotic', 'corporate', 'street', 'hacker'],
            reputation: ['wanted', 'respected', 'feared', 'unknown', 'legendary', 'infamous']
        };

        // Starting Loadout Options
        this.loadoutOptions = {
            weapons: {
                melee: ['combat_knife', 'baton', 'crowbar', 'cyber_claw', 'energy_sword'],
                ranged: ['pistol', 'smg', 'shotgun', 'crossbow', 'plasma_pistol'],
                special: ['drone_controller', 'hack_device', 'medkit', 'scanner']
            },
            gear: {
                armor: ['light_vest', 'medium_armor', 'heavy_plating', 'smart_armor'],
                tools: ['multitool', 'hacking_deck', 'medical_kit', 'breaching_tool'],
                implants: ['neural_link', 'dermal_armor', 'reflex_booster']
            }
        };

        // Faction Customization
        this.factionOptions = {
            affiliations: ['neutral', 'corporate', 'underground', 'hacker_collective', 'nomad_clans', 'mercenary'],
            reputations: {
                corporate: { level: 0, perks: ['corporate_access', 'executive_perks'] },
                underground: { level: 0, perks: ['black_market', 'street_contacts'] },
                hacker: { level: 0, perks: ['data_network', 'tech_support'] },
                nomad: { level: 0, perks: ['safe_houses', 'trade_routes'] },
                mercenary: { level: 0, perks: ['combat_training', 'equipment_deals'] }
            }
        };
    }

    // Faction Affiliation
    setFactionAffiliation(faction) {
        if (!this.factionOptions.affiliations.includes(faction)) {
            return { success: false, message: 'Invalid faction selection' };
        }

        this.customizationData.faction.affiliation = faction;
        this.charCreate.characterData.background.faction = faction;

        // Apply faction bonuses
        this.applyFactionBonuses(faction);

        return { success: true, message: `Faction set to ${faction}` };
    }

    // Apply Faction Bonuses
    applyFactionBonuses(faction) {
        switch (faction) {
            case 'corporate':
                this.charCreate.characterData.resources.currency += 1000;
                this.charCreate.characterData.skills.Netrunning.level += 1;
                this.charCreate.characterData.resources.reputation += 5;
                break;
            case 'underground':
                this.charCreate.characterData.resources.reputation += 20;
                this.charCreate.characterData.skills.UrbanForaging.level += 1;
                this.charCreate.characterData.resources.ebits += 100;
                break;
            case 'hacker_collective':
                this.charCreate.characterData.skills.CyberDefense.level += 1;
                this.charCreate.characterData.skills.DataMining.level += 1;
                this.charCreate.characterData.equipment.cybernetics.push('basic_hack_deck');
                break;
            case 'nomad_clans':
                this.charCreate.characterData.stats.agility += 1;
                this.charCreate.characterData.skills.Marksmanship.level += 1;
                this.charCreate.characterData.stats.constitution += 1;
                break;
            case 'mercenary':
                this.charCreate.characterData.stats.constitution += 1;
                this.charCreate.characterData.skills.StreetFighting.level += 1;
                this.charCreate.characterData.resources.currency += 500;
                break;
        }
    }

    // Set Faction Reputation
    setFactionReputation(factionName, reputationLevel) {
        if (!this.factionOptions.reputations[factionName]) {
            return { success: false, message: 'Invalid faction name' };
        }

        if (reputationLevel < 0 || reputationLevel > 100) {
            return { success: false, message: 'Reputation level must be between 0 and 100' };
        }

        if (!this.customizationData.faction.reputations) {
            this.customizationData.faction.reputations = {};
        }

        this.customizationData.faction.reputations[factionName] = reputationLevel;

        // Update faction perks based on reputation
        this.updateFactionPerks(factionName, reputationLevel);

        return { success: true, message: `${factionName} reputation set to ${reputationLevel}` };
    }

    // Update Faction Perks
    updateFactionPerks(factionName, reputationLevel) {
        const faction = this.factionOptions.reputations[factionName];
        if (!faction) return;

        faction.level = reputationLevel;

        // Unlock perks based on reputation level
        if (reputationLevel >= 25 && !this.charCreate.characterData.background.unlockedPerks) {
            this.charCreate.characterData.background.unlockedPerks = [];
        }

        if (reputationLevel >= 25) {
            faction.perks.forEach(perk => {
                if (!this.charCreate.characterData.background.unlockedPerks.includes(perk)) {
                    this.charCreate.characterData.background.unlockedPerks.push(perk);
                }
            });
        }

        if (reputationLevel >= 50) {
            // Unlock advanced perks
            switch (factionName) {
                case 'corporate':
                    this.charCreate.characterData.background.unlockedPerks.push('executive_access');
                    break;
                case 'underground':
                    this.charCreate.characterData.background.unlockedPerks.push('elite_contacts');
                    break;
                case 'hacker':
                    this.charCreate.characterData.background.unlockedPerks.push('quantum_access');
                    break;
            }
        }
    }

    // Starting Loadout Selection
    selectStartingLoadout(weaponType, weapon, armor, tool) {
        if (!this.loadoutOptions.weapons[weaponType] || !this.loadoutOptions.weapons[weaponType].includes(weapon)) {
            return { success: false, message: 'Invalid weapon selection' };
        }

        if (!this.loadoutOptions.gear.armor.includes(armor)) {
            return { success: false, message: 'Invalid armor selection' };
        }

        if (!this.loadoutOptions.gear.tools.includes(tool)) {
            return { success: false, message: 'Invalid tool selection' };
        }

        this.customizationData.loadout = { weapon: { type: weaponType, item: weapon }, armor, tool };

        // Set starting equipment
        this.charCreate.characterData.equipment.weapon = weapon;
        this.charCreate.characterData.equipment.armor = armor;

        // Add tool to inventory
        if (!this.charCreate.characterData.equipment.inventory) {
            this.charCreate.characterData.equipment.inventory = [];
        }
        this.charCreate.characterData.equipment.inventory.push(tool);

        return { success: true, message: `Starting loadout set: ${weapon}, ${armor}, ${tool}` };
    }

    // Select Starting Implant
    selectStartingImplant(implant) {
        if (!this.loadoutOptions.gear.implants.includes(implant)) {
            return { success: false, message: 'Invalid implant selection' };
        }

        this.customizationData.loadout.implant = implant;

        // Add implant to cybernetics
        if (!this.charCreate.characterData.equipment.cybernetics) {
            this.charCreate.characterData.equipment.cybernetics = [];
        }
        this.charCreate.characterData.equipment.cybernetics.push(implant);

        // Apply implant bonuses
        this.applyImplantBonuses(implant);

        return { success: true, message: `Starting implant set to ${implant}` };
    }

    // Apply Implant Bonuses
    applyImplantBonuses(implant) {
        switch (implant) {
            case 'neural_link':
                this.charCreate.characterData.stats.intelligence += 1;
                break;
            case 'dermal_armor':
                this.charCreate.characterData.stats.constitution += 1;
                break;
            case 'reflex_booster':
                this.charCreate.characterData.stats.agility += 1;
                break;
        }
    }

    // Personality Trait Selection
    setPersonalityTrait(trait, motivation, ethics) {
        if (!this.personalityOptions.traits.includes(trait)) {
            return { success: false, message: 'Invalid personality trait' };
        }

        if (!this.personalityOptions.motivations.includes(motivation)) {
            return { success: false, message: 'Invalid motivation' };
        }

        if (!this.personalityOptions.ethics.includes(ethics)) {
            return { success: false, message: 'Invalid ethics selection' };
        }

        this.customizationData.personality = { trait, motivation, ethics };

        // Apply personality bonuses
        this.applyPersonalityBonuses(trait, motivation, ethics);

        return { success: true, message: `Personality set: ${trait}, ${motivation}, ${ethics}` };
    }

    // Apply Personality Bonuses
    applyPersonalityBonuses(trait, motivation, ethics) {
        // Trait bonuses
        switch (trait) {
            case 'aggressive':
                this.charCreate.characterData.stats.strength += 2;
                break;
            case 'cautious':
                this.charCreate.characterData.stats.constitution += 2;
                break;
            case 'charismatic':
                this.charCreate.characterData.stats.charisma += 2;
                break;
            case 'analytical':
                this.charCreate.characterData.stats.intelligence += 2;
                break;
            case 'brutal':
                this.charCreate.characterData.stats.strength += 1;
                this.charCreate.characterData.stats.constitution += 1;
                break;
            case 'diplomatic':
                this.charCreate.characterData.stats.charisma += 1;
                this.charCreate.characterData.stats.intelligence += 1;
                break;
        }

        // Motivation bonuses
        switch (motivation) {
            case 'wealth':
                this.charCreate.characterData.resources.currency += 2000;
                break;
            case 'power':
                this.charCreate.characterData.skills.Augmentation.level += 1;
                break;
            case 'knowledge':
                this.charCreate.characterData.skills.DataMining.level += 1;
                break;
            case 'justice':
                this.charCreate.characterData.resources.reputation += 10;
                break;
        }

        // Ethics bonuses
        switch (ethics) {
            case 'corporate':
                this.charCreate.characterData.resources.currency += 1000;
                break;
            case 'hacker':
                this.charCreate.characterData.skills.Netrunning.level += 1;
                break;
            case 'street':
                this.charCreate.characterData.skills.UrbanForaging.level += 1;
                break;
        }
    }

    // Set Character Reputation
    setCharacterReputation(reputation) {
        if (!this.personalityOptions.reputation.includes(reputation)) {
            return { success: false, message: 'Invalid reputation type' };
        }

        this.customizationData.personality.reputation = reputation;

        // Apply reputation effects
        switch (reputation) {
            case 'wanted':
                this.charCreate.characterData.resources.reputation -= 20;
                break;
            case 'respected':
                this.charCreate.characterData.resources.reputation += 15;
                break;
            case 'feared':
                this.charCreate.characterData.resources.reputation += 10;
                this.charCreate.characterData.stats.charisma -= 1;
                break;
            case 'legendary':
                this.charCreate.characterData.resources.reputation += 30;
                this.charCreate.characterData.resources.currency += 500;
                break;
        }

        return { success: true, message: `Character reputation set to ${reputation}` };
    }

    // Clothing Customization
    setClothingStyle(style, color, pattern) {
        if (!this.clothingOptions.style.includes(style)) {
            return { success: false, message: 'Invalid clothing style' };
        }

        if (!this.clothingOptions.colors.includes(color)) {
            return { success: false, message: 'Invalid color selection' };
        }

        if (!this.clothingOptions.patterns.includes(pattern)) {
            return { success: false, message: 'Invalid pattern selection' };
        }

        this.customizationData.clothing = { style, color, pattern };
        return { success: true, message: `Clothing set to ${style} style with ${color} color and ${pattern} pattern` };
    }

    // Set Clothing Accessories
    setClothingAccessories(jacket, pants, shoes) {
        if (!this.clothingOptions.accessories.jackets.includes(jacket)) {
            return { success: false, message: 'Invalid jacket selection' };
        }

        if (!this.clothingOptions.accessories.pants.includes(pants)) {
            return { success: false, message: 'Invalid pants selection' };
        }

        if (!this.clothingOptions.accessories.shoes.includes(shoes)) {
            return { success: false, message: 'Invalid shoes selection' };
        }

        this.customizationData.clothing.accessories = { jacket, pants, shoes };
        return { success: true, message: `Accessories set: ${jacket}, ${pants}, ${shoes}` };
    }

    // Cybernetic Enhancement Selection
    selectCybernetic(type, category, tier) {
        if (!this.cyberneticOptions[type] || !this.cyberneticOptions[type][category]) {
            return { success: false, message: 'Invalid cybernetic type or category' };
        }

        const implant = this.cyberneticOptions[type][category][tier];
        if (!implant) {
            return { success: false, message: 'Invalid tier selection' };
        }

        // Check if player has enough currency
        if (this.charCreate.characterData.resources.currency < implant.cost) {
            return { success: false, message: `Insufficient funds. Need ${implant.cost} credits` };
        }

        // Apply the cybernetic enhancement
        this.customizationData.cybernetics[`${type}_${category}`] = implant;
        this.charCreate.characterData.resources.currency -= implant.cost;

        // Apply stat bonuses
        this.applyCyberneticEffects(implant.effects);

        return { success: true, message: `${implant.name} installed successfully` };
    }

    // Apply Cybernetic Effects
    applyCyberneticEffects(effects) {
        for (const [stat, bonus] of Object.entries(effects)) {
            if (typeof bonus === 'number' && this.charCreate.characterData.stats[stat] !== undefined) {
                this.charCreate.characterData.stats[stat] += bonus;
            }
        }
    }

    // Enhanced Appearance Customization
    setEnhancedAppearance(category, subcategory, value) {
        if (!this.customizationData.enhancedAppearance[category]) {
            this.customizationData.enhancedAppearance[category] = {};
        }

        if (this.appearanceOptions[category] && this.appearanceOptions[category][subcategory]) {
            if (this.appearanceOptions[category][subcategory].includes(value)) {
                this.customizationData.enhancedAppearance[category][subcategory] = value;
                return { success: true, message: `${category} ${subcategory} set to ${value}` };
            }
        }

        return { success: false, message: `Invalid ${category} option: ${value}`         };
    }

    // Validate Customization
    validateCustomization() {
        const errors = [];

        // Check if essential customizations are selected
        if (Object.keys(this.customizationData.enhancedAppearance).length === 0) {
            errors.push('Please select appearance customizations');
        }

        if (!this.customizationData.personality.trait) {
            errors.push('Please select personality traits');
        }

        if (!this.customizationData.faction.affiliation) {
            errors.push('Please select faction affiliation');
        }

        if (!this.customizationData.loadout.weapon) {
            errors.push('Please select a starting weapon');
        }

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    // Apply All Customizations
    applyAllCustomizations() {
        const validation = this.validateCustomization();

        if (!validation.valid) {
            return {
                success: false,
                message: 'Customization validation failed',
                errors: validation.errors
            };
        }

        // Customizations are already applied as they're selected
        return {
            success: true,
            message: 'All customizations applied successfully',
            summary: this.getCustomizationSummary()
        };
    }

    // Get Customization Summary
    getCustomizationSummary() {
        return {
            appearance: this.customizationData.enhancedAppearance,
            cybernetics: Object.keys(this.customizationData.cybernetics),
            clothing: this.customizationData.clothing,
            personality: this.customizationData.personality,
            loadout: this.customizationData.loadout,
            faction: this.customizationData.faction.affiliation
        };
    }

    // Reset Customization
    resetCustomization() {
        this.customizationData = {
            enhancedAppearance: {},
            cybernetics: {},
            clothing: {},
            personality: {},
            loadout: {},
            faction: {}
        };
    }
}

// Usage Example:
/*
// Initialize character creation
const charCreate = new CharacterCreation(scene);
const customization = new CharacterCustomization(charCreate);

// Set enhanced appearance
customization.setEnhancedAppearance('facialFeatures', 'faceShape', 'angular');
customization.setEnhancedAppearance('bodyMods', 'tattoos', 'circuit_patterns');

// Select cybernetic enhancements
customization.selectCybernetic('implants', 'neural', 'basic');
customization.selectCybernetic('prosthetics', 'arms', 'combat');

// Set clothing and style
customization.setClothingStyle('hacker', 'neon_blue', 'circuit');
customization.setClothingAccessories('hoodie', 'combat', 'runners');

// Set personality traits
customization.setPersonalityTrait('analytical', 'knowledge', 'hacker');
customization.setCharacterReputation('legendary');

// Select starting loadout
customization.selectStartingLoadout('ranged', 'plasma_pistol', 'smart_armor', 'hacking_deck');
customization.selectStartingImplant('neural_link');

// Set faction affiliation
customization.setFactionAffiliation('hacker_collective');
customization.setFactionReputation('hacker', 75);

// Apply all customizations
const result = customization.applyAllCustomizations();
if (result.success) {
    console.log('Character customization complete!');
    console.log('Summary:', result.summary);
}
*/

export default CharacterCustomization;