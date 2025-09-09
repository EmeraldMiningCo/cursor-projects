class Events {
    constructor(scene) {
        this.scene = scene;
        this.activeEvents = new Map();
        this.eventHistory = [];
        this.eventSchedule = new Map();

        // Initialize cyberpunk-themed event types
        this.eventTypes = {
            // Economic Events
            'black_market_surge': {
                name: 'Black Market Surge',
                duration: 1800000, // 30 minutes
                rarity: 'common',
                description: 'Black market prices are inflated by 50%',
                effects: { marketMultiplier: 1.5, type: 'economic' }
            },
            'crypto_crash': {
                name: 'Crypto Market Crash',
                duration: 900000, // 15 minutes
                rarity: 'rare',
                description: 'All token values drop by 30%',
                effects: { tokenMultiplier: 0.7, type: 'economic' }
            },

            // Combat Events
            'corporate_raid': {
                name: 'Corporate Security Raid',
                duration: 1200000, // 20 minutes
                rarity: 'uncommon',
                description: 'Corporate security forces are patrolling the streets',
                effects: { enemySpawnRate: 2.0, enemyDifficulty: 1.3, type: 'combat' }
            },
            'gang_war': {
                name: 'Gang Territory War',
                duration: 2400000, // 40 minutes
                rarity: 'epic',
                description: 'Rival gangs are fighting for control of districts',
                effects: { pvpRewards: 2.0, neutralZoneDamage: 1.5, type: 'combat' }
            },

            // Hacking Events
            'data_breach': {
                name: 'Massive Data Breach',
                duration: 1500000, // 25 minutes
                rarity: 'rare',
                description: 'Corporate data is leaking - hacking rewards doubled',
                effects: { hackingRewards: 2.0, firewallWeakness: 0.7, type: 'hacking' }
            },
            'net_outage': {
                name: 'Network Outage',
                duration: 600000, // 10 minutes
                rarity: 'common',
                description: 'Network connectivity is unstable',
                effects: { connectionStability: 0.5, netrunningDifficulty: 1.5, type: 'hacking' }
            },

            // Resource Events
            'resource_boom': {
                name: 'Resource Boom',
                duration: 2100000, // 35 minutes
                rarity: 'uncommon',
                description: 'Rare materials are abundant in all zones',
                effects: { resourceDropRate: 2.5, rareResourceChance: 1.8, type: 'resource' }
            },
            'scavenger_hunt': {
                name: 'Elite Scavenger Hunt',
                duration: 1800000, // 30 minutes
                rarity: 'epic',
                description: 'High-value tech scraps are scattered throughout the city',
                effects: { eliteLootChance: 3.0, scavengerRewards: 2.0, type: 'resource' }
            },

            // Social Events
            'guild_challenge': {
                name: 'Guild Championship',
                duration: 3600000, // 1 hour
                rarity: 'legendary',
                description: 'Guilds compete for territory and rewards',
                effects: { guildRewards: 3.0, territoryControl: true, type: 'social' }
            },
            'festival_neon': {
                name: 'Neon District Festival',
                duration: 2700000, // 45 minutes
                rarity: 'rare',
                description: 'Celebrate with boosted experience and social bonuses',
                effects: { xpMultiplier: 1.5, socialRewards: 1.8, type: 'social' }
            }
        };

        // Event scheduling intervals (in milliseconds)
        this.scheduleIntervals = {
            common: 3600000,     // Every hour
            uncommon: 7200000,   // Every 2 hours
            rare: 14400000,      // Every 4 hours
            epic: 28800000,      // Every 8 hours
            legendary: 86400000  // Every 24 hours
        };

        this.lastEventTime = Date.now();
        this.initializeEventSchedule();
    }

    initializeEventSchedule() {
        // Schedule initial events
        const now = Date.now();

        Object.keys(this.eventTypes).forEach(eventType => {
            const event = this.eventTypes[eventType];
            const nextOccurrence = now + Math.random() * this.scheduleIntervals[event.rarity];
            this.eventSchedule.set(eventType, nextOccurrence);
        });
    }

    generateEvent(eventType) {
        const eventConfig = this.eventTypes[eventType];
        if (!eventConfig) return null;

        const event = {
            id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: eventType,
            name: eventConfig.name,
            description: eventConfig.description,
            startTime: Date.now(),
            endTime: Date.now() + eventConfig.duration,
            effects: eventConfig.effects,
            rarity: eventConfig.rarity,
            active: true
        };

        this.activeEvents.set(event.id, event);
        this.eventHistory.push(event);

        // Keep only last 50 events in history
        if (this.eventHistory.length > 50) {
            this.eventHistory = this.eventHistory.slice(-50);
        }

        console.log(`🚨 ${event.name} event started! ${event.description}`);
        this.notifyPlayers(event);

        return event;
    }

    endEvent(eventId) {
        const event = this.activeEvents.get(eventId);
        if (!event) return;

        event.active = false;
        event.endTime = Date.now();
        this.activeEvents.delete(eventId);

        console.log(`✅ ${event.name} event has ended.`);
        this.notifyPlayers({ ...event, ended: true });
    }

    notifyPlayers(event) {
        // In a real implementation, this would send notifications to all connected players
        // For now, we'll just log to console with appropriate styling
        const isEnd = event.ended;
        const prefix = isEnd ? '✅' : '🚨';
        const action = isEnd ? 'ended' : 'started';

        console.log(`${prefix} Event ${action}: ${event.name}`);
        console.log(`   ${event.description}`);

        if (!isEnd && event.effects) {
            const effectKeys = Object.keys(event.effects).filter(key => key !== 'type');
            if (effectKeys.length > 0) {
                console.log(`   Effects: ${effectKeys.join(', ')}`);
            }
        }
    }

    getActiveEvents() {
        return Array.from(this.activeEvents.values());
    }

    getEventHistory(limit = 10) {
        return this.eventHistory.slice(-limit);
    }

    getUpcomingEvents() {
        const now = Date.now();
        const upcoming = [];

        this.eventSchedule.forEach((nextTime, eventType) => {
            if (nextTime > now) {
                const timeUntil = nextTime - now;
                const event = this.eventTypes[eventType];
                upcoming.push({
                    type: eventType,
                    name: event.name,
                    timeUntil: timeUntil,
                    rarity: event.rarity
                });
            }
        });

        return upcoming.sort((a, b) => a.timeUntil - b.timeUntil);
    }

    checkEventSchedule() {
        const now = Date.now();

        this.eventSchedule.forEach((nextTime, eventType) => {
            if (now >= nextTime) {
                // Time to trigger this event
                this.generateEvent(eventType);

                // Schedule next occurrence
                const event = this.eventTypes[eventType];
                const interval = this.scheduleIntervals[event.rarity];
                const variance = interval * 0.2; // 20% variance
                const nextOccurrence = now + interval + (Math.random() - 0.5) * variance;
                this.eventSchedule.set(eventType, nextOccurrence);
            }
        });
    }

    update() {
        const now = Date.now();

        // Check for scheduled events
        this.checkEventSchedule();

        // Check for expired events
        this.activeEvents.forEach((event, eventId) => {
            if (now >= event.endTime) {
                this.endEvent(eventId);
            }
        });

        // Update event effects (could be used for gradual changes)
        this.activeEvents.forEach(event => {
            // Could implement gradual effect changes here
            // For example, effects that ramp up or down over time
        });
    }

    // Legacy methods for backward compatibility
    boomSpawn() {
        return this.generateEvent('resource_boom');
    }

    seasonalGen() {
        return this.generateEvent('festival_neon');
    }

    // Force trigger an event (for testing/admin purposes)
    triggerEvent(eventType) {
        if (this.eventTypes[eventType]) {
            return this.generateEvent(eventType);
        } else {
            console.warn(`Unknown event type: ${eventType}`);
            return null;
        }
    }

    // Get current event effects applied to a player/location
    getCurrentEffects() {
        const effects = {
            economic: {},
            combat: {},
            hacking: {},
            resource: {},
            social: {}
        };

        this.activeEvents.forEach(event => {
            const type = event.effects.type;
            if (effects[type]) {
                Object.assign(effects[type], event.effects);
            }
        });

        return effects;
    }
}

export default Events;