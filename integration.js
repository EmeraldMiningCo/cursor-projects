class Integration {
    constructor(scene) {
        this.scene = scene;
        this.systems = new Map();
        this.eventQueue = [];
        this.achievements = new Set();
        this.unlocks = new Map();
        this.crossSystemEffects = new Map();
        this.systemDependencies = new Map();
        this.performanceMetrics = new Map();
        this.validationErrors = [];

        // Initialize system references
        this.initializeSystemReferences();
        this.setupEventHandling();
        this.initializeAchievements();
        this.setupCrossSystemEffects();
        this.setupDependencies();
    }

    // Initialize references to all game systems
    initializeSystemReferences() {
        const systemNames = [
            'characterCreation', 'bosses', 'forge', 'economy', 'combat',
            'inventory', 'exploration', 'quests', 'guilds', 'housing',
            'crafting', 'skillsCombat', 'skillsCrypto', 'skillsEnhTech',
            'skillsFabSurv', 'pvp', 'raids', 'minigames', 'mounts',
            'navigation', 'socialBasic', 'tycoon', 'leagues', 'dungeons'
        ];

        systemNames.forEach(systemName => {
            if (this.scene[systemName]) {
                this.systems.set(systemName, this.scene[systemName]);
                this.performanceMetrics.set(systemName, {
                    lastUpdate: Date.now(),
                    updateCount: 0,
                    averageUpdateTime: 0,
                    errors: 0
                });
            }
        });

        console.log(`Integration: Initialized ${this.systems.size} game systems`);
    }

    // Setup event handling between systems
    setupEventHandling() {
        this.eventListeners = new Map();

        // Combat events
        this.addEventListener('combat.damageDealt', this.handleCombatDamage.bind(this));
        this.addEventListener('combat.enemyDefeated', this.handleEnemyDefeated.bind(this));
        this.addEventListener('combat.levelUp', this.handleLevelUp.bind(this));

        // Inventory events
        this.addEventListener('inventory.itemAdded', this.handleItemAdded.bind(this));
        this.addEventListener('inventory.itemRemoved', this.handleItemRemoved.bind(this));
        this.addEventListener('inventory.capacityReached', this.handleInventoryFull.bind(this));

        // Economy events
        this.addEventListener('economy.transaction', this.handleTransaction.bind(this));
        this.addEventListener('economy.currencyChanged', this.handleCurrencyChange.bind(this));

        // Forge/Crafting events
        this.addEventListener('forge.itemCrafted', this.handleItemCrafted.bind(this));
        this.addEventListener('crafting.recipeLearned', this.handleRecipeLearned.bind(this));

        // Quest events
        this.addEventListener('quests.completed', this.handleQuestCompleted.bind(this));
        this.addEventListener('quests.objectiveUpdated', this.handleQuestObjective.bind(this));

        // Guild events
        this.addEventListener('guilds.joined', this.handleGuildJoined.bind(this));
        this.addEventListener('guilds.contribution', this.handleGuildContribution.bind(this));
    }

    // Add event listener
    addEventListener(eventType, handler) {
        if (!this.eventListeners.has(eventType)) {
            this.eventListeners.set(eventType, []);
        }
        this.eventListeners.get(eventType).push(handler);
    }

    // Emit event to all registered listeners
    emitEvent(eventType, data) {
        this.eventQueue.push({ type: eventType, data, timestamp: Date.now() });

        if (this.eventListeners.has(eventType)) {
            this.eventListeners.get(eventType).forEach(handler => {
                try {
                    handler(data);
                } catch (error) {
                    console.error(`Integration: Error handling event ${eventType}:`, error);
                    this.logError(`Event handler error for ${eventType}`, error);
                }
            });
        }
    }

    // Handle combat damage events
    handleCombatDamage(data) {
        const { damage, targetType, weaponType } = data;

        // Update economy based on combat activity
        if (this.systems.has('economy')) {
            this.systems.get('economy').addExperience('combat', damage * 0.1);
        }

        // Check weapon durability if using forge system
        if (weaponType && this.systems.has('forge')) {
            this.systems.get('forge').reduceWeaponDurability(weaponType, damage * 0.01);
        }

        // Update quest progress for combat objectives
        if (this.systems.has('quests')) {
            this.systems.get('quests').updateCombatObjective(damage);
        }
    }

    // Handle enemy defeated events
    handleEnemyDefeated(data) {
        const { enemyType, experience, loot } = data;

        // Add loot to inventory
        if (loot && this.systems.has('inventory')) {
            loot.forEach(item => {
                this.systems.get('inventory').addItem(item);
            });
        }

        // Add experience to relevant skills
        if (this.systems.has('skillsCombat')) {
            this.systems.get('skillsCombat').addExperience(experience);
        }

        // Update quests
        if (this.systems.has('quests')) {
            this.systems.get('quests').updateKillObjective(enemyType);
        }

        // Check for achievements
        this.checkCombatAchievements(data);
    }

    // Handle level up events
    handleLevelUp(data) {
        const { newLevel, skillType } = data;

        // Unlock new content based on level
        this.checkLevelUnlocks(newLevel, skillType);

        // Update cross-system effects
        this.updateCrossSystemEffects();

        // Emit level up celebration event
        this.emitEvent('integration.levelUp', { level: newLevel, skillType });
    }

    // Handle item added to inventory
    handleItemAdded(data) {
        const { item, quantity } = data;

        // Update economy value
        if (this.systems.has('economy') && item.value) {
            this.systems.get('economy').updateInventoryValue(item.value * quantity);
        }

        // Check crafting requirements
        if (this.systems.has('crafting')) {
            this.systems.get('crafting').checkRecipeUnlocks();
        }

        // Update quest progress
        if (this.systems.has('quests')) {
            this.systems.get('quests').updateCollectionObjective(item.id, quantity);
        }
    }

    // Handle item removed from inventory
    handleItemRemoved(data) {
        const { item, quantity } = data;

        // Update economy value
        if (this.systems.has('economy') && item.value) {
            this.systems.get('economy').updateInventoryValue(-(item.value * quantity));
        }
    }

    // Handle inventory full events
    handleInventoryFull(data) {
        // Suggest selling items or upgrading inventory
        if (this.systems.has('housing')) {
            this.systems.get('housing').suggestInventoryUpgrade();
        }

        // Emit notification
        this.emitEvent('integration.inventoryFull', data);
    }

    // Handle transactions
    handleTransaction(data) {
        const { type, amount, currency } = data;

        // Validate currency limits
        this.validateCurrencyLimits(currency, amount);

        // Update related systems based on transaction
        if (type === 'purchase' && this.systems.has('inventory')) {
            this.systems.get('inventory').validatePurchase(amount);
        }

        // Update guild contributions if applicable
        if (this.systems.has('guilds') && data.guildContribution) {
            this.systems.get('guilds').addContribution(data.guildContribution);
        }
    }

    // Handle currency changes
    handleCurrencyChange(data) {
        const { currency, amount, reason } = data;

        // Update related systems based on currency change
        if (reason === 'combat_reward' && this.systems.has('combat')) {
            this.systems.get('combat').updateRewardMultiplier(amount);
        }

        // Update wealth-based effects
        this.updateWealthEffects(amount);
    }

    // Handle crafted items
    handleItemCrafted(data) {
        const { item, materials, skillGained } = data;

        // Add to inventory
        if (this.systems.has('inventory')) {
            this.systems.get('inventory').addItem(item);
        }

        // Update skills
        if (skillGained && this.systems.has('skillsFabSurv')) {
            this.systems.get('skillsFabSurv').addExperience(skillGained);
        }

        // Check for crafting achievements
        this.checkCraftingAchievements(data);

        // Update economy
        if (this.systems.has('economy')) {
            this.systems.get('economy').updateCraftedValue(item.value || 0);
        }
    }

    // Handle learned recipes
    handleRecipeLearned(data) {
        const { recipe, skillRequired } = data;

        // Update crafting system
        if (this.systems.has('crafting')) {
            this.systems.get('crafting').addRecipe(recipe);
        }

        // Check for unlock chains
        this.checkRecipeUnlockChain(recipe);
    }

    // Handle quest completion
    handleQuestCompleted(data) {
        const { questId, rewards } = data;

        // Process rewards
        if (rewards) {
            if (rewards.items && this.systems.has('inventory')) {
                rewards.items.forEach(item => {
                    this.systems.get('inventory').addItem(item);
                });
            }

            if (rewards.experience && this.systems.has('skillsCombat')) {
                this.systems.get('skillsCombat').addExperience(rewards.experience);
            }

            if (rewards.currency && this.systems.has('economy')) {
                this.systems.get('economy').addCurrency(rewards.currency);
            }
        }

        // Check for quest chain unlocks
        this.checkQuestChainUnlocks(questId);

        // Update achievements
        this.checkQuestAchievements(data);
    }

    // Handle quest objective updates
    handleQuestObjective(data) {
        const { objectiveType, progress } = data;

        // Update related systems based on objective type
        switch (objectiveType) {
            case 'combat':
                if (this.systems.has('combat')) {
                    this.systems.get('combat').updateQuestProgress(progress);
                }
                break;
            case 'exploration':
                if (this.systems.has('exploration')) {
                    this.systems.get('exploration').updateQuestProgress(progress);
                }
                break;
            case 'crafting':
                if (this.systems.has('crafting')) {
                    this.systems.get('crafting').updateQuestProgress(progress);
                }
                break;
        }
    }

    // Handle guild joined events
    handleGuildJoined(data) {
        const { guildId, memberRole } = data;

        // Update social connections
        if (this.systems.has('socialBasic')) {
            this.systems.get('socialBasic').addGuildConnection(guildId);
        }

        // Unlock guild-specific content
        this.unlockGuildContent(guildId, memberRole);
    }

    // Handle guild contributions
    handleGuildContribution(data) {
        const { contributionType, amount } = data;

        // Update guild reputation
        if (this.systems.has('guilds')) {
            this.systems.get('guilds').updateReputation(amount);
        }

        // Check for guild achievement progress
        this.checkGuildAchievements(data);
    }

    // Initialize achievement system
    initializeAchievements() {
        this.achievementDefinitions = {
            'first_kill': { name: 'First Blood', description: 'Defeat your first enemy', unlocked: false },
            'combat_master': { name: 'Combat Master', description: 'Reach level 50 in combat', unlocked: false },
            'craftsman': { name: 'Master Craftsman', description: 'Craft 100 items', unlocked: false },
            'merchant': { name: 'Merchant Prince', description: 'Earn 10,000 currency', unlocked: false },
            'explorer': { name: 'Explorer', description: 'Discover 50 locations', unlocked: false },
            'guild_leader': { name: 'Guild Leader', description: 'Lead a guild to victory', unlocked: false },
            'quest_hero': { name: 'Quest Hero', description: 'Complete 25 quests', unlocked: false }
        };
    }

    // Check combat achievements
    checkCombatAchievements(data) {
        const { enemyType, experience } = data;

        if (enemyType === 'goblin' && !this.achievements.has('first_kill')) {
            this.unlockAchievement('first_kill');
        }

        // Track total combat experience for combat master achievement
        this.combatExperience = (this.combatExperience || 0) + experience;
        if (this.combatExperience >= 10000 && !this.achievements.has('combat_master')) {
            this.unlockAchievement('combat_master');
        }
    }

    // Check crafting achievements
    checkCraftingAchievements(data) {
        this.craftedItems = (this.craftedItems || 0) + 1;

        if (this.craftedItems >= 100 && !this.achievements.has('craftsman')) {
            this.unlockAchievement('craftsman');
        }
    }

    // Check quest achievements
    checkQuestAchievements(data) {
        this.completedQuests = (this.completedQuests || 0) + 1;

        if (this.completedQuests >= 25 && !this.achievements.has('quest_hero')) {
            this.unlockAchievement('quest_hero');
        }
    }

    // Check guild achievements
    checkGuildAchievements(data) {
        // Implementation for guild achievements
        if (data.contributionType === 'raid_win' && !this.achievements.has('guild_leader')) {
            this.unlockAchievement('guild_leader');
        }
    }

    // Unlock achievement
    unlockAchievement(achievementId) {
        if (this.achievementDefinitions[achievementId] && !this.achievements.has(achievementId)) {
            this.achievements.add(achievementId);
            console.log(`Achievement unlocked: ${this.achievementDefinitions[achievementId].name}`);

            // Emit achievement event
            this.emitEvent('integration.achievementUnlocked', {
                achievementId,
                achievement: this.achievementDefinitions[achievementId]
            });

            // Grant achievement rewards
            this.grantAchievementRewards(achievementId);
        }
    }

    // Grant rewards for achievements
    grantAchievementRewards(achievementId) {
        const rewards = {
            'first_kill': [{ type: 'currency', amount: 100 }],
            'combat_master': [{ type: 'item', id: 'legendary_weapon' }],
            'craftsman': [{ type: 'item', id: 'master_workbench' }],
            'merchant': [{ type: 'currency', amount: 1000 }],
            'explorer': [{ type: 'mount', id: 'explorers_steed' }],
            'guild_leader': [{ type: 'title', id: 'guild_master' }],
            'quest_hero': [{ type: 'item', id: 'heroic_cape' }]
        };

        if (rewards[achievementId]) {
            rewards[achievementId].forEach(reward => {
                this.grantReward(reward);
            });
        }
    }

    // Grant individual reward
    grantReward(reward) {
        switch (reward.type) {
            case 'currency':
                if (this.systems.has('economy')) {
                    this.systems.get('economy').addCurrency(reward.amount);
                }
                break;
            case 'item':
                if (this.systems.has('inventory')) {
                    this.systems.get('inventory').addItem({ id: reward.id, quantity: 1 });
                }
                break;
            case 'mount':
                if (this.systems.has('mounts')) {
                    this.systems.get('mounts').unlockMount(reward.id);
                }
                break;
            case 'title':
                // Add title system integration
                this.unlockTitle(reward.id);
                break;
        }
    }

    // Check level-based unlocks
    checkLevelUnlocks(level, skillType) {
        const unlocks = {
            5: ['basic_crafting', 'simple_weapons'],
            10: ['intermediate_crafting', 'guild_membership'],
            15: ['advanced_crafting', 'mount_training'],
            20: ['expert_crafting', 'housing_upgrades'],
            25: ['master_crafting', 'raid_participation'],
            30: ['legendary_crafting', 'guild_leadership'],
            40: ['mythic_crafting', 'world_events'],
            50: ['godlike_crafting', 'legendary_titles']
        };

        if (unlocks[level]) {
            unlocks[level].forEach(unlockId => {
                this.unlockFeature(unlockId);
            });
        }
    }

    // Unlock feature
    unlockFeature(featureId) {
        if (!this.unlocks.has(featureId)) {
            this.unlocks.set(featureId, true);
            console.log(`Feature unlocked: ${featureId}`);

            // Apply feature unlock to relevant systems
            this.applyFeatureUnlock(featureId);
        }
    }

    // Apply feature unlock to systems
    applyFeatureUnlock(featureId) {
        switch (featureId) {
            case 'basic_crafting':
                if (this.systems.has('crafting')) {
                    this.systems.get('crafting').unlockBasicRecipes();
                }
                break;
            case 'guild_membership':
                if (this.systems.has('guilds')) {
                    this.systems.get('guilds').enableMembership();
                }
                break;
            case 'mount_training':
                if (this.systems.has('mounts')) {
                    this.systems.get('mounts').enableTraining();
                }
                break;
            case 'raid_participation':
                if (this.systems.has('raids')) {
                    this.systems.get('raids').enableParticipation();
                }
                break;
        }
    }

    // Setup cross-system effects
    setupCrossSystemEffects() {
        this.crossSystemEffects.set('wealth_multiplier', {
            condition: (data) => data.currency > 10000,
            effects: [
                { system: 'combat', modifier: 'damage', value: 1.1 },
                { system: 'crafting', modifier: 'speed', value: 1.05 }
            ]
        });

        this.crossSystemEffects.set('guild_bonus', {
            condition: (data) => this.systems.get('guilds')?.isMember || false,
            effects: [
                { system: 'combat', modifier: 'experience', value: 1.2 },
                { system: 'economy', modifier: 'income', value: 1.15 }
            ]
        });

        this.crossSystemEffects.set('skill_synergy', {
            condition: (data) => data.combinedSkillLevel > 100,
            effects: [
                { system: 'combat', modifier: 'critical', value: 1.25 },
                { system: 'crafting', modifier: 'quality', value: 1.3 }
            ]
        });
    }

    // Update cross-system effects
    updateCrossSystemEffects() {
        this.crossSystemEffects.forEach((effectConfig, effectId) => {
            if (this.evaluateEffectCondition(effectConfig.condition)) {
                this.applyCrossSystemEffect(effectConfig.effects);
            }
        });
    }

    // Evaluate effect condition
    evaluateEffectCondition(condition) {
        try {
            // Get current game state data
            const gameState = this.getCurrentGameState();
            return condition(gameState);
        } catch (error) {
            console.error('Integration: Error evaluating effect condition:', error);
            return false;
        }
    }

    // Apply cross-system effect
    applyCrossSystemEffect(effects) {
        effects.forEach(effect => {
            if (this.systems.has(effect.system)) {
                const system = this.systems.get(effect.system);
                if (system.applyModifier) {
                    system.applyModifier(effect.modifier, effect.value);
                }
            }
        });
    }

    // Setup system dependencies
    setupDependencies() {
        this.systemDependencies.set('crafting', ['inventory', 'skillsFabSurv']);
        this.systemDependencies.set('combat', ['inventory', 'skillsCombat']);
        this.systemDependencies.set('forge', ['inventory', 'crafting', 'skillsEnhTech']);
        this.systemDependencies.set('guilds', ['socialBasic']);
        this.systemDependencies.set('raids', ['guilds', 'combat']);
        this.systemDependencies.set('housing', ['economy', 'inventory']);
        this.systemDependencies.set('mounts', ['economy']);
        this.systemDependencies.set('pvp', ['combat', 'skillsCombat']);
    }

    // Check system dependencies
    checkDependencies(systemName) {
        const dependencies = this.systemDependencies.get(systemName);
        if (!dependencies) return true;

        return dependencies.every(dep => this.systems.has(dep));
    }

    // Validate system initialization
    validateSystemInitialization() {
        const missingSystems = [];
        const failedDependencies = [];

        this.systemDependencies.forEach((deps, system) => {
            if (!this.systems.has(system)) {
                missingSystems.push(system);
            } else {
                deps.forEach(dep => {
                    if (!this.systems.has(dep)) {
                        failedDependencies.push(`${system} -> ${dep}`);
                    }
                });
            }
        });

        if (missingSystems.length > 0) {
            this.logError('Missing systems', { missingSystems });
        }

        if (failedDependencies.length > 0) {
            this.logError('Failed dependencies', { failedDependencies });
        }

        return missingSystems.length === 0 && failedDependencies.length === 0;
    }

    // Validate currency limits
    validateCurrencyLimits(currency, amount) {
        const limits = {
            'gold': 999999,
            'gems': 9999,
            'tokens': 99999
        };

        if (limits[currency] && amount > limits[currency]) {
            this.logError(`Currency limit exceeded for ${currency}`, { amount, limit: limits[currency] });
            return false;
        }

        return true;
    }

    // Update wealth-based effects
    updateWealthEffects(amount) {
        const wealthTiers = {
            'poor': 0,
            'modest': 1000,
            'wealthy': 10000,
            'rich': 50000,
            'elite': 100000
        };

        let currentTier = 'poor';
        for (const [tier, threshold] of Object.entries(wealthTiers)) {
            if (amount >= threshold) {
                currentTier = tier;
            }
        }

        // Apply wealth-based modifiers
        this.applyWealthModifiers(currentTier);
    }

    // Apply wealth modifiers
    applyWealthModifiers(tier) {
        const modifiers = {
            'poor': { combat: 1.0, crafting: 1.0, reputation: 1.0 },
            'modest': { combat: 1.05, crafting: 1.02, reputation: 1.1 },
            'wealthy': { combat: 1.1, crafting: 1.05, reputation: 1.2 },
            'rich': { combat: 1.15, crafting: 1.1, reputation: 1.3 },
            'elite': { combat: 1.25, crafting: 1.2, reputation: 1.5 }
        };

        const tierModifiers = modifiers[tier];
        if (tierModifiers) {
            Object.entries(tierModifiers).forEach(([system, modifier]) => {
                if (this.systems.has(system)) {
                    this.systems.get(system).applyWealthModifier(modifier);
                }
            });
        }
    }

    // Check quest chain unlocks
    checkQuestChainUnlocks(questId) {
        const questChains = {
            'tutorial_combat': ['tutorial_gathering', 'tutorial_crafting'],
            'main_story_1': ['main_story_2', 'side_quest_1'],
            'guild_quest_1': ['guild_quest_2', 'guild_quest_3']
        };

        if (questChains[questId]) {
            questChains[questId].forEach(nextQuest => {
                if (this.systems.has('quests')) {
                    this.systems.get('quests').unlockQuest(nextQuest);
                }
            });
        }
    }

    // Check recipe unlock chains
    checkRecipeUnlockChain(recipe) {
        const recipeChains = {
            'basic_sword': ['iron_sword', 'steel_sword'],
            'basic_armor': ['iron_armor', 'steel_armor'],
            'simple_potion': ['healing_potion', 'mana_potion']
        };

        if (recipeChains[recipe.id]) {
            recipeChains[recipe.id].forEach(nextRecipe => {
                if (this.systems.has('crafting')) {
                    this.systems.get('crafting').unlockRecipe(nextRecipe);
                }
            });
        }
    }

    // Unlock guild-specific content
    unlockGuildContent(guildId, memberRole) {
        const guildContent = {
            'warriors_guild': {
                'member': ['warrior_training', 'combat_quests'],
                'officer': ['advanced_training', 'guild_raids'],
                'leader': ['master_training', 'guild_management']
            },
            'merchants_guild': {
                'member': ['trading_routes', 'market_access'],
                'officer': ['bulk_trading', 'guild_markets'],
                'leader': ['trade_monopoly', 'market_control']
            },
            'craftsmen_guild': {
                'member': ['guild_recipes', 'material_discounts'],
                'officer': ['advanced_recipes', 'bulk_crafting'],
                'leader': ['master_recipes', 'guild_workshop']
            }
        };

        if (guildContent[guildId] && guildContent[guildId][memberRole]) {
            guildContent[guildId][memberRole].forEach(content => {
                this.unlockFeature(content);
            });
        }
    }

    // Unlock title
    unlockTitle(titleId) {
        if (this.systems.has('characterCreation')) {
            this.systems.get('characterCreation').addTitle(titleId);
        }
    }

    // Get current game state for effects
    getCurrentGameState() {
        return {
            currency: this.systems.get('economy')?.getTotalCurrency() || 0,
            combinedSkillLevel: this.calculateCombinedSkillLevel(),
            guildMember: this.systems.get('guilds')?.isMember || false,
            inventoryValue: this.systems.get('inventory')?.getTotalValue() || 0
        };
    }

    // Calculate combined skill level
    calculateCombinedSkillLevel() {
        let totalLevel = 0;

        const skillSystems = ['skillsCombat', 'skillsCrypto', 'skillsEnhTech', 'skillsFabSurv'];
        skillSystems.forEach(systemName => {
            if (this.systems.has(systemName)) {
                totalLevel += this.systems.get(systemName).getTotalLevel() || 0;
            }
        });

        return totalLevel;
    }

    // Log error
    logError(message, data) {
        const error = {
            message,
            data,
            timestamp: Date.now(),
            systemState: this.getSystemHealth()
        };

        this.validationErrors.push(error);
        console.error('Integration Error:', error);
    }

    // Get system health status
    getSystemHealth() {
        const health = {};

        this.systems.forEach((system, name) => {
            health[name] = {
                initialized: true,
                lastUpdate: this.performanceMetrics.get(name)?.lastUpdate || 0,
                errorCount: this.performanceMetrics.get(name)?.errors || 0
            };
        });

        return health;
    }

    // Process event queue
    processEventQueue() {
        const now = Date.now();
        const maxAge = 30000; // 30 seconds

        // Remove old events
        this.eventQueue = this.eventQueue.filter(event => now - event.timestamp < maxAge);

        // Process pending events
        while (this.eventQueue.length > 0) {
            const event = this.eventQueue.shift();
            // Events are already processed in emitEvent, this is for cleanup
        }
    }

    // Performance monitoring
    updatePerformanceMetrics(systemName, updateTime) {
        const metrics = this.performanceMetrics.get(systemName);
        if (metrics) {
            metrics.lastUpdate = Date.now();
            metrics.updateCount++;
            metrics.averageUpdateTime = (metrics.averageUpdateTime + updateTime) / 2;
        }
    }

    // Get performance report
    getPerformanceReport() {
        const report = {};

        this.performanceMetrics.forEach((metrics, systemName) => {
            report[systemName] = {
                updatesPerSecond: metrics.updateCount / ((Date.now() - metrics.lastUpdate) / 1000),
                averageUpdateTime: metrics.averageUpdateTime,
                totalUpdates: metrics.updateCount,
                errorRate: metrics.errors / metrics.updateCount
            };
        });

        return report;
    }

    // Total unlock logic - main method
    totalUnlock() {
        const unlockedFeatures = Array.from(this.unlocks.keys());
        const achievements = Array.from(this.achievements);
        const systemHealth = this.getSystemHealth();

        return {
            unlockedFeatures,
            achievements,
            systemHealth,
            crossSystemEffects: Array.from(this.crossSystemEffects.keys()),
            validationErrors: this.validationErrors.length
        };
    }

    // Main update method
    update(deltaTime) {
        const startTime = Date.now();

        try {
            // Process event queue
            this.processEventQueue();

            // Update cross-system effects
            this.updateCrossSystemEffects();

            // Validate system health
            this.validateSystemHealth();

            // Update performance metrics
            this.updatePerformanceMetrics('integration', Date.now() - startTime);

        } catch (error) {
            console.error('Integration: Update error:', error);
            this.logError('Update cycle error', error);
            this.performanceMetrics.get('integration').errors++;
        }
    }

    // Validate system health
    validateSystemHealth() {
        this.systems.forEach((system, name) => {
            try {
                if (system.validateHealth) {
                    const health = system.validateHealth();
                    if (!health) {
                        this.logError(`System health check failed: ${name}`);
                    }
                }
            } catch (error) {
                this.logError(`System health validation error: ${name}`, error);
                this.performanceMetrics.get(name).errors++;
            }
        });
    }

    // Get integration status
    getStatus() {
        return {
            systemsActive: this.systems.size,
            eventsQueued: this.eventQueue.length,
            achievementsUnlocked: this.achievements.size,
            featuresUnlocked: this.unlocks.size,
            validationErrors: this.validationErrors.length,
            performanceReport: this.getPerformanceReport()
        };
    }

    // Reset integration state (for testing/debugging)
    reset() {
        this.eventQueue = [];
        this.achievements.clear();
        this.unlocks.clear();
        this.validationErrors = [];
        this.performanceMetrics.clear();

        // Reinitialize
        this.initializeSystemReferences();
        this.setupEventHandling();
        this.initializeAchievements();
        this.setupCrossSystemEffects();
        this.setupDependencies();

        console.log('Integration: State reset complete');
    }