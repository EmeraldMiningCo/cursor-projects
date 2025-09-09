class Minigames {
    constructor(scene) {
        this.scene = scene;
        this.activeMinigame = null;
        this.minigameState = 'inactive';
        this.player = scene.player;
        this.ui = scene.ui;

        // Enhanced minigame configurations with multiple difficulty levels
        this.minigames = {
            netrunning: {
                name: 'Netrunning',
                description: 'Hack into corporate networks by solving security puzzles',
                difficulties: {
                    1: { timeLimit: 30000, nodeCount: 8, securityLevels: 2, rewards: { xp: 50, ebits: 10 } },
                    2: { timeLimit: 25000, nodeCount: 12, securityLevels: 3, rewards: { xp: 80, ebits: 15 } },
                    3: { timeLimit: 20000, nodeCount: 16, securityLevels: 4, rewards: { xp: 120, ebits: 25 } },
                    4: { timeLimit: 18000, nodeCount: 20, securityLevels: 5, rewards: { xp: 180, ebits: 40 } },
                    5: { timeLimit: 15000, nodeCount: 25, securityLevels: 6, rewards: { xp: 250, ebits: 60 } }
                },
                unlockLevel: 1,
                skillRequirement: 'Netrunning'
            },
            dataMining: {
                name: 'Data Mining',
                description: 'Solve complex algorithms to extract valuable data',
                difficulties: {
                    1: { timeLimit: 45000, algorithmCount: 4, complexityRange: [1, 3], rewards: { xp: 75, ebits: 15 } },
                    2: { timeLimit: 40000, algorithmCount: 6, complexityRange: [2, 4], rewards: { xp: 110, ebits: 22 } },
                    3: { timeLimit: 35000, algorithmCount: 8, complexityRange: [3, 5], rewards: { xp: 160, ebits: 35 } },
                    4: { timeLimit: 30000, algorithmCount: 10, complexityRange: [4, 6], rewards: { xp: 220, ebits: 50 } },
                    5: { timeLimit: 25000, algorithmCount: 12, complexityRange: [5, 7], rewards: { xp: 300, ebits: 75 } }
                },
                unlockLevel: 1,
                skillRequirement: 'DataMining'
            },
            hardwareFab: {
                name: 'Hardware Fabrication',
                description: 'Build complex circuits by connecting components correctly',
                difficulties: {
                    1: { timeLimit: 60000, componentCount: 6, requiredComponents: 4, rewards: { xp: 100, ebits: 20 } },
                    2: { timeLimit: 55000, componentCount: 8, requiredComponents: 5, rewards: { xp: 140, ebits: 30 } },
                    3: { timeLimit: 50000, componentCount: 10, requiredComponents: 6, rewards: { xp: 190, ebits: 45 } },
                    4: { timeLimit: 45000, componentCount: 12, requiredComponents: 7, rewards: { xp: 250, ebits: 65 } },
                    5: { timeLimit: 40000, componentCount: 15, requiredComponents: 8, rewards: { xp: 320, ebits: 90 } }
                },
                unlockLevel: 3,
                skillRequirement: 'HardwareFabrication'
            },
            synthSynthesis: {
                name: 'Synth Synthesis',
                description: 'Mix chemicals with precise temperature and pressure control',
                difficulties: {
                    1: { timeLimit: 40000, recipeCount: 2, stabilityThreshold: 70, rewards: { xp: 60, ebits: 12 } },
                    2: { timeLimit: 35000, recipeCount: 3, stabilityThreshold: 75, rewards: { xp: 90, ebits: 18 } },
                    3: { timeLimit: 30000, recipeCount: 4, stabilityThreshold: 80, rewards: { xp: 130, ebits: 28 } },
                    4: { timeLimit: 25000, recipeCount: 5, stabilityThreshold: 85, rewards: { xp: 180, ebits: 42 } },
                    5: { timeLimit: 20000, recipeCount: 6, stabilityThreshold: 90, rewards: { xp: 240, ebits: 60 } }
                },
                unlockLevel: 2,
                skillRequirement: 'SynthSynthesis'
            },
            defiTrading: {
                name: 'DeFi Trading',
                description: 'Navigate volatile crypto markets and maximize profits',
                difficulties: {
                    1: { timeLimit: 30000, assetCount: 4, volatilityMultiplier: 1.0, rewards: { xp: 80, ebits: 25 } },
                    2: { timeLimit: 28000, assetCount: 6, volatilityMultiplier: 1.2, rewards: { xp: 120, ebits: 40 } },
                    3: { timeLimit: 26000, assetCount: 8, volatilityMultiplier: 1.4, rewards: { xp: 170, ebits: 60 } },
                    4: { timeLimit: 24000, assetCount: 10, volatilityMultiplier: 1.6, rewards: { xp: 230, ebits: 85 } },
                    5: { timeLimit: 22000, assetCount: 12, volatilityMultiplier: 1.8, rewards: { xp: 310, ebits: 120 } }
                },
                unlockLevel: 5,
                skillRequirement: 'DeFiTrading'
            },
            streetFighting: {
                name: 'Street Fighting',
                description: 'Time your attacks and blocks in intense combat',
                difficulties: {
                    1: { timeLimit: 20000, enemyHealth: 80, attackCount: 8, rewards: { xp: 40, ebits: 8 } },
                    2: { timeLimit: 18000, enemyHealth: 100, attackCount: 10, rewards: { xp: 60, ebits: 12 } },
                    3: { timeLimit: 16000, enemyHealth: 130, attackCount: 12, rewards: { xp: 85, ebits: 18 } },
                    4: { timeLimit: 14000, enemyHealth: 160, attackCount: 15, rewards: { xp: 115, ebits: 28 } },
                    5: { timeLimit: 12000, enemyHealth: 200, attackCount: 18, rewards: { xp: 160, ebits: 42 } }
                },
                unlockLevel: 1,
                skillRequirement: 'StreetFighting'
            },
            convoyEscort: {
                name: 'Convoy Escort',
                description: 'Protect valuable cargo through dangerous territory',
                difficulties: {
                    1: { timeLimit: 120000, threatCount: 6, escortCount: 2, rewards: { xp: 150, ebits: 30 } },
                    2: { timeLimit: 110000, threatCount: 8, escortCount: 2, rewards: { xp: 200, ebits: 45 } },
                    3: { timeLimit: 100000, threatCount: 10, escortCount: 3, rewards: { xp: 260, ebits: 65 } },
                    4: { timeLimit: 90000, threatCount: 12, escortCount: 3, rewards: { xp: 330, ebits: 90 } },
                    5: { timeLimit: 80000, threatCount: 15, escortCount: 4, rewards: { xp: 420, ebits: 130 } }
                },
                unlockLevel: 7,
                skillRequirement: 'ConvoyEscort'
            }
        };

        // Player progress and unlocks
        this.playerProgress = {
            completedMinigames: new Map(),
            highScores: new Map(),
            unlockedDifficulties: new Map(),
            achievements: new Set(),
            totalPlayTime: 0,
            totalScore: 0
        };

        // Scoring system
        this.scoringSystem = {
            timeBonusMultiplier: 0.5, // Bonus points for completing quickly
            comboBonusMultiplier: 0.2, // Bonus for consecutive successes
            difficultyMultiplier: 1.5, // Multiplier per difficulty level
            perfectBonus: 1000 // Bonus for perfect completion
        };

        // Leaderboard system
        this.leaderboards = {
            daily: new Map(),
            weekly: new Map(),
            allTime: new Map()
        };

        // Initialize minigame states
        this.netrunningState = null;
        this.dataMiningState = null;
        this.hardwareFabState = null;
        this.synthSynthesisState = null;
        this.defiTradingState = null;
        this.streetFightingState = null;
        this.convoyEscortState = null;
    }

    // Enhanced Netrunning Minigame with difficulty levels
    startNetrunning(difficulty = 1) {
        if (!this.canPlayMinigame('netrunning', difficulty)) {
            console.log('Cannot play Netrunning at this difficulty level');
            return false;
        }

        this.activeMinigame = 'netrunning';
        this.minigameState = 'active';
        this.currentDifficulty = difficulty;

        const config = this.minigames.netrunning.difficulties[difficulty];
        this.netrunningState = {
            timeRemaining: config.timeLimit,
            score: 0,
            level: difficulty,
            nodes: this.generateNetworkNodes(config.nodeCount),
            currentNode: 0,
            breachedNodes: [],
            securityLevel: config.securityLevels,
            combo: 0,
            perfectBreaches: 0,
            startTime: Date.now(),
            hints: 3, // Available hints
            powerUps: {
                firewall_bypass: 0,
                decoy: 0,
                speed_boost: 0
            }
        };

        // Display enhanced UI
        this.showEnhancedMinigameUI('netrunning', difficulty);
        console.log(`Netrunning minigame started! Difficulty: ${difficulty}`);

        // Track play time
        this.trackMinigameStart('netrunning');
        return true;
    }

    generateNetworkNodes(count) {
        const nodes = [];
        for (let i = 0; i < count; i++) {
            nodes.push({
                id: i,
                type: ['firewall', 'encryption', 'data_vault'][Math.floor(Math.random() * 3)],
                difficulty: Math.floor(Math.random() * 3) + 1,
                hacked: false,
                position: { x: Math.random() * 800, y: Math.random() * 600 }
            });
        }
        return nodes;
    }

    attemptNodeHack(nodeIndex) {
        if (!this.netrunningState || this.activeMinigame !== 'netrunning') return false;

        const node = this.netrunningState.nodes[nodeIndex];
        if (node.hacked) return false;

        // Enhanced puzzle simulation with difficulty and power-ups
        const baseSuccessRate = 0.6; // Base 60% success rate
        const difficultyModifier = node.difficulty * 0.1;
        const comboBonus = this.netrunningState.combo * 0.05;
        const powerUpBonus = this.netrunningState.powerUps.firewall_bypass > 0 ? 0.3 : 0;

        const successRate = Math.min(0.95, baseSuccessRate + comboBonus + powerUpBonus - difficultyModifier);
        const success = Math.random() < successRate;

        if (success) {
            node.hacked = true;
            this.netrunningState.breachedNodes.push(nodeIndex);

            // Enhanced scoring system
            const basePoints = node.difficulty * 100;
            const timeBonus = Math.floor((this.netrunningState.timeRemaining / 1000) * 10);
            const comboMultiplier = 1 + (this.netrunningState.combo * 0.2);
            const difficultyMultiplier = 1 + (this.netrunningState.level * 0.5);

            const pointsEarned = Math.floor(basePoints * comboMultiplier * difficultyMultiplier) + timeBonus;
            this.netrunningState.score += pointsEarned;

            this.netrunningState.currentNode++;
            this.netrunningState.combo++;
            this.netrunningState.perfectBreaches++;

            // Consume power-up if used
            if (this.netrunningState.powerUps.firewall_bypass > 0) {
                this.netrunningState.powerUps.firewall_bypass--;
            }

            if (this.netrunningState.breachedNodes.length === this.netrunningState.nodes.length) {
                this.completeEnhancedMinigame('netrunning', true);
            }

            console.log(`Node ${nodeIndex} breached! +${pointsEarned} points (Combo: ${this.netrunningState.combo})`);
            return { success: true, points: pointsEarned, combo: this.netrunningState.combo };
        } else {
            // Failed attempt
            this.netrunningState.combo = 0;
            console.log(`Failed to breach node ${nodeIndex}`);
            return { success: false, combo: 0 };
        }
    }

    // Data Mining Minigame - Algorithm solving puzzle
    startDataMining() {
        this.activeMinigame = 'dataMining';
        this.minigameState = 'active';

        const config = this.minigames.dataMining;
        this.dataMiningState = {
            timeRemaining: config.timeLimit,
            score: 0,
            algorithms: this.generateAlgorithms(5),
            currentAlgorithm: 0,
            solvedAlgorithms: [],
            dataPoints: 0
        };

        this.showMinigameUI('Data Mining', 'Solve algorithms to extract valuable data from the quantum network!');
        console.log('Data Mining minigame started!');
    }

    generateAlgorithms(count) {
        const algorithms = [];
        const types = ['sorting', 'searching', 'compression', 'encryption', 'optimization'];

        for (let i = 0; i < count; i++) {
            algorithms.push({
                id: i,
                type: types[Math.floor(Math.random() * types.length)],
                complexity: Math.floor(Math.random() * 3) + 1,
                solved: false,
                steps: Math.floor(Math.random() * 10) + 5
            });
        }
        return algorithms;
    }

    solveAlgorithm(algorithmIndex, solution) {
        if (!this.dataMiningState || this.activeMinigame !== 'dataMining') return false;

        const algorithm = this.dataMiningState.algorithms[algorithmIndex];
        if (algorithm.solved) return false;

        // Simulate algorithm solving
        const success = Math.random() > (algorithm.complexity * 0.15);
        if (success) {
            algorithm.solved = true;
            this.dataMiningState.solvedAlgorithms.push(algorithmIndex);
            this.dataMiningState.score += algorithm.complexity * 15;
            this.dataMiningState.dataPoints += algorithm.steps;
            this.dataMiningState.currentAlgorithm++;

            if (this.dataMiningState.solvedAlgorithms.length === this.dataMiningState.algorithms.length) {
                this.completeMinigame('dataMining', true);
            }
            return true;
        }
        return false;
    }

    // Hardware Fabrication Minigame - Circuit building puzzle
    startHardwareFab() {
        this.activeMinigame = 'hardwareFab';
        this.minigameState = 'active';

        const config = this.minigames.hardwareFab;
        this.hardwareFabState = {
            timeRemaining: config.timeLimit,
            score: 0,
            circuit: this.generateCircuit(),
            components: [],
            connections: [],
            powerFlow: false
        };

        this.showMinigameUI('Hardware Fabrication', 'Build a functional circuit by connecting components correctly!');
        console.log('Hardware Fabrication minigame started!');
    }

    generateCircuit() {
        return {
            requiredComponents: ['power_source', 'processor', 'memory', 'output'],
            availableComponents: this.shuffleArray([
                'power_source', 'processor', 'memory', 'output',
                'capacitor', 'resistor', 'transistor', 'diode'
            ]),
            connections: []
        };
    }

    addComponent(component, position) {
        if (!this.hardwareFabState || this.activeMinigame !== 'hardwareFab') return false;

        this.hardwareFabState.components.push({
            type: component,
            position: position,
            connected: false
        });
        return true;
    }

    connectComponents(component1, component2) {
        if (!this.hardwareFabState || this.activeMinigame !== 'hardwareFab') return false;

        this.hardwareFabState.connections.push({
            from: component1,
            to: component2
        });

        // Check if circuit is complete
        this.checkCircuitCompleteness();
        return true;
    }

    checkCircuitCompleteness() {
        const state = this.hardwareFabState;
        const circuit = state.circuit;

        // Simple completeness check
        const hasRequired = circuit.requiredComponents.every(comp =>
            state.components.some(c => c.type === comp)
        );

        if (hasRequired && state.connections.length >= 3) {
            state.powerFlow = true;
            this.completeMinigame('hardwareFab', true);
        }
    }

    // Synth Synthesis Minigame - Chemical mixing puzzle
    startSynthSynthesis() {
        this.activeMinigame = 'synthSynthesis';
        this.minigameState = 'active';

        const config = this.minigames.synthSynthesis;
        this.synthSynthesisState = {
            timeRemaining: config.timeLimit,
            score: 0,
            recipe: this.generateRecipe(),
            ingredients: [],
            temperature: 25,
            pressure: 1,
            stability: 100
        };

        this.showMinigameUI('Synth Synthesis', 'Mix chemicals at the right temperature and pressure to create a stable compound!');
        console.log('Synth Synthesis minigame started!');
    }

    generateRecipe() {
        const recipes = [
            { name: 'Neural Stim', ingredients: ['neurotoxin', 'stabilizer', 'catalyst'] },
            { name: 'Painkiller', ingredients: ['analgesic', 'binder', 'preservative'] },
            { name: 'Energy Boost', ingredients: ['caffeine', 'electrolyte', 'sugar'] }
        ];
        return recipes[Math.floor(Math.random() * recipes.length)];
    }

    addIngredient(ingredient, amount) {
        if (!this.synthSynthesisState || this.activeMinigame !== 'synthSynthesis') return false;

        this.synthSynthesisState.ingredients.push({
            type: ingredient,
            amount: amount,
            mixed: false
        });
        return true;
    }

    adjustConditions(temperature, pressure) {
        if (!this.synthSynthesisState || this.activeMinigame !== 'synthSynthesis') return false;

        this.synthSynthesisState.temperature = temperature;
        this.synthSynthesisState.pressure = pressure;

        // Check if conditions are optimal
        this.checkSynthesisStability();
        return true;
    }

    checkSynthesisStability() {
        const state = this.synthSynthesisState;
        const recipe = state.recipe;

        // Optimal conditions vary by recipe
        const optimalTemp = recipe.name === 'Neural Stim' ? 15 : recipe.name === 'Painkiller' ? 20 : 25;
        const optimalPressure = recipe.name === 'Neural Stim' ? 0.8 : recipe.name === 'Painkiller' ? 1.2 : 1.0;

        const tempDiff = Math.abs(state.temperature - optimalTemp);
        const pressureDiff = Math.abs(state.pressure - optimalPressure);

        state.stability = Math.max(0, 100 - (tempDiff * 10) - (pressureDiff * 20));

        if (state.stability > 80 && state.ingredients.length === recipe.ingredients.length) {
            this.completeMinigame('synthSynthesis', true);
        }
    }

    // DeFi Trading Minigame - Market timing game
    startDefiTrading() {
        this.activeMinigame = 'defiTrading';
        this.minigameState = 'active';

        const config = this.minigames.defiTrading;
        this.defiTradingState = {
            timeRemaining: config.timeLimit,
            score: 0,
            portfolio: 1000, // Starting capital
            trades: [],
            marketData: this.generateMarketData(),
            currentRound: 0
        };

        this.showMinigameUI('DeFi Trading', 'Buy low, sell high in the volatile crypto market!');
        console.log('DeFi Trading minigame started!');
    }

    generateMarketData() {
        const assets = ['EBIT', 'NEURO', 'SYNTH', 'HARDWARE', 'DATA'];
        const data = {};

        assets.forEach(asset => {
            data[asset] = {
                price: Math.random() * 100 + 50,
                volatility: Math.random() * 0.3 + 0.1,
                trend: Math.random() > 0.5 ? 'up' : 'down'
            };
        });

        return data;
    }

    executeTrade(asset, action, amount) {
        if (!this.defiTradingState || this.activeMinigame !== 'defiTrading') return false;

        const marketData = this.defiTradingState.marketData[asset];
        const price = marketData.price + (Math.random() - 0.5) * marketData.volatility * marketData.price;

        if (action === 'buy' && this.defiTradingState.portfolio >= price * amount) {
            this.defiTradingState.portfolio -= price * amount;
            this.defiTradingState.trades.push({ asset, action, amount, price, time: Date.now() });
            return true;
        } else if (action === 'sell') {
            this.defiTradingState.portfolio += price * amount;
            this.defiTradingState.score += (price - marketData.price) * amount;
            this.defiTradingState.trades.push({ asset, action, amount, price, time: Date.now() });
            return true;
        }
        return false;
    }

    // Street Fighting Minigame - Timing-based combat
    startStreetFighting() {
        this.activeMinigame = 'streetFighting';
        this.minigameState = 'active';

        const config = this.minigames.streetFighting;
        this.streetFightingState = {
            timeRemaining: config.timeLimit,
            score: 0,
            health: 100,
            enemyHealth: 100,
            combo: 0,
            attackQueue: [],
            defenseQueue: []
        };

        this.showMinigameUI('Street Fighting', 'Time your attacks and blocks perfectly to defeat your opponent!');
        console.log('Street Fighting minigame started!');
    }

    queueAttack(timing) {
        if (!this.streetFightingState || this.activeMinigame !== 'streetFighting') return false;

        this.streetFightingState.attackQueue.push({
            timing: timing,
            timestamp: Date.now(),
            executed: false
        });
        return true;
    }

    queueDefense(timing) {
        if (!this.streetFightingState || this.activeMinigame !== 'streetFighting') return false;

        this.streetFightingState.defenseQueue.push({
            timing: timing,
            timestamp: Date.now(),
            executed: false
        });
        return true;
    }

    processCombat() {
        const state = this.streetFightingState;
        const currentTime = Date.now();

        // Process attacks
        state.attackQueue.forEach(attack => {
            if (!attack.executed && currentTime - attack.timestamp > attack.timing) {
                const success = Math.random() > 0.3; // 70% success rate
                if (success) {
                    state.enemyHealth -= 15;
                    state.score += 10;
                    state.combo++;
                } else {
                    state.combo = 0;
                }
                attack.executed = true;
            }
        });

        // Process defenses (simplified)
        state.defenseQueue.forEach(defense => {
            if (!defense.executed && currentTime - defense.timestamp > defense.timing) {
                defense.executed = true;
            }
        });

        // Check win conditions
        if (state.enemyHealth <= 0) {
            this.completeMinigame('streetFighting', true);
        } else if (state.health <= 0) {
            this.completeMinigame('streetFighting', false);
        }
    }

    // Enhanced Convoy Escort Minigame
    convoyEscort() {
        this.activeMinigame = 'convoyEscort';
        this.minigameState = 'active';

        const config = this.minigames.convoyEscort;
        this.convoyEscortState = {
            timeRemaining: config.timeLimit,
            score: 0,
            convoyHealth: 100,
            escorts: 3,
            threats: this.generateThreats(8),
            currentThreat: 0,
            routeProgress: 0
        };

        this.showMinigameUI('Convoy Escort', 'Protect the valuable cargo convoy from threats along the route!');
        console.log('Convoy Escort minigame started!');
    }

    generateThreats(count) {
        const threatTypes = ['bandits', 'corporate_agents', 'hackers', 'roadblocks', 'drones'];
        const threats = [];

        for (let i = 0; i < count; i++) {
            threats.push({
                type: threatTypes[Math.floor(Math.random() * threatTypes.length)],
                difficulty: Math.floor(Math.random() * 3) + 1,
                position: Math.random() * 100,
                defeated: false
            });
        }
        return threats;
    }

    defendConvoy(threatIndex, defenseType) {
        if (!this.convoyEscortState || this.activeMinigame !== 'convoyEscort') return false;

        const threat = this.convoyEscortState.threats[threatIndex];
        if (threat.defeated) return false;

        const success = Math.random() > (threat.difficulty * 0.2);
        if (success) {
            threat.defeated = true;
            this.convoyEscortState.score += threat.difficulty * 20;
            this.convoyEscortState.routeProgress += 12.5; // 100% / 8 threats

            if (this.convoyEscortState.routeProgress >= 100) {
                this.completeMinigame('convoyEscort', true);
            }
            return true;
        } else {
            this.convoyEscortState.convoyHealth -= threat.difficulty * 5;
            if (this.convoyEscortState.convoyHealth <= 0) {
                this.completeMinigame('convoyEscort', false);
            }
            return false;
        }
    }

    // Utility methods
    showMinigameUI(title, description) {
        if (this.ui && this.ui.showMinigameInterface) {
            this.ui.showMinigameInterface(title, description);
        }
    }

    completeMinigame(minigameType, success) {
        this.minigameState = 'completed';
        const config = this.minigames[minigameType];

        if (success) {
            // Award rewards
            if (this.player) {
                this.player.addXP(config.rewards.xp);
                this.player.addEbits(config.rewards.ebits);
            }
            console.log(`${config.name} completed successfully! +${config.rewards.xp} XP, +${config.rewards.ebits} Ebits`);
        } else {
            console.log(`${config.name} failed. Better luck next time!`);
        }

        // Reset state
        this.activeMinigame = null;
        this.minigameState = 'inactive';
        this[`${minigameType}State`] = null;
    }

    // Enhanced minigame completion with scoring and achievements
    completeEnhancedMinigame(minigameType, success) {
        this.minigameState = 'completed';
        const config = this.minigames[minigameType].difficulties[this.currentDifficulty];

        // Calculate final score
        const finalScore = this.calculateScore(minigameType, success);

        // Track completion
        this.trackMinigameCompletion(minigameType, success, finalScore);

        if (success) {
            // Award enhanced rewards
            const rewards = this.calculateRewards(minigameType, finalScore);
            if (this.player) {
                this.player.addXP(rewards.xp);
                this.player.addEbits(rewards.ebits);
                this.player.addCurrency(rewards.currency || 0);
            }

            // Update leaderboards
            this.updateLeaderboards(minigameType, finalScore);

            // Check for achievements
            this.checkAchievements(minigameType, finalScore);

            // Try to unlock next difficulty
            this.unlockNextDifficulty(minigameType);

            console.log(`${this.minigames[minigameType].name} completed successfully! Score: ${finalScore}`);
            console.log(`Rewards: +${rewards.xp} XP, +${rewards.ebits} Ebits, +${rewards.currency || 0} Credits`);
        } else {
            console.log(`${this.minigames[minigameType].name} failed. Better luck next time!`);
        }

        // Reset state
        this.activeMinigame = null;
        this.minigameState = 'inactive';
        this[`${minigameType}State`] = null;
        this.currentDifficulty = null;
    }

    // Check if player can play minigame at difficulty level
    canPlayMinigame(minigameType, difficulty) {
        const minigame = this.minigames[minigameType];
        if (!minigame) return false;

        // Check player level requirement
        if (this.player && this.player.level < minigame.unlockLevel) {
            return false;
        }

        // Check if previous difficulties are completed
        if (difficulty > 1) {
            const completedCount = this.playerProgress.completedMinigames.get(minigameType) || 0;
            return completedCount >= (difficulty - 1);
        }

        return true;
    }

    // Enhanced UI display with difficulty and progress
    showEnhancedMinigameUI(minigameType, difficulty) {
        const minigame = this.minigames[minigameType];
        const config = minigame.difficulties[difficulty];

        const title = `${minigame.name} - Difficulty ${difficulty}`;
        const description = `${minigame.description}\n\nTime Limit: ${Math.floor(config.timeLimit / 1000)}s\nDifficulty: ${difficulty}/5`;

        if (this.ui && this.ui.showEnhancedMinigameInterface) {
            this.ui.showEnhancedMinigameInterface(title, description, minigameType, difficulty);
        } else {
            this.showMinigameUI(title, description);
        }
    }

    // Track minigame start
    trackMinigameStart(minigameType) {
        // Could integrate with analytics system
        console.log(`Started ${minigameType} minigame`);
    }

    // Track minigame completion
    trackMinigameCompletion(minigameType, success, score) {
        // Update player progress
        const completed = this.playerProgress.completedMinigames.get(minigameType) || 0;
        if (success) {
            this.playerProgress.completedMinigames.set(minigameType, completed + 1);
        }

        // Update high score
        const currentHigh = this.playerProgress.highScores.get(minigameType) || 0;
        if (score > currentHigh) {
            this.playerProgress.highScores.set(minigameType, score);
        }

        // Update total score and play time
        this.playerProgress.totalScore += score;
        const playTime = Date.now() - (this[`${minigameType}State`]?.startTime || Date.now());
        this.playerProgress.totalPlayTime += playTime;
    }

    // Calculate score based on performance
    calculateScore(minigameType, success) {
        const state = this[`${minigameType}State`];
        if (!state) return 0;

        let score = state.score || 0;

        if (success) {
            // Time bonus
            const timeBonus = Math.floor(state.timeRemaining / 100);
            score += timeBonus;

            // Combo bonus
            const comboBonus = (state.combo || 0) * 50;
            score += comboBonus;

            // Perfect completion bonus
            if (state.perfectBreaches === state.nodes?.length) {
                score += this.scoringSystem.perfectBonus;
            }

            // Difficulty multiplier
            score = Math.floor(score * (1 + (this.currentDifficulty - 1) * this.scoringSystem.difficultyMultiplier));
        }

        return Math.max(0, score);
    }

    // Calculate rewards based on score
    calculateRewards(minigameType, score) {
        const config = this.minigames[minigameType].difficulties[this.currentDifficulty];
        const baseRewards = config.rewards;

        // Score-based multipliers
        const scoreMultiplier = Math.min(2.0, 1 + (score / 10000));

        return {
            xp: Math.floor(baseRewards.xp * scoreMultiplier),
            ebits: Math.floor(baseRewards.ebits * scoreMultiplier),
            currency: Math.floor(score / 100) // Bonus credits
        };
    }

    // Update leaderboards
    updateLeaderboards(minigameType, score) {
        const entry = {
            playerId: this.player?.id || 'anonymous',
            playerName: this.player?.name || 'Anonymous',
            score: score,
            difficulty: this.currentDifficulty,
            timestamp: Date.now()
        };

        // Update all-time leaderboard
        if (!this.leaderboards.allTime.has(minigameType)) {
            this.leaderboards.allTime.set(minigameType, []);
        }
        const allTimeBoard = this.leaderboards.allTime.get(minigameType);
        allTimeBoard.push(entry);
        allTimeBoard.sort((a, b) => b.score - a.score);
        allTimeBoard.splice(10); // Keep top 10

        // Update daily leaderboard (simplified)
        if (!this.leaderboards.daily.has(minigameType)) {
            this.leaderboards.daily.set(minigameType, []);
        }
        const dailyBoard = this.leaderboards.daily.get(minigameType);
        dailyBoard.push(entry);
        dailyBoard.sort((a, b) => b.score - a.score);
        dailyBoard.splice(10);
    }

    // Check for achievements
    checkAchievements(minigameType, score) {
        const achievements = [];

        // High score achievements
        if (score > 5000) achievements.push('minigame_master');
        if (score > 10000) achievements.push('minigame_legend');

        // Completion achievements
        const completed = this.playerProgress.completedMinigames.get(minigameType) || 0;
        if (completed >= 5) achievements.push('minigame_regular');
        if (completed >= 10) achievements.push('minigame_addict');

        // Perfect completion
        const state = this[`${minigameType}State`];
        if (state && state.perfectBreaches === state.nodes?.length) {
            achievements.push('perfect_hacker');
        }

        // Add achievements to player
        achievements.forEach(achievement => {
            if (!this.playerProgress.achievements.has(achievement)) {
                this.playerProgress.achievements.add(achievement);
                console.log(`Achievement unlocked: ${achievement}!`);
                // Could trigger UI notification here
            }
        });
    }

    // Try to unlock next difficulty
    unlockNextDifficulty(minigameType) {
        const currentUnlocked = this.playerProgress.unlockedDifficulties.get(minigameType) || 1;
        const nextDifficulty = currentUnlocked + 1;

        if (nextDifficulty <= 5) {
            // Require certain score threshold to unlock next difficulty
            const minScoreForNext = [0, 1000, 2500, 5000, 8000, 12000][nextDifficulty - 1];
            const highScore = this.playerProgress.highScores.get(minigameType) || 0;

            if (highScore >= minScoreForNext) {
                this.playerProgress.unlockedDifficulties.set(minigameType, nextDifficulty);
                console.log(`Unlocked ${minigameType} difficulty ${nextDifficulty}!`);
            }
        }
    }

    // Use hint in minigame
    useHint() {
        const state = this[`${this.activeMinigame}State`];
        if (!state || state.hints <= 0) return false;

        state.hints--;
        // Provide hint based on minigame type
        console.log('Hint used!');
        return true;
    }

    // Use power-up in minigame
    usePowerUp(powerUpType) {
        const state = this[`${this.activeMinigame}State`];
        if (!state || !state.powerUps) return false;

        if (state.powerUps[powerUpType] > 0) {
            state.powerUps[powerUpType]--;
            console.log(`Used ${powerUpType} power-up!`);
            return true;
        }
        return false;
    }

    // Get minigame progress and statistics
    getMinigameProgress() {
        return {
            completedMinigames: Object.fromEntries(this.playerProgress.completedMinigames),
            highScores: Object.fromEntries(this.playerProgress.highScores),
            unlockedDifficulties: Object.fromEntries(this.playerProgress.unlockedDifficulties),
            achievements: Array.from(this.playerProgress.achievements),
            totalScore: this.playerProgress.totalScore,
            totalPlayTime: this.playerProgress.totalPlayTime
        };
    }

    // Get leaderboard for minigame
    getLeaderboard(minigameType, type = 'allTime') {
        return this.leaderboards[type]?.get(minigameType) || [];
    }

    // Get available minigames for current player level
    getAvailableMinigames() {
        const available = [];
        const playerLevel = this.player?.level || 1;

        Object.keys(this.minigames).forEach(minigameType => {
            const minigame = this.minigames[minigameType];
            if (playerLevel >= minigame.unlockLevel) {
                const unlockedDifficulty = this.playerProgress.unlockedDifficulties.get(minigameType) || 1;
                available.push({
                    type: minigameType,
                    name: minigame.name,
                    description: minigame.description,
                    maxDifficulty: unlockedDifficulty,
                    skillRequirement: minigame.skillRequirement
                });
            }
        });

        return available;
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[i], array[j]];
        }
        return array;
    }

    // Main update loop
    update(deltaTime) {
        if (this.minigameState === 'active' && this.activeMinigame) {
            const state = this[`${this.activeMinigame}State`];
            if (state && state.timeRemaining > 0) {
                state.timeRemaining -= deltaTime;

                if (state.timeRemaining <= 0) {
                    this.completeMinigame(this.activeMinigame, false);
                }

                // Update specific minigame logic
                switch (this.activeMinigame) {
                    case 'streetFighting':
                        this.processCombat();
                        break;
                    case 'defiTrading':
                        this.updateMarketPrices();
                        break;
                }
            }
        }
    }

    updateMarketPrices() {
        if (!this.defiTradingState) return;

        Object.keys(this.defiTradingState.marketData).forEach(asset => {
            const data = this.defiTradingState.marketData[asset];
            const change = (Math.random() - 0.5) * data.volatility;
            data.price *= (1 + change);

            // Keep prices reasonable
            data.price = Math.max(1, Math.min(1000, data.price));
        });
    }

    // Get current minigame status
    getMinigameStatus() {
        return {
            active: this.activeMinigame,
            state: this.minigameState,
            timeRemaining: this.activeMinigame ? this[`${this.activeMinigame}State`]?.timeRemaining : 0,
            score: this.activeMinigame ? this[`${this.activeMinigame}State`]?.score : 0
        };
    }

export default Minigames;