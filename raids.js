import Combat from './combat.js';
import Bosses from './bosses.js';

class Raids {
    constructor(scene) {
        this.scene = scene;
        this.combat = new Combat(scene);
        this.bosses = new Bosses(scene);

        // Raid system data structures
        this.activeRaids = new Map();
        this.completedRaids = new Map();
        this.raidHistory = [];

        // Raid configuration
        this.initializeRaidSystem();
    }

    initializeRaidSystem() {
        // Raid types configuration
        this.raidTypes = {
            'corporate_hq': {
                name: 'Corporate Headquarters',
                description: 'Infiltrate and disrupt a corporate headquarters',
                minParticipants: 5,
                maxParticipants: 20,
                duration: 1800000, // 30 minutes
                difficultyLevels: ['normal', 'hard', 'expert', 'nightmare'],
                bosses: ['corporate_enforcer', 'data_phantom', 'megacorp_overlord'],
                phases: [
                    { name: 'Infiltration', duration: 300000, objectives: ['security_bypass', 'stealth_entry'] },
                    { name: 'Disruption', duration: 600000, objectives: ['data_theft', 'system_hack'] },
                    { name: 'Confrontation', duration: 900000, objectives: ['boss_fight', 'extraction'] }
                ]
            },
            'neural_network': {
                name: 'Neural Network Core',
                description: 'Navigate and destroy a massive AI neural network',
                minParticipants: 8,
                maxParticipants: 25,
                duration: 2400000, // 40 minutes
                difficultyLevels: ['normal', 'hard', 'expert', 'nightmare'],
                bosses: ['data_phantom', 'cyber_beast', 'megacorp_overlord']
            },
            'underground_bunker': {
                name: 'Underground Bunker',
                description: 'Assault a heavily fortified underground military bunker',
                minParticipants: 10,
                maxParticipants: 30,
                duration: 3000000, // 50 minutes
                difficultyLevels: ['normal', 'hard', 'expert', 'nightmare'],
                bosses: ['corporate_enforcer', 'cyber_beast', 'megacorp_overlord']
            },
            'digital_realm': {
                name: 'Digital Realm',
                description: 'Enter the digital realm and face cybernetic nightmares',
                minParticipants: 6,
                maxParticipants: 18,
                duration: 2100000, // 35 minutes
                difficultyLevels: ['normal', 'hard', 'expert', 'nightmare'],
                bosses: ['data_phantom', 'cyber_beast', 'megacorp_overlord']
            }
        };

        // Raid difficulty modifiers
        this.difficultyModifiers = {
            'normal': { damage: 1.0, health: 1.0, rewards: 1.0, spawnRate: 1.0 },
            'hard': { damage: 1.3, health: 1.5, rewards: 1.5, spawnRate: 1.2 },
            'expert': { damage: 1.6, health: 2.0, rewards: 2.0, spawnRate: 1.5 },
            'nightmare': { damage: 2.0, health: 2.5, rewards: 3.0, spawnRate: 2.0 }
        };

        // Raid status tracking
        this.raidStats = {
            totalRaids: 0,
            successfulRaids: 0,
            failedRaids: 0,
            averageCompletionTime: 0,
            bestRaidTime: Infinity
        };

        console.log('Raid system initialized');
    }

    // ==================== RAID CREATION AND MANAGEMENT ====================

    createRaid(raidType, difficulty, guildId, participants = []) {
        if (!this.raidTypes[raidType]) {
            return { success: false, message: `Unknown raid type: ${raidType}` };
        }

        const raidConfig = this.raidTypes[raidType];
        const participantCount = participants.length;

        if (participantCount < raidConfig.minParticipants) {
            return {
                success: false,
                message: `Need at least ${raidConfig.minParticipants} participants, only have ${participantCount}`
            };
        }

        const raidId = this.generateRaidId();
        const raidData = {
            id: raidId,
            type: raidType,
            difficulty: difficulty,
            guildId: guildId,
            participants: participants,
            status: 'forming',
            startTime: Date.now(),
            duration: raidConfig.duration,
            currentPhase: 0,
            progress: 0,
            objectives: [],
            bosses: [],
            stats: {
                damageDealt: 0,
                damageTaken: 0,
                objectivesCompleted: 0,
                deaths: 0,
                revives: 0
            }
        };

        this.activeRaids.set(raidId, raidData);
        this.raidStats.totalRaids++;

        console.log(`Raid "${raidConfig.name}" (${difficulty}) created with ID: ${raidId}`);
        return {
            success: true,
            raidId: raidId,
            message: `Raid "${raidConfig.name}" started!`
        };
    }

    guildSync() {
        // Sync with guild system for raid coordination
        if (this.scene.guilds) {
            this.scene.guilds.activeRaids = this.activeRaids;
        }
    }

    update() {
        // Update all active raids
        this.activeRaids.forEach((raid, raidId) => {
            this.updateRaidProgress(raidId);

            // Update phase progression
            if (raid.status === 'active') {
                const now = Date.now();
                const phaseElapsed = now - raid.phaseStartTime;
                const raidConfig = this.raidTypes[raid.type];
                const currentPhase = raidConfig.phases[raid.currentPhase];

                if (currentPhase && phaseElapsed >= currentPhase.duration) {
                    this.completeRaidPhase(raid);
                }

                // Update objectives and stats
                this.updateRaidObjectives(raid);
                this.updateRaidStats(raid);
                this.checkRaidEndConditions(raid);

                // Generate rewards for successful raids
                if (raid.status === 'completed' && !raid.rewards) {
                    raid.rewards = this.generateRaidRewards(raid);
                    this.distributeRaidRewards(raid);
                }
            }
        });

        // Sync with guild system
        this.guildSync();

        // Clean up old completed raids (keep last 100)
        if (this.completedRaids.size > 100) {
            const oldestRaid = Array.from(this.completedRaids.keys())[0];
            this.completedRaids.delete(oldestRaid);
        }
    }

    // ==================== RAID PROGRESSION ====================

    updateRaidProgress(raidId) {
        const raid = this.activeRaids.get(raidId);
        if (!raid) return;

        const now = Date.now();
        const totalElapsed = now - raid.startTime;
        raid.progress = Math.min(totalElapsed / raid.duration, 1.0);

        // Check win/loss conditions
        if (raid.progress >= 1.0) {
            this.completeRaid(raidId, false, 'time_expired');
        }
    }

    completeRaid(raidId, success, failureReason = null) {
        const raid = this.activeRaids.get(raidId);
        if (!raid) return;

        raid.status = success ? 'completed' : 'failed';
        raid.endTime = Date.now();
        raid.failureReason = failureReason;

        // Update statistics
        if (success) {
            this.raidStats.successfulRaids++;
        } else {
            this.raidStats.failedRaids++;
        }

        this.completedRaids.set(raidId, raid);
        this.activeRaids.delete(raidId);

        console.log(`Raid ${raidId} ${success ? 'completed successfully' : 'failed'}`);
    }

    // ==================== UTILITY METHODS ====================

    generateRaidId() {
        return 'raid_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getRaidById(raidId) {
        return this.activeRaids.get(raidId) || this.completedRaids.get(raidId);
    }

    getActiveRaids() {
        return Array.from(this.activeRaids.values());
    }

    getRaidTypes() {
        return Object.keys(this.raidTypes);
    }

    getRaidInfo(raidType) {
        return this.raidTypes[raidType] || null;
    }

    getRaidStats() {
        return { ...this.raidStats };
    }

    // ==================== RAID COMBAT INTEGRATION ====================

    startRaidCombat(raidId, playerId) {
        const raid = this.activeRaids.get(raidId);
        if (!raid || !raid.participants.includes(playerId)) {
            return { success: false, message: 'Player not in raid' };
        }

        // Find nearest enemy or boss to attack
        const target = this.findRaidTarget(raid, playerId);
        if (!target) {
            return { success: false, message: 'No targets available' };
        }

        // Start combat with target
        this.combat.startCombat(target, this.scene.player);
        raid.combatActive = true;

        return { success: true, target: target, message: `Engaged ${target.name} in combat!` };
    }

    findRaidTarget(raid, playerId) {
        // Priority: Bosses > Enemies > Environmental threats
        const activeBosses = raid.bosses.filter(boss => !boss.defeated && this.bosses.activeBosses.has(boss.id));
        if (activeBosses.length > 0) {
            const boss = activeBosses[0];
            return this.bosses.getBossById(boss.id);
        }

        // Find nearest enemy
        if (raid.enemies) {
            const aliveEnemies = raid.enemies.filter(enemy => !enemy.defeated);
            if (aliveEnemies.length > 0) {
                return aliveEnemies[0]; // Return first alive enemy
            }
        }

        return null;
    }

    // ==================== RAID REWARDS SYSTEM ====================

    generateRaidRewards(raid) {
        const raidConfig = this.raidTypes[raid.type];
        const modifier = this.difficultyModifiers[raid.difficulty];
        const participantCount = raid.participants.length;

        const rewards = {
            currency: Math.floor(raidConfig.phases.length * 1000 * modifier.rewards),
            ebits: Math.floor(raidConfig.phases.length * 50 * modifier.rewards),
            experience: Math.floor(raidConfig.phases.length * 100 * modifier.rewards),
            items: [],
            rareItems: [],
            epicItems: []
        };

        // Scale rewards by participant count
        const participantMultiplier = Math.min(participantCount / raidConfig.minParticipants, 2.0);
        rewards.currency = Math.floor(rewards.currency * participantMultiplier);
        rewards.ebits = Math.floor(rewards.ebits * participantMultiplier);
        rewards.experience = Math.floor(rewards.experience * participantMultiplier);

        // Generate loot based on performance
        this.generateRaidLoot(raid, rewards);

        return rewards;
    }

    generateRaidLoot(raid, rewards) {
        const raidConfig = this.raidTypes[raid.type];
        const modifier = this.difficultyModifiers[raid.difficulty];

        // Common items
        const commonDropRate = 0.6 * modifier.rewards;
        ['corporate_id', 'encrypted_data', 'security_pass'].forEach(item => {
            if (Math.random() < commonDropRate) {
                rewards.items.push(item);
            }
        });

        // Rare items
        const rareDropRate = 0.3 * modifier.rewards;
        ['executive_access', 'corporate_blueprints', 'classified_intel'].forEach(item => {
            if (Math.random() < rareDropRate) {
                rewards.rareItems.push(item);
            }
        });

        // Epic items (only on higher difficulties and good performance)
        if (raid.difficulty !== 'normal' && raid.stats.objectivesCompleted >= raid.objectives.length * 0.8) {
            const epicDropRate = 0.1 * modifier.rewards;
            ['overlord_core', 'quantum_processor', 'corporate_seal'].forEach(item => {
                if (Math.random() < epicDropRate) {
                    rewards.epicItems.push(item);
                }
            });
        }
    }

    distributeRaidRewards(raid) {
        const rewards = raid.rewards;
        const participantCount = raid.participants.length;

        raid.participants.forEach(playerId => {
            const playerReward = {
                currency: Math.floor(rewards.currency / participantCount),
                ebits: Math.floor(rewards.ebits / participantCount),
                experience: Math.floor(rewards.experience / participantCount),
                items: [],
                rareItems: [],
                epicItems: []
            };

            // Apply rewards to player (simplified)
            this.applyPlayerRewards(playerId, playerReward);

            console.log(`Distributed rewards to player ${playerId}:`, playerReward);
        });
    }

    applyPlayerRewards(playerId, rewards) {
        // In a real implementation, this would update the player's inventory, currency, etc.
        if (this.scene.player && playerId === 'currentPlayer') {
            this.scene.player.currency = (this.scene.player.currency || 0) + rewards.currency;
            if (this.scene.economy) {
                this.scene.economy.ebits = (this.scene.economy.ebits || 0) + rewards.ebits;
            }
        }
    }

    // ==================== RAID PHASES AND OBJECTIVES ====================

    initializeRaidPhase(raidData, phaseIndex) {
        const raidConfig = this.raidTypes[raidData.type];
        const phase = raidConfig.phases[phaseIndex];

        if (!phase) return;

        raidData.currentPhase = phaseIndex;
        raidData.phaseStartTime = Date.now();

        // Initialize phase objectives
        raidData.objectives = phase.objectives.map(objectiveId => ({
            id: objectiveId,
            completed: false,
            progress: 0,
            required: this.getObjectiveRequirement(objectiveId, raidData.difficulty)
        }));

        // Apply phase environmental effects
        this.applyPhaseEnvironmentalEffects(raidData, phase);

        console.log(`Raid phase ${phaseIndex + 1} started: ${phase.name}`);
    }

    getObjectiveRequirement(objectiveId, difficulty) {
        const requirements = {
            'security_bypass': { normal: 3, hard: 5, expert: 7, nightmare: 10 },
            'stealth_entry': { normal: 1, hard: 2, expert: 3, nightmare: 5 },
            'data_theft': { normal: 1000, hard: 1500, expert: 2000, nightmare: 3000 },
            'system_hack': { normal: 5, hard: 8, expert: 12, nightmare: 15 },
            'boss_fight': { normal: 1, hard: 1, expert: 1, nightmare: 1 },
            'extraction': { normal: 1, hard: 1, expert: 1, nightmare: 1 }
        };

        return requirements[objectiveId]?.[difficulty] || 1;
    }

    applyPhaseEnvironmentalEffects(raid, phase) {
        raid.environmentalEffects = [];

        switch (phase.name) {
            case 'Infiltration':
                raid.environmentalEffects.push({
                    type: 'stealth_bonus',
                    effect: { visibility: 0.8, detection: 0.7 }
                });
                break;
            case 'Disruption':
                raid.environmentalEffects.push({
                    type: 'system_instability',
                    effect: { error_rate: 0.3, power_fluctuation: true }
                });
                break;
            case 'Confrontation':
                raid.environmentalEffects.push({
                    type: 'combat_boost',
                    effect: { damage: 1.2, defense: 1.1 }
                });
                break;
        }
    }

    updateRaidObjectives(raid) {
        raid.objectives.forEach(objective => {
            if (!objective.completed) {
                this.updateObjectiveProgress(raid, objective);
            }
        });
    }

    updateObjectiveProgress(raid, objective) {
        switch (objective.id) {
            case 'security_bypass':
                objective.progress += Math.random() * 0.1;
                break;
            case 'data_theft':
                objective.progress += Math.floor(Math.random() * 100);
                break;
            case 'system_hack':
                if (Math.random() < 0.05) objective.progress++;
                break;
            case 'boss_fight':
                const defeatedBosses = raid.bosses.filter(boss => boss.defeated).length;
                objective.progress = defeatedBosses;
                break;
        }

        if (objective.progress >= objective.required) {
            objective.completed = true;
            console.log(`Objective "${objective.id}" completed!`);
        }
    }

    completeRaidPhase(raid) {
        const raidConfig = this.raidTypes[raid.type];
        const nextPhase = raid.currentPhase + 1;

        if (nextPhase >= raidConfig.phases.length) {
            this.completeRaid(raid.id, true);
            return;
        }

        console.log(`Phase ${raid.currentPhase + 1} completed. Starting phase ${nextPhase + 1}`);
        this.initializeRaidPhase(raid, nextPhase);
    }

    checkRaidEndConditions(raid) {
        // Check failure conditions
        if (raid.stats.deaths >= raid.participants.length * 0.8) {
            this.completeRaid(raid.id, false, 'too_many_deaths');
            return;
        }

        if (raid.progress >= 1.0) {
            this.completeRaid(raid.id, false, 'time_expired');
            return;
        }

        // Check success conditions
        const allObjectivesComplete = raid.objectives.every(obj => obj.completed);
        const allBossesDefeated = raid.bosses.every(boss => boss.defeated);

        if (allObjectivesComplete && allBossesDefeated) {
            this.completeRaid(raid.id, true);
        }
    }

    // ==================== RAID PROGRESSION TRACKING ====================

    updateRaidStats(raid) {
        // Update damage stats from combat system
        raid.stats.damageDealt += Math.floor(Math.random() * 100);
        raid.stats.damageTaken += Math.floor(Math.random() * 50);
        raid.stats.objectivesCompleted = raid.objectives.filter(obj => obj.completed).length;
    }

    getRaidPerformanceMetrics(raidId) {
        const raid = this.getRaidById(raidId);
        if (!raid) return null;

        const completionTime = raid.endTime - raid.startTime;
        const objectivesCompleted = raid.objectives.filter(obj => obj.completed).length;
        const objectiveSuccessRate = raid.objectives.length > 0 ? objectivesCompleted / raid.objectives.length : 0;

        return {
            raidId: raid.id,
            type: raid.type,
            difficulty: raid.difficulty,
            success: raid.status === 'completed',
            completionTime: completionTime,
            objectivesCompleted: objectivesCompleted,
            totalObjectives: raid.objectives.length,
            objectiveSuccessRate: objectiveSuccessRate,
            damageDealt: raid.stats.damageDealt,
            damageTaken: raid.stats.damageTaken,
            deaths: raid.stats.deaths,
            revives: raid.stats.revives,
            participantCount: raid.participants.length
        };
    }

    getPlayerRaidHistory(playerId) {
        const playerRaids = [];

        this.completedRaids.forEach(raid => {
            if (raid.participants.includes(playerId)) {
                playerRaids.push(this.getRaidPerformanceMetrics(raid.id));
            }
        });

        return playerRaids.sort((a, b) => b.completionTime - a.completionTime);
    }

    // ==================== RAID SPAWNING SYSTEM ====================

    spawnRaidEnemies(raidData) {
        const raidConfig = this.raidTypes[raidData.type];
        const modifier = this.difficultyModifiers[raidData.difficulty];

        // Spawn main bosses for this raid type
        raidConfig.bosses.forEach((bossType, index) => {
            const spawnPosition = this.getBossSpawnPosition(index);
            const bossId = this.bosses.spawnBoss(bossType, spawnPosition, modifier.health);
            if (bossId) {
                raidData.bosses.push({
                    id: bossId,
                    type: bossType,
                    defeated: false,
                    spawnTime: Date.now()
                });
            }
        });

        // Spawn additional enemies
        this.spawnAdditionalEnemies(raidData);
    }

    getBossSpawnPosition(index) {
        const positions = [
            new BABYLON.Vector3(0, 0, 20),
            new BABYLON.Vector3(20, 0, 0),
            new BABYLON.Vector3(-20, 0, 0),
            new BABYLON.Vector3(0, 0, -20)
        ];
        return positions[index % positions.length];
    }

    spawnAdditionalEnemies(raidData) {
        const modifier = this.difficultyModifiers[raidData.difficulty];
        const enemyCount = Math.floor(raidData.participants.length * modifier.spawnRate);

        raidData.enemies = [];
        for (let i = 0; i < enemyCount; i++) {
            const enemyType = this.getRandomEnemyType(raidData.type);
            const spawnPosition = new BABYLON.Vector3(
                (Math.random() - 0.5) * 40,
                0,
                (Math.random() - 0.5) * 40
            );

            const enemy = {
                id: `enemy_${raidData.id}_${i}`,
                type: enemyType,
                position: spawnPosition,
                health: Math.floor(100 * modifier.health),
                maxHealth: Math.floor(100 * modifier.health),
                level: Math.floor(raidData.participants.length / 3),
                defeated: false
            };

            raidData.enemies.push(enemy);
        }
    }

    getRandomEnemyType(raidType) {
        const enemyTypes = {
            'corporate_hq': ['security_guard', 'corporate_agent', 'drone'],
            'neural_network': ['data_entity', 'code_warrior', 'virus'],
            'underground_bunker': ['soldier', 'heavy_troop', 'automated_turret'],
            'digital_realm': ['digital_phantom', 'code_beast', 'reality_glitch']
        };

        const types = enemyTypes[raidType] || ['generic_enemy'];
        return types[Math.floor(Math.random() * types.length)];
    }

    // ==================== ADVANCED RAID METHODS ====================

    revivePlayer(raidId, playerId) {
        const raid = this.activeRaids.get(raidId);
        if (!raid || !raid.participants.includes(playerId)) {
            return { success: false, message: 'Player not in raid' };
        }

        raid.stats.revives++;
        console.log(`Player ${playerId} revived in raid ${raidId}`);

        return { success: true, message: 'Player revived!' };
    }

    recordPlayerDeath(raidId, playerId) {
        const raid = this.activeRaids.get(raidId);
        if (!raid || !raid.participants.includes(playerId)) {
            return { success: false, message: 'Player not in raid' };
        }

        raid.stats.deaths++;
        console.log(`Player ${playerId} died in raid ${raidId}`);

        return { success: true };
    }

    getRaidStatus(raidId) {
        const raid = this.getRaidById(raidId);
        if (!raid) return null;

        return {
            id: raid.id,
            type: raid.type,
            difficulty: raid.difficulty,
            status: raid.status,
            progress: raid.progress,
            currentPhase: raid.currentPhase,
            participants: raid.participants.length,
            objectives: raid.objectives,
            bosses: raid.bosses,
            stats: raid.stats,
            timeRemaining: raid.status === 'active' ? Math.max(0, raid.duration - (Date.now() - raid.startTime)) : 0
        };
    }

    getCompletedRaids() {
        return Array.from(this.completedRaids.values());
    }
}

export default Raids;