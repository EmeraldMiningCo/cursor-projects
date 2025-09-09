class Tycoon {
    constructor(scene) {
        this.scene = scene;

        // Core tycoon properties
        this.tycoonLevel = 1;
        this.experience = 0;
        this.experienceToNext = 1000;
        this.skillChain = [];
        this.passiveBonuses = {};

        // Resource management
        this.resources = {
            credits: 1000,
            crypto: 0,
            energy: 100,
            processingPower: 10,
            bandwidth: 5
        };

        // Building management
        this.buildings = {
            cryptoMiners: { count: 0, level: 1, efficiency: 1.0 },
            dataCenters: { count: 0, level: 1, efficiency: 1.0 },
            tradingBots: { count: 0, level: 1, efficiency: 1.0 },
            securityNodes: { count: 0, level: 1, efficiency: 1.0 },
            networkHubs: { count: 0, level: 1, efficiency: 1.0 }
        };

        // Automation systems
        this.automation = {
            autoMining: false,
            autoTrading: false,
            autoDefense: false,
            autoExpansion: false,
            managerBots: 0
        };

        // Upgrade costs and effects
        this.upgradeCosts = this.initializeUpgradeCosts();
        this.buildingCosts = this.initializeBuildingCosts();

        // Production rates (per second)
        this.productionRates = {
            cryptoMiners: 0.5, // crypto per second
            dataCenters: 2,    // processing power per second
            tradingBots: 1,    // credits per second
            securityNodes: 0.1, // defense bonus per second
            networkHubs: 0.2   // bandwidth per second
        };

        // Efficiency modifiers
        this.efficiencyModifiers = {
            cryptoMiners: 1.0,
            dataCenters: 1.0,
            tradingBots: 1.0,
            securityNodes: 1.0,
            networkHubs: 1.0
        };

        // Market data
        this.marketData = {
            cryptoPrice: 100,
            volatility: 0.05,
            trend: 'stable'
        };

        // Achievements system
        this.achievements = {
            unlocked: new Set(),
            milestones: this.initializeAchievements()
        };

        // Quest system
        this.quests = {
            available: this.initializeQuests(),
            active: new Map(),
            completed: new Set()
        };

        // Tutorial system
        this.tutorial = {
            steps: this.initializeTutorialSteps(),
            currentStep: 0,
            completed: false,
            active: false
        };

        // Initialize systems
        this.lastUpdateTime = Date.now();
        this.initializeTycoon();
    }

    initializeTycoon() {
        console.log('🎯 Tycoon Empire Initialized');
        this.updateProductionRates();
        this.calculatePassiveBonuses();
    }

    initializeUpgradeCosts() {
        return {
            tycoonLevel: (level) => Math.floor(1000 * Math.pow(1.5, level - 1)),
            buildingLevel: (buildingType, currentLevel) => {
                const baseCosts = {
                    cryptoMiners: { credits: 500, crypto: 10 },
                    dataCenters: { credits: 2000, crypto: 25 },
                    tradingBots: { credits: 1500, crypto: 15 },
                    securityNodes: { credits: 3000, crypto: 50 },
                    networkHubs: { credits: 2500, crypto: 30 }
                };
                const cost = baseCosts[buildingType];
                const multiplier = Math.pow(1.3, currentLevel - 1);
                return {
                    credits: Math.floor(cost.credits * multiplier),
                    crypto: Math.floor(cost.crypto * multiplier)
                };
            }
        };
    }

    initializeBuildingCosts() {
        return {
            cryptoMiners: { credits: 1000, crypto: 20, energy: 5 },
            dataCenters: { credits: 5000, crypto: 50, energy: 15 },
            tradingBots: { credits: 3000, crypto: 30, energy: 8 },
            securityNodes: { credits: 8000, crypto: 100, energy: 20 },
            networkHubs: { credits: 6000, crypto: 75, energy: 12 }
        };
    }

    initializeAchievements() {
        return {
            // Level-based achievements
            first_empire: {
                id: 'first_empire',
                name: 'First Empire',
                description: 'Reach tycoon level 2',
                icon: '🏰',
                condition: (tycoon) => tycoon.tycoonLevel >= 2,
                reward: { credits: 1000, experience: 100 },
                rarity: 'common'
            },
            tycoon_novice: {
                id: 'tycoon_novice',
                name: 'Tycoon Novice',
                description: 'Reach tycoon level 5',
                icon: '👶',
                condition: (tycoon) => tycoon.tycoonLevel >= 5,
                reward: { credits: 2500, crypto: 50, experience: 250 },
                rarity: 'uncommon'
            },
            tycoon_expert: {
                id: 'tycoon_expert',
                name: 'Tycoon Expert',
                description: 'Reach tycoon level 10',
                icon: '🎓',
                condition: (tycoon) => tycoon.tycoonLevel >= 10,
                reward: { credits: 10000, crypto: 200, experience: 1000 },
                rarity: 'rare'
            },
            tycoon_master: {
                id: 'tycoon_master',
                name: 'Tycoon Master',
                description: 'Reach tycoon level 25',
                icon: '👑',
                condition: (tycoon) => tycoon.tycoonLevel >= 25,
                reward: { credits: 50000, crypto: 1000, experience: 5000 },
                rarity: 'epic'
            },

            // Building achievements
            first_building: {
                id: 'first_building',
                name: 'First Building',
                description: 'Build your first building',
                icon: '🏗️',
                condition: (tycoon) => Object.values(tycoon.buildings).some(b => b.count > 0),
                reward: { credits: 500, experience: 50 },
                rarity: 'common'
            },
            crypto_miner: {
                id: 'crypto_miner',
                name: 'Crypto Miner',
                description: 'Build 10 crypto miners',
                icon: '⛏️',
                condition: (tycoon) => tycoon.buildings.cryptoMiners.count >= 10,
                reward: { credits: 5000, crypto: 100, experience: 500 },
                rarity: 'uncommon'
            },
            data_empire: {
                id: 'data_empire',
                name: 'Data Empire',
                description: 'Build 20 data centers',
                icon: '🖥️',
                condition: (tycoon) => tycoon.buildings.dataCenters.count >= 20,
                reward: { credits: 15000, crypto: 300, experience: 1500 },
                rarity: 'rare'
            },
            trading_tycoon: {
                id: 'trading_tycoon',
                name: 'Trading Tycoon',
                description: 'Build 15 trading bots',
                icon: '📈',
                condition: (tycoon) => tycoon.buildings.tradingBots.count >= 15,
                reward: { credits: 20000, crypto: 400, experience: 2000 },
                rarity: 'rare'
            },

            // Resource achievements
            first_crypto: {
                id: 'first_crypto',
                name: 'First Crypto',
                description: 'Earn your first crypto',
                icon: '💰',
                condition: (tycoon) => tycoon.resources.crypto >= 1,
                reward: { credits: 100, experience: 25 },
                rarity: 'common'
            },
            crypto_hoarder: {
                id: 'crypto_hoarder',
                name: 'Crypto Hoarder',
                description: 'Accumulate 1000 crypto',
                icon: '💎',
                condition: (tycoon) => tycoon.resources.crypto >= 1000,
                reward: { credits: 10000, crypto: 100, experience: 1000 },
                rarity: 'rare'
            },
            credit_millionaire: {
                id: 'credit_millionaire',
                name: 'Credit Millionaire',
                description: 'Accumulate 100,000 credits',
                icon: '💵',
                condition: (tycoon) => tycoon.resources.credits >= 100000,
                reward: { credits: 25000, crypto: 500, experience: 2500 },
                rarity: 'epic'
            },

            // Skill chain achievements
            skill_chain_beginner: {
                id: 'skill_chain_beginner',
                name: 'Skill Chain Beginner',
                description: 'Create a skill chain of 3 skills',
                icon: '🔗',
                condition: (tycoon) => tycoon.skillChain.length >= 3,
                reward: { credits: 2000, experience: 200 },
                rarity: 'uncommon'
            },
            skill_chain_master: {
                id: 'skill_chain_master',
                name: 'Skill Chain Master',
                description: 'Create a skill chain of 7 skills',
                icon: '⛓️',
                condition: (tycoon) => tycoon.skillChain.length >= 7,
                reward: { credits: 10000, crypto: 200, experience: 1000 },
                rarity: 'epic'
            },

            // Automation achievements
            automation_activated: {
                id: 'automation_activated',
                name: 'Automation Activated',
                description: 'Enable your first automation feature',
                icon: '🤖',
                condition: (tycoon) => Object.values(tycoon.automation).some(val => val === true),
                reward: { credits: 1500, experience: 150 },
                rarity: 'uncommon'
            },
            fully_automated: {
                id: 'fully_automated',
                name: 'Fully Automated',
                description: 'Enable all automation features',
                icon: '⚡',
                condition: (tycoon) => Object.keys(tycoon.automation).every(key => key === 'managerBots' || tycoon.automation[key] === true),
                reward: { credits: 25000, crypto: 500, experience: 2500 },
                rarity: 'epic'
            },
            manager_empire: {
                id: 'manager_empire',
                name: 'Manager Empire',
                description: 'Hire 10 managers',
                icon: '👔',
                condition: (tycoon) => tycoon.automation.managerBots >= 10,
                reward: { credits: 30000, crypto: 600, experience: 3000 },
                rarity: 'epic'
            },

            // Efficiency achievements
            efficiency_expert: {
                id: 'efficiency_expert',
                name: 'Efficiency Expert',
                description: 'Reach 200% overall efficiency',
                icon: '⚙️',
                condition: (tycoon) => tycoon.passiveBonuses.efficiencyMultiplier >= 2.0,
                reward: { credits: 15000, crypto: 300, experience: 1500 },
                rarity: 'rare'
            },

            // Production achievements
            high_producer: {
                id: 'high_producer',
                name: 'High Producer',
                description: 'Achieve 50 total production per second',
                icon: '📊',
                condition: (tycoon) => Object.values(tycoon.productionRates).reduce((sum, rate) => sum + rate, 0) >= 50,
                reward: { credits: 20000, crypto: 400, experience: 2000 },
                rarity: 'rare'
            },
            production_empire: {
                id: 'production_empire',
                name: 'Production Empire',
                description: 'Achieve 200 total production per second',
                icon: '🏭',
                condition: (tycoon) => Object.values(tycoon.productionRates).reduce((sum, rate) => sum + rate, 0) >= 200,
                reward: { credits: 50000, crypto: 1000, experience: 5000 },
                rarity: 'epic'
            }
        };
    }

    initializeQuests() {
        return {
            // Early game quests
            getting_started: {
                id: 'getting_started',
                title: 'Getting Started',
                description: 'Build your first crypto miner to begin your tycoon empire.',
                objectives: [
                    {
                        description: 'Build 1 crypto miner',
                        check: (tycoon) => tycoon.buildings.cryptoMiners.count >= 1,
                        completed: false
                    }
                ],
                rewards: { credits: 1000, crypto: 25, experience: 100 },
                category: 'tutorial'
            },

            first_profits: {
                id: 'first_profits',
                title: 'First Profits',
                description: 'Earn your first 100 crypto through mining.',
                objectives: [
                    {
                        description: 'Accumulate 100 crypto',
                        check: (tycoon) => tycoon.resources.crypto >= 100,
                        completed: false
                    }
                ],
                rewards: { credits: 2500, crypto: 50, experience: 200 },
                category: 'resource'
            },

            skill_chain_initiate: {
                id: 'skill_chain_initiate',
                title: 'Skill Chain Initiate',
                description: 'Create your first skill chain with 2 skills.',
                objectives: [
                    {
                        description: 'Create a skill chain of 2 skills',
                        check: (tycoon) => tycoon.skillChain.length >= 2,
                        completed: false
                    }
                ],
                rewards: { credits: 1500, experience: 150 },
                category: 'skills'
            },

            // Building expansion quests
            mining_operation: {
                id: 'mining_operation',
                title: 'Mining Operation',
                description: 'Establish a substantial mining operation.',
                objectives: [
                    {
                        description: 'Build 5 crypto miners',
                        check: (tycoon) => tycoon.buildings.cryptoMiners.count >= 5,
                        completed: false
                    },
                    {
                        description: 'Upgrade crypto miners to level 2',
                        check: (tycoon) => tycoon.buildings.cryptoMiners.level >= 2,
                        completed: false
                    }
                ],
                rewards: { credits: 5000, crypto: 100, experience: 500 },
                category: 'expansion'
            },

            trading_network: {
                id: 'trading_network',
                title: 'Trading Network',
                description: 'Build a comprehensive trading network.',
                objectives: [
                    {
                        description: 'Build 3 trading bots',
                        check: (tycoon) => tycoon.buildings.tradingBots.count >= 3,
                        completed: false
                    },
                    {
                        description: 'Enable auto-trading',
                        check: (tycoon) => tycoon.automation.autoTrading,
                        completed: false
                    }
                ],
                rewards: { credits: 7500, crypto: 150, experience: 750 },
                category: 'automation'
            },

            data_empire: {
                id: 'data_empire',
                title: 'Data Empire',
                description: 'Create a powerful data processing empire.',
                objectives: [
                    {
                        description: 'Build 8 data centers',
                        check: (tycoon) => tycoon.buildings.dataCenters.count >= 8,
                        completed: false
                    },
                    {
                        description: 'Reach 20 processing power',
                        check: (tycoon) => tycoon.resources.processingPower >= 20,
                        completed: false
                    }
                ],
                rewards: { credits: 10000, crypto: 200, experience: 1000 },
                category: 'expansion'
            },

            // Advanced quests
            efficiency_master: {
                id: 'efficiency_master',
                title: 'Efficiency Master',
                description: 'Master the art of efficiency in your operations.',
                objectives: [
                    {
                        description: 'Reach 150% overall efficiency',
                        check: (tycoon) => tycoon.passiveBonuses.efficiencyMultiplier >= 1.5,
                        completed: false
                    },
                    {
                        description: 'Create a skill chain of 5 skills',
                        check: (tycoon) => tycoon.skillChain.length >= 5,
                        completed: false
                    }
                ],
                rewards: { credits: 15000, crypto: 300, experience: 1500 },
                category: 'optimization'
            },

            wealth_accumulation: {
                id: 'wealth_accumulation',
                title: 'Wealth Accumulation',
                description: 'Amass a fortune through strategic operations.',
                objectives: [
                    {
                        description: 'Accumulate 50,000 credits',
                        check: (tycoon) => tycoon.resources.credits >= 50000,
                        completed: false
                    },
                    {
                        description: 'Accumulate 500 crypto',
                        check: (tycoon) => tycoon.resources.crypto >= 500,
                        completed: false
                    }
                ],
                rewards: { credits: 25000, crypto: 500, experience: 2500 },
                category: 'wealth'
            },

            // Epic quests
            tycoon_legend: {
                id: 'tycoon_legend',
                title: 'Tycoon Legend',
                description: 'Become a legendary tycoon figure.',
                objectives: [
                    {
                        description: 'Reach tycoon level 15',
                        check: (tycoon) => tycoon.tycoonLevel >= 15,
                        completed: false
                    },
                    {
                        description: 'Complete all automation features',
                        check: (tycoon) => Object.values(tycoon.automation).every(val => val === true || typeof val === 'number'),
                        completed: false
                    },
                    {
                        description: 'Achieve 100 total production per second',
                        check: (tycoon) => Object.values(tycoon.productionRates).reduce((sum, rate) => sum + rate, 0) >= 100,
                        completed: false
                    }
                ],
                rewards: { credits: 100000, crypto: 2000, experience: 10000 },
                category: 'legendary'
            },

            ultimate_empire: {
                id: 'ultimate_empire',
                title: 'Ultimate Empire',
                description: 'Build the ultimate tycoon empire.',
                objectives: [
                    {
                        description: 'Build 25 of each building type',
                        check: (tycoon) => Object.values(tycoon.buildings).every(building => building.count >= 25),
                        completed: false
                    },
                    {
                        description: 'Reach tycoon level 30',
                        check: (tycoon) => tycoon.tycoonLevel >= 30,
                        completed: false
                    },
                    {
                        description: 'Achieve 500 total production per second',
                        check: (tycoon) => Object.values(tycoon.productionRates).reduce((sum, rate) => sum + rate, 0) >= 500,
                        completed: false
                    },
                    {
                        description: 'Hire 20 managers',
                        check: (tycoon) => tycoon.automation.managerBots >= 20,
                        completed: false
                    }
                ],
                rewards: { credits: 500000, crypto: 10000, experience: 50000 },
                category: 'ultimate'
            },

            // Daily/periodic quests
            daily_producer: {
                id: 'daily_producer',
                title: 'Daily Producer',
                description: 'Complete daily production goals.',
                objectives: [
                    {
                        description: 'Produce 1000 crypto in a session',
                        check: (tycoon) => tycoon.sessionStats ? tycoon.sessionStats.cryptoProduced >= 1000 : false,
                        completed: false
                    }
                ],
                rewards: { credits: 2000, crypto: 25, experience: 200 },
                category: 'daily'
            }
        };
    }

    initializeTutorialSteps() {
        return [
            {
                id: 'welcome',
                title: 'Welcome to CryptoScape Tycoon!',
                message: 'Welcome to your tycoon empire! Here you can build automated systems to generate resources and grow your wealth. Let\'s get started with the basics.',
                action: 'Click "Next" to continue',
                completed: false
            },
            {
                id: 'first_building',
                title: 'Your First Building',
                message: 'Buildings are the heart of your tycoon empire. Each building generates different resources automatically. Let\'s start by building a Crypto Miner to begin generating crypto currency.',
                action: 'Build 1 Crypto Miner using the tycoon panel (press T)',
                check: (tycoon) => tycoon.buildings.cryptoMiners.count >= 1,
                completed: false
            },
            {
                id: 'resources_overview',
                title: 'Understanding Resources',
                message: 'Great! Your Crypto Miner is now generating crypto currency automatically. You have several resource types:\n\n💰 Credits: Main currency for buying buildings\n🪙 Crypto: Digital currency, more valuable but volatile\n⚡ Energy: Powers your operations\n🖥️ Processing Power: Enhances efficiency\n🌐 Bandwidth: Network capacity',
                action: 'Wait for your first crypto generation',
                check: (tycoon) => tycoon.resources.crypto >= 1,
                completed: false
            },
            {
                id: 'upgrade_building',
                title: 'Upgrading Buildings',
                message: 'Buildings can be upgraded to increase their efficiency and production. Higher level buildings produce more resources and have better efficiency bonuses.',
                action: 'Upgrade your Crypto Miner to level 2',
                check: (tycoon) => tycoon.buildings.cryptoMiners.level >= 2,
                completed: false
            },
            {
                id: 'skill_chains',
                title: 'Skill Chains',
                message: 'Skill chains provide passive bonuses to your entire empire. Each skill you add to your chain increases production, efficiency, and unlocks new abilities. The longer your chain, the stronger the bonuses!',
                action: 'Create a skill chain with at least 3 skills',
                check: (tycoon) => tycoon.skillChain.length >= 3,
                completed: false
            },
            {
                id: 'automation_basics',
                title: 'Automation Systems',
                message: 'Automation is key to a successful tycoon empire. You can automate mining, trading, defense, and expansion. Start by enabling auto-trading to automatically sell your crypto for credits.',
                action: 'Enable auto-trading in the tycoon panel',
                check: (tycoon) => tycoon.automation.autoTrading,
                completed: false
            },
            {
                id: 'expansion',
                title: 'Expanding Your Empire',
                message: 'Now that you have the basics down, it\'s time to expand! Build different types of buildings to create a balanced economy. Try building a Data Center for processing power and a Trading Bot for automated income.',
                action: 'Build 1 Data Center and 1 Trading Bot',
                check: (tycoon) => tycoon.buildings.dataCenters.count >= 1 && tycoon.buildings.tradingBots.count >= 1,
                completed: false
            },
            {
                id: 'managers',
                title: 'Hiring Managers',
                message: 'Managers are AI assistants that provide efficiency bonuses to all your buildings. They\'re expensive but worth it for large empires. Hire your first manager to boost productivity.',
                action: 'Hire 1 manager',
                check: (tycoon) => tycoon.automation.managerBots >= 1,
                completed: false
            },
            {
                id: 'quests_system',
                title: 'Quest System',
                message: 'The quest system provides goals and challenges to guide your progress. Quests offer rewards and help you discover new strategies. Try accepting and completing a quest from the available quests.',
                action: 'Complete 1 quest',
                check: (tycoon) => tycoon.quests.completed.size >= 1,
                completed: false
            },
            {
                id: 'market_volatility',
                title: 'Market Volatility',
                message: 'The crypto market is volatile! Prices change every 30 seconds. Watch the market trend and sell high, buy low. The market can be bullish (📈), bearish (📉), or stable (➡️).',
                action: 'Observe market changes for 2 minutes',
                check: (tycoon) => false, // This will be manually completed
                completed: false
            },
            {
                id: 'achievements',
                title: 'Achievement System',
                message: 'Achievements track your progress and provide rewards. They range from common to epic rarity. Try to unlock a few achievements by reaching milestones in your empire.',
                action: 'Unlock 3 achievements',
                check: (tycoon) => tycoon.achievements.unlocked.size >= 3,
                completed: false
            },
            {
                id: 'advanced_automation',
                title: 'Advanced Automation',
                message: 'For maximum efficiency, enable all automation features. This includes auto-mining, auto-trading, auto-defense, and auto-expansion. With full automation, your empire will grow even while you\'re away!',
                action: 'Enable all automation features',
                check: (tycoon) => Object.keys(tycoon.automation).every(key =>
                    key === 'managerBots' || tycoon.automation[key] === true),
                completed: false
            },
            {
                id: 'master_empire',
                title: 'Master Empire',
                message: 'Congratulations! You\'ve learned the basics of running a tycoon empire. Continue building, upgrading, and automating to create the ultimate empire. Remember to check quests regularly and watch for new achievements.',
                action: 'Reach tycoon level 10',
                check: (tycoon) => tycoon.tycoonLevel >= 10,
                completed: false
            }
        ];
    }

    // Resource Management
    hasEnoughResources(cost) {
        return Object.keys(cost).every(resource =>
            this.resources[resource] >= cost[resource]
        );
    }

    spendResources(cost) {
        if (!this.hasEnoughResources(cost)) {
            return false;
        }

        Object.keys(cost).forEach(resource => {
            this.resources[resource] -= cost[resource];
        });

        console.log(`💰 Spent resources: ${JSON.stringify(cost)}`);
        return true;
    }

    addResources(resources) {
        Object.keys(resources).forEach(resource => {
            if (this.resources[resource] !== undefined) {
                this.resources[resource] += resources[resource];
            }
        });
        console.log(`💎 Gained resources: ${JSON.stringify(resources)}`);
    }

    // Building Management
    buildBuilding(buildingType) {
        const cost = this.buildingCosts[buildingType];

        if (!this.hasEnoughResources(cost)) {
            console.log(`❌ Not enough resources to build ${buildingType}`);
            return false;
        }

        if (!this.spendResources(cost)) {
            return false;
        }

        this.buildings[buildingType].count += 1;
        this.updateProductionRates();

        console.log(`🏗️ Built ${buildingType}! Total: ${this.buildings[buildingType].count}`);
        return true;
    }

    upgradeBuilding(buildingType) {
        const building = this.buildings[buildingType];
        const cost = this.upgradeCosts.buildingLevel(buildingType, building.level);

        if (!this.hasEnoughResources(cost)) {
            console.log(`❌ Not enough resources to upgrade ${buildingType}`);
            return false;
        }

        if (!this.spendResources(cost)) {
            return false;
        }

        building.level += 1;
        building.efficiency = 1 + (building.level - 1) * 0.25; // 25% efficiency boost per level

        this.updateProductionRates();
        console.log(`⬆️ Upgraded ${buildingType} to level ${building.level}! Efficiency: ${building.efficiency}`);
        return true;
    }

    updateProductionRates() {
        Object.keys(this.buildings).forEach(buildingType => {
            const building = this.buildings[buildingType];
            const baseRate = this.productionRates[buildingType];
            const efficiency = building.efficiency * this.efficiencyModifiers[buildingType];

            this.productionRates[buildingType] = baseRate * building.count * efficiency;
        });
    }

    // Skill Chain System
    skillChainAdd(skill) {
        if (this.skillChain.includes(skill)) {
            console.log(`⚠️ Skill ${skill} already in chain`);
            return false;
        }

        this.skillChain.push(skill);
        this.calculatePassiveBonuses();

        console.log(`➕ Added ${skill} to skill chain. Chain: ${this.skillChain.join(' → ')}`);
        return true;
    }

    removeSkillFromChain(skill) {
        const index = this.skillChain.indexOf(skill);
        if (index === -1) {
            console.log(`⚠️ Skill ${skill} not found in chain`);
            return false;
        }

        this.skillChain.splice(index, 1);
        this.calculatePassiveBonuses();

        console.log(`➖ Removed ${skill} from skill chain`);
        return true;
    }

    calculatePassiveBonuses() {
        // Reset bonuses
        this.passiveBonuses = {
            productionMultiplier: 1.0,
            efficiencyMultiplier: 1.0,
            costReduction: 0,
            autoSellThreshold: 1000,
            defenseBonus: 0
        };

        // Calculate bonuses based on skill chain
        const skillCount = this.skillChain.length;

        if (skillCount >= 3) {
            this.passiveBonuses.productionMultiplier += 0.25;
            this.passiveBonuses.efficiencyMultiplier += 0.15;
        }

        if (skillCount >= 5) {
            this.passiveBonuses.costReduction = 0.1;
            this.passiveBonuses.autoSellThreshold = 500;
        }

        if (skillCount >= 7) {
            this.passiveBonuses.defenseBonus = 0.3;
            this.passiveBonuses.productionMultiplier += 0.5;
        }

        // Update efficiency modifiers
        Object.keys(this.efficiencyModifiers).forEach(type => {
            this.efficiencyModifiers[type] = this.passiveBonuses.efficiencyMultiplier;
        });

        this.updateProductionRates();
        console.log(`✨ Passive bonuses updated: ${JSON.stringify(this.passiveBonuses)}`);
    }

    // Tycoon Level Up
    upgradeTycoon() {
        const cost = this.upgradeCosts.tycoonLevel(this.tycoonLevel);

        if (this.resources.credits < cost) {
            console.log(`❌ Not enough credits to upgrade tycoon. Need: ${cost}`);
            return false;
        }

        this.spendResources({ credits: cost });
        this.tycoonLevel += 1;
        this.experienceToNext = Math.floor(1000 * Math.pow(1.5, this.tycoonLevel - 1));

        // Level up bonuses
        this.resources.energy += 10;
        this.resources.processingPower += 2;

        console.log(`🎉 Tycoon upgraded to level ${this.tycoonLevel}!`);
        console.log(`💪 Bonus: +10 Energy, +2 Processing Power`);

        return true;
    }

    gainExperience(amount) {
        this.experience += amount;

        while (this.experience >= this.experienceToNext) {
            this.experience -= this.experienceToNext;
            if (this.upgradeTycoon()) {
                // Successfully leveled up
            }
        }
    }

    // Automation System
    toggleAutomation(type) {
        if (this.automation[type] !== undefined) {
            this.automation[type] = !this.automation[type];
            console.log(`🤖 ${type} automation: ${this.automation[type] ? 'ENABLED' : 'DISABLED'}`);
            return true;
        }
        return false;
    }

    hireManager() {
        const cost = { credits: 10000, crypto: 100 };

        if (!this.hasEnoughResources(cost)) {
            console.log(`❌ Not enough resources to hire manager`);
            return false;
        }

        this.spendResources(cost);
        this.automation.managerBots += 1;

        // Manager provides 10% efficiency boost
        Object.keys(this.efficiencyModifiers).forEach(type => {
            this.efficiencyModifiers[type] += 0.1;
        });

        this.updateProductionRates();
        console.log(`👔 Hired manager! Total managers: ${this.automation.managerBots}`);
        return true;
    }

    // Market System
    updateMarket() {
        // Simulate market volatility
        const volatility = this.marketData.volatility;
        const change = (Math.random() - 0.5) * 2 * volatility;

        this.marketData.cryptoPrice *= (1 + change);
        this.marketData.cryptoPrice = Math.max(10, Math.min(1000, this.marketData.cryptoPrice));

        // Update trend
        if (change > 0.02) this.marketData.trend = 'bullish';
        else if (change < -0.02) this.marketData.trend = 'bearish';
        else this.marketData.trend = 'stable';
    }

    autoSellCrypto() {
        if (!this.automation.autoTrading || this.resources.crypto < this.passiveBonuses.autoSellThreshold) {
            return;
        }

        const sellAmount = Math.min(this.resources.crypto, 100); // Sell up to 100 crypto at once
        const creditsGained = sellAmount * this.marketData.cryptoPrice;

        this.resources.crypto -= sellAmount;
        this.resources.credits += creditsGained;

        console.log(`💱 Auto-sold ${sellAmount} crypto for ${creditsGained} credits`);
    }

    // Production System
    produceResources(deltaTime) {
        const seconds = deltaTime / 1000;

        // Crypto production
        if (this.productionRates.cryptoMiners > 0) {
            const cryptoProduced = this.productionRates.cryptoMiners * seconds;
            this.resources.crypto += cryptoProduced;
        }

        // Credits from trading bots
        if (this.productionRates.tradingBots > 0) {
            const creditsProduced = this.productionRates.tradingBots * seconds;
            this.resources.credits += creditsProduced;
        }

        // Processing power and bandwidth
        if (this.productionRates.dataCenters > 0) {
            this.resources.processingPower += this.productionRates.dataCenters * seconds;
        }

        if (this.productionRates.networkHubs > 0) {
            this.resources.bandwidth += this.productionRates.networkHubs * seconds;
        }

        // Security bonus (defensive capability)
        if (this.productionRates.securityNodes > 0) {
            this.passiveBonuses.defenseBonus += this.productionRates.securityNodes * seconds;
        }
    }

    // Main Update Loop
    update() {
        const currentTime = Date.now();
        const deltaTime = currentTime - this.lastUpdateTime;
        this.lastUpdateTime = currentTime;

        // Update market every 30 seconds
        if (Math.floor(currentTime / 30000) !== Math.floor(this.lastUpdateTime / 30000)) {
            this.updateMarket();
        }

        // Produce resources
        this.produceResources(deltaTime);

        // Run automation
        this.autoSellCrypto();

        // Energy regeneration (slow)
        if (this.resources.energy < 100) {
            this.resources.energy = Math.min(100, this.resources.energy + deltaTime / 10000);
        }
    }

    // Save/Load System
    getSaveData() {
        return {
            tycoonLevel: this.tycoonLevel,
            experience: this.experience,
            experienceToNext: this.experienceToNext,
            skillChain: [...this.skillChain],
            resources: { ...this.resources },
            buildings: JSON.parse(JSON.stringify(this.buildings)),
            automation: { ...this.automation },
            marketData: { ...this.marketData },
            passiveBonuses: { ...this.passiveBonuses },
            achievements: {
                unlocked: Array.from(this.achievements.unlocked)
            },
            quests: {
                active: Array.from(this.quests.active.entries()),
                completed: Array.from(this.quests.completed)
            },
            tutorial: {
                currentStep: this.tutorial.currentStep,
                completed: this.tutorial.completed,
                active: this.tutorial.active,
                steps: this.tutorial.steps.map(step => ({
                    id: step.id,
                    completed: step.completed
                }))
            }
        };
    }

    loadSaveData(data) {
        if (!data) return false;

        this.tycoonLevel = data.tycoonLevel || 1;
        this.experience = data.experience || 0;
        this.experienceToNext = data.experienceToNext || 1000;
        this.skillChain = data.skillChain || [];
        this.resources = { ...this.resources, ...data.resources };
        this.buildings = { ...this.buildings, ...data.buildings };
        this.automation = { ...this.automation, ...data.automation };
        this.marketData = { ...this.marketData, ...data.marketData };
        this.passiveBonuses = { ...this.passiveBonuses, ...data.passiveBonuses };

        // Load achievements
        if (data.achievements && data.achievements.unlocked) {
            this.achievements.unlocked = new Set(data.achievements.unlocked);
        }

        // Load quests
        if (data.quests) {
            if (data.quests.active) {
                this.quests.active = new Map(data.quests.active);
            }
            if (data.quests.completed) {
                this.quests.completed = new Set(data.quests.completed);
            }
        }

        // Load tutorial
        if (data.tutorial) {
            this.tutorial.currentStep = data.tutorial.currentStep || 0;
            this.tutorial.completed = data.tutorial.completed || false;
            this.tutorial.active = data.tutorial.active || false;

            if (data.tutorial.steps) {
                data.tutorial.steps.forEach(savedStep => {
                    const step = this.tutorial.steps.find(s => s.id === savedStep.id);
                    if (step) {
                        step.completed = savedStep.completed || false;
                    }
                });
            }
        }

        this.updateProductionRates();
        this.calculatePassiveBonuses();

        console.log('💾 Tycoon data loaded successfully');
        return true;
    }

    // UI Integration Methods
    getTycoonStats() {
        const totalProduction = Object.values(this.productionRates).reduce((sum, rate) => sum + rate, 0);

        return {
            level: this.tycoonLevel,
            experience: this.experience,
            experienceToNext: this.experienceToNext,
            skillChainLength: this.skillChain.length,
            totalBuildings: Object.values(this.buildings).reduce((sum, building) => sum + building.count, 0),
            totalProduction: totalProduction,
            automationEnabled: Object.values(this.automation).filter(val => val === true).length,
            marketTrend: this.marketData.trend,
            efficiency: this.passiveBonuses.efficiencyMultiplier
        };
    }

    getResourceInfo() {
        return {
            ...this.resources,
            production: this.productionRates,
            efficiency: this.efficiencyModifiers
        };
    }

    getBuildingInfo() {
        return { ...this.buildings };
    }

    // Debug/Development Methods
    debugInfo() {
        console.log('=== TYCOON DEBUG INFO ===');
        console.log('Level:', this.tycoonLevel);
        console.log('Experience:', this.experience, '/', this.experienceToNext);
        console.log('Skill Chain:', this.skillChain);
        console.log('Resources:', this.resources);
        console.log('Buildings:', this.buildings);
        console.log('Production Rates:', this.productionRates);
        console.log('Automation:', this.automation);
        console.log('Market:', this.marketData);
        console.log('Passive Bonuses:', this.passiveBonuses);
        console.log('========================');
    }

    // Cheat/Debug methods for testing
    addTestResources() {
        this.resources.credits += 10000;
        this.resources.crypto += 100;
        this.resources.energy = 100;
        console.log('🧪 Added test resources');
    }

    instantBuildAll() {
        Object.keys(this.buildings).forEach(buildingType => {
            this.buildings[buildingType].count = 5;
            this.buildings[buildingType].level = 3;
            this.buildings[buildingType].efficiency = 2.0;
        });
        this.updateProductionRates();
        console.log('🧪 Instant build all buildings');
    }

    // Achievement Methods
    checkAchievements() {
        const newlyUnlocked = [];

        Object.values(this.achievements.milestones).forEach(achievement => {
            if (!this.achievements.unlocked.has(achievement.id) && achievement.condition(this)) {
                this.unlockAchievement(achievement);
                newlyUnlocked.push(achievement);
            }
        });

        return newlyUnlocked;
    }

    unlockAchievement(achievement) {
        this.achievements.unlocked.add(achievement.id);

        // Grant rewards
        if (achievement.reward) {
            this.addResources(achievement.reward);
            if (achievement.reward.experience) {
                this.gainExperience(achievement.reward.experience);
            }
        }

        console.log(`🏆 Achievement Unlocked: ${achievement.icon} ${achievement.name}`);
        console.log(`   ${achievement.description}`);

        if (achievement.reward) {
            const rewards = Object.entries(achievement.reward)
                .map(([resource, amount]) => `${amount} ${resource}`)
                .join(', ');
            console.log(`   Reward: ${rewards}`);
        }

        // Trigger game-wide achievement notification
        if (typeof uiManager !== 'undefined' && uiManager.showNotification) {
            uiManager.showNotification(
                `🏆 ${achievement.name}: ${achievement.description}`,
                'success',
                8000
            );
        }
    }

    getAchievementProgress() {
        const total = Object.keys(this.achievements.milestones).length;
        const unlocked = this.achievements.unlocked.size;
        const completionRate = Math.round((unlocked / total) * 100);

        return {
            total: total,
            unlocked: unlocked,
            completionRate: completionRate,
            unlockedAchievements: Array.from(this.achievements.unlocked)
        };
    }

    getAchievementInfo(achievementId) {
        return this.achievements.milestones[achievementId];
    }

    getAllAchievements() {
        const achievements = {};

        Object.values(this.achievements.milestones).forEach(achievement => {
            achievements[achievement.id] = {
                ...achievement,
                unlocked: this.achievements.unlocked.has(achievement.id)
            };
        });

        return achievements;
    }

    getAchievementStats() {
        const stats = {
            totalAchievements: Object.keys(this.achievements.milestones).length,
            unlockedAchievements: this.achievements.unlocked.size,
            completionRate: 0,
            achievementsByRarity: {
                common: 0,
                uncommon: 0,
                rare: 0,
                epic: 0
            },
            unlockedByRarity: {
                common: 0,
                uncommon: 0,
                rare: 0,
                epic: 0
            }
        };

        stats.completionRate = Math.round((stats.unlockedAchievements / stats.totalAchievements) * 100);

        Object.values(this.achievements.milestones).forEach(achievement => {
            const rarity = achievement.rarity;
            stats.achievementsByRarity[rarity]++;

            if (this.achievements.unlocked.has(achievement.id)) {
                stats.unlockedByRarity[rarity]++;
            }
        });

        return stats;
    }

    // Quest Methods
    getAvailableQuests(category = null) {
        const quests = Object.values(this.quests.available).filter(quest =>
            !this.quests.active.has(quest.id) && !this.quests.completed.has(quest.id)
        );

        if (category) {
            return quests.filter(quest => quest.category === category);
        }

        return quests;
    }

    acceptQuest(questId) {
        const quest = this.quests.available[questId];
        if (!quest || this.quests.active.has(questId) || this.quests.completed.has(questId)) {
            console.log(`❌ Cannot accept quest ${questId}`);
            return false;
        }

        // Create a copy of the quest with fresh objectives
        const activeQuest = {
            ...quest,
            objectives: quest.objectives.map(obj => ({ ...obj })),
            acceptedAt: Date.now(),
            progress: 0
        };

        this.quests.active.set(questId, activeQuest);
        console.log(`📋 Accepted quest: ${quest.title}`);
        return true;
    }

    updateQuestProgress() {
        let completedQuests = [];

        this.quests.active.forEach((quest, questId) => {
            let allCompleted = true;
            let completedObjectives = 0;

            quest.objectives.forEach(objective => {
                if (!objective.completed && objective.check(this)) {
                    objective.completed = true;
                    console.log(`✅ Quest objective completed: ${objective.description}`);
                }

                if (objective.completed) {
                    completedObjectives++;
                } else {
                    allCompleted = false;
                }
            });

            quest.progress = Math.round((completedObjectives / quest.objectives.length) * 100);

            if (allCompleted) {
                this.completeQuest(questId);
                completedQuests.push(quest);
            }
        });

        return completedQuests;
    }

    completeQuest(questId) {
        const quest = this.quests.active.get(questId);
        if (!quest) return false;

        // Grant rewards
        if (quest.rewards) {
            this.addResources(quest.rewards);
            if (quest.rewards.experience) {
                this.gainExperience(quest.rewards.experience);
            }

            console.log(`🎉 Quest completed: ${quest.title}`);
            const rewards = Object.entries(quest.rewards)
                .map(([resource, amount]) => `${amount} ${resource}`)
                .join(', ');
            console.log(`   Rewards: ${rewards}`);
        }

        // Move to completed
        this.quests.active.delete(questId);
        this.quests.completed.add(questId);

        // Trigger game-wide notification
        if (typeof uiManager !== 'undefined' && uiManager.showNotification) {
            uiManager.showNotification(
                `🎉 Quest Completed: ${quest.title}`,
                'success',
                6000
            );
        }

        return true;
    }

    abandonQuest(questId) {
        if (this.quests.active.has(questId)) {
            this.quests.active.delete(questId);
            console.log(`❌ Abandoned quest: ${questId}`);
            return true;
        }
        return false;
    }

    getQuestInfo(questId) {
        if (this.quests.active.has(questId)) {
            return this.quests.active.get(questId);
        }
        if (this.quests.completed.has(questId)) {
            return { ...this.quests.available[questId], completed: true };
        }
        return this.quests.available[questId];
    }

    getActiveQuests() {
        return Array.from(this.quests.active.values());
    }

    getCompletedQuests() {
        return Array.from(this.quests.completed).map(id => ({
            ...this.quests.available[id],
            completed: true,
            completedAt: Date.now() // This would be stored properly in a real implementation
        }));
    }

    getQuestProgress() {
        const active = this.quests.active.size;
        const completed = this.quests.completed.size;
        const total = Object.keys(this.quests.available).length;

        return {
            active: active,
            completed: completed,
            total: total,
            completionRate: Math.round((completed / total) * 100)
        };
    }

    getQuestsByCategory() {
        const categories = {};

        Object.values(this.quests.available).forEach(quest => {
            if (!categories[quest.category]) {
                categories[quest.category] = {
                    total: 0,
                    active: 0,
                    completed: 0
                };
            }

            categories[quest.category].total++;

            if (this.quests.active.has(quest.id)) {
                categories[quest.category].active++;
            } else if (this.quests.completed.has(quest.id)) {
                categories[quest.category].completed++;
            }
        });

        return categories;
    }

    // Tutorial Methods
    startTutorial() {
        if (this.tutorial.completed) {
            console.log('🎓 Tutorial already completed');
            return false;
        }

        this.tutorial.active = true;
        this.tutorial.currentStep = 0;
        console.log('🎓 Tutorial started!');
        console.log('Step 1:', this.tutorial.steps[0].title);
        return true;
    }

    getCurrentTutorialStep() {
        if (!this.tutorial.active || this.tutorial.currentStep >= this.tutorial.steps.length) {
            return null;
        }
        return this.tutorial.steps[this.tutorial.currentStep];
    }

    advanceTutorial() {
        if (!this.tutorial.active || this.tutorial.completed) {
            return false;
        }

        const currentStep = this.tutorial.steps[this.tutorial.currentStep];
        if (!currentStep.completed) {
            console.log('⚠️ Current tutorial step not completed yet');
            return false;
        }

        this.tutorial.currentStep++;

        if (this.tutorial.currentStep >= this.tutorial.steps.length) {
            this.completeTutorial();
            return true;
        }

        const nextStep = this.tutorial.steps[this.tutorial.currentStep];
        console.log(`🎓 Tutorial Step ${this.tutorial.currentStep + 1}: ${nextStep.title}`);
        return true;
    }

    completeTutorial() {
        this.tutorial.completed = true;
        this.tutorial.active = false;

        // Grant completion reward
        this.addResources({ credits: 5000, crypto: 100 });
        this.gainExperience(1000);

        console.log('🎉 Tutorial completed! You\'ve mastered the basics of tycoon management.');
        console.log('🏆 Completion rewards: 5000 credits, 100 crypto, 1000 experience');

        // Trigger completion notification
        if (typeof uiManager !== 'undefined' && uiManager.showNotification) {
            uiManager.showNotification(
                '🎉 Tutorial Completed! You\'ve mastered tycoon basics!',
                'success',
                10000
            );
        }
    }

    skipTutorial() {
        this.tutorial.completed = true;
        this.tutorial.active = false;
        console.log('⏭️ Tutorial skipped');
    }

    getTutorialProgress() {
        if (this.tutorial.completed) {
            return {
                completed: true,
                currentStep: this.tutorial.steps.length,
                totalSteps: this.tutorial.steps.length,
                progressPercent: 100
            };
        }

        if (!this.tutorial.active) {
            return {
                completed: false,
                active: false,
                currentStep: 0,
                totalSteps: this.tutorial.steps.length,
                progressPercent: 0
            };
        }

        return {
            completed: false,
            active: true,
            currentStep: this.tutorial.currentStep + 1,
            totalSteps: this.tutorial.steps.length,
            progressPercent: Math.round(((this.tutorial.currentStep + 1) / this.tutorial.steps.length) * 100)
        };
    }

    // Help System
    getHelpTopic(topic = 'general') {
        const helpTopics = {
            general: {
                title: 'Tycoon Empire - General Help',
                content: `
🎯 TYCOON EMPIRE OVERVIEW

Your tycoon empire is all about building automated systems that generate resources and grow your wealth passively.

📊 KEY SYSTEMS:
• Buildings: Generate different resources automatically
• Skill Chains: Provide passive bonuses to your empire
• Automation: Hands-off operation of your empire
• Quests: Guided goals with rewards
• Achievements: Milestones and challenges

🎮 CONTROLS:
• T: Open tycoon management panel
• Y: Quick tycoon actions (Ctrl+Y for instant build)
• ESC: Close panels

💡 TIP: Start by building Crypto Miners, then expand with other building types for a balanced economy.
                `
            },

            buildings: {
                title: 'Buildings Guide',
                content: `
🏗️ BUILDING SYSTEM

Each building type serves a different purpose in your empire:

⛏️ CRYPTO MINERS
• Generate crypto currency automatically
• Upgrade for higher efficiency
• Best starter building

🖥️ DATA CENTERS
• Provide processing power
• Essential for large empires
• Expensive but very efficient

📈 TRADING BOTS
• Generate credits automatically
• No crypto input required
• Great for passive income

🛡️ SECURITY NODES
• Provide defensive capabilities
• Protect against threats
• Required for advanced operations

🌐 NETWORK HUBS
• Increase bandwidth capacity
• Enable faster operations
• Scale with empire size

💡 TIP: Balance your buildings for optimal resource generation!
                `
            },

            automation: {
                title: 'Automation Guide',
                content: `
🤖 AUTOMATION SYSTEM

Automation allows your empire to run without constant supervision:

⚙️ AUTO-MINING
• Automatically manages crypto production
• Optimizes mining efficiency

💱 AUTO-TRADING
• Automatically sells crypto for credits
• Responds to market conditions

🛡️ AUTO-DEFENSE
• Automatically handles security threats
• Protects your assets

📈 AUTO-EXPANSION
• Automatically builds new facilities
• Grows your empire passively

👔 MANAGERS
• AI assistants that boost efficiency
• Provide 10% bonus per manager
• Expensive but worth it for large empires

💡 TIP: Enable auto-trading first, then add managers as you grow!
                `
            },

            skills: {
                title: 'Skill Chains Guide',
                content: `
🔗 SKILL CHAINS

Skill chains provide powerful passive bonuses:

📈 BENEFITS BY LENGTH:
• 3+ skills: +25% production, +15% efficiency
• 5+ skills: +10% cost reduction, lower auto-sell threshold
• 7+ skills: +30% defense bonus, +50% production

🎯 HOW TO BUILD CHAINS:
• Add skills that complement each other
• Focus on your playstyle (aggressive vs passive)
• Longer chains provide exponential bonuses

💡 TIP: Experiment with different skill combinations to find what works best for your empire!
                `
            },

            market: {
                title: 'Market Guide',
                content: `
📊 MARKET SYSTEM

The crypto market is dynamic and volatile:

📈 MARKET TRENDS:
• Bullish (📈): Prices rising, good time to sell
• Bearish (📉): Prices falling, good time to hold
• Stable (➡️): Prices steady, moderate trading

💱 TRADING STRATEGY:
• Sell high during bullish trends
• Hold during bearish trends
• Use auto-trading for consistent profits
• Monitor market every 30 seconds

💰 RESOURCE VALUES:
• Credits: Stable currency for purchases
• Crypto: Volatile but more valuable
• Exchange rate changes constantly

💡 TIP: Let auto-trading handle routine sales while you focus on empire growth!
                `
            },

            quests: {
                title: 'Quests & Achievements',
                content: `
📋 QUEST SYSTEM

Quests provide structured goals and rewards:

🎯 QUEST TYPES:
• Tutorial: Learn game mechanics
• Resource: Focus on resource generation
• Expansion: Grow your empire
• Automation: Improve efficiency
• Legendary: Epic challenges

🏆 ACHIEVEMENTS:
• Track permanent milestones
• Range from Common to Epic rarity
• Provide substantial rewards
• Unlock as you progress

💡 TIP: Check available quests regularly for new challenges and rewards!
                `
            }
        };

        return helpTopics[topic] || helpTopics.general;
    }

    getAllHelpTopics() {
        return [
            'general',
            'buildings',
            'automation',
            'skills',
            'market',
            'quests'
        ];
    }

    // Enhanced update method with achievement, quest, and tutorial checking
    update() {
        const currentTime = Date.now();
        const deltaTime = currentTime - this.lastUpdateTime;
        this.lastUpdateTime = currentTime;

        // Update market every 30 seconds
        if (Math.floor(currentTime / 30000) !== Math.floor(this.lastUpdateTime / 30000)) {
            this.updateMarket();
        }

        // Produce resources
        this.produceResources(deltaTime);

        // Run automation
        this.autoSellCrypto();

        // Energy regeneration (slow)
        if (this.resources.energy < 100) {
            this.resources.energy = Math.min(100, this.resources.energy + deltaTime / 10000);
        }

        // Check achievements and quests every 5 seconds
        if (Math.floor(currentTime / 5000) !== Math.floor(this.lastUpdateTime / 5000)) {
            this.checkAchievements();
            this.updateQuestProgress();

            // Check tutorial progress if active
            if (this.tutorial.active && !this.tutorial.completed) {
                const currentStep = this.tutorial.steps[this.tutorial.currentStep];
                if (currentStep && !currentStep.completed && currentStep.check(this)) {
                    currentStep.completed = true;
                    console.log(`✅ Tutorial step completed: ${currentStep.title}`);

                    // Auto-advance for certain steps
                    if (currentStep.id === 'market_volatility') {
                        // Manual completion required for market observation
                        return;
                    }

                    this.advanceTutorial();
                }
            }
        }
    }
}

export default Tycoon;