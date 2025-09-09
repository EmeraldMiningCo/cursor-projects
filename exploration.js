class Exploration {
    constructor(scene) {
        this.scene = scene;

        // Exploration state
        this.currentArea = null;
        this.explorationTime = 0;
        this.discoveredAreas = new Set();
        this.activeExplorers = new Map();
        this.resourceNodes = new Map();
        this.explorationEvents = [];

        // Player stats
        this.playerLevel = 1;
        this.explorationSkill = 1;
        this.cryptoMiningSkill = 1;
        this.dataHarvestingSkill = 1;

        // Resource types
        this.resourceTypes = {
            crypto_crystals: {
                name: 'Crypto Crystals',
                baseValue: 50,
                rarity: 'common',
                skillRequired: 'cryptoMining',
                harvestTime: 30,
                respawnTime: 300
            },
            data_cache: {
                name: 'Data Cache',
                baseValue: 100,
                rarity: 'uncommon',
                skillRequired: 'dataHarvesting',
                harvestTime: 45,
                respawnTime: 600
            },
            ancient_artifact: {
                name: 'Ancient Artifact',
                baseValue: 500,
                rarity: 'rare',
                skillRequired: 'exploration',
                harvestTime: 120,
                respawnTime: 1800
            }
        };

        // Portal system
        this.portals = new Map();
        this.portalTypes = {
            dimensional_rift: {
                name: 'Dimensional Rift',
                description: 'Unstable portal to unknown realms',
                riskLevel: 'high',
                rewardMultiplier: 2.5,
                requirements: { level: 10 }
            },
            corporate_gateway: {
                name: 'Corporate Gateway',
                description: 'Access to corporate data centers',
                riskLevel: 'medium',
                rewardMultiplier: 1.8,
                requirements: { level: 5 }
            },
            underground_network: {
                name: 'Underground Network',
                description: 'Subterranean hacker hideouts',
                riskLevel: 'low',
                rewardMultiplier: 1.2,
                requirements: { level: 1 }
            }
        };

        // Biomes and areas
        this.biomes = {
            neon_city: {
                name: 'Neon City',
                description: 'Urban sprawl with high-tech opportunities',
                resourceDensity: 1.2,
                dangerLevel: 1.5,
                pointsOfInterest: ['corporate_tower', 'black_market', 'hacker_den', 'data_exchange'],
                environmentalHazards: ['traffic_jams', 'security_drones'],
                weatherPatterns: ['neon_rain', 'electromagnetic_storms']
            },
            digital_wasteland: {
                name: 'Digital Wasteland',
                description: 'Abandoned data centers and ruined infrastructure',
                resourceDensity: 0.8,
                dangerLevel: 2.0,
                pointsOfInterest: ['ruined_server_farm', 'mutant_lair', 'scrap_yard', 'forgotten_archive'],
                environmentalHazards: ['radiation_zones', 'unstable_terrain'],
                weatherPatterns: ['digital_sandstorms', 'data_corruption']
            },
            cyber_jungle: {
                name: 'Cyber Jungle',
                description: 'Overgrown areas with mutated wildlife and hidden tech',
                resourceDensity: 1.5,
                dangerLevel: 1.8,
                pointsOfInterest: ['ancient_ruins', 'bio_lab', 'tech_cache', 'hidden_bunker'],
                environmentalHazards: ['mutant_creatures', 'toxic_fog'],
                weatherPatterns: ['acid_rain', 'bio_hazards']
            },
            quantum_void: {
                name: 'Quantum Void',
                description: 'Reality-bending areas with impossible physics',
                resourceDensity: 2.0,
                dangerLevel: 3.0,
                pointsOfInterest: ['quantum_anomaly', 'dimensional_tear', 'void_creature_nest', 'reality_fracture'],
                environmentalHazards: ['reality_shifts', 'temporal_anomalies'],
                weatherPatterns: ['quantum_fluctuations', 'dimensional_storms']
            },
            underwater_network: {
                name: 'Underwater Network',
                description: 'Submerged data centers and aquatic infrastructure',
                resourceDensity: 1.3,
                dangerLevel: 2.2,
                pointsOfInterest: ['submerged_server', 'coral_reef_data', 'abandoned_submarine', 'pressure_dome'],
                environmentalHazards: ['pressure_changes', 'marine_life'],
                weatherPatterns: ['tidal_waves', 'electrical_storms']
            },
            orbital_station: {
                name: 'Orbital Station',
                description: 'Space-based facilities with zero-gravity environments',
                resourceDensity: 1.8,
                dangerLevel: 2.5,
                pointsOfInterest: ['satellite_array', 'orbital_lab', 'zero_g_facility', 'communications_hub'],
                environmentalHazards: ['zero_gravity', 'radiation_exposure'],
                weatherPatterns: ['solar_flares', 'orbital_debris']
            }
        };

        // Initialize exploration areas
        this.initializeExplorationAreas();

        console.log('Enhanced Exploration System initialized');
    }

    initializeExplorationAreas() {
        // Generate initial exploration areas
        this.explorationAreas = new Map();

        Object.keys(this.biomes).forEach(biomeKey => {
            const biome = this.biomes[biomeKey];
            // Generate 5 sectors per biome for more exploration depth
            for (let i = 1; i <= 5; i++) {
                const areaId = `${biomeKey}_${i}`;
                const area = {
                    id: areaId,
                    biome: biomeKey,
                    name: `${biome.name} Sector ${i}`,
                    description: biome.description,
                    discovered: i === 1, // First sector of each biome is discovered
                    resourceDensity: biome.resourceDensity,
                    dangerLevel: biome.dangerLevel,
                    exploredPercentage: i === 1 ? 25 : 0,
                    lastVisited: null,
                    resourceNodes: this.generateResourceNodes(biome, i),
                    events: [],
                    pointsOfInterest: this.generatePointsOfInterest(biome, i),
                    environmentalConditions: this.generateEnvironmentalConditions(biome),
                    size: this.calculateAreaSize(i),
                    difficulty: this.calculateAreaDifficulty(biome, i)
                };

                this.explorationAreas.set(areaId, area);

                if (i === 1) {
                    this.discoveredAreas.add(areaId);
                }
            }
        });

        console.log(`Generated ${this.explorationAreas.size} exploration areas across ${Object.keys(this.biomes).length} biomes`);
    }

    generateResourceNodes(biome, sectorNumber) {
        const nodes = [];
        const nodeCount = Math.floor(Math.random() * 3) + 2; // 2-4 nodes per area

        for (let i = 0; i < nodeCount; i++) {
            const resourceType = this.selectRandomResource(biome.dangerLevel);
            nodes.push({
                id: `node_${sectorNumber}_${i}`,
                type: resourceType,
                amount: this.calculateResourceAmount(resourceType, biome.resourceDensity),
                position: {
                    x: Math.random() * 100,
                    y: Math.random() * 100
                },
                harvested: false,
                lastHarvest: null,
                quality: this.calculateResourceQuality()
            });
        }

        return nodes;
    }

    generatePointsOfInterest(biome, sectorNumber) {
        const pois = [];
        const poiCount = Math.floor(Math.random() * 2) + 1; // 1-2 POIs per area

        for (let i = 0; i < poiCount; i++) {
            const poiType = biome.pointsOfInterest[Math.floor(Math.random() * biome.pointsOfInterest.length)];
            pois.push({
                id: `poi_${sectorNumber}_${i}`,
                type: poiType,
                name: this.formatPOIName(poiType),
                description: this.generatePOIDescription(poiType),
                position: {
                    x: Math.random() * 100,
                    y: Math.random() * 100
                },
                discovered: false,
                explored: false,
                rewards: this.generatePOIRewards(poiType, biome.dangerLevel)
            });
        }

        return pois;
    }

    formatPOIName(poiType) {
        return poiType.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    }

    generatePOIDescription(poiType) {
        const descriptions = {
            corporate_tower: 'A towering skyscraper filled with corporate secrets and valuable data',
            black_market: 'An underground network of illicit traders dealing in rare technologies',
            hacker_den: 'A hidden lair where elite hackers gather and share forbidden knowledge',
            ruined_server_farm: 'Abandoned data servers that might still contain valuable information',
            mutant_lair: 'A den inhabited by mutated creatures adapted to digital radiation',
            ancient_ruins: 'Remnants of a pre-digital civilization with mysterious artifacts',
            quantum_anomaly: 'A tear in reality where the laws of physics break down'
        };

        return descriptions[poiType] || `An interesting ${this.formatPOIName(poiType)}`;
    }

    generatePOIRewards(poiType, dangerLevel) {
        const baseReward = Math.floor(Math.random() * 100) + 50;
        const multiplier = dangerLevel * 0.5;

        return {
            experience: Math.floor(baseReward * multiplier),
            crypto: Math.floor(baseReward * multiplier * 2),
            items: Math.random() > 0.6 ? [this.generateRandomItem()] : [],
            reputation: poiType.includes('corporate') ? 'corporate' : 'underground'
        };
    }

    generateEnvironmentalConditions(biome) {
        const currentWeather = biome.weatherPatterns[Math.floor(Math.random() * biome.weatherPatterns.length)];
        const currentHazard = biome.environmentalHazards[Math.floor(Math.random() * biome.environmentalHazards.length)];

        return {
            weather: currentWeather,
            hazard: currentHazard,
            weatherEffect: this.getWeatherEffect(currentWeather),
            hazardEffect: this.getHazardEffect(currentHazard)
        };
    }

    getWeatherEffect(weather) {
        const effects = {
            neon_rain: { explorationSpeed: 0.8, resourceQuality: 1.1 },
            electromagnetic_storms: { explorationSpeed: 0.7, dangerLevel: 1.2 },
            digital_sandstorms: { visibility: 0.6, explorationSpeed: 0.9 },
            acid_rain: { hazardDamage: 5, resourceQuality: 0.9 },
            quantum_fluctuations: { randomEvents: 1.5, resourceQuality: 1.3 },
            solar_flares: { equipmentDamage: 0.1, explorationSpeed: 1.2 }
        };

        return effects[weather] || {};
    }

    getHazardEffect(hazard) {
        const effects = {
            traffic_jams: { explorationSpeed: 0.7, encounterRate: 0.8 },
            security_drones: { encounterRate: 1.3, dangerLevel: 1.1 },
            radiation_zones: { healthDrain: 2, resourceQuality: 0.8 },
            mutant_creatures: { encounterRate: 1.4, dangerLevel: 1.2 },
            reality_shifts: { randomTeleport: 0.05, sanityDrain: 1 },
            zero_gravity: { explorationSpeed: 0.5, equipmentDamage: 0.2 }
        };

        return effects[hazard] || {};
    }

    calculateAreaSize(sectorNumber) {
        // Later sectors in a biome are generally larger
        return 1000 + (sectorNumber * 200) + Math.floor(Math.random() * 300);
    }

    calculateAreaDifficulty(biome, sectorNumber) {
        // Difficulty increases with sector number and biome danger
        return biome.dangerLevel * (1 + sectorNumber * 0.1);
    }

    // Resource discovery and harvesting
    discoverResources(areaId, duration = 60) {
        const area = this.explorationAreas.get(areaId);
        if (!area || !area.discovered) {
            return { success: false, message: 'Area not discovered or invalid' };
        }

        const skillMultiplier = this.getSkillMultiplier();
        const resourceCount = Math.floor(duration / 30 * area.resourceDensity * skillMultiplier);
        const discoveredResources = [];

        for (let i = 0; i < resourceCount; i++) {
            const resourceType = this.selectRandomResource(area.dangerLevel);
            if (resourceType) {
                discoveredResources.push({
                    type: resourceType,
                    amount: this.calculateResourceAmount(resourceType, area.resourceDensity),
                    quality: this.calculateResourceQuality()
                });
            }
        }

        // Update area exploration
        area.exploredPercentage = Math.min(100, area.exploredPercentage + (duration / 10));
        area.lastVisited = Date.now();

        return {
            success: true,
            resources: discoveredResources,
            areaProgress: area.exploredPercentage,
            events: this.generateRandomEvents(duration, area)
        };
    }

    selectRandomResource(dangerLevel) {
        const resources = Object.keys(this.resourceTypes);
        const weights = resources.map(resource => {
            const type = this.resourceTypes[resource];
            let weight = 1;

            switch (type.rarity) {
                case 'common': weight = 50; break;
                case 'uncommon': weight = 25; break;
                case 'rare': weight = 10; break;
            }

            // Adjust based on danger level (higher danger = rarer resources)
            weight *= (dangerLevel / 1.5);
            return weight;
        });

        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        let random = Math.random() * totalWeight;

        for (let i = 0; i < resources.length; i++) {
            random -= weights[i];
            if (random <= 0) {
                return resources[i];
            }
        }

        return resources[0];
    }

    calculateResourceAmount(resourceType, density) {
        const baseAmount = Math.floor(Math.random() * 5) + 1;
        const densityMultiplier = density;
        const skillMultiplier = this.getSkillMultiplierForResource(resourceType);

        return Math.floor(baseAmount * densityMultiplier * skillMultiplier);
    }

    calculateResourceQuality() {
        const baseQuality = Math.random();
        const skillBonus = this.explorationSkill * 0.1;
        return Math.min(1.0, baseQuality + skillBonus);
    }

    getSkillMultiplier() {
        return 1 + (this.explorationSkill * 0.1) + (this.cryptoMiningSkill * 0.05) + (this.dataHarvestingSkill * 0.05);
    }

    getSkillMultiplierForResource(resourceType) {
        const resource = this.resourceTypes[resourceType];
        if (!resource) return 1;

        const skillName = resource.skillRequired;
        const skillLevel = this[skillName + 'Skill'] || 1;

        return 1 + (skillLevel * 0.15);
    }

    // Enhanced random events system
    generateRandomEvents(duration, area) {
        const events = [];
        const eventCount = Math.floor(duration / 60); // One potential event per minute

        for (let i = 0; i < eventCount; i++) {
            if (Math.random() < 0.4) { // 40% chance for an event
                const event = this.selectWeightedRandomEvent(area);
                if (event) {
                    events.push({
                        id: `event_${Date.now()}_${i}`,
                        type: event.type,
                        name: event.name,
                        description: event.description,
                        timestamp: Date.now() + (i * 1000),
                        effects: event.effects,
                        choices: event.choices,
                        duration: event.duration || 0,
                        area: area.id
                    });
                }
            }
        }

        return events;
    }

    selectWeightedRandomEvent(area) {
        const events = this.getAvailableEventsForArea(area);
        if (events.length === 0) return null;

        const totalWeight = events.reduce((sum, event) => sum + event.weight, 0);
        let random = Math.random() * totalWeight;

        for (const event of events) {
            random -= event.weight;
            if (random <= 0) {
                return event;
            }
        }

        return events[0];
    }

    getAvailableEventsForArea(area) {
        const biome = this.biomes[area.biome];
        const baseEvents = [
            {
                type: 'resource_bonanza',
                name: 'Resource Bonanza',
                description: 'You stumble upon a rich vein of resources!',
                weight: 15,
                effects: { resourceMultiplier: 2.0, duration: 300 },
                choices: [
                    { text: 'Harvest quickly', effect: 'resources', value: 1.5 },
                    { text: 'Harvest carefully', effect: 'quality', value: 1.2 },
                    { text: 'Leave it for later', effect: 'none' }
                ]
            },
            {
                type: 'hostile_encounter',
                name: 'Hostile Encounter',
                description: 'Dangerous entities have noticed your presence!',
                weight: 20,
                effects: { combatChance: 0.8, dangerLevel: 1.3 },
                choices: [
                    { text: 'Fight', effect: 'combat', value: 'aggressive' },
                    { text: 'Hide', effect: 'stealth', value: 'defensive' },
                    { text: 'Run', effect: 'escape', value: 'retreat' }
                ]
            },
            {
                type: 'environmental_hazard',
                name: 'Environmental Hazard',
                description: 'The environment becomes unstable and dangerous!',
                weight: 12,
                effects: { damageOverTime: 3, explorationSpeed: 0.7 },
                choices: [
                    { text: 'Take cover', effect: 'damage', value: -5 },
                    { text: 'Press on', effect: 'damage', value: -10 },
                    { text: 'Use protective gear', effect: 'damage', value: -2 }
                ]
            },
            {
                type: 'lucky_find',
                name: 'Lucky Find',
                description: 'You discover something valuable by pure chance!',
                weight: 10,
                effects: { itemDrop: true, experience: 50 },
                choices: [
                    { text: 'Examine closely', effect: 'item', value: 'rare' },
                    { text: 'Quick inspection', effect: 'item', value: 'common' },
                    { text: 'Ignore it', effect: 'none' }
                ]
            },
            {
                type: 'skill_boost',
                name: 'Skill Insight',
                description: 'The environment provides insight into your skills!',
                weight: 8,
                effects: { skillBoost: 1.2, duration: 600 },
                choices: [
                    { text: 'Focus on exploration', effect: 'skill', value: 'exploration' },
                    { text: 'Focus on mining', effect: 'skill', value: 'cryptoMining' },
                    { text: 'Focus on data', effect: 'skill', value: 'dataHarvesting' }
                ]
            },
            {
                type: 'mysterious_signal',
                name: 'Mysterious Signal',
                description: 'You detect an unusual signal coming from nearby!',
                weight: 6,
                effects: { signalStrength: Math.random() },
                choices: [
                    { text: 'Investigate', effect: 'discovery', value: 'poi' },
                    { text: 'Trace the source', effect: 'discovery', value: 'hidden_node' },
                    { text: 'Ignore it', effect: 'none' }
                ]
            },
            {
                type: 'temporal_anomaly',
                name: 'Temporal Anomaly',
                description: 'Time seems to behave strangely in this area!',
                weight: 4,
                effects: { timeMultiplier: Math.random() > 0.5 ? 1.5 : 0.5 },
                choices: [
                    { text: 'Ride it out', effect: 'time', value: 'accept' },
                    { text: 'Fight the anomaly', effect: 'time', value: 'resist' },
                    { text: 'Use it to your advantage', effect: 'time', value: 'exploit' }
                ]
            },
            {
                type: 'network_glitch',
                name: 'Network Glitch',
                description: 'The local network experiences a temporary malfunction!',
                weight: 7,
                effects: { systemInstability: true, duration: 120 },
                choices: [
                    { text: 'Try to fix it', effect: 'stability', value: 'repair' },
                    { text: 'Exploit the glitch', effect: 'resources', value: 1.3 },
                    { text: 'Wait it out', effect: 'none' }
                ]
            }
        ];

        // Add biome-specific events
        const biomeSpecificEvents = this.getBiomeSpecificEvents(biome, area);

        return [...baseEvents, ...biomeSpecificEvents];
    }

    getBiomeSpecificEvents(biome, area) {
        const biomeKey = area.biome; // Get the biome key from the area
        const biomeEvents = {
            neon_city: [
                {
                    type: 'corporate_patrol',
                    name: 'Corporate Patrol',
                    description: 'Corporate security forces are scanning the area!',
                    weight: 12,
                    effects: { detectionRisk: 0.7 },
                    choices: [
                        { text: 'Hack their systems', effect: 'stealth', value: 'hack' },
                        { text: 'Bribe them', effect: 'resources', value: -20 },
                        { text: 'Evade detection', effect: 'stealth', value: 'evade' }
                    ]
                },
                {
                    type: 'black_market_deal',
                    name: 'Black Market Deal',
                    description: 'Local traders offer you a suspicious deal!',
                    weight: 9,
                    effects: { reputation: 'underground' },
                    choices: [
                        { text: 'Accept the deal', effect: 'item', value: 'random' },
                        { text: 'Negotiate better terms', effect: 'item', value: 'better' },
                        { text: 'Decline politely', effect: 'reputation', value: 5 }
                    ]
                }
            ],
            digital_wasteland: [
                {
                    type: 'radiation_burst',
                    name: 'Radiation Burst',
                    description: 'A sudden burst of digital radiation sweeps through!',
                    weight: 14,
                    effects: { radiationDamage: 8, duration: 60 },
                    choices: [
                        { text: 'Shield yourself', effect: 'damage', value: -4 },
                        { text: 'Find shelter', effect: 'damage', value: -2 },
                        { text: 'Push through', effect: 'damage', value: -8 }
                    ]
                },
                {
                    type: 'mutant_ambush',
                    name: 'Mutant Ambush',
                    description: 'Mutated creatures launch a surprise attack!',
                    weight: 16,
                    effects: { combatChance: 1.0, dangerLevel: 1.5 },
                    choices: [
                        { text: 'Stand and fight', effect: 'combat', value: 'defend' },
                        { text: 'Use terrain', effect: 'combat', value: 'tactical' },
                        { text: 'Flee immediately', effect: 'escape', value: 'panic' }
                    ]
                }
            ],
            quantum_void: [
                {
                    type: 'reality_shift',
                    name: 'Reality Shift',
                    description: 'The fabric of reality begins to unravel!',
                    weight: 18,
                    effects: { realityInstability: true, duration: 180 },
                    choices: [
                        { text: 'Anchor yourself', effect: 'stability', value: 'ground' },
                        { text: 'Ride the wave', effect: 'experience', value: 100 },
                        { text: 'Resist the change', effect: 'damage', value: -15 }
                    ]
                },
                {
                    type: 'quantum_echo',
                    name: 'Quantum Echo',
                    description: 'You hear echoes of alternate possibilities!',
                    weight: 11,
                    effects: { foresight: true, duration: 300 },
                    choices: [
                        { text: 'Listen carefully', effect: 'foresight', value: 'events' },
                        { text: 'Ignore the voices', effect: 'sanity', value: -2 },
                        { text: 'Try to communicate', effect: 'unknown', value: 'contact' }
                    ]
                }
            ]
        };

        return biomeEvents[biomeKey] || [];
    }

    // Process event choice
    processEventChoice(eventId, choiceIndex) {
        const event = this.explorationEvents.find(e => e.id === eventId);
        if (!event || !event.choices || !event.choices[choiceIndex]) {
            return { success: false, message: 'Invalid event or choice' };
        }

        const choice = event.choices[choiceIndex];
        const result = this.executeEventChoice(event, choice);

        // Mark event as resolved
        event.resolved = true;
        event.chosenChoice = choice;
        event.result = result;

        return result;
    }

    executeEventChoice(event, choice) {
        const results = {
            resources: { crypto: 0, items: [], message: 'You gained additional resources!' },
            combat: { initiated: true, strategy: choice.value, message: 'Combat initiated!' },
            stealth: { success: Math.random() > 0.5, message: 'Attempting stealth maneuver...' },
            damage: { damage: choice.value, message: `You take ${Math.abs(choice.value)} damage!` },
            item: { item: this.generateRandomItem(), quality: choice.value, message: 'You found an item!' },
            skill: { skill: choice.value, boost: 1.1, duration: 300, message: 'Skill temporarily boosted!' },
            discovery: { type: choice.value, message: 'You made a discovery!' },
            time: { multiplier: choice.value === 'exploit' ? 1.3 : 1.0, message: 'Time effects applied!' },
            stability: { stabilized: true, message: 'Stability restored!' },
            reputation: { faction: event.effects.reputation, amount: choice.value, message: 'Reputation changed!' },
            none: { message: 'You chose to do nothing.' }
        };

        return results[choice.effect] || { message: 'Unknown effect occurred.' };
    }

    // Enhanced portal system
    createPortal(areaId, portalType) {
        const portalConfig = this.portalTypes[portalType];
        if (!portalConfig) {
            return { success: false, message: 'Invalid portal type' };
        }

        if (this.playerLevel < portalConfig.requirements.level) {
            return { success: false, message: `Level ${portalConfig.requirements.level} required` };
        }

        const portalId = `portal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const portal = {
            id: portalId,
            type: portalType,
            areaId: areaId,
            created: Date.now(),
            stability: Math.random(),
            destination: this.generatePortalDestination(portalType),
            config: portalConfig
        };

        this.portals.set(portalId, portal);
        return { success: true, portal: portal };
    }

    generatePortalDestination(portalType) {
        const destinations = {
            dimensional_rift: ['neon_city_2', 'digital_wasteland_1'],
            corporate_gateway: ['neon_city_2', 'neon_city_3'],
            underground_network: ['digital_wasteland_1', 'digital_wasteland_2']
        };

        const possibleDestinations = destinations[portalType] || ['neon_city_1'];
        return possibleDestinations[Math.floor(Math.random() * possibleDestinations.length)];
    }

    portalDive(portalId) {
        const portal = this.portals.get(portalId);
        if (!portal) {
            return { success: false, message: 'Portal not found' };
        }

        // Calculate success chance based on stability and player skills
        const successChance = portal.stability * (1 + this.explorationSkill * 0.05);
        const roll = Math.random();

        if (roll > successChance) {
            // Portal dive failed
            const damage = Math.floor(Math.random() * 50) + 10;
            return {
                success: false,
                message: 'Portal dive failed! You take damage from dimensional instability',
                damage: damage,
                portalDestroyed: true
            };
        }

        // Successful dive
        const rewards = this.generatePortalRewards(portal);
        const destination = this.explorationAreas.get(portal.destination);

        if (destination) {
            destination.discovered = true;
            this.discoveredAreas.add(portal.destination);
        }

        // Remove portal after use
        this.portals.delete(portalId);

        return {
            success: true,
            destination: portal.destination,
            rewards: rewards,
            message: `Successfully traversed ${portal.config.name} to ${destination ? destination.name : 'unknown area'}`
        };
    }

    generatePortalRewards(portal) {
        const multiplier = portal.config.rewardMultiplier;
        const baseRewards = Math.floor(Math.random() * 200) + 50;
        const experience = Math.floor(baseRewards * 0.5);

        return {
            crypto: Math.floor(baseRewards * multiplier),
            experience: Math.floor(experience * multiplier),
            items: Math.random() > 0.7 ? [this.generateRandomItem()] : []
        };
    }

    generateRandomItem() {
        const items = ['encryption_key', 'data_chip', 'cybernetic_implant'];
        return items[Math.floor(Math.random() * items.length)];
    }

    levelTier(level) {
        if (level < 5) return 'Novice Explorer';
        if (level < 10) return 'Apprentice Explorer';
        if (level < 15) return 'Journeyman Explorer';
        if (level < 20) return 'Adept Explorer';
        if (level < 25) return 'Master Explorer';
        if (level < 30) return 'Grandmaster Explorer';
        return 'Legendary Explorer';
    }

    // Enhanced exploration of new areas
    exploreNewArea(areaId, intensity = 'normal') {
        const area = this.explorationAreas.get(areaId);
        if (!area) {
            return { success: false, message: 'Area not found' };
        }

        const intensityMultipliers = {
            casual: 0.5,
            normal: 1.0,
            intensive: 1.5,
            extreme: 2.0
        };

        const multiplier = intensityMultipliers[intensity] || 1.0;
        const baseDuration = 60; // 1 minute base
        const duration = baseDuration * multiplier;

        // Calculate exploration results
        const resources = this.discoverResources(areaId, duration);
        const events = this.generateRandomEvents(duration, area);
        const experience = Math.floor(duration * multiplier * (1 + this.explorationSkill * 0.1));

        // Update area
        area.exploredPercentage = Math.min(100, area.exploredPercentage + (duration / 20));
        area.lastVisited = Date.now();

        // Check for new discoveries
        const newDiscoveries = this.checkForDiscoveries(area);

        return {
            success: true,
            area: area.name,
            duration: duration,
            resources: resources,
            events: events,
            experience: experience,
            discoveries: newDiscoveries,
            areaProgress: area.exploredPercentage
        };
    }

    checkForDiscoveries(area) {
        const discoveries = [];

        // Check for new area discoveries
        if (Math.random() < 0.1 && area.exploredPercentage > 50) { // 10% chance when explored enough
            const adjacentAreas = this.findAdjacentAreas(area.id);
            adjacentAreas.forEach(adjAreaId => {
                if (!this.discoveredAreas.has(adjAreaId)) {
                    this.discoveredAreas.add(adjAreaId);
                    const adjArea = this.explorationAreas.get(adjAreaId);
                    discoveries.push({
                        type: 'new_area',
                        areaId: adjAreaId,
                        name: adjArea.name,
                        description: `Discovered adjacent area: ${adjArea.name}`
                    });
                }
            });
        }

        // Check for resource node discoveries
        if (Math.random() < 0.15) {
            const resourceType = this.selectRandomResource(area.dangerLevel);
            discoveries.push({
                type: 'resource_node',
                resource: resourceType,
                description: `Found a ${this.resourceTypes[resourceType].name} deposit`
            });
        }

        return discoveries;
    }

    findAdjacentAreas(areaId) {
        const [biome, sector] = areaId.split('_');
        const sectorNum = parseInt(sector);
        const adjacentAreas = [];

        // Find adjacent sectors in same biome
        if (sectorNum > 1) {
            adjacentAreas.push(`${biome}_${sectorNum - 1}`);
        }
        if (sectorNum < 3) {
            adjacentAreas.push(`${biome}_${sectorNum + 1}`);
        }

        return adjacentAreas;
    }

    // Skill progression
    gainExplorationExperience(amount) {
        const oldTier = this.levelTier(this.playerLevel);
        this.explorationSkill += amount * 0.1;

        // Check for level up
        const newLevel = Math.floor(this.explorationSkill / 10) + 1;
        if (newLevel > this.playerLevel) {
            this.playerLevel = newLevel;
            const newTier = this.levelTier(this.playerLevel);
            return {
                levelUp: true,
                newLevel: newLevel,
                newTier: newTier,
                message: `Exploration level up! Now level ${newLevel} (${newTier})`
            };
        }

        return { levelUp: false };
    }

    // Risk/Reward mechanics
    calculateRiskRewardRatio(areaId, intensity = 'normal', duration = 60) {
        const area = this.explorationAreas.get(areaId);
        if (!area) return null;

        const intensityMultipliers = {
            casual: { risk: 0.3, reward: 0.7 },
            normal: { risk: 1.0, reward: 1.0 },
            intensive: { risk: 1.5, reward: 1.4 },
            extreme: { risk: 2.2, reward: 2.0 }
        };

        const multipliers = intensityMultipliers[intensity] || intensityMultipliers.normal;

        // Base risk factors
        const dangerRisk = area.dangerLevel * multipliers.risk;
        const durationRisk = Math.min(duration / 60, 5) * 0.2; // Risk increases with time
        const skillRisk = Math.max(0, (area.difficulty - this.explorationSkill * 0.1) * 0.3);

        // Environmental risk modifiers
        const weatherRisk = this.getWeatherRisk(area.environmentalConditions.weather);
        const hazardRisk = this.getHazardRisk(area.environmentalConditions.hazard);

        // Calculate total risk
        const totalRisk = dangerRisk + durationRisk + skillRisk + weatherRisk + hazardRisk;

        // Calculate reward potential
        const baseReward = this.calculateBaseReward(area, duration);
        const riskMultiplier = 1 + (totalRisk * 0.3); // Higher risk = higher potential reward
        const skillBonus = this.getSkillRewardBonus(area);

        const totalReward = baseReward * riskMultiplier * skillBonus * multipliers.reward;

        // Calculate success probability
        const successProbability = this.calculateSuccessProbability(totalRisk, area);

        return {
            totalRisk: totalRisk,
            totalReward: totalReward,
            successProbability: successProbability,
            riskFactors: {
                danger: dangerRisk,
                duration: durationRisk,
                skill: skillRisk,
                weather: weatherRisk,
                hazard: hazardRisk
            },
            rewardBreakdown: {
                base: baseReward,
                riskMultiplier: riskMultiplier,
                skillBonus: skillBonus,
                intensityMultiplier: multipliers.reward
            }
        };
    }

    getWeatherRisk(weather) {
        const weatherRisks = {
            neon_rain: 0.1,
            electromagnetic_storms: 0.3,
            digital_sandstorms: 0.2,
            acid_rain: 0.4,
            quantum_fluctuations: 0.5,
            solar_flares: 0.3
        };

        return weatherRisks[weather] || 0;
    }

    getHazardRisk(hazard) {
        const hazardRisks = {
            traffic_jams: 0.1,
            security_drones: 0.4,
            radiation_zones: 0.5,
            mutant_creatures: 0.6,
            reality_shifts: 0.7,
            zero_gravity: 0.3
        };

        return hazardRisks[hazard] || 0;
    }

    calculateBaseReward(area, duration) {
        const resourceValue = area.resourceDensity * duration * 10;
        const explorationValue = area.size * 0.01;
        const dangerBonus = area.dangerLevel * 15;

        return resourceValue + explorationValue + dangerBonus;
    }

    getSkillRewardBonus(area) {
        const explorationBonus = 1 + (this.explorationSkill * 0.05);
        const miningBonus = 1 + (this.cryptoMiningSkill * 0.03);
        const harvestingBonus = 1 + (this.dataHarvestingSkill * 0.03);

        // Bonus for exploring high-difficulty areas
        const difficultyBonus = Math.max(1, area.difficulty * 0.1);

        return explorationBonus * miningBonus * harvestingBonus * difficultyBonus;
    }

    calculateSuccessProbability(totalRisk, area) {
        // Base success chance
        let successChance = 0.8;

        // Risk reduces success chance
        successChance -= totalRisk * 0.1;

        // Skills improve success chance
        const skillBonus = (this.explorationSkill + this.cryptoMiningSkill + this.dataHarvestingSkill) * 0.02;
        successChance += skillBonus;

        // Level affects success chance
        const levelBonus = this.playerLevel * 0.01;
        successChance += levelBonus;

        // Clamp between 0.1 and 0.95
        return Math.max(0.1, Math.min(0.95, successChance));
    }

    // Apply risk/reward outcomes
    applyExplorationOutcome(areaId, intensity, duration) {
        const riskReward = this.calculateRiskRewardRatio(areaId, intensity, duration);
        if (!riskReward) return null;

        const roll = Math.random();
        const success = roll <= riskReward.successProbability;

        let outcome = {
            success: success,
            areaId: areaId,
            riskReward: riskReward,
            roll: roll,
            intensity: intensity,
            duration: duration
        };

        if (success) {
            // Successful exploration
            const rewardMultiplier = 1 + (Math.random() * 0.2); // ±10% variance
            const actualReward = riskReward.totalReward * rewardMultiplier;

            outcome.rewards = {
                crypto: Math.floor(actualReward * 0.6),
                experience: Math.floor(actualReward * 0.3),
                items: Math.random() > 0.7 ? [this.generateRandomItem()] : []
            };

            outcome.message = `Exploration successful! You gained ${outcome.rewards.crypto} crypto and ${outcome.rewards.experience} experience.`;

            // Apply rewards
            this.gainExplorationExperience(outcome.rewards.experience);

        } else {
            // Failed exploration
            const failureSeverity = this.calculateFailureSeverity(riskReward.totalRisk);

            outcome.failure = {
                severity: failureSeverity,
                damage: Math.floor(failureSeverity * 10),
                resourceLoss: Math.floor(riskReward.totalReward * failureSeverity * 0.2),
                message: this.generateFailureMessage(failureSeverity)
            };

            outcome.message = outcome.failure.message;
        }

        return outcome;
    }

    calculateFailureSeverity(totalRisk) {
        if (totalRisk < 1.0) return 0.3; // Minor failure
        if (totalRisk < 2.0) return 0.6; // Moderate failure
        if (totalRisk < 3.0) return 0.8; // Major failure
        return 1.0; // Critical failure
    }

    generateFailureMessage(severity) {
        const messages = {
            0.3: 'You encountered some difficulties but made it back safely.',
            0.6: 'The exploration was challenging and you took some damage.',
            0.8: 'The area proved too dangerous. You barely escaped!',
            1.0: 'Disaster! The exploration went horribly wrong!'
        };

        return messages[severity] || 'Something went wrong during exploration.';
    }

    // Exploration difficulty recommendations
    getRecommendedDifficulty(areaId) {
        const area = this.explorationAreas.get(areaId);
        if (!area) return null;

        const playerCapability = this.explorationSkill + this.cryptoMiningSkill + this.dataHarvestingSkill;
        const areaDifficulty = area.difficulty;

        if (playerCapability * 1.5 < areaDifficulty) {
            return 'casual';
        } else if (playerCapability < areaDifficulty) {
            return 'normal';
        } else if (playerCapability * 1.2 < areaDifficulty) {
            return 'intensive';
        } else {
            return 'extreme';
        }
    }

    // Risk assessment for areas
    getAreaRiskAssessment(areaId) {
        const area = this.explorationAreas.get(areaId);
        if (!area) return null;

        const riskFactors = {
            dangerLevel: area.dangerLevel,
            exploredPercentage: area.exploredPercentage,
            environmentalHazards: this.getHazardRisk(area.environmentalConditions.hazard),
            weatherConditions: this.getWeatherRisk(area.environmentalConditions.weather),
            playerSkill: this.explorationSkill
        };

        const overallRisk = this.calculateOverallRisk(riskFactors);
        const riskLevel = this.getRiskLevel(overallRisk);

        return {
            overallRisk: overallRisk,
            riskLevel: riskLevel,
            riskFactors: riskFactors,
            recommendations: this.getRiskRecommendations(riskLevel, area)
        };
    }

    calculateOverallRisk(factors) {
        let risk = factors.dangerLevel * 0.4;
        risk += factors.environmentalHazards * 0.3;
        risk += factors.weatherConditions * 0.2;
        risk += Math.max(0, (factors.dangerLevel * 0.1) - (factors.playerSkill * 0.05)) * 0.1;

        // Unexplored areas are riskier
        if (factors.exploredPercentage < 25) {
            risk *= 1.3;
        }

        return risk;
    }

    getRiskLevel(overallRisk) {
        if (overallRisk < 0.5) return 'Low';
        if (overallRisk < 1.0) return 'Moderate';
        if (overallRisk < 1.5) return 'High';
        if (overallRisk < 2.0) return 'Very High';
        return 'Extreme';
    }

    getRiskRecommendations(riskLevel, area) {
        const recommendations = {
            Low: {
                suggestedIntensity: 'extreme',
                precautions: ['Minimal preparation needed'],
                expectedOutcome: 'Very likely success with good rewards'
            },
            Moderate: {
                suggestedIntensity: 'intensive',
                precautions: ['Basic preparation recommended'],
                expectedOutcome: 'Good chance of success with moderate rewards'
            },
            High: {
                suggestedIntensity: 'normal',
                precautions: ['Thorough preparation essential', 'Consider bringing backup'],
                expectedOutcome: 'Fair chance of success with high rewards'
            },
            'Very High': {
                suggestedIntensity: 'casual',
                precautions: ['Advanced preparation required', 'High risk of failure'],
                expectedOutcome: 'Challenging exploration with very high rewards'
            },
            Extreme: {
                suggestedIntensity: 'casual',
                precautions: ['Extreme caution advised', 'Consider postponing until better prepared'],
                expectedOutcome: 'Very challenging with maximum potential rewards'
            }
        };

        return recommendations[riskLevel] || recommendations.Moderate;
    }

    // Get exploration statistics
    getExplorationStats() {
        return {
            playerLevel: this.playerLevel,
            tier: this.levelTier(this.playerLevel),
            explorationSkill: Math.floor(this.explorationSkill),
            cryptoMiningSkill: Math.floor(this.cryptoMiningSkill),
            dataHarvestingSkill: Math.floor(this.dataHarvestingSkill),
            discoveredAreas: Array.from(this.discoveredAreas),
            totalAreas: this.explorationAreas.size,
            activePortals: Array.from(this.portals.keys()),
            riskTolerance: this.calculateRiskTolerance(),
            averageSuccessRate: this.calculateAverageSuccessRate()
        };
    }

    calculateRiskTolerance() {
        // Higher skills = higher risk tolerance
        return 1 + (this.explorationSkill + this.cryptoMiningSkill + this.dataHarvestingSkill) * 0.1;
    }

    calculateAverageSuccessRate() {
        // This would track historical success rates
        // For now, return a calculated value based on skills
        return Math.min(0.9, 0.5 + (this.explorationSkill * 0.02));
    }

    // Enhanced update method
    update(deltaTime) {
        this.explorationTime += deltaTime;

        // Update portal stability
        this.portals.forEach((portal, id) => {
            // Portals become less stable over time
            portal.stability = Math.max(0.1, portal.stability - (deltaTime / 10000));

            // Remove unstable portals
            if (portal.stability < 0.2) {
                console.log(`Portal ${id} has destabilized and collapsed`);
                this.portals.delete(id);
            }
        });

        // Respawn resources
        this.resourceNodes.forEach((node, id) => {
            if (node.harvested && Date.now() - node.lastHarvest > node.respawnTime * 1000) {
                node.harvested = false;
                node.amount = this.calculateResourceAmount(node.type, 1.0);
            }
        });
    }
}

export default Exploration;