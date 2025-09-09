class MiningTransport {
    constructor(scene) {
        this.scene = scene;

        // Transport infrastructure
        this.transportHubs = new Map();
        this.activeTransports = new Map();
        this.transportRoutes = new Map();
        this.transportQueue = [];

        // Transport statistics
        this.totalTransported = 0;
        this.successfulDeliveries = 0;
        this.failedDeliveries = 0;
        this.totalTransportCost = 0;

        // Transport types and their properties
        this.transportTypes = {
            drone: {
                name: 'Cargo Drone',
                capacity: 100, // kg
                speed: 50, // km/h
                costPerKm: 0.5,
                riskFactor: 0.1,
                reliability: 0.95,
                upgradeCost: 500
            },
            ground_vehicle: {
                name: 'Ground Transport',
                capacity: 500,
                speed: 30,
                costPerKm: 1.2,
                riskFactor: 0.05,
                reliability: 0.98,
                upgradeCost: 1000
            },
            subway: {
                name: 'Subway Network',
                capacity: 2000,
                speed: 80,
                costPerKm: 0.3,
                riskFactor: 0.02,
                reliability: 0.99,
                upgradeCost: 2500
            },
            teleport: {
                name: 'Quantum Teleport',
                capacity: 50,
                speed: 0, // instant
                costPerKm: 10,
                riskFactor: 0.3,
                reliability: 0.85,
                upgradeCost: 5000
            }
        };

        // Resource transport priorities
        this.resourcePriorities = {
            crypto_crystals: 3,
            data_cache: 4,
            ancient_artifact: 5,
            rare_metal: 2,
            energy_cell: 1
        };

        // Transport efficiency modifiers
        this.efficiency = {
            speedBonus: 0,
            capacityBonus: 0,
            costReduction: 0,
            riskReduction: 0
        };

        this.initializeTransportSystem();
    }

    initializeTransportSystem() {
        // Create default transport hub in central location
        this.createTransportHub('central_hub', {
            x: 0,
            y: 0,
            z: 0,
            capacity: 10000,
            securityLevel: 3,
            automationLevel: 1
        });

        // Initialize default routes
        this.createDefaultRoutes();

        console.log('Mining Transport System initialized');
    }

    createTransportHub(id, config) {
        const hub = {
            id: id,
            position: config,
            storage: new Map(),
            connectedRoutes: [],
            securityLevel: config.securityLevel || 1,
            automationLevel: config.automationLevel || 1,
            lastMaintenance: Date.now(),
            efficiency: 1.0,
            status: 'operational'
        };

        this.transportHubs.set(id, hub);
        return hub;
    }

    createDefaultRoutes() {
        // Create routes from common exploration areas to central hub
        const defaultRoutes = [
            { from: 'neon_city_1', to: 'central_hub', distance: 5, type: 'ground_vehicle' },
            { from: 'digital_wasteland_1', to: 'central_hub', distance: 8, type: 'drone' },
            { from: 'cyber_jungle_1', to: 'central_hub', distance: 12, type: 'subway' },
            { from: 'quantum_void_1', to: 'central_hub', distance: 15, type: 'teleport' }
        ];

        defaultRoutes.forEach(route => {
            this.createTransportRoute(route.from, route.to, route.distance, route.type);
        });
    }

    createTransportRoute(fromArea, toHub, distance, preferredTransport = 'drone') {
        const routeId = `${fromArea}_to_${toHub}`;
        const route = {
            id: routeId,
            from: fromArea,
            to: toHub,
            distance: distance,
            preferredTransport: preferredTransport,
            trafficLevel: 0,
            lastUsed: null,
            successRate: 1.0,
            averageDeliveryTime: this.calculateDeliveryTime(distance, preferredTransport),
            congestionFactor: 1.0
        };

        this.transportRoutes.set(routeId, route);

        // Connect to hub
        const hub = this.transportHubs.get(toHub);
        if (hub) {
            hub.connectedRoutes.push(routeId);
        }

        return route;
    }

    calculateDeliveryTime(distance, transportType) {
        const transport = this.transportTypes[transportType];
        if (!transport) return 0;

        if (transport.speed === 0) return 0; // Instant transport (teleport)

        // Calculate base delivery time in minutes
        const baseTime = (distance / transport.speed) * 60;

        // Apply efficiency bonuses
        const efficiencyMultiplier = 1 - (this.efficiency.speedBonus / 100);

        // Apply congestion factor
        const route = Array.from(this.transportRoutes.values())
            .find(r => r.preferredTransport === transportType);

        const congestionMultiplier = route ? route.congestionFactor : 1.0;

        return Math.ceil(baseTime * efficiencyMultiplier * congestionMultiplier);
    }

    calculateTransportCost(distance, transportType, weight = 0) {
        const transport = this.transportTypes[transportType];
        if (!transport) return 0;

        let baseCost = distance * transport.costPerKm;

        // Weight affects cost for some transport types
        if (transportType === 'drone' && weight > transport.capacity * 0.8) {
            baseCost *= 1.5; // Overweight surcharge
        }

        // Apply cost reduction efficiency
        const costMultiplier = 1 - (this.efficiency.costReduction / 100);

        return Math.ceil(baseCost * costMultiplier);
    }

    // Main transport request method
    requestTransport(fromArea, toHub, resources, priority = 'normal') {
        const route = this.findBestRoute(fromArea, toHub);
        if (!route) {
            return { success: false, message: 'No route available' };
        }

        // Calculate total weight
        const totalWeight = this.calculateTotalWeight(resources);

        // Check if resources fit in transport capacity
        const transportType = this.selectTransportType(totalWeight, priority);
        const transport = this.transportTypes[transportType];

        if (totalWeight > transport.capacity * (1 + this.efficiency.capacityBonus / 100)) {
            return { success: false, message: 'Resources exceed transport capacity' };
        }

        // Calculate costs and time
        const cost = this.calculateTransportCost(route.distance, transportType, totalWeight);
        const deliveryTime = this.calculateDeliveryTime(route.distance, transportType);

        // Create transport job
        const transportJob = {
            id: `transport_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            from: fromArea,
            to: toHub,
            resources: resources,
            transportType: transportType,
            totalWeight: totalWeight,
            cost: cost,
            deliveryTime: deliveryTime,
            priority: priority,
            status: 'queued',
            created: Date.now(),
            estimatedArrival: Date.now() + (deliveryTime * 60 * 1000),
            route: route
        };

        // Add to queue based on priority
        this.addToTransportQueue(transportJob);

        return {
            success: true,
            transportId: transportJob.id,
            cost: cost,
            deliveryTime: deliveryTime,
            message: `Transport requested for ${totalWeight}kg of resources`
        };
    }

    findBestRoute(fromArea, toHub) {
        // Find direct route first
        const directRoute = Array.from(this.transportRoutes.values())
            .find(route => route.from === fromArea && route.to === toHub);

        if (directRoute) return directRoute;

        // If no direct route, find alternative routes
        const alternativeRoutes = Array.from(this.transportRoutes.values())
            .filter(route => route.from === fromArea);

        if (alternativeRoutes.length === 0) return null;

        // Return the route with best efficiency
        return alternativeRoutes.reduce((best, current) => {
            const bestScore = this.calculateRouteScore(best);
            const currentScore = this.calculateRouteScore(current);
            return currentScore > bestScore ? current : best;
        });
    }

    calculateRouteScore(route) {
        const transport = this.transportTypes[route.preferredTransport];
        if (!transport) return 0;

        // Score based on reliability, speed, and cost
        const reliabilityScore = transport.reliability * 40;
        const speedScore = (transport.speed / 100) * 30; // Normalized to 0-30
        const costScore = (1 / transport.costPerKm) * 30; // Lower cost = higher score

        return reliabilityScore + speedScore + costScore;
    }

    calculateTotalWeight(resources) {
        let totalWeight = 0;

        Object.entries(resources).forEach(([resourceType, amount]) => {
            // Base weight per unit (kg)
            const weightPerUnit = this.getResourceWeight(resourceType);
            totalWeight += amount * weightPerUnit;
        });

        return totalWeight;
    }

    getResourceWeight(resourceType) {
        const weights = {
            crypto_crystals: 0.01, // Very light digital assets
            data_cache: 0.1,       // Data storage devices
            ancient_artifact: 2.0, // Heavy physical artifacts
            rare_metal: 1.5,       // Dense metals
            energy_cell: 0.5       // Battery-like cells
        };

        return weights[resourceType] || 1.0;
    }

    selectTransportType(weight, priority) {
        const transportOptions = Object.entries(this.transportTypes);

        // Filter by capacity
        const viableTransports = transportOptions.filter(([type, transport]) => {
            const effectiveCapacity = transport.capacity * (1 + this.efficiency.capacityBonus / 100);
            return weight <= effectiveCapacity;
        });

        if (viableTransports.length === 0) return 'ground_vehicle'; // Fallback

        // Select based on priority
        switch (priority) {
            case 'low':
                // Cheapest option
                return viableTransports.reduce((best, [type, transport]) =>
                    transport.costPerKm < this.transportTypes[best].costPerKm ? type : best
                );

            case 'high':
                // Fastest reliable option
                return viableTransports.reduce((best, [type, transport]) => {
                    const bestScore = this.transportTypes[best].reliability * this.transportTypes[best].speed;
                    const currentScore = transport.reliability * transport.speed;
                    return currentScore > bestScore ? type : best;
                });

            default: // normal
                // Best balance of cost, speed, and reliability
                return viableTransports.reduce((best, [type, transport]) => {
                    const bestScore = this.calculateTransportScore(best);
                    const currentScore = this.calculateTransportScore(type);
                    return currentScore > bestScore ? type : best;
                });
        }
    }

    calculateTransportScore(transportType) {
        const transport = this.transportTypes[transportType];
        // Balanced scoring: 40% reliability, 30% speed, 30% cost efficiency
        const reliabilityScore = transport.reliability * 40;
        const speedScore = (transport.speed / 100) * 30;
        const costScore = (1 / transport.costPerKm) * 30;

        return reliabilityScore + speedScore + costScore;
    }

    addToTransportQueue(transportJob) {
        // Add based on priority
        switch (transportJob.priority) {
            case 'high':
                this.transportQueue.unshift(transportJob); // Add to front
                break;
            case 'low':
                this.transportQueue.push(transportJob); // Add to back
                break;
            default: // normal
                // Insert at appropriate position based on delivery time
                const insertIndex = this.transportQueue.findIndex(job =>
                    job.priority !== 'high' && job.deliveryTime > transportJob.deliveryTime
                );
                if (insertIndex === -1) {
                    this.transportQueue.push(transportJob);
                } else {
                    this.transportQueue.splice(insertIndex, 0, transportJob);
                }
        }
    }

    tycoonVoxel() {
        // Tycoon voxel logic for automated transport chains
        const tycoonBonus = {
            efficiency: 0.1, // 10% efficiency boost per tycoon level
            automation: 0.05, // 5% automation boost per level
            capacity: 0.15   // 15% capacity boost per level
        };

        // Apply tycoon bonuses to transport efficiency
        if (this.scene && this.scene.tycoon) {
            const tycoonLevel = this.scene.tycoon.tycoonLevel || 0;

            this.efficiency.speedBonus += tycoonBonus.efficiency * tycoonLevel * 100;
            this.efficiency.capacityBonus += tycoonBonus.capacity * tycoonLevel * 100;
            this.efficiency.costReduction += tycoonBonus.automation * tycoonLevel * 100;

            // Automated transport for high-level tycoons
            if (tycoonLevel >= 3) {
                this.processAutomatedTransport();
            }
        }

        return tycoonBonus;
    }

    processAutomatedTransport() {
        // Automated transport for resources above certain thresholds
        this.transportHubs.forEach(hub => {
            hub.storage.forEach((amount, resourceType) => {
                const threshold = this.getAutomationThreshold(resourceType);

                if (amount >= threshold) {
                    // Automatically transport excess resources
                    const resources = { [resourceType]: Math.floor(amount * 0.8) }; // Transport 80%

                    // Find best destination (could be market or another hub)
                    const bestRoute = this.findBestAutomatedRoute(hub.id, resourceType);

                    if (bestRoute) {
                        this.requestTransport(hub.id, bestRoute.to, resources, 'normal');
                        console.log(`Automated transport: ${resources[resourceType]} ${resourceType} from ${hub.id}`);
                    }
                }
            });
        });
    }

    getAutomationThreshold(resourceType) {
        const baseThresholds = {
            crypto_crystals: 1000,
            data_cache: 500,
            ancient_artifact: 50,
            rare_metal: 200,
            energy_cell: 300
        };

        return baseThresholds[resourceType] || 100;
    }

    findBestAutomatedRoute(fromHub, resourceType) {
        // Find route that maximizes profit or efficiency for automated transport
        const routes = Array.from(this.transportRoutes.values())
            .filter(route => route.from === fromHub);

        if (routes.length === 0) return null;

        // For now, return the most reliable route
        return routes.reduce((best, current) => {
            const bestTransport = this.transportTypes[best.preferredTransport];
            const currentTransport = this.transportTypes[current.preferredTransport];

            return currentTransport.reliability > bestTransport.reliability ? current : best;
        });
    }

    // Transport execution and monitoring
    executeTransport(transportId) {
        const transport = this.activeTransports.get(transportId) ||
                         this.transportQueue.find(job => job.id === transportId);

        if (!transport || transport.status !== 'queued') {
            return { success: false, message: 'Transport not found or not ready' };
        }

        // Move from queue to active
        if (this.transportQueue.includes(transport)) {
            this.transportQueue = this.transportQueue.filter(job => job.id !== transportId);
        }

        transport.status = 'in_transit';
        transport.startTime = Date.now();
        this.activeTransports.set(transportId, transport);

        console.log(`Transport ${transportId} started: ${transport.transportType} from ${transport.from} to ${transport.to}`);

        return { success: true, transport: transport };
    }

    completeTransport(transportId) {
        const transport = this.activeTransports.get(transportId);
        if (!transport) return { success: false, message: 'Transport not found' };

        // Calculate success based on transport reliability and random factors
        const transportType = this.transportTypes[transport.transportType];
        const baseSuccessRate = transportType.reliability;
        const riskReduction = this.efficiency.riskReduction / 100;
        const finalSuccessRate = Math.min(0.99, baseSuccessRate + riskReduction);

        const success = Math.random() < finalSuccessRate;

        if (success) {
            // Successful delivery
            transport.status = 'completed';
            transport.completionTime = Date.now();

            // Move resources to destination hub
            this.deliverResources(transport);

            this.successfulDeliveries++;
            this.totalTransported += transport.totalWeight;

            console.log(`Transport ${transportId} completed successfully`);
        } else {
            // Failed delivery
            transport.status = 'failed';
            transport.failureTime = Date.now();
            transport.failureReason = this.generateFailureReason(transport);

            this.failedDeliveries++;

            console.log(`Transport ${transportId} failed: ${transport.failureReason}`);
        }

        // Update route statistics
        this.updateRouteStatistics(transport.route.id, success);

        // Remove from active transports
        this.activeTransports.delete(transportId);

        return { success: success, transport: transport };
    }

    deliverResources(transport) {
        const destinationHub = this.transportHubs.get(transport.to);
        if (!destinationHub) return;

        Object.entries(transport.resources).forEach(([resourceType, amount]) => {
            const currentAmount = destinationHub.storage.get(resourceType) || 0;
            destinationHub.storage.set(resourceType, currentAmount + amount);
        });

        // Update total transport cost
        this.totalTransportCost += transport.cost;
    }

    generateFailureReason(transport) {
        const reasons = [
            'Transport vehicle malfunction',
            'Route blocked by environmental hazards',
            'Security breach during transit',
            'Quantum instability (teleport only)',
            'Resource damage during handling',
            'Unauthorized interception',
            'Navigation system failure',
            'Fuel/energy depletion'
        ];

        // Weight reasons based on transport type
        const transportType = transport.transportType;
        let weightedReasons = [...reasons];

        if (transportType === 'teleport') {
            weightedReasons.push('Quantum flux interference', 'Teleport beacon misalignment');
        } else if (transportType === 'drone') {
            weightedReasons.push('Drone jamming', 'Weather interference');
        }

        return weightedReasons[Math.floor(Math.random() * weightedReasons.length)];
    }

    updateRouteStatistics(routeId, success) {
        const route = this.transportRoutes.get(routeId);
        if (!route) return;

        route.lastUsed = Date.now();
        route.trafficLevel += 1;

        // Update success rate (moving average)
        const alpha = 0.1; // Learning rate
        route.successRate = route.successRate * (1 - alpha) + (success ? 1 : 0) * alpha;

        // Update congestion based on recent traffic
        if (route.trafficLevel > 10) {
            route.congestionFactor = Math.min(2.0, route.congestionFactor * 1.1);
        } else if (route.trafficLevel < 2) {
            route.congestionFactor = Math.max(0.5, route.congestionFactor * 0.95);
        }
    }

    // Transport upgrades and improvements
    upgradeTransportType(transportType) {
        const transport = this.transportTypes[transportType];
        if (!transport) return { success: false, message: 'Transport type not found' };

        const upgradeCost = transport.upgradeCost;
        // Assume player has economy system access
        if (this.scene && this.scene.economy && this.scene.economy.currency >= upgradeCost) {
            this.scene.economy.currency -= upgradeCost;

            // Apply upgrades
            transport.capacity = Math.floor(transport.capacity * 1.25);
            transport.speed = Math.floor(transport.speed * 1.15);
            transport.reliability = Math.min(0.99, transport.reliability + 0.02);
            transport.costPerKm = Math.max(0.1, transport.costPerKm * 0.9);

            transport.upgradeCost = Math.floor(transport.upgradeCost * 1.5); // Increase next upgrade cost

            console.log(`Upgraded ${transport.name}: Capacity +25%, Speed +15%, Reliability +2%, Cost -10%`);
            return { success: true, transport: transport };
        }

        return { success: false, message: 'Insufficient funds for upgrade' };
    }

    upgradeTransportHub(hubId, upgradeType) {
        const hub = this.transportHubs.get(hubId);
        if (!hub) return { success: false, message: 'Hub not found' };

        const upgradeCosts = {
            security: 2000,
            automation: 1500,
            capacity: 3000,
            efficiency: 1000
        };

        const cost = upgradeCosts[upgradeType];
        if (!cost) return { success: false, message: 'Invalid upgrade type' };

        if (this.scene && this.scene.economy && this.scene.economy.currency >= cost) {
            this.scene.economy.currency -= cost;

            switch (upgradeType) {
                case 'security':
                    hub.securityLevel += 1;
                    break;
                case 'automation':
                    hub.automationLevel += 1;
                    break;
                case 'capacity':
                    hub.position.capacity *= 1.5;
                    break;
                case 'efficiency':
                    hub.efficiency += 0.1;
                    break;
            }

            console.log(`Upgraded ${hubId} ${upgradeType} to level ${hub[upgradeType + 'Level'] || hub.efficiency}`);
            return { success: true, hub: hub };
        }

        return { success: false, message: 'Insufficient funds for upgrade' };
    }

    // Transport monitoring and statistics
    getTransportStatistics() {
        return {
            totalTransported: this.totalTransported,
            successfulDeliveries: this.successfulDeliveries,
            failedDeliveries: this.failedDeliveries,
            successRate: this.successfulDeliveries / Math.max(1, this.successfulDeliveries + this.failedDeliveries),
            totalTransportCost: this.totalTransportCost,
            activeTransports: this.activeTransports.size,
            queuedTransports: this.transportQueue.length,
            transportHubs: this.transportHubs.size,
            transportRoutes: this.transportRoutes.size,
            efficiency: { ...this.efficiency }
        };
    }

    getTransportStatus(transportId) {
        const activeTransport = this.activeTransports.get(transportId);
        if (activeTransport) return activeTransport;

        const queuedTransport = this.transportQueue.find(job => job.id === transportId);
        if (queuedTransport) return queuedTransport;

        return null;
    }

    getHubStatus(hubId) {
        const hub = this.transportHubs.get(hubId);
        if (!hub) return null;

        return {
            id: hub.id,
            status: hub.status,
            storage: Object.fromEntries(hub.storage),
            totalStored: Array.from(hub.storage.values()).reduce((sum, amount) => sum + amount, 0),
            capacity: hub.position.capacity,
            utilization: (Array.from(hub.storage.values()).reduce((sum, amount) => sum + amount, 0) / hub.position.capacity) * 100,
            connectedRoutes: hub.connectedRoutes.length,
            securityLevel: hub.securityLevel,
            automationLevel: hub.automationLevel,
            efficiency: hub.efficiency
        };
    }

    update() {
        // Process transport queue
        const now = Date.now();

        // Execute queued transports
        this.transportQueue.forEach(transport => {
            if (transport.status === 'queued') {
                this.executeTransport(transport.id);
            }
        });

        // Check for completed transports
        this.activeTransports.forEach((transport, id) => {
            if (now >= transport.estimatedArrival) {
                this.completeTransport(id);
            }
        });

        // Update route congestion (decay over time)
        this.transportRoutes.forEach(route => {
            if (route.trafficLevel > 0) {
                route.trafficLevel *= 0.95; // Decay traffic level
            }
        });

        // Process tycoon voxel automation
        this.tycoonVoxel();

        // Periodic maintenance checks
        if (Math.random() < 0.01) { // 1% chance per update
            this.performMaintenanceCheck();
        }
    }

    performMaintenanceCheck() {
        this.transportHubs.forEach(hub => {
            const timeSinceMaintenance = Date.now() - hub.lastMaintenance;
            const maintenanceInterval = 24 * 60 * 60 * 1000; // 24 hours

            if (timeSinceMaintenance > maintenanceInterval) {
                // Hub needs maintenance
                const efficiencyLoss = 0.05;
                hub.efficiency = Math.max(0.5, hub.efficiency - efficiencyLoss);
                hub.lastMaintenance = Date.now();

                console.log(`Hub ${hub.id} maintenance required - efficiency reduced by ${efficiencyLoss * 100}%`);
            }
        });
    }

    // Emergency transport methods
    emergencyTransport(fromArea, toHub, resources, priority = 'high') {
        // Override normal queue for emergency transport
        const result = this.requestTransport(fromArea, toHub, resources, priority);

        if (result.success) {
            // Execute immediately if possible
            const transport = this.transportQueue.find(job => job.id === result.transportId);
            if (transport) {
                this.executeTransport(result.transportId);
            }
        }

        return result;
    }

    // Bulk transport operations
    scheduleBulkTransport(routes) {
        const results = [];

        routes.forEach(route => {
            const result = this.requestTransport(route.from, route.to, route.resources, route.priority || 'normal');
            results.push(result);
        });

        return results;
    }

    // Transport optimization
    optimizeTransportNetwork() {
        // Analyze current network and suggest improvements
        const suggestions = [];

        // Check for inefficient routes
        this.transportRoutes.forEach(route => {
            if (route.successRate < 0.8) {
                suggestions.push({
                    type: 'route_optimization',
                    routeId: route.id,
                    issue: 'Low success rate',
                    suggestion: `Consider upgrading to more reliable transport type`,
                    impact: 'Improve success rate by ~15%'
                });
            }

            if (route.congestionFactor > 1.5) {
                suggestions.push({
                    type: 'congestion_relief',
                    routeId: route.id,
                    issue: 'High congestion',
                    suggestion: `Add alternative route or increase transport capacity`,
                    impact: 'Reduce delivery time by ~20%'
                });
            }
        });

        // Check hub utilization
        this.transportHubs.forEach(hub => {
            const utilization = this.getHubStatus(hub.id).utilization;
            if (utilization > 90) {
                suggestions.push({
                    type: 'hub_expansion',
                    hubId: hub.id,
                    issue: 'High utilization',
                    suggestion: `Upgrade hub capacity`,
                    impact: 'Increase storage capacity by 50%'
                });
            }
        });

        return suggestions;
    }
}

export default MiningTransport;