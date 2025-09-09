class WorldGeneration {
    constructor(scene) {
        this.scene = scene;
        this.worldSize = { width: 100, height: 100 };
        this.biomes = new Map();
        this.landmarks = new Map();
        this.dynamicEvents = [];
        this.seed = Date.now();
        this.random = this.createSeededRandom(this.seed);

        // Enhanced world features
        this.weatherSystem = this.initializeWeatherSystem();
        this.timeSystem = this.initializeTimeSystem();
        this.cityGenerator = this.initializeCityGenerator();
        this.dynamicEvents = this.initializeDynamicEvents();

        // Biome definitions
        this.biomeTypes = {
            neon_city: {
                name: 'Neon City',
                color: '#00ffff',
                features: ['high_tech', 'crowded', 'corporate'],
                spawnRate: 0.3,
                landmarks: ['corporate_tower', 'underground_bar', 'tech_market'],
                enemies: ['corporate_security', 'street_punk', 'cyber_enforcer'],
                resources: ['data_crystal', 'power_cell', 'scrap_metal']
            },
            industrial_wasteland: {
                name: 'Industrial Wasteland',
                color: '#666666',
                features: ['polluted', 'abandoned', 'dangerous'],
                spawnRate: 0.25,
                landmarks: ['abandoned_factory', 'toxic_dump', 'old_warehouse'],
                enemies: ['mutant_creature', 'rogue_robot', 'wasteland_bandit'],
                resources: ['chemical_compound', 'rare_metal', 'bio_fluid']
            },
            underground_network: {
                name: 'Underground Network',
                color: '#ff00ff',
                features: ['hidden', 'mysterious', 'tech_focused'],
                spawnRate: 0.2,
                landmarks: ['hidden_lair', 'data_vault', 'resistance_hideout'],
                enemies: ['data_thief', 'corporate_spy', 'hacker'],
                resources: ['encryption_key', 'code_fragment', 'data_crystal']
            },
            suburban_ruins: {
                name: 'Suburban Ruins',
                color: '#8B4513',
                features: ['decaying', 'residential', 'scavengable'],
                spawnRate: 0.15,
                landmarks: ['old_apartment', 'shopping_mall', 'school_ruins'],
                enemies: ['feral_dog', 'survivor', 'looter'],
                resources: ['scrap_metal', 'basic_circuit', 'chemical_compound']
            },
            corporate_enclave: {
                name: 'Corporate Enclave',
                color: '#FFD700',
                features: ['secure', 'high_tech', 'restricted'],
                spawnRate: 0.1,
                landmarks: ['security_checkpoint', 'executive_tower', 'research_lab'],
                enemies: ['elite_guard', 'corporate_exec', 'security_drone'],
                resources: ['rare_metal', 'power_cell', 'encryption_key']
            }
        };

        // Enhanced Biome Types
        this.extendedBiomeTypes = {
            cyber_forest: {
                name: 'Cyber Forest',
                color: '#00FF88',
                features: ['lush', 'tech_infused', 'mystical'],
                spawnRate: 0.12,
                landmarks: ['data_tree', 'neural_grove', 'cyber_shrine'],
                enemies: ['cyber_wolf', 'data_sprite', 'neural_beast'],
                resources: ['bio_circuit', 'neural_fiber', 'cyber_fruit'],
                weatherModifier: 'foggy',
                timeModifier: 'eternal_twilight'
            },
            toxic_wasteland: {
                name: 'Toxic Wasteland',
                color: '#FF6600',
                features: ['radioactive', 'mutagenic', 'hazardous'],
                spawnRate: 0.08,
                landmarks: ['radiation_zone', 'mutant_lair', 'chem_plant'],
                enemies: ['toxic_mutant', 'rad_spider', 'chem_beast'],
                resources: ['radioactive_ore', 'mutagen_sample', 'chem_compound'],
                weatherModifier: 'acid_rain',
                timeModifier: 'perpetual_storm'
            },
            virtual_realm: {
                name: 'Virtual Realm',
                color: '#9900FF',
                features: ['digital', 'unreal', 'matrix_like'],
                spawnRate: 0.06,
                landmarks: ['data_stream', 'code_cascade', 'virtual_portal'],
                enemies: ['glitch_entity', 'virus_swarm', 'code_phantom'],
                resources: ['pure_data', 'code_fragment', 'virtual_crystal'],
                weatherModifier: 'digital_storm',
                timeModifier: 'timeless'
            },
            underwater_complex: {
                name: 'Underwater Complex',
                color: '#0066FF',
                features: ['submerged', 'pressurized', 'marine_tech'],
                spawnRate: 0.05,
                landmarks: ['submarine_base', 'coral_lab', 'depth_station'],
                enemies: ['deep_dweller', 'marine_drone', 'pressure_monster'],
                resources: ['deep_metal', 'marine_circuit', 'pressure_crystal'],
                weatherModifier: 'current_flow',
                timeModifier: 'abyssal_darkness'
            },
            orbital_platform: {
                name: 'Orbital Platform',
                color: '#CCCCCC',
                features: ['zero_gravity', 'high_tech', 'isolated'],
                spawnRate: 0.03,
                landmarks: ['control_center', 'research_lab', 'docking_bay'],
                enemies: ['security_bot', 'maintenance_drone', 'radiation_ghost'],
                resources: ['zero_g_metal', 'orbital_circuit', 'space_crystal'],
                weatherModifier: 'vacuum',
                timeModifier: 'orbital_cycle'
            },
            ancient_ruins: {
                name: 'Ancient Ruins',
                color: '#8B7355',
                features: ['prehistoric', 'mysterious', 'forgotten'],
                spawnRate: 0.04,
                landmarks: ['temple_ruin', 'buried_vault', 'stone_circle'],
                enemies: ['ruin_guardian', 'ancient_construct', 'forgotten_spirit'],
                resources: ['ancient_metal', 'mysterious_artifact', 'ruin_crystal'],
                weatherModifier: 'sandstorm',
                timeModifier: 'eternal_silence'
            }
        };

        // Merge extended biomes with existing ones
        Object.assign(this.biomeTypes, this.extendedBiomeTypes);

        // Landmark definitions
        this.landmarkTypes = {
            corporate_tower: {
                name: 'Corporate Tower',
                description: 'A towering skyscraper owned by a megacorporation',
                type: 'building',
                size: { width: 3, height: 5 },
                rarity: 'common',
                interactions: ['infiltrate', 'hack', 'negotiate'],
                loot: ['corporate_data', 'power_cell', 'encryption_key']
            },
            underground_bar: {
                name: 'Underground Bar',
                description: 'A seedy bar where information and illicit deals are made',
                type: 'social',
                size: { width: 2, height: 2 },
                rarity: 'common',
                interactions: ['talk', 'buy_info', 'recruit'],
                loot: ['street_rep', 'cheap_drink', 'rumors']
            },
            abandoned_factory: {
                name: 'Abandoned Factory',
                description: 'An old industrial facility left to decay',
                type: 'industrial',
                size: { width: 4, height: 3 },
                rarity: 'uncommon',
                interactions: ['scavenge', 'explore', 'repair'],
                loot: ['scrap_metal', 'old_machinery', 'chemicals']
            },
            data_vault: {
                name: 'Data Vault',
                description: 'A secure facility storing valuable digital information',
                type: 'tech',
                size: { width: 2, height: 2 },
                rarity: 'rare',
                interactions: ['hack', 'infiltrate', 'decrypt'],
                loot: ['data_crystal', 'encryption_key', 'classified_info']
            },
            resistance_hideout: {
                name: 'Resistance Hideout',
                description: 'A secret base for anti-corporate resistance fighters',
                type: 'military',
                size: { width: 3, height: 2 },
                rarity: 'rare',
                interactions: ['join', 'trade', 'get_quest'],
                loot: ['weapons', 'intel', 'supplies']
            }
        };

        // Initialize world
        this.generateWorld();
    }

    createSeededRandom(seed) {
        return function() {
            seed = (seed * 9301 + 49297) % 233280;
            return seed / 233280;
        };
    }

    generateWorld() {
        console.log('Generating procedural world...');
        this.generateBiomes();
        this.generateLandmarks();
        this.generateDynamicEvents();
        console.log('World generation complete!');
    }

    generateBiomes() {
        const biomeGrid = [];

        for (let x = 0; x < this.worldSize.width; x++) {
            biomeGrid[x] = [];
            for (let y = 0; y < this.worldSize.height; y++) {
                biomeGrid[x][y] = this.selectBiomeForPosition(x, y);
            }
        }

        this.biomeGrid = biomeGrid;
    }

    selectBiomeForPosition(x, y) {
        // Use seeded random for consistent generation
        const noiseValue = this.generateNoise(x * 0.1, y * 0.1);

        // Determine biome based on noise and position
        let biomeType = 'neon_city'; // Default

        if (noiseValue < 0.2) {
            biomeType = 'suburban_ruins';
        } else if (noiseValue < 0.4) {
            biomeType = 'industrial_wasteland';
        } else if (noiseValue < 0.6) {
            biomeType = 'underground_network';
        } else if (noiseValue < 0.8) {
            biomeType = 'neon_city';
        } else {
            biomeType = 'corporate_enclave';
        }

        // Add some randomness
        if (this.random() < 0.1) {
            const biomeKeys = Object.keys(this.biomeTypes);
            biomeType = biomeKeys[Math.floor(this.random() * biomeKeys.length)];
        }

        return biomeType;
    }

    generateNoise(x, y) {
        // Simple noise function for procedural generation
        return (Math.sin(x) + Math.sin(y) + Math.sin(x + y)) / 3 + 0.5;
    }

    generateLandmarks() {
        const landmarkCount = Math.floor(this.worldSize.width * this.worldSize.height * 0.05); // 5% of tiles

        for (let i = 0; i < landmarkCount; i++) {
            const x = Math.floor(this.random() * this.worldSize.width);
            const y = Math.floor(this.random() * this.worldSize.height);
            const biomeType = this.biomeGrid[x][y];

            if (this.canPlaceLandmarkAt(x, y)) {
                this.placeLandmark(x, y, biomeType);
            }
        }
    }

    canPlaceLandmarkAt(x, y) {
        // Check if position is already occupied
        const positionKey = `${x},${y}`;
        return !this.landmarks.has(positionKey);
    }

    placeLandmark(x, y, biomeType) {
        const biome = this.biomeTypes[biomeType];
        const availableLandmarks = biome.landmarks;

        if (availableLandmarks.length === 0) return;

        const landmarkType = availableLandmarks[Math.floor(this.random() * availableLandmarks.length)];
        const landmark = this.landmarkTypes[landmarkType];

        if (!landmark) return;

        const landmarkInstance = {
            id: `landmark_${Date.now()}_${Math.floor(this.random() * 1000)}`,
            type: landmarkType,
            name: landmark.name,
            description: landmark.description,
            position: { x, y },
            biome: biomeType,
            size: landmark.size,
            rarity: landmark.rarity,
            interactions: landmark.interactions,
            loot: landmark.loot,
            discovered: false,
            explored: false,
            securityLevel: this.calculateSecurityLevel(landmark.rarity),
            condition: this.calculateCondition(),
            occupants: this.generateOccupants(landmark.type),
            events: []
        };

        const positionKey = `${x},${y}`;
        this.landmarks.set(positionKey, landmarkInstance);

        console.log(`Placed landmark: ${landmark.name} at (${x}, ${y})`);
    }

    calculateSecurityLevel(rarity) {
        switch (rarity) {
            case 'common': return Math.floor(this.random() * 3) + 1; // 1-3
            case 'uncommon': return Math.floor(this.random() * 4) + 3; // 3-6
            case 'rare': return Math.floor(this.random() * 5) + 6; // 6-10
            case 'epic': return Math.floor(this.random() * 6) + 10; // 10-15
            default: return 1;
        }
    }

    calculateCondition() {
        const conditions = ['pristine', 'good', 'worn', 'damaged', 'ruined'];
        const conditionIndex = Math.floor(this.random() * conditions.length);
        return conditions[conditionIndex];
    }

    generateOccupants(landmarkType) {
        const occupantTypes = {
            building: ['guard', 'worker', 'executive'],
            social: ['patron', 'bartender', 'informant'],
            industrial: ['worker', 'supervisor', 'scavenger'],
            tech: ['technician', 'researcher', 'security'],
            military: ['soldier', 'commander', 'technician']
        };

        const occupants = occupantTypes[landmarkType] || ['person'];
        const count = Math.floor(this.random() * 4) + 1; // 1-4 occupants

        const generatedOccupants = [];
        for (let i = 0; i < count; i++) {
            const type = occupants[Math.floor(this.random() * occupants.length)];
            generatedOccupants.push({
                id: `occupant_${Date.now()}_${i}`,
                type: type,
                name: this.generateName(type),
                attitude: this.random() < 0.7 ? 'neutral' : 'hostile',
                skills: this.generateSkills(type)
            });
        }

        return generatedOccupants;
    }

    generateName(type) {
        const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn'];
        const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Garcia', 'Miller', 'Davis', 'Rodriguez'];
        const titles = {
            guard: ['Officer', 'Sergeant', 'Corporal'],
            worker: ['Technician', 'Engineer', 'Operator'],
            executive: ['Director', 'Manager', 'Supervisor'],
            bartender: ['Bartender', 'Server', 'Owner'],
            informant: ['Contact', 'Source', 'Tipster']
        };

        const firstName = firstNames[Math.floor(this.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(this.random() * lastNames.length)];

        if (titles[type]) {
            const title = titles[type][Math.floor(this.random() * titles[type].length)];
            return `${title} ${lastName}`;
        }

        return `${firstName} ${lastName}`;
    }

    generateSkills(type) {
        const skillSets = {
            guard: ['combat', 'surveillance', 'intimidation'],
            worker: ['technical', 'repair', 'maintenance'],
            executive: ['leadership', 'negotiation', 'business'],
            bartender: ['social', 'information', 'mixology'],
            informant: ['stealth', 'information', 'negotiation']
        };

        return skillSets[type] || ['general'];
    }

    generateDynamicEvents() {
        // Generate random events that can occur in the world
        this.dynamicEvents = [
            {
                id: 'corporate_raid',
                name: 'Corporate Security Raid',
                description: 'Corporate security forces are conducting a raid in this area',
                type: 'combat',
                duration: 3600000, // 1 hour
                probability: 0.1,
                effects: { enemySpawnRate: 2.0, lootQuality: 1.5 },
                active: false
            },
            {
                id: 'blackout',
                name: 'City Blackout',
                description: 'Power systems have failed, causing widespread chaos',
                type: 'environmental',
                duration: 1800000, // 30 minutes
                probability: 0.05,
                effects: { visibility: 0.5, security: 0.3, techBonus: 1.2 },
                active: false
            },
            {
                id: 'data_storm',
                name: 'Data Storm',
                description: 'Electromagnetic interference is disrupting electronic devices',
                type: 'tech',
                duration: 900000, // 15 minutes
                probability: 0.15,
                effects: { hackingBonus: 1.5, electronicFailure: 0.2 },
                active: false
            },
            {
                id: 'resistance_uprising',
                name: 'Resistance Uprising',
                description: 'Local resistance fighters are clashing with corporate forces',
                type: 'social',
                duration: 7200000, // 2 hours
                probability: 0.08,
                effects: { reputationBonus: 1.3, missionAvailability: 2.0 },
                active: false
            }
        ];
    }

    // World interaction methods
    getBiomeAt(x, y) {
        if (x < 0 || x >= this.worldSize.width || y < 0 || y >= this.worldSize.height) {
            return null;
        }
        return this.biomeGrid[x][y];
    }

    getLandmarkAt(x, y) {
        const positionKey = `${x},${y}`;
        return this.landmarks.get(positionKey) || null;
    }

    getNearbyLandmarks(x, y, radius = 5) {
        const nearby = [];

        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                const checkX = x + dx;
                const checkY = y + dy;
                const landmark = this.getLandmarkAt(checkX, checkY);

                if (landmark) {
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    nearby.push({ ...landmark, distance: distance });
                }
            }
        }

        return nearby.sort((a, b) => a.distance - b.distance);
    }

    discoverLandmark(x, y) {
        const landmark = this.getLandmarkAt(x, y);
        if (landmark && !landmark.discovered) {
            landmark.discovered = true;
            console.log(`Discovered landmark: ${landmark.name}`);
            return landmark;
        }
        return null;
    }

    exploreLandmark(landmarkId) {
        const landmark = Array.from(this.landmarks.values()).find(l => l.id === landmarkId);
        if (!landmark) return false;

        if (!landmark.discovered) {
            console.log('Cannot explore undiscovered landmark');
            return false;
        }

        landmark.explored = true;

        // Generate exploration results
        const results = {
            loot: this.generateLandmarkLoot(landmark),
            information: this.generateInformation(landmark),
            encounters: this.generateEncounters(landmark)
        };

        console.log(`Explored ${landmark.name}:`, results);
        return results;
    }

    generateLandmarkLoot(landmark) {
        const loot = [];
        const lootCount = Math.floor(this.random() * 3) + 1; // 1-3 items

        for (let i = 0; i < lootCount; i++) {
            if (this.random() < 0.7) { // 70% chance for loot
                const lootItem = landmark.loot[Math.floor(this.random() * landmark.loot.length)];
                loot.push({
                    id: `loot_${Date.now()}_${i}`,
                    type: lootItem,
                    quantity: Math.floor(this.random() * 5) + 1,
                    rarity: this.calculateRarity()
                });
            }
        }

        return loot;
    }

    generateInformation(landmark) {
        const infoTypes = ['rumors', 'maps', 'contacts', 'secrets'];
        const info = [];

        if (this.random() < 0.5) { // 50% chance for information
            const infoType = infoTypes[Math.floor(this.random() * infoTypes.length)];
            info.push({
                type: infoType,
                content: this.generateInfoContent(infoType, landmark),
                value: Math.floor(this.random() * 100) + 50
            });
        }

        return info;
    }

    generateInfoContent(type, landmark) {
        const contents = {
            rumors: [
                `Heard about a hidden cache near ${landmark.name}`,
                `Corporate forces are planning something big`,
                `There's a bounty on a rogue AI in the area`,
                `Underground resistance is growing stronger`
            ],
            maps: [
                `Discovered partial map of the city's underground network`,
                `Found schematics for a nearby facility`,
                `Located coordinates for a valuable resource deposit`,
                `Mapped out patrol routes in this district`
            ],
            contacts: [
                `Made contact with a local information broker`,
                `Found an ally within the corporate structure`,
                `Connected with underground resistance fighters`,
                `Established rapport with local street gangs`
            ],
            secrets: [
                `Learned about a corporate conspiracy`,
                `Discovered plans for a new surveillance system`,
                `Found evidence of illegal experiments`,
                `Unearthed information about a hidden power source`
            ]
        };

        const typeContents = contents[type] || contents.rumors;
        return typeContents[Math.floor(this.random() * typeContents.length)];
    }

    generateEncounters(landmark) {
        const encounters = [];
        const encounterChance = 0.3; // 30% chance

        if (this.random() < encounterChance) {
            const encounterTypes = ['hostile', 'friendly', 'neutral'];
            const encounterType = encounterTypes[Math.floor(this.random() * encounterTypes.length)];

            encounters.push({
                type: encounterType,
                description: this.generateEncounterDescription(encounterType, landmark),
                participants: this.generateEncounterParticipants(encounterType)
            });
        }

        return encounters;
    }

    generateEncounterDescription(type, landmark) {
        const descriptions = {
            hostile: [
                `Encountered hostile forces guarding ${landmark.name}`,
                `Ambushed by corporate security near the landmark`,
                `Ran into a group of dangerous scavengers`,
                `Detected by automated defense systems`
            ],
            friendly: [
                `Met friendly locals who shared information about ${landmark.name}`,
                `Found allies who offered assistance`,
                `Connected with resistance fighters in the area`,
                `Discovered a helpful AI companion`
            ],
            neutral: [
                `Encountered neutral parties observing ${landmark.name}`,
                `Met traders willing to exchange goods`,
                `Found scavengers who avoided confrontation`,
                `Discovered automated systems that ignored your presence`
            ]
        };

        const typeDescriptions = descriptions[type] || descriptions.neutral;
        return typeDescriptions[Math.floor(this.random() * typeDescriptions.length)];
    }

    generateEncounterParticipants(type) {
        const participantCounts = { hostile: 3, friendly: 2, neutral: 1 };
        const count = participantCounts[type] || 1;

        const participants = [];
        for (let i = 0; i < count; i++) {
            participants.push({
                id: `participant_${Date.now()}_${i}`,
                type: type,
                strength: Math.floor(this.random() * 10) + 5
            });
        }

        return participants;
    }

    calculateRarity() {
        const rand = this.random();
        if (rand < 0.6) return 'common';
        if (rand < 0.85) return 'uncommon';
        if (rand < 0.95) return 'rare';
        return 'epic';
    }

    // Dynamic event management
    triggerRandomEvent() {
        const availableEvents = this.dynamicEvents.filter(event => !event.active);
        if (availableEvents.length === 0) return null;

        const event = availableEvents[Math.floor(this.random() * availableEvents.length)];

        if (this.random() < event.probability) {
            event.active = true;
            event.startTime = Date.now();
            event.endTime = Date.now() + event.duration;

            console.log(`Dynamic event triggered: ${event.name}`);
            this.applyEventEffects(event);

            // Auto-end event after duration
            setTimeout(() => {
                this.endEvent(event.id);
            }, event.duration);

            return event;
        }

        return null;
    }

    applyEventEffects(event) {
        // Apply world-wide effects
        Object.keys(event.effects).forEach(effect => {
            console.log(`Applying ${effect}: ${event.effects[effect]}x multiplier`);
        });
    }

    endEvent(eventId) {
        const event = this.dynamicEvents.find(e => e.id === eventId);
        if (event) {
            event.active = false;
            console.log(`Dynamic event ended: ${event.name}`);
        }
    }

    getActiveEvents() {
        return this.dynamicEvents.filter(event => event.active);
    }

    // World statistics and information
    getWorldStats() {
        const stats = {
            totalLandmarks: this.landmarks.size,
            discoveredLandmarks: Array.from(this.landmarks.values()).filter(l => l.discovered).length,
            exploredLandmarks: Array.from(this.landmarks.values()).filter(l => l.explored).length,
            activeEvents: this.getActiveEvents().length,
            biomeDistribution: this.calculateBiomeDistribution(),
            landmarkTypes: this.calculateLandmarkTypeDistribution()
        };

        return stats;
    }

    calculateBiomeDistribution() {
        const distribution = {};

        for (let x = 0; x < this.worldSize.width; x++) {
            for (let y = 0; y < this.worldSize.height; y++) {
                const biome = this.biomeGrid[x][y];
                distribution[biome] = (distribution[biome] || 0) + 1;
            }
        }

        return distribution;
    }

    calculateLandmarkTypeDistribution() {
        const distribution = {};

        this.landmarks.forEach(landmark => {
            distribution[landmark.type] = (distribution[landmark.type] || 0) + 1;
        });

        return distribution;
    }

    // Save/Load functionality
    getSaveData() {
        return {
            seed: this.seed,
            worldSize: this.worldSize,
            biomeGrid: this.biomeGrid,
            landmarks: Array.from(this.landmarks.entries()),
            dynamicEvents: this.dynamicEvents
        };
    }

    loadSaveData(saveData) {
        if (!saveData) return;

        this.seed = saveData.seed || this.seed;
        this.worldSize = saveData.worldSize || this.worldSize;
        this.biomeGrid = saveData.biomeGrid || [];
        this.landmarks = new Map(saveData.landmarks || []);
        this.dynamicEvents = saveData.dynamicEvents || this.dynamicEvents;

        this.random = this.createSeededRandom(this.seed);
    }

    update() {
        // Update enhanced systems
        this.updateTime();
        this.updateWeather();
        this.updateDynamicEvents();

        // Update legacy dynamic events
        this.dynamicEvents.forEach(event => {
            if (event.active && Date.now() > event.endTime) {
                this.endEvent(event.id);
            }
        });

        // Occasionally trigger new events
        if (this.random() < 0.001) { // 0.1% chance per update
            this.triggerRandomEvent();
        }
    }

    // Enhanced Weather System
    updateWeather() {
        if (!this.weatherSystem) return;

        const currentTime = Date.now();
        if (currentTime >= this.weatherSystem.nextWeatherChange) {
            this.changeWeather();
        }
        this.applyWeatherEffects();
    }

    changeWeather() {
        const weatherTypes = Object.keys(this.weatherSystem.weatherPatterns);
        let newWeather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
        this.weatherSystem.currentWeather = newWeather;
        const pattern = this.weatherSystem.weatherPatterns[newWeather];
        this.weatherSystem.nextWeatherChange = Date.now() + pattern.duration;
        console.log(`Weather changed to: ${pattern.name}`);
    }

    applyWeatherEffects() {
        if (!this.weatherSystem) return;
        const weather = this.weatherSystem.weatherPatterns[this.weatherSystem.currentWeather];
        if (this.scene && weather) {
            this.scene.fogDensity = (1.0 - weather.effects.visibility) * 0.01;
        }
    }

    // Enhanced Time System
    updateTime() {
        if (!this.timeSystem) return;

        const gameTimeDelta = 16 * this.timeSystem.timeMultiplier;
        this.timeSystem.currentTime += gameTimeDelta;
        this.timeSystem.currentTime %= this.timeSystem.dayLength;
        this.updateTimeOfDay();
        this.checkTimeBasedEvents();
    }

    updateTimeOfDay() {
        const hours = (this.timeSystem.currentTime / (60 * 60 * 1000)) % 24;
        if (hours >= 6 && hours < 7) this.timeSystem.timeOfDay = 'dawn';
        else if (hours >= 7 && hours < 12) this.timeSystem.timeOfDay = 'morning';
        else if (hours >= 12 && hours < 17) this.timeSystem.timeOfDay = 'afternoon';
        else if (hours >= 17 && hours < 18) this.timeSystem.timeOfDay = 'dusk';
        else if (hours >= 18 && hours < 22) this.timeSystem.timeOfDay = 'evening';
        else this.timeSystem.timeOfDay = 'night';
    }

    checkTimeBasedEvents() {
        const hours = (this.timeSystem.currentTime / (60 * 60 * 1000)) % 24;
        if (hours >= 8 && hours < 9) this.triggerTimeEvent('rush_hour');
        if (hours >= 12 && hours < 13) this.triggerTimeEvent('lunch_hour');
        if (hours >= 22 || hours < 2) this.triggerTimeEvent('nightlife');
    }

    triggerTimeEvent(eventType) {
        console.log(`Time event: ${eventType}`);
    }

    // Enhanced Dynamic Events
    updateDynamicEvents() {
        if (!this.dynamicEvents.eventProbability) return;

        if (Math.random() < this.dynamicEvents.eventProbability) {
            this.generateEnhancedEvent();
        }
    }

    generateEnhancedEvent() {
        const eventTypes = Object.keys(this.dynamicEvents.eventTemplates);
        const eventType = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        const template = this.dynamicEvents.eventTemplates[eventType];

        const event = {
            id: `enhanced_event_${Date.now()}`,
            type: eventType,
            startTime: Date.now(),
            endTime: Date.now() + template.duration,
            description: template.description,
            effects: template.effects
        };

        console.log(`Enhanced event: ${template.description}`);
    }

    // Enhanced City Generation
    generateProceduralCity(cityType, position, size = 10) {
        if (!this.cityGenerator) return null;

        const template = this.cityGenerator.cityTemplates[cityType];
        if (!template) return null;

        const city = {
            id: `city_${Date.now()}`,
            name: this.generateCityName(template),
            type: cityType,
            position: position,
            size: size,
            districts: [],
            population: template.population * (size / 10)
        };

        this.cityGenerator.generatedCities.set(city.id, city);
        return city;
    }

    generateCityName(template) {
        const prefixes = ['Neo', 'Mega', 'Ultra', 'Hyper', 'Super'];
        const suffixes = ['City', 'Metropolis', 'Sprawl', 'Zone', 'District'];
        return prefixes[Math.floor(Math.random() * prefixes.length)] +
               suffixes[Math.floor(Math.random() * suffixes.length)];
    }

    // Get enhanced world information
    getEnhancedWorldInfo() {
        return {
            time: this.getCurrentTimeInfo(),
            weather: this.getCurrentWeather(),
            activeEvents: this.getActiveEvents(),
            worldStats: this.getWorldStats()
        };
    }

    getCurrentTimeInfo() {
        if (!this.timeSystem) return { formatted: '12:00', timeOfDay: 'day' };

        const hours = Math.floor((this.timeSystem.currentTime / (60 * 60 * 1000)) % 24);
        const minutes = Math.floor((this.timeSystem.currentTime / (60 * 1000)) % 60);
        return {
            hours, minutes,
            timeOfDay: this.timeSystem.timeOfDay,
            formatted: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
        };
    }

    getCurrentWeather() {
        if (!this.weatherSystem) return { name: 'Clear', effects: { visibility: 1.0 } };
        return this.weatherSystem.weatherPatterns[this.weatherSystem.currentWeather];
    }
}

export default WorldGeneration;
