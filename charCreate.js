import Synergies from './synergies.js';
import Economy from './economy.js';

class CharacterCreation {
    constructor(scene) {
        this.scene = scene;
        this.synergies = new Synergies(scene);
        this.economy = new Economy(scene);
        this.characterData = null;
        this.availableSkillPoints = 10; // Starting skill points
        this.maxSkillPoints = 10;
        
        // Initialize character creation
        this.initializeCharacterData();
    }

    initializeCharacterData() {
        this.characterData = {
            // Basic Info
            name: '',
            gender: 'neutral',
            age: 25,
            
            // Appearance
            appearance: {
                skinTone: 'medium',
                hairColor: 'brown',
                hairStyle: 'short',
                eyeColor: 'brown',
                bodyType: 'average',
                height: 'medium',
                cybernetics: 'none' // none, light, moderate, heavy
            },
            
            // Core Stats
            stats: {
                strength: 10,
                agility: 10,
                intelligence: 10,
                constitution: 10,
                charisma: 10,
                luck: 10
            },
            
            // Skills (from design bible)
            skills: {
                StreetFighting: { level: 1, xp: 0, subSkills: [], perks: [] },
                Marksmanship: { level: 1, xp: 0, subSkills: [], perks: [] },
                CyberDefense: { level: 1, xp: 0, subSkills: [], perks: [] },
                Augmentation: { level: 1, xp: 0, subSkills: [], perks: [] },
                Netrunning: { level: 1, xp: 0, subSkills: [], perks: [] },
                DataMining: { level: 1, xp: 0, subSkills: [], perks: [] },
                HardwareFabrication: { level: 1, xp: 0, subSkills: [], perks: [] },
                UrbanForaging: { level: 1, xp: 0, subSkills: [], perks: [] },
                SynthSynthesis: { level: 1, xp: 0, subSkills: [], perks: [] },
                BlockchainEngineering: { level: 1, xp: 0, subSkills: [], perks: [] },
                DeFiTrading: { level: 1, xp: 0, subSkills: [], perks: [] },
                CryptoForging: { level: 1, xp: 0, subSkills: [], perks: [] }
            },
            
            // Starting Equipment
            equipment: {
                weapon: 'none',
                armor: 'basic_clothes',
                cybernetics: [],
                inventory: []
            },
            
            // Starting Resources
            resources: {
                ebits: 100,
                currency: 1000,
                reputation: 0
            },
            
            // Character Background
            background: {
                origin: 'street_rat', // street_rat, corporate_escapee, hacker_collective, etc.
                motivation: 'survival', // survival, power, knowledge, wealth, etc.
                faction: 'neutral' // neutral, corporate, underground, etc.
            }
        };
    }

    // Character Name Validation
    validateName(name) {
        if (!name || name.trim().length < 2) {
            return { valid: false, message: 'Name must be at least 2 characters long' };
        }
        if (name.length > 20) {
            return { valid: false, message: 'Name must be 20 characters or less' };
        }
        if (!/^[a-zA-Z0-9_\s-]+$/.test(name)) {
            return { valid: false, message: 'Name can only contain letters, numbers, spaces, hyphens, and underscores' };
        }
        return { valid: true, message: 'Name is valid' };
    }

    // Set Character Name
    setName(name) {
        const validation = this.validateName(name);
        if (validation.valid) {
            this.characterData.name = name.trim();
            return true;
        }
        return false;
    }

    // Appearance Customization
    setAppearance(category, value) {
        if (this.characterData.appearance.hasOwnProperty(category)) {
            this.characterData.appearance[category] = value;
            return true;
        }
        return false;
    }

    // Stat Allocation
    allocateStat(stat, points) {
        if (!this.characterData.stats.hasOwnProperty(stat)) {
            return { success: false, message: 'Invalid stat' };
        }
        
        if (points > this.availableSkillPoints) {
            return { success: false, message: 'Not enough skill points available' };
        }
        
        if (points < 0) {
            return { success: false, message: 'Cannot allocate negative points' };
        }
        
        this.characterData.stats[stat] += points;
        this.availableSkillPoints -= points;
        
        return { success: true, message: 'Stat allocated successfully' };
    }

    // Skill Point Allocation
    allocateSkillPoints(skill, points) {
        if (!this.characterData.skills.hasOwnProperty(skill)) {
            return { success: false, message: 'Invalid skill' };
        }
        
        if (points > this.availableSkillPoints) {
            return { success: false, message: 'Not enough skill points available' };
        }
        
        if (points < 0) {
            return { success: false, message: 'Cannot allocate negative points' };
        }
        
        this.characterData.skills[skill].level += points;
        this.availableSkillPoints -= points;
        
        // Check for skill synergies
        this.checkSkillSynergies();
        
        return { success: true, message: 'Skill points allocated successfully' };
    }

    // Check Skill Synergies
    checkSkillSynergies() {
        const activeSkills = Object.keys(this.characterData.skills).filter(
            skill => this.characterData.skills[skill].level > 1
        );
        
        this.synergies.checkSynBuff(activeSkills);
    }

    // Background Selection
    setBackground(backgroundType, motivation, faction) {
        this.characterData.background.origin = backgroundType;
        this.characterData.background.motivation = motivation;
        this.characterData.background.faction = faction;
        
        // Apply background bonuses
        this.applyBackgroundBonuses(backgroundType);
    }

    // Apply Background Bonuses
    applyBackgroundBonuses(backgroundType) {
        switch (backgroundType) {
            case 'street_rat':
                this.characterData.stats.agility += 2;
                this.characterData.skills.UrbanForaging.level += 1;
                this.characterData.resources.ebits += 50;
                break;
            case 'corporate_escapee':
                this.characterData.stats.intelligence += 2;
                this.characterData.skills.Netrunning.level += 1;
                this.characterData.resources.currency += 500;
                break;
            case 'hacker_collective':
                this.characterData.skills.CyberDefense.level += 1;
                this.characterData.skills.DataMining.level += 1;
                this.characterData.resources.reputation += 10;
                break;
            case 'tech_savvy':
                this.characterData.skills.HardwareFabrication.level += 1;
                this.characterData.skills.Augmentation.level += 1;
                this.characterData.equipment.cybernetics.push('basic_neural_link');
                break;
        }
    }

    // Character Validation
    validateCharacter() {
        const errors = [];
        
        // Check name
        if (!this.characterData.name) {
            errors.push('Character name is required');
        }
        
        // Check if all skill points are allocated
        if (this.availableSkillPoints > 0) {
            errors.push(`${this.availableSkillPoints} skill points remaining - allocate all points to continue`);
        }
        
        // Check minimum stat requirements
        const minStats = { strength: 5, agility: 5, intelligence: 5, constitution: 5, charisma: 5, luck: 5 };
        for (const stat in minStats) {
            if (this.characterData.stats[stat] < minStats[stat]) {
                errors.push(`${stat} must be at least ${minStats[stat]}`);
            }
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }

    // Create Character
    createCharacter() {
        const validation = this.validateCharacter();
        
        if (!validation.valid) {
            return {
                success: false,
                message: 'Character validation failed',
                errors: validation.errors
            };
        }
        
        // Finalize character creation
        this.finalizeCharacter();
        
        return {
            success: true,
            message: 'Character created successfully',
            character: this.characterData
        };
    }

    // Finalize Character
    finalizeCharacter() {
        // Calculate starting perks based on skill levels
        this.calculateStartingPerks();
        
        // Set starting equipment based on background
        this.setStartingEquipment();
        
        // Initialize economy with starting resources
        this.economy.ebits = this.characterData.resources.ebits;
        this.economy.currency = this.characterData.resources.currency;
        
        // Save character data (in a real game, this would save to server)
        this.saveCharacter();
    }

    // Calculate Starting Perks
    calculateStartingPerks() {
        for (const skillName in this.characterData.skills) {
            const skill = this.characterData.skills[skillName];
            const skillData = this.synergies.skills[skillName];
            
            if (skillData && skill.level >= 2) {
                // Add basic perk for level 2+ skills
                if (skillData.perks && skillData.perks.length > 0) {
                    skill.perks.push(skillData.perks[0]);
                }
            }
        }
    }

    // Set Starting Equipment
    setStartingEquipment() {
        const background = this.characterData.background.origin;
        
        switch (background) {
            case 'street_rat':
                this.characterData.equipment.weapon = 'improvised_knife';
                this.characterData.equipment.armor = 'leather_jacket';
                break;
            case 'corporate_escapee':
                this.characterData.equipment.weapon = 'stun_baton';
                this.characterData.equipment.armor = 'corporate_suit';
                break;
            case 'hacker_collective':
                this.characterData.equipment.weapon = 'data_spike';
                this.characterData.equipment.armor = 'hacker_hoodie';
                break;
            case 'tech_savvy':
                this.characterData.equipment.weapon = 'plasma_cutter';
                this.characterData.equipment.armor = 'tech_vest';
                break;
        }
    }

    // Save Character (placeholder for server integration)
    saveCharacter() {
        // In a real game, this would send data to server
        console.log('Character saved:', this.characterData);
        localStorage.setItem('cryptoscape_character', JSON.stringify(this.characterData));
    }

    // Load Character
    loadCharacter() {
        const savedCharacter = localStorage.getItem('cryptoscape_character');
        if (savedCharacter) {
            this.characterData = JSON.parse(savedCharacter);
            return true;
        }
        return false;
    }

    // Reset Character Creation
    resetCharacter() {
        this.availableSkillPoints = this.maxSkillPoints;
        this.initializeCharacterData();
    }

    // Get Character Summary
    getCharacterSummary() {
        return {
            name: this.characterData.name,
            background: this.characterData.background.origin,
            stats: this.characterData.stats,
            skills: Object.keys(this.characterData.skills).filter(
                skill => this.characterData.skills[skill].level > 1
            ),
            resources: this.characterData.resources,
            equipment: this.characterData.equipment
        };
    }

    // Update method for game loop
    update() {
        // Update character creation logic if needed
        this.synergies.update();
        this.economy.update();
    }
}

export default CharacterCreation;