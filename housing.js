class Housing {
    constructor(scene) {
        this.scene = scene;
        this.lastUpdate = Date.now();

        // Housing types and properties
        this.housingTypes = {
            'street_apartment': {
                name: 'Street-Level Apartment',
                baseValue: 50000,
                baseRent: 800,
                capacity: 2,
                district: 'underground',
                maintenanceCost: 200,
                upgradeCost: 25000,
                description: 'Basic cyberpunk apartment in the undercity'
            },
            'midrise_unit': {
                name: 'Mid-Rise Unit',
                baseValue: 150000,
                baseRent: 2500,
                capacity: 4,
                district: 'midlevel',
                maintenanceCost: 500,
                upgradeCost: 75000,
                description: 'Modern apartment with basic cybernetic amenities'
            },
            'penthouse_suite': {
                name: 'Penthouse Suite',
                baseValue: 500000,
                baseRent: 8000,
                capacity: 8,
                district: 'corporate',
                maintenanceCost: 1500,
                upgradeCost: 250000,
                description: 'Luxury penthouse with full cybernetic integration'
            },
            'neural_tower': {
                name: 'Neural Tower',
                baseValue: 2000000,
                baseRent: 25000,
                capacity: 20,
                district: 'elite',
                maintenanceCost: 5000,
                upgradeCost: 1000000,
                description: 'Advanced neural-linked housing with AI assistance'
            }
        };

        // Current properties owned by player
        this.properties = [];

        // Housing statistics
        this.statistics = {
            totalProperties: 0,
            totalValue: 0,
            totalRentIncome: 0,
            totalMaintenanceCost: 0,
            propertiesUpgraded: 0,
            tenantsHoused: 0,
            districtsOwned: new Set(),
            marketFluctuations: 0,
            renovationProjects: 0
        };

        // Market dynamics
        this.marketTrends = {
            lastUpdate: Date.now(),
            updateInterval: 300000, // 5 minutes
            volatility: 0.1,
            trends: {
                underground: 0,
                midlevel: 0,
                corporate: 0,
                elite: 0
            }
        };

        // Rental system
        this.rentalSystem = {
            tenants: [],
            vacancyRate: 0.05, // 5% vacancy rate
            rentCollectionEfficiency: 0.95, // 95% collection rate
            lastRentCollection: Date.now(),
            rentCollectionInterval: 86400000 // Daily
        };

        // Farming/Synthesis enhancement
        this.farmingBonus = {
            yieldMultiplier: 1.0,
            qualityBonus: 0,
            automationLevel: 0,
            specialResources: []
        };

        // District effects
        this.districtEffects = {
            underground: { security: 0.7, connectivity: 0.8, prestige: 0.3 },
            midlevel: { security: 0.85, connectivity: 0.9, prestige: 0.6 },
            corporate: { security: 0.95, connectivity: 0.95, prestige: 0.8 },
            elite: { security: 0.99, connectivity: 0.99, prestige: 1.0 }
        };

        console.log('Housing system initialized with cyberpunk districts');
    }

    // Property Management Methods
    purchaseProperty(type, location = null) {
        const propertyType = this.housingTypes[type];
        if (!propertyType) {
            console.log(`Property type ${type} not found`);
            return false;
        }

        const cost = propertyType.baseValue;
        if (!this.scene.player || this.scene.player.currency < cost) {
            console.log('Insufficient funds for property purchase');
            return false;
        }

        const property = {
            id: `property_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: type,
            location: location || this.generateRandomLocation(),
            purchasePrice: cost,
            currentValue: cost,
            level: 1,
            condition: 1.0, // 1.0 = perfect condition
            tenants: 0,
            rentIncome: 0,
            lastMaintenance: Date.now(),
            upgrades: [],
            purchaseDate: Date.now()
        };

        this.scene.player.currency -= cost;
        this.properties.push(property);
        this.statistics.totalProperties++;
        this.statistics.districtsOwned.add(propertyType.district);
        this.updateTotalValue();

        console.log(`Purchased ${propertyType.name} for ${cost} credits`);
        return property;
    }

    upgradeProperty(propertyId) {
        const property = this.properties.find(p => p.id === propertyId);
        if (!property) {
            console.log('Property not found');
            return false;
        }

        const propertyType = this.housingTypes[property.type];
        const upgradeCost = propertyType.upgradeCost * property.level;

        if (!this.scene.player || this.scene.player.currency < upgradeCost) {
            console.log('Insufficient funds for upgrade');
            return false;
        }

        this.scene.player.currency -= upgradeCost;
        property.level++;
        property.currentValue *= 1.5; // Value increases with upgrades

        // Apply upgrade benefits
        this.applyUpgradeBenefits(property);

        this.statistics.propertiesUpgraded++;
        this.updateTotalValue();

        console.log(`Upgraded ${propertyType.name} to level ${property.level} for ${upgradeCost} credits`);
        return true;
    }

    applyUpgradeBenefits(property) {
        const level = property.level;

        // Farming bonuses based on property level
        if (level >= 2) this.farmingBonus.yieldMultiplier += 0.1;
        if (level >= 3) this.farmingBonus.qualityBonus += 1;
        if (level >= 4) this.farmingBonus.automationLevel += 0.25;

        // Special resources unlocked at higher levels
        if (level >= 3 && !this.farmingBonus.specialResources.includes('neural_enhancers')) {
            this.farmingBonus.specialResources.push('neural_enhancers');
        }
        if (level >= 5 && !this.farmingBonus.specialResources.includes('quantum_crystals')) {
            this.farmingBonus.specialResources.push('quantum_crystals');
        }
    }

    // Rental System Methods
    addTenants(propertyId, count = 1) {
        const property = this.properties.find(p => p.id === propertyId);
        if (!property) return false;

        const propertyType = this.housingTypes[property.type];
        const availableSpace = propertyType.capacity - property.tenants;

        if (availableSpace <= 0) {
            console.log('Property at maximum capacity');
            return false;
        }

        const tenantsToAdd = Math.min(count, availableSpace);
        property.tenants += tenantsToAdd;
        this.statistics.tenantsHoused += tenantsToAdd;

        console.log(`Added ${tenantsToAdd} tenants to ${propertyType.name}`);
        return true;
    }

    collectRent() {
        const now = Date.now();
        if (now - this.rentalSystem.lastRentCollection < this.rentalSystem.rentCollectionInterval) {
            return; // Not time to collect rent yet
        }

        let totalRent = 0;
        this.properties.forEach(property => {
            const propertyType = this.housingTypes[property.type];
            const baseRent = propertyType.baseRent * property.level;
            const propertyRent = baseRent * property.tenants * this.rentalSystem.rentCollectionEfficiency;

            property.rentIncome = propertyRent;
            totalRent += propertyRent;
        });

        if (this.scene.player) {
            this.scene.player.currency += totalRent;
        }

        this.statistics.totalRentIncome += totalRent;
        this.rentalSystem.lastRentCollection = now;

        console.log(`Collected ${totalRent} credits in rent`);
    }

    // Maintenance System
    performMaintenance(propertyId) {
        const property = this.properties.find(p => p.id === propertyId);
        if (!property) return false;

        const propertyType = this.housingTypes[property.type];
        const maintenanceCost = propertyType.maintenanceCost * property.level;

        if (!this.scene.player || this.scene.player.currency < maintenanceCost) {
            console.log('Insufficient funds for maintenance');
            return false;
        }

        this.scene.player.currency -= maintenanceCost;
        property.condition = 1.0; // Restore to perfect condition
        property.lastMaintenance = Date.now();

        this.statistics.totalMaintenanceCost += maintenanceCost;

        console.log(`Performed maintenance on ${propertyType.name} for ${maintenanceCost} credits`);
        return true;
    }

    applyPropertyDeterioration() {
        const now = Date.now();
        this.properties.forEach(property => {
            const timeSinceMaintenance = (now - property.lastMaintenance) / (24 * 60 * 60 * 1000); // Days
            const deteriorationRate = 0.001; // 0.1% per day
            property.condition = Math.max(0.1, property.condition - (deteriorationRate * timeSinceMaintenance));

            // Condition affects rent collection efficiency
            if (property.condition < 0.8) {
                property.rentIncome *= property.condition;
            }
        });
    }

    // Market Dynamics
    updateMarketTrends() {
        const now = Date.now();
        if (now - this.marketTrends.lastUpdate < this.marketTrends.updateInterval) {
            return;
        }

        Object.keys(this.marketTrends.trends).forEach(district => {
            const randomChange = (Math.random() - 0.5) * this.marketTrends.volatility;
            const trendChange = this.marketTrends.trends[district] * 0.01;
            this.marketTrends.trends[district] += randomChange + trendChange;

            // Keep trends within reasonable bounds
            this.marketTrends.trends[district] = Math.max(-1, Math.min(1, this.marketTrends.trends[district]));
        });

        this.updatePropertyValues();
        this.marketTrends.lastUpdate = now;
        this.statistics.marketFluctuations++;
    }

    updatePropertyValues() {
        this.properties.forEach(property => {
            const propertyType = this.housingTypes[property.type];
            const district = propertyType.district;
            const marketTrend = this.marketTrends.trends[district];

            // Apply market trend to property value
            const valueChange = marketTrend * 0.01;
            property.currentValue *= (1 + valueChange);
            property.currentValue = Math.max(property.purchasePrice * 0.5, property.currentValue); // Minimum 50% of purchase price
        });

        this.updateTotalValue();
    }

    // Enhanced Farming/Synthesis System
    farmSynth(resource = 'basic') {
        let baseYield = 1;
        const quality = Math.floor(Math.random() * (5 + this.farmingBonus.qualityBonus)) + 1;

        // Apply farming bonuses
        baseYield *= this.farmingBonus.yieldMultiplier;

        // Automation bonus
        if (this.farmingBonus.automationLevel > 0) {
            baseYield *= (1 + this.farmingBonus.automationLevel);
        }

        // Special resource bonuses
        if (this.farmingBonus.specialResources.includes('neural_enhancers') && resource === 'neural') {
            baseYield *= 2;
        }
        if (this.farmingBonus.specialResources.includes('quantum_crystals') && resource === 'quantum') {
            baseYield *= 3;
        }

        const finalYield = Math.floor(baseYield * quality);

        // Generate Ebits if economy system exists
        if (this.scene.economySystem) {
            this.scene.economySystem.generateEbits('housing_farming');
        }

        console.log(`Farm synthesis: ${finalYield} ${resource} (quality: ${quality})`);
        return finalYield;
    }

    // Utility Methods
    getPropertyById(propertyId) {
        return this.properties.find(p => p.id === propertyId);
    }

    getPropertiesByType(type) {
        return this.properties.filter(p => p.type === type);
    }

    getPropertiesByDistrict(district) {
        return this.properties.filter(p => {
            const propertyType = this.housingTypes[p.type];
            return propertyType.district === district;
        });
    }

    updateTotalValue() {
        this.statistics.totalValue = this.properties.reduce((total, property) => {
            return total + property.currentValue;
        }, 0);
    }

    getHousingReport() {
        return {
            totalProperties: this.statistics.totalProperties,
            totalValue: this.statistics.totalValue,
            totalRentIncome: this.statistics.totalRentIncome,
            totalMaintenanceCost: this.statistics.totalMaintenanceCost,
            propertiesUpgraded: this.statistics.propertiesUpgraded,
            tenantsHoused: this.statistics.tenantsHoused,
            districtsOwned: Array.from(this.statistics.districtsOwned),
            farmingBonus: this.farmingBonus,
            properties: this.properties.map(p => ({
                id: p.id,
                type: p.type,
                level: p.level,
                value: p.currentValue,
                tenants: p.tenants,
                condition: p.condition
            }))
        };
    }

    generateRandomLocation() {
        const districts = ['underground', 'midlevel', 'corporate', 'elite'];
        const district = districts[Math.floor(Math.random() * districts.length)];
        const x = Math.floor(Math.random() * 1000);
        const z = Math.floor(Math.random() * 1000);
        return { district, x, z };
    }

    // District Effects
    getDistrictBonus(property) {
        const propertyType = this.housingTypes[property.type];
        const district = propertyType.district;
        return this.districtEffects[district];
    }

    // Main Update Loop
    update() {
        const now = Date.now();
        const deltaTime = now - this.lastUpdate;

        // Update market trends
        this.updateMarketTrends();

        // Collect rent (daily)
        this.collectRent();

        // Apply property deterioration
        this.applyPropertyDeterioration();

        // Periodic maintenance checks
        this.properties.forEach(property => {
            if (property.condition < 0.7 && now - property.lastMaintenance > 7 * 24 * 60 * 60 * 1000) { // 7 days
                console.log(`Warning: ${this.housingTypes[property.type].name} needs maintenance`);
            }
        });

        // Auto-generate farming income if properties exist
        if (this.properties.length > 0 && deltaTime > 60000) { // Every minute
            const farmingIncome = this.farmSynth();
            if (this.scene.player) {
                this.scene.player.currency += farmingIncome * 10; // Convert to credits
            }
        }

        this.lastUpdate = now;
    }
}

export default Housing;