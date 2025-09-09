import Combat from './combat.js';

class PvP {
    constructor(scene) {
        this.scene = scene;
        this.combat = new Combat(scene);

        // Initialize PvP systems
        this.initializePvPSystem();
        this.initializeMatchmaking();
        this.initializeRankingSystem();
        this.initializeTerritorySystem();
    }

    // ==================== MATCHMAKING SYSTEM ====================

    joinQueue(playerId, mode = 'ranked_1v1') {
        if (!this.matchmakingQueue[mode]) {
            return { success: false, message: 'Invalid PvP mode' };
        }

        // Check if player is already in queue
        if (this.isPlayerInQueue(playerId)) {
            return { success: false, message: 'Player already in queue' };
        }

        // Check if player is in active match
        if (this.pvpPlayers.has(playerId)) {
            return { success: false, message: 'Player currently in match' };
        }

        const playerData = {
            playerId: playerId,
            joinTime: Date.now(),
            rating: this.getPlayerRating(playerId),
            region: this.getPlayerRegion(playerId),
            guildId: this.getPlayerGuild(playerId),
            preferredRoles: this.getPlayerRoles(playerId)
        };

        this.matchmakingQueue[mode].push(playerData);
        this.matchmakingState.isSearching = true;
        this.matchmakingState.queueStartTime = Date.now();

        console.log(`Player ${playerId} joined ${mode} queue`);

        // Start matchmaking if not already running
        if (!this.matchmakingInterval) {
            this.startMatchmaking();
        }

        return { success: true, message: `Joined ${mode} queue`, estimatedWait: this.calculateWaitTime(mode) };
    }

    leaveQueue(playerId) {
        for (const [mode, queue] of Object.entries(this.matchmakingQueue)) {
            const index = queue.findIndex(p => p.playerId === playerId);
            if (index !== -1) {
                queue.splice(index, 1);
                this.matchmakingState.isSearching = false;
                this.matchmakingState.queueStartTime = null;
                console.log(`Player ${playerId} left ${mode} queue`);
                return { success: true, message: 'Left queue successfully' };
            }
        }
        return { success: false, message: 'Player not in queue' };
    }

    startMatchmaking() {
        this.matchmakingInterval = setInterval(() => {
            this.processMatchmaking();
        }, 2000); // Check every 2 seconds
    }

    processMatchmaking() {
        for (const [mode, queue] of Object.entries(this.matchmakingQueue)) {
            if (queue.length >= this.getMinPlayersForMode(mode)) {
                const match = this.attemptMatchmaking(mode, queue);
                if (match) {
                    this.createMatch(match, mode);
                }
            }
        }
    }

    attemptMatchmaking(mode, queue) {
        const sortedQueue = queue.sort((a, b) => a.rating - b.rating);

        switch (mode) {
            case 'ranked_1v1':
                return this.find1v1Match(sortedQueue);
            case 'ranked_2v2':
                return this.find2v2Match(sortedQueue);
            case 'casual_1v1':
                return this.findCasualMatch(sortedQueue);
            case 'team_deathmatch':
                return this.findTeamMatch(sortedQueue, 5);
            default:
                return null;
        }
    }

    find1v1Match(queue) {
        if (queue.length < 2) return null;

        // Simple matchmaking: find closest rating match
        for (let i = 0; i < queue.length - 1; i++) {
            const ratingDiff = Math.abs(queue[i].rating - queue[i + 1].rating);
            if (ratingDiff <= 200) { // Max rating difference of 200
                return [queue[i], queue[i + 1]];
            }
        }

        return null;
    }

    find2v2Match(queue) {
        if (queue.length < 4) return null;

        // Find two pairs with similar average ratings
        const teams = [];
        let remaining = [...queue];

        while (remaining.length >= 4) {
            const team1 = remaining.splice(0, 2);
            const team2 = remaining.splice(0, 2);

            const team1Avg = (team1[0].rating + team1[1].rating) / 2;
            const team2Avg = (team2[0].rating + team2[1].rating) / 2;

            if (Math.abs(team1Avg - team2Avg) <= 150) {
                return [team1, team2];
            }
        }

        return null;
    }

    findCasualMatch(queue) {
        if (queue.length < 2) return null;
        return [queue[0], queue[1]];
    }

    findTeamMatch(queue, teamSize) {
        const requiredPlayers = teamSize * 2;
        if (queue.length < requiredPlayers) return null;

        const team1 = queue.slice(0, teamSize);
        const team2 = queue.slice(teamSize, teamSize * 2);

        return [team1, team2];
    }

    createMatch(players, mode) {
        const matchId = this.generateMatchId();
        const match = {
            id: matchId,
            mode: mode,
            players: players.flat(),
            teams: this.assignTeams(players, mode),
            startTime: Date.now(),
            status: 'starting',
            score: { team1: 0, team2: 0 },
            events: [],
            settings: this.getModeSettings(mode)
        };

        this.activeMatches.set(matchId, match);

        // Remove players from queue
        players.flat().forEach(player => {
            this.removePlayerFromQueues(player.playerId);
            this.pvpPlayers.set(player.playerId, { matchId, team: null });
        });

        // Assign teams to players
        match.players.forEach(player => {
            const team = match.teams.team1.includes(player.playerId) ? 'team1' : 'team2';
            this.pvpPlayers.get(player.playerId).team = team;
        });

        console.log(`Match ${matchId} created with mode ${mode}`);

        // Start match after brief delay
        setTimeout(() => {
            this.startMatch(matchId);
        }, 3000);

        return matchId;
    }

    startMatch(matchId) {
        const match = this.activeMatches.get(matchId);
        if (!match) return;

        match.status = 'active';

        // Initialize player positions and states
        match.players.forEach(player => {
            this.initializePlayerForMatch(player.playerId, match);
        });

        // Set match timer
        match.timer = setTimeout(() => {
            this.endMatch(matchId, 'time_up');
        }, this.pvpConfig.matchDuration);

        console.log(`Match ${matchId} started`);
    }

    endMatch(matchId, reason = 'completed') {
        const match = this.activeMatches.get(matchId);
        if (!match) return;

        match.status = 'ended';
        match.endTime = Date.now();
        match.endReason = reason;

        // Clear timer
        if (match.timer) {
            clearTimeout(match.timer);
        }

        // Determine winner
        const winner = this.determineMatchWinner(match);

        // Process match results
        this.processMatchResults(match, winner);

        // Clean up
        match.players.forEach(player => {
            this.pvpPlayers.delete(player.playerId);
        });

        console.log(`Match ${matchId} ended. Winner: ${winner}`);
    }

    // ==================== PvP MODES ====================

    battlegroundArena(mode = 'ranked_1v1') {
        // Main entry point for PvP arenas
        this.pvpMode = mode;

        switch (mode) {
            case 'ranked_1v1':
                return this.startRanked1v1Arena();
            case 'ranked_2v2':
                return this.startRanked2v2Arena();
            case 'team_deathmatch':
                return this.startTeamDeathmatch();
            case 'king_of_hill':
                return this.startKingOfHill();
            case 'capture_flag':
                return this.startCaptureFlag();
            default:
                return { success: false, message: 'Unknown PvP mode' };
        }
    }

    startRanked1v1Arena() {
        // Initialize 1v1 arena
        const arena = {
            type: '1v1',
            boundaries: { width: 50, height: 50 },
            spawnPoints: [
                { x: 10, z: 25 },
                { x: 40, z: 25 }
            ],
            powerUps: [
                { type: 'health_boost', position: { x: 25, z: 15 }, respawnTime: 30000 },
                { type: 'speed_boost', position: { x: 25, z: 35 }, respawnTime: 45000 }
            ]
        };

        return {
            success: true,
            arena: arena,
            mode: 'ranked_1v1',
            message: 'Ranked 1v1 arena initialized'
        };
    }

    startRanked2v2Arena() {
        // Initialize 2v2 arena
        const arena = {
            type: '2v2',
            boundaries: { width: 80, height: 80 },
            spawnPoints: [
                { x: 15, z: 20 }, { x: 15, z: 60 }, // Team 1
                { x: 65, z: 20 }, { x: 65, z: 60 }  // Team 2
            ],
            objectives: [
                { type: 'capture_point', position: { x: 40, z: 40 }, radius: 8 }
            ]
        };

        return {
            success: true,
            arena: arena,
            mode: 'ranked_2v2',
            message: 'Ranked 2v2 arena initialized'
        };
    }

    startTeamDeathmatch() {
        // Initialize team deathmatch
        const arena = {
            type: 'team_deathmatch',
            boundaries: { width: 100, height: 100 },
            teamSize: 5,
            killLimit: 50,
            spawnPoints: {
                team1: [
                    { x: 10, z: 25 }, { x: 10, z: 35 }, { x: 10, z: 45 },
                    { x: 10, z: 55 }, { x: 10, z: 65 }
                ],
                team2: [
                    { x: 90, z: 25 }, { x: 90, z: 35 }, { x: 90, z: 45 },
                    { x: 90, z: 55 }, { x: 90, z: 65 }
                ]
            }
        };

        return {
            success: true,
            arena: arena,
            mode: 'team_deathmatch',
            message: 'Team deathmatch initialized'
        };
    }

    startKingOfHill() {
        // Initialize king of the hill
        const arena = {
            type: 'king_of_hill',
            boundaries: { width: 60, height: 60 },
            hillCenter: { x: 30, z: 30 },
            hillRadius: 10,
            timeLimit: 600000, // 10 minutes
            pointZones: [
                { position: { x: 15, z: 15 }, radius: 5, pointsPerSecond: 1 },
                { position: { x: 45, z: 15 }, radius: 5, pointsPerSecond: 1 },
                { position: { x: 30, z: 30 }, radius: 10, pointsPerSecond: 2 }, // Main hill
                { position: { x: 15, z: 45 }, radius: 5, pointsPerSecond: 1 },
                { position: { x: 45, z: 45 }, radius: 5, pointsPerSecond: 1 }
            ]
        };

        return {
            success: true,
            arena: arena,
            mode: 'king_of_hill',
            message: 'King of the Hill initialized'
        };
    }

    startCaptureFlag() {
        // Initialize capture the flag
        const arena = {
            type: 'capture_flag',
            boundaries: { width: 120, height: 80 },
            flags: [
                { team: 1, position: { x: 10, z: 40 }, status: 'home' },
                { team: 2, position: { x: 110, z: 40 }, status: 'home' }
            ],
            bases: [
                { team: 1, area: { x: 5, z: 35, width: 10, height: 10 } },
                { team: 2, area: { x: 105, z: 35, width: 10, height: 10 } }
            ],
            powerUps: [
                { type: 'invisibility', position: { x: 60, z: 20 }, respawnTime: 60000 },
                { type: 'speed_boost', position: { x: 60, z: 60 }, respawnTime: 45000 }
            ]
        };

        return {
            success: true,
            arena: arena,
            mode: 'capture_flag',
            message: 'Capture the Flag initialized'
        };
    }

    // ==================== RANKING SYSTEM ====================

    getPlayerRating(playerId) {
        if (!this.playerRankings.has(playerId)) {
            // Initialize new player with default rating
            this.playerRankings.set(playerId, {
                rating: 1200,
                tier: 1,
                division: 'III',
                wins: 0,
                losses: 0,
                draws: 0,
                winStreak: 0,
                bestRating: 1200,
                seasonWins: 0,
                seasonLosses: 0,
                rankPoints: 0,
                placementMatches: 10
            });
        }
        return this.playerRankings.get(playerId).rating;
    }

    updatePlayerRating(playerId, matchResult, opponentRating = null) {
        const playerData = this.playerRankings.get(playerId);
        if (!playerData) return;

        const oldRating = playerData.rating;
        let ratingChange = 0;

        switch (matchResult) {
            case 'win':
                ratingChange = this.calculateRatingChange(oldRating, opponentRating, true);
                playerData.wins++;
                playerData.winStreak++;
                playerData.seasonWins++;
                playerData.rankPoints += 25;
                break;
            case 'loss':
                ratingChange = this.calculateRatingChange(oldRating, opponentRating, false);
                playerData.losses++;
                playerData.winStreak = 0;
                playerData.seasonLosses++;
                playerData.rankPoints = Math.max(0, playerData.rankPoints - 20);
                break;
            case 'draw':
                ratingChange = this.pvpConfig.ratingAdjustment.draw;
                playerData.draws++;
                playerData.winStreak = 0;
                playerData.rankPoints += 5;
                break;
        }

        playerData.rating = Math.max(0, oldRating + ratingChange);
        playerData.bestRating = Math.max(playerData.bestRating, playerData.rating);

        // Update tier and division
        this.updatePlayerTier(playerId);

        return ratingChange;
    }

    calculateRatingChange(playerRating, opponentRating, isWin) {
        if (!opponentRating) {
            return isWin ? this.pvpConfig.ratingAdjustment.win : this.pvpConfig.ratingAdjustment.loss;
        }

        // Elo-style rating calculation with K-factor adjustment
        const kFactor = this.getKFactor(playerRating);
        const expectedScore = 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));

        if (isWin) {
            return Math.round(kFactor * (1 - expectedScore));
        } else {
            return Math.round(kFactor * (0 - expectedScore));
        }
    }

    getKFactor(rating) {
        // Higher K-factor for lower rated players (faster progression)
        if (rating < 1500) return 40;
        if (rating < 2000) return 30;
        if (rating < 2500) return 20;
        return 10; // Low K-factor for high-rated players
    }

    updatePlayerTier(playerId) {
        const playerData = this.playerRankings.get(playerId);
        const rating = playerData.rating;

        for (let tier = 7; tier >= 1; tier--) {
            const tierData = this.rankingTiers[tier];
            if (rating >= tierData.minRating && rating <= tierData.maxRating) {
                playerData.tier = tier;
                playerData.tierName = tierData.name;

                if (tier < 7) {
                    // Calculate division based on rating within tier
                    const tierRange = tierData.maxRating - tierData.minRating;
                    const divisionSize = tierRange / 3;
                    const divisionIndex = Math.floor((rating - tierData.minRating) / divisionSize);

                    playerData.division = tierData.divisions[divisionIndex] || 'I';
                } else {
                    playerData.division = '';
                }

                break;
            }
        }
    }

    getLeaderboard(limit = 50) {
        const sortedPlayers = Array.from(this.playerRankings.entries())
            .sort(([, a], [, b]) => b.rating - a.rating)
            .slice(0, limit);

        return sortedPlayers.map(([playerId, data], index) => ({
            rank: index + 1,
            playerId: playerId,
            rating: data.rating,
            tier: data.tierName,
            division: data.division,
            wins: data.wins,
            losses: data.losses,
            winRate: data.wins + data.losses > 0 ? (data.wins / (data.wins + data.losses) * 100).toFixed(1) : 0,
            winStreak: data.winStreak,
            rankPoints: data.rankPoints
        }));
    }

    getSeasonStats(playerId) {
        const playerData = this.playerRankings.get(playerId);
        if (!playerData) return null;

        return {
            seasonWins: playerData.seasonWins,
            seasonLosses: playerData.seasonLosses,
            seasonWinRate: playerData.seasonWins + playerData.seasonLosses > 0 ?
                (playerData.seasonWins / (playerData.seasonWins + playerData.seasonLosses) * 100).toFixed(1) : 0,
            rankPoints: playerData.rankPoints,
            placementMatchesRemaining: Math.max(0, playerData.placementMatches)
        };
    }

    // ==================== SYSTEM INITIALIZATION ====================

    initializePvPSystem() {
        // PvP state management
        this.isInPvP = false;
        this.currentMatch = null;
        this.pvpMode = null;
        this.pvpSettings = {
            autoQueue: false,
            preferredMode: 'ranked_1v1',
            regionLock: false,
            crossServer: false
        };

        // PvP configuration
        this.pvpConfig = {
            matchDuration: 600000, // 10 minutes
            respawnTime: 5000, // 5 seconds
            maxPlayersPerMatch: 10,
            minPlayersForMatch: 2,
            matchmakingTimeout: 300000, // 5 minutes
            ratingAdjustment: {
                win: 25,
                loss: -20,
                draw: 5
            }
        };

        // Active matches and players
        this.activeMatches = new Map();
        this.pvpPlayers = new Map();
        this.matchmakingQueue = {
            ranked_1v1: [],
            ranked_2v2: [],
            casual_1v1: [],
            team_deathmatch: [],
            king_of_hill: [],
            capture_flag: []
        };

        console.log('PvP system initialized');
    }

    initializeMatchmaking() {
        // Matchmaking state
        this.matchmakingState = {
            isSearching: false,
            queueStartTime: null,
            estimatedWaitTime: 0,
            searchCriteria: {
                minRating: 0,
                maxRating: 3000,
                region: 'global'
            }
        };

        // Matchmaking intervals
        this.matchmakingInterval = null;
        this.queueUpdateInterval = setInterval(() => this.updateQueueStatus(), 5000);
    }

    initializeRankingSystem() {
        // Ranking tiers and divisions
        this.rankingTiers = {
            1: { name: 'Bronze', divisions: ['III', 'II', 'I'], minRating: 0, maxRating: 1149 },
            2: { name: 'Silver', divisions: ['III', 'II', 'I'], minRating: 1150, maxRating: 1499 },
            3: { name: 'Gold', divisions: ['III', 'II', 'I'], minRating: 1500, maxRating: 1849 },
            4: { name: 'Platinum', divisions: ['III', 'II', 'I'], minRating: 1850, maxRating: 2199 },
            5: { name: 'Diamond', divisions: ['III', 'II', 'I'], minRating: 2200, maxRating: 2549 },
            6: { name: 'Master', divisions: ['III', 'II', 'I'], minRating: 2550, maxRating: 2899 },
            7: { name: 'Grandmaster', divisions: [], minRating: 2900, maxRating: 3500 }
        };

        // Player rankings (playerId -> rating data)
        this.playerRankings = new Map();

        // Seasonal data
        this.currentSeason = 1;
        this.seasonStartDate = new Date();
        this.seasonEndDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    }

    initializeTerritorySystem() {
        // Territory control system
        this.territories = new Map();
        this.guildTerritories = new Map();
        this.contestedZones = new Map();

        // Territory configuration
        this.territoryConfig = {
            captureTime: 300000, // 5 minutes
            defenseBonus: 0.2,
            attackerPenalty: 0.1,
            maxControlPoints: 5,
            territoryRewards: {
                crypto: 1000,
                reputation: 50,
                guildXp: 100
            }
        };

        // Initialize some default territories
        this.createDefaultTerritories();
    }

    createDefaultTerritories() {
        const defaultTerritories = [
            {
                id: 'downtown_sector',
                name: 'Downtown Sector',
                type: 'commercial',
                position: { x: 100, z: 100 },
                size: { width: 50, height: 50 },
                controllingGuild: null,
                captureProgress: 0,
                defenseBonus: 0.15,
                lastCapture: null,
                attackers: new Set(),
                defenders: new Set()
            },
            {
                id: 'industrial_district',
                name: 'Industrial District',
                type: 'industrial',
                position: { x: 200, z: 150 },
                size: { width: 40, height: 60 },
                controllingGuild: null,
                captureProgress: 0,
                defenseBonus: 0.2,
                lastCapture: null,
                attackers: new Set(),
                defenders: new Set()
            },
            {
                id: 'neural_net_hub',
                name: 'Neural Net Hub',
                type: 'tech',
                position: { x: 50, z: 200 },
                size: { width: 35, height: 35 },
                controllingGuild: null,
                captureProgress: 0,
                defenseBonus: 0.25,
                lastCapture: null,
                attackers: new Set(),
                defenders: new Set()
            },
            {
                id: 'underground_market',
                name: 'Underground Market',
                type: 'black_market',
                position: { x: 150, z: 50 },
                size: { width: 30, height: 30 },
                controllingGuild: null,
                captureProgress: 0,
                defenseBonus: 0.1,
                lastCapture: null,
                attackers: new Set(),
                defenders: new Set()
            }
        ];

        defaultTerritories.forEach(territory => {
            this.territories.set(territory.id, territory);
        });
    }

    // ==================== TERRITORY CONTROL SYSTEM ====================

    attemptTerritoryCapture(playerId, territoryId) {
        const territory = this.territories.get(territoryId);
        const playerGuild = this.getPlayerGuild(playerId);

        if (!territory) {
            return { success: false, message: 'Territory not found' };
        }

        if (territory.controllingGuild === playerGuild) {
            return { success: false, message: 'Your guild already controls this territory' };
        }

        // Check if territory is already being captured
        if (this.contestedZones.has(territoryId)) {
            const contestData = this.contestedZones.get(territoryId);
            if (contestData.attackingGuild === playerGuild) {
                return { success: false, message: 'Your guild is already attempting to capture this territory' };
            }
        }

        // Start territory capture
        this.contestedZones.set(territoryId, {
            attackingGuild: playerGuild,
            defendingGuild: territory.controllingGuild,
            startTime: Date.now(),
            progress: 0,
            attackers: new Set([playerId]),
            lastUpdate: Date.now()
        });

        territory.attackers.add(playerId);

        console.log(`Player ${playerId} (Guild: ${playerGuild}) started capturing territory ${territoryId}`);

        return {
            success: true,
            message: 'Territory capture initiated',
            territoryId: territoryId
        };
    }

    updateTerritoryCapture(territoryId) {
        const contestData = this.contestedZones.get(territoryId);
        if (!contestData) return;

        const territory = this.territories.get(territoryId);
        if (!territory) return;

        const now = Date.now();
        const timeDiff = now - contestData.lastUpdate;

        // Calculate capture progress based on attackers vs defenders
        const attackerCount = contestData.attackers.size;
        const defenderCount = territory.defenders.size;

        let progressRate = 0;

        if (attackerCount > defenderCount) {
            // Attackers have advantage
            progressRate = (attackerCount - defenderCount) * 0.01; // 1% per second per extra attacker
        } else if (defenderCount > attackerCount) {
            // Defenders have advantage
            progressRate = -(defenderCount - attackerCount) * 0.005; // 0.5% per second per extra defender
        }

        // Apply defense bonus for controlling guild
        if (territory.controllingGuild) {
            progressRate *= (1 - territory.defenseBonus);
        }

        contestData.progress = Math.max(0, Math.min(100, contestData.progress + (progressRate * timeDiff / 1000)));
        contestData.lastUpdate = now;

        // Check for capture completion
        if (contestData.progress >= 100) {
            this.completeTerritoryCapture(territoryId, contestData.attackingGuild);
        } else if (contestData.progress <= 0 && attackerCount === 0) {
            // Capture failed - no attackers left
            this.failTerritoryCapture(territoryId);
        }
    }

    completeTerritoryCapture(territoryId, winningGuild) {
        const territory = this.territories.get(territoryId);
        const contestData = this.contestedZones.get(territoryId);

        territory.controllingGuild = winningGuild;
        territory.lastCapture = Date.now();
        territory.captureProgress = 0;

        // Award territory control bonuses
        if (winningGuild) {
            this.awardTerritoryRewards(winningGuild, territory);
            this.guildTerritories.set(territoryId, winningGuild);
        }

        // Clean up contest data
        this.contestedZones.delete(territoryId);
        territory.attackers.clear();
        territory.defenders.clear();

        console.log(`Territory ${territoryId} captured by guild ${winningGuild}`);

        // Trigger territory capture event
        this.onTerritoryCaptured(territoryId, winningGuild);
    }

    failTerritoryCapture(territoryId) {
        const territory = this.territories.get(territoryId);
        const contestData = this.contestedZones.get(territoryId);

        console.log(`Territory ${territoryId} capture failed`);

        // Clean up contest data
        this.contestedZones.delete(territoryId);
        territory.attackers.clear();
        territory.defenders.clear();
        territory.captureProgress = 0;
    }

    awardTerritoryRewards(guildId, territory) {
        // This would integrate with the guild and economy systems
        const rewards = this.territoryConfig.territoryRewards;

        // Placeholder for guild reward system
        console.log(`Guild ${guildId} awarded ${rewards.crypto} crypto for controlling ${territory.name}`);

        // Update guild territory ownership
        this.guildTerritories.set(territory.id, guildId);
    }

    getTerritoryStatus(territoryId) {
        const territory = this.territories.get(territoryId);
        if (!territory) return null;

        const contestData = this.contestedZones.get(territoryId);

        return {
            id: territory.id,
            name: territory.name,
            type: territory.type,
            controllingGuild: territory.controllingGuild,
            isContested: contestData !== undefined,
            captureProgress: contestData ? contestData.progress : 0,
            attackers: contestData ? contestData.attackers.size : 0,
            defenders: territory.defenders.size,
            lastCapture: territory.lastCapture
        };
    }

    joinTerritoryDefense(playerId, territoryId) {
        const territory = this.territories.get(territoryId);
        const playerGuild = this.getPlayerGuild(playerId);

        if (!territory) {
            return { success: false, message: 'Territory not found' };
        }

        if (territory.controllingGuild !== playerGuild) {
            return { success: false, message: 'You can only defend territories controlled by your guild' };
        }

        territory.defenders.add(playerId);

        return { success: true, message: 'Joined territory defense' };
    }

    leaveTerritoryDefense(playerId, territoryId) {
        const territory = this.territories.get(territoryId);
        if (territory) {
            territory.defenders.delete(playerId);
        }
    }

    // ==================== REWARDS AND PENALTIES ====================

    awardMatchRewards(playerId, isWinner, mode) {
        const rewards = this.getMatchRewards(isWinner, mode);

        // Award crypto and experience
        this.awardCurrency(playerId, rewards.crypto);
        this.awardExperience(playerId, rewards.xp);

        // Award reputation and other bonuses
        this.awardReputation(playerId, rewards.reputation);

        // Special rewards for ranked modes
        if (mode.includes('ranked')) {
            this.awardRankedRewards(playerId, isWinner);
        }

        console.log(`Player ${playerId} awarded ${rewards.crypto} crypto for ${isWinner ? 'winning' : 'participating in'} ${mode} match`);
    }

    getMatchRewards(isWinner, mode) {
        const baseRewards = {
            winner: { crypto: 100, xp: 200, reputation: 10 },
            loser: { crypto: 25, xp: 50, reputation: 2 }
        };

        // Mode-specific multipliers
        const modeMultipliers = {
            'ranked_1v1': 1.2,
            'ranked_2v2': 1.5,
            'casual_1v1': 0.8,
            'team_deathmatch': 1.8,
            'king_of_hill': 1.3,
            'capture_flag': 1.6
        };

        const multiplier = modeMultipliers[mode] || 1.0;
        const reward = isWinner ? baseRewards.winner : baseRewards.loser;

        return {
            crypto: Math.round(reward.crypto * multiplier),
            xp: Math.round(reward.xp * multiplier),
            reputation: Math.round(reward.reputation * multiplier)
        };
    }

    awardRankedRewards(playerId, isWinner) {
        const playerData = this.playerRankings.get(playerId);
        if (!playerData) return;

        // Bonus rewards based on tier
        const tierBonuses = {
            1: 1.0,   // Bronze
            2: 1.2,   // Silver
            3: 1.4,   // Gold
            4: 1.6,   // Platinum
            5: 1.8,   // Diamond
            6: 2.0,   // Master
            7: 2.5    // Grandmaster
        };

        const bonus = tierBonuses[playerData.tier] || 1.0;
        const extraCrypto = isWinner ? Math.round(50 * bonus) : Math.round(10 * bonus);

        this.awardCurrency(playerId, extraCrypto);

        // Award seasonal rewards
        if (isWinner) {
            playerData.rankPoints += 25;
        }
    }

    // Anti-cheating measures
    detectCheating(playerId, matchId) {
        const match = this.activeMatches.get(matchId);
        if (!match) return false;

        const playerData = match.players.find(p => p.playerId === playerId);
        if (!playerData) return false;

        // Basic cheating detection (would be much more sophisticated in real implementation)
        const suspiciousBehaviors = [];

        // Check for abnormal kill/death ratios
        if (playerData.kills > 20 && playerData.deaths === 0) {
            suspiciousBehaviors.push('perfect_kd_ratio');
        }

        // Check for rapid position changes (speed hacking)
        // This would require position tracking

        // Check for abnormal accuracy
        if (playerData.accuracy > 95) {
            suspiciousBehaviors.push('suspicious_accuracy');
        }

        if (suspiciousBehaviors.length > 0) {
            this.handleSuspiciousActivity(playerId, suspiciousBehaviors);
            return true;
        }

        return false;
    }

    handleSuspiciousActivity(playerId, behaviors) {
        console.log(`Suspicious activity detected for player ${playerId}:`, behaviors);

        // Could implement temporary bans, match invalidation, etc.
        // For now, just log and potentially penalize

        // Penalize rating for suspected cheating
        this.updatePlayerRating(playerId, 'loss'); // Force a loss
    }

    // ==================== UTILITY METHODS ====================

    getMinPlayersForMode(mode) {
        const minPlayers = {
            'ranked_1v1': 2,
            'ranked_2v2': 4,
            'casual_1v1': 2,
            'team_deathmatch': 10,
            'king_of_hill': 4,
            'capture_flag': 6
        };
        return minPlayers[mode] || 2;
    }

    getModeSettings(mode) {
        const settings = {
            'ranked_1v1': { respawn: true, timeLimit: 600, scoreLimit: null, maxPlayers: 2 },
            'ranked_2v2': { respawn: true, timeLimit: 600, scoreLimit: null, maxPlayers: 4 },
            'casual_1v1': { respawn: true, timeLimit: 300, scoreLimit: null, maxPlayers: 2 },
            'team_deathmatch': { respawn: true, timeLimit: 900, scoreLimit: 50, maxPlayers: 10 },
            'king_of_hill': { respawn: true, timeLimit: 600, scoreLimit: null, maxPlayers: 8 },
            'capture_flag': { respawn: true, timeLimit: 1200, scoreLimit: 3, maxPlayers: 8 }
        };
        return settings[mode] || settings['casual_1v1'];
    }

    assignTeams(players, mode) {
        if (mode.includes('2v2')) {
            return {
                team1: players[0].map(p => p.playerId),
                team2: players[1].map(p => p.playerId)
            };
        } else if (mode.includes('team')) {
            return {
                team1: players[0].map(p => p.playerId),
                team2: players[1].map(p => p.playerId)
            };
        } else {
            // Random team assignment for other modes
            const shuffled = [...players].sort(() => Math.random() - 0.5);
            const mid = Math.ceil(shuffled.length / 2);
            return {
                team1: shuffled.slice(0, mid).map(p => p.playerId),
                team2: shuffled.slice(mid).map(p => p.playerId)
            };
        }
    }

    determineMatchWinner(match) {
        // Simple win determination based on score
        if (match.score.team1 > match.score.team2) return 'team1';
        if (match.score.team2 > match.score.team1) return 'team2';
        return 'draw';
    }

    processMatchResults(match, winner) {
        match.players.forEach(player => {
            const playerTeam = this.pvpPlayers.get(player.playerId)?.team;
            const isWinner = playerTeam === winner;

            if (winner === 'draw') {
                this.updatePlayerRating(player.playerId, 'draw');
            } else {
                this.updatePlayerRating(player.playerId, isWinner ? 'win' : 'loss');
            }

            // Award match rewards
            this.awardMatchRewards(player.playerId, isWinner, match.mode);
        });
    }

    updateQueueStatus() {
        // Update estimated wait times
        Object.keys(this.matchmakingQueue).forEach(mode => {
            const queue = this.matchmakingQueue[mode];
            if (queue.length > 0) {
                this.matchmakingState.estimatedWaitTime = this.calculateWaitTime(mode);
            }
        });
    }

    calculateWaitTime(mode) {
        const queueLength = this.matchmakingQueue[mode]?.length || 0;
        const minPlayers = this.getMinPlayersForMode(mode);

        if (queueLength < minPlayers) {
            return Math.max(30, queueLength * 60); // Base 30s, +60s per player short
        }

        return Math.max(10, queueLength * 15); // Base 10s, +15s per queued player
    }

    // Helper methods (would integrate with other systems)
    isPlayerInQueue(playerId) {
        return Object.values(this.matchmakingQueue).some(queue =>
            queue.some(p => p.playerId === playerId)
        );
    }

    removePlayerFromQueues(playerId) {
        Object.values(this.matchmakingQueue).forEach(queue => {
            const index = queue.findIndex(p => p.playerId === playerId);
            if (index !== -1) {
                queue.splice(index, 1);
            }
        });
    }

    getPlayerRegion(playerId) {
        // Would integrate with player system
        return 'global';
    }

    getPlayerGuild(playerId) {
        // Would integrate with guild system
        return 'independent';
    }

    getPlayerRoles(playerId) {
        // Would integrate with character system
        return ['damage', 'support'];
    }

    initializePlayerForMatch(playerId, match) {
        // Initialize player state for match
        const playerState = {
            health: 100,
            position: this.getSpawnPosition(match, playerId),
            status: 'alive',
            kills: 0,
            deaths: 0,
            assists: 0,
            accuracy: 0
        };

        // This would integrate with the player/combat system
        console.log(`Player ${playerId} initialized for match ${match.id}`);
    }

    getSpawnPosition(match, playerId) {
        // Get appropriate spawn position based on team and mode
        const team = this.pvpPlayers.get(playerId)?.team;
        const mode = match.mode;

        // Default spawn positions
        const spawns = {
            team1: { x: 10, z: 25 },
            team2: { x: 40, z: 25 }
        };

        return spawns[team] || spawns.team1;
    }

    awardCurrency(playerId, amount) {
        // Would integrate with economy system
        console.log(`Awarded ${amount} crypto to player ${playerId}`);
    }

    awardExperience(playerId, amount) {
        // Would integrate with player progression system
        console.log(`Awarded ${amount} XP to player ${playerId}`);
    }

    awardReputation(playerId, amount) {
        // Would integrate with reputation system
        console.log(`Awarded ${amount} reputation to player ${playerId}`);
    }

    calculateDistance(pos1, pos2) {
        const dx = pos1.x - pos2.x;
        const dz = pos1.z - pos2.z;
        return Math.sqrt(dx * dx + dz * dz);
    }

    getPlayerState(playerId) {
        // Would integrate with player system to get current state
        return null;
    }

    onTerritoryCaptured(territoryId, guildId) {
        // Event handler for territory captures
        console.log(`Territory ${territoryId} captured by guild ${guildId}`);
        // Could trigger notifications, updates to other systems, etc.
    }

    // ==================== MAIN UPDATE LOOP ====================

    update(deltaTime) {
        // Update active matches
        this.activeMatches.forEach((match, matchId) => {
            if (match.status === 'active') {
                this.updateMatch(match, deltaTime);
            }
        });

        // Update territory captures
        this.contestedZones.forEach((contestData, territoryId) => {
            this.updateTerritoryCapture(territoryId);
        });

        // Update matchmaking
        if (this.matchmakingState.isSearching) {
            this.updateMatchmaking();
        }
    }

    updateMatch(match, deltaTime) {
        // Update match-specific logic
        switch (match.mode) {
            case 'king_of_hill':
                this.updateKingOfHill(match);
                break;
            case 'capture_flag':
                this.updateCaptureFlag(match);
                break;
            // Add other mode-specific updates
        }

        // Check win conditions
        if (this.checkWinConditions(match)) {
            this.endMatch(match.id, 'objective_complete');
        }
    }

    updateKingOfHill(match) {
        // Update hill control logic
        const hillCenter = match.settings.hillCenter;
        const hillRadius = match.settings.hillRadius;

        let team1Players = 0;
        let team2Players = 0;

        match.players.forEach(player => {
            const playerState = this.getPlayerState(player.playerId);
            if (playerState && playerState.status === 'alive') {
                const distance = this.calculateDistance(playerState.position, hillCenter);
                if (distance <= hillRadius) {
                    const team = this.pvpPlayers.get(player.playerId)?.team;
                    if (team === 'team1') team1Players++;
                    else if (team === 'team2') team2Players++;
                }
            }
        });

        // Award points based on hill control
        if (team1Players > team2Players) {
            match.score.team1 += 1;
        } else if (team2Players > team1Players) {
            match.score.team2 += 1;
        }
    }

    updateCaptureFlag(match) {
        // Update flag capture logic
        // This would track flag positions and captures
        // Implementation would depend on specific game mechanics
    }

    checkWinConditions(match) {
        const settings = match.settings;

        // Check score limits
        if (settings.scoreLimit) {
            if (match.score.team1 >= settings.scoreLimit) return true;
            if (match.score.team2 >= settings.scoreLimit) return true;
        }

        // Check time limits
        if (settings.timeLimit) {
            const elapsed = (Date.now() - match.startTime) / 1000;
            if (elapsed >= settings.timeLimit) return true;
        }

        return false;
    }

    updateMatchmaking() {
        // Update matchmaking state
        if (this.matchmakingState.queueStartTime) {
            const elapsed = Date.now() - this.matchmakingState.queueStartTime;
            if (elapsed > this.pvpConfig.matchmakingTimeout) {
                // Timeout - could implement queue penalties or alternative matching
                console.log('Matchmaking timeout reached');
            }
        }
    }

    // ==================== SAVE/LOAD SYSTEM ====================

    getSaveData() {
        return {
            playerRankings: Array.from(this.playerRankings.entries()),
            territories: Array.from(this.territories.entries()),
            guildTerritories: Array.from(this.guildTerritories.entries()),
            currentSeason: this.currentSeason,
            seasonStartDate: this.seasonStartDate,
            seasonEndDate: this.seasonEndDate,
            pvpSettings: this.pvpSettings
        };
    }

    loadSaveData(data) {
        if (data.playerRankings) {
            this.playerRankings = new Map(data.playerRankings);
        }
        if (data.territories) {
            this.territories = new Map(data.territories);
        }
        if (data.guildTerritories) {
            this.guildTerritories = new Map(data.guildTerritories);
        }
        if (data.currentSeason) {
            this.currentSeason = data.currentSeason;
            this.seasonStartDate = new Date(data.seasonStartDate);
            this.seasonEndDate = new Date(data.seasonEndDate);
        }
        if (data.pvpSettings) {
            this.pvpSettings = { ...this.pvpSettings, ...data.pvpSettings };
        }

        console.log('PvP system data loaded');
    }

    // ==================== CLEANUP ====================

    destroy() {
        // Clean up intervals
        if (this.matchmakingInterval) {
            clearInterval(this.matchmakingInterval);
        }
        if (this.queueUpdateInterval) {
            clearInterval(this.queueUpdateInterval);
        }

        // Clean up active matches
        this.activeMatches.forEach((match, matchId) => {
            if (match.timer) {
                clearTimeout(match.timer);
            }
        });

        this.activeMatches.clear();
        this.pvpPlayers.clear();
        this.contestedZones.clear();

        console.log('PvP system destroyed');
    }

    // ==================== SYSTEM INTEGRATION ====================

    // Integration with Combat System
    integrateCombatSystem(combatSystem) {
        this.combatSystem = combatSystem;

        // Override combat system methods for PvP
        this.originalCombatMethods = {
            calculateDamage: combatSystem.calculateDamage,
            applyStatusEffect: combatSystem.applyStatusEffect,
            processAttack: combatSystem.processAttack
        };

        // Enhance combat system with PvP-specific logic
        combatSystem.calculateDamage = (attacker, defender, weapon) => {
            let damage = this.originalCombatMethods.calculateDamage(attacker, defender, weapon);

            // Apply PvP-specific modifiers
            if (this.isInPvP && this.currentMatch) {
                damage = this.applyPvPCombatModifiers(attacker, defender, damage);
            }

            return damage;
        };

        combatSystem.processAttack = (attackerId, defenderId, attackData) => {
            const result = this.originalCombatMethods.processAttack(attackerId, defenderId, attackData);

            // Track PvP statistics
            if (this.isInPvP && this.currentMatch) {
                this.trackPvPCombatStats(attackerId, defenderId, result);
            }

            return result;
        };

        console.log('Combat system integrated with PvP');
    }

    applyPvPCombatModifiers(attacker, defender, baseDamage) {
        let modifiedDamage = baseDamage;

        // Apply territory bonuses
        if (this.isPlayerInControlledTerritory(attacker.playerId)) {
            modifiedDamage *= 1.1; // 10% bonus in controlled territory
        }

        // Apply guild alliance bonuses
        const attackerGuild = this.getPlayerGuild(attacker.playerId);
        const defenderGuild = this.getPlayerGuild(defender.playerId);

        if (this.areGuildsAllied(attackerGuild, defenderGuild)) {
            modifiedDamage *= 0.8; // 20% reduction against allies (discourages friendly fire)
        }

        return Math.round(modifiedDamage);
    }

    trackPvPCombatStats(attackerId, defenderId, combatResult) {
        if (!this.currentMatch) return;

        const match = this.activeMatches.get(this.currentMatch);
        if (!match) return;

        const attackerData = match.players.find(p => p.playerId === attackerId);
        const defenderData = match.players.find(p => p.playerId === defenderId);

        if (combatResult.hit) {
            if (attackerData) attackerData.hits = (attackerData.hits || 0) + 1;
            if (defenderData) defenderData.damageTaken = (defenderData.damageTaken || 0) + combatResult.damage;
        }

        if (combatResult.kill) {
            if (attackerData) {
                attackerData.kills = (attackerData.kills || 0) + 1;
                // Update match score
                const attackerTeam = this.pvpPlayers.get(attackerId)?.team;
                if (attackerTeam === 'team1') {
                    match.score.team1 += 1;
                } else if (attackerTeam === 'team2') {
                    match.score.team2 += 1;
                }
            }
            if (defenderData) {
                defenderData.deaths = (defenderData.deaths || 0) + 1;
            }
        }
    }

    // Integration with Guild System
    integrateGuildSystem(guildSystem) {
        this.guildSystem = guildSystem;

        // Enhanced guild methods for PvP
        this.originalGuildMethods = {
            getGuildMembers: guildSystem.getGuildMembers,
            calculateGuildStrength: guildSystem.calculateGuildStrength
        };

        // Override to include PvP strength calculations
        guildSystem.calculateGuildStrength = (guildId) => {
            const baseStrength = this.originalGuildMethods.calculateGuildStrength(guildId);

            // Add PvP-specific strength calculations
            const pvpStrength = this.calculateGuildPvPStrength(guildId);

            return baseStrength + pvpStrength;
        };

        console.log('Guild system integrated with PvP');
    }

    calculateGuildPvPStrength(guildId) {
        let totalStrength = 0;

        // Calculate based on controlled territories
        const guildTerritories = Array.from(this.guildTerritories.entries())
            .filter(([, gid]) => gid === guildId)
            .map(([territoryId]) => territoryId);

        totalStrength += guildTerritories.length * 100; // 100 strength per territory

        // Calculate based on member PvP ratings
        const members = this.guildSystem.getGuildMembers(guildId);
        members.forEach(memberId => {
            const rating = this.getPlayerRating(memberId);
            totalStrength += Math.floor(rating / 100); // Rating contribution
        });

        return totalStrength;
    }

    areGuildsAllied(guildId1, guildId2) {
        if (!this.guildSystem || guildId1 === guildId2) return false;

        // Check if guilds are allied through the guild system
        const alliances = this.guildSystem.alliances || new Map();
        return Array.from(alliances.values()).some(alliance =>
            alliance.members.includes(guildId1) && alliance.members.includes(guildId2)
        );
    }

    // Integration with Economy System
    integrateEconomySystem(economySystem) {
        this.economySystem = economySystem;

        // Override reward methods to use economy system
        this.awardCurrency = (playerId, amount) => {
            if (this.economySystem && this.economySystem.addCurrency) {
                this.economySystem.addCurrency(playerId, amount, 'PvP Reward');
            } else {
                console.log(`Awarded ${amount} crypto to player ${playerId}`);
            }
        };

        this.awardReputation = (playerId, amount) => {
            if (this.economySystem && this.economySystem.addReputation) {
                this.economySystem.addReputation(playerId, amount);
            } else {
                console.log(`Awarded ${amount} reputation to player ${playerId}`);
            }
        };

        console.log('Economy system integrated with PvP');
    }

    // Integration with Player Progression System
    integratePlayerSystem(playerSystem) {
        this.playerSystem = playerSystem;

        // Override experience awarding
        this.awardExperience = (playerId, amount) => {
            if (this.playerSystem && this.playerSystem.addExperience) {
                this.playerSystem.addExperience(playerId, amount, 'PvP Combat');
            } else {
                console.log(`Awarded ${amount} XP to player ${playerId}`);
            }
        };

        // Enhanced player methods for PvP
        this.getPlayerRegion = (playerId) => {
            if (this.playerSystem && this.playerSystem.getPlayerRegion) {
                return this.playerSystem.getPlayerRegion(playerId);
            }
            return 'global';
        };

        this.getPlayerGuild = (playerId) => {
            if (this.playerSystem && this.playerSystem.getPlayerGuild) {
                return this.playerSystem.getPlayerGuild(playerId);
            }
            return 'independent';
        };

        this.getPlayerRoles = (playerId) => {
            if (this.playerSystem && this.playerSystem.getPlayerRoles) {
                return this.playerSystem.getPlayerRoles(playerId);
            }
            return ['damage', 'support'];
        };

        this.getPlayerState = (playerId) => {
            if (this.playerSystem && this.playerSystem.getPlayerState) {
                return this.playerSystem.getPlayerState(playerId);
            }
            return null;
        };

        console.log('Player system integrated with PvP');
    }

    // Territory-based bonuses
    isPlayerInControlledTerritory(playerId) {
        if (!this.playerSystem) return false;

        const playerPosition = this.getPlayerState(playerId)?.position;
        if (!playerPosition) return false;

        const playerGuild = this.getPlayerGuild(playerId);

        // Check if player is in any controlled territory
        for (const [territoryId, territory] of this.territories) {
            if (territory.controllingGuild === playerGuild) {
                const distance = this.calculateDistance(playerPosition, territory.position);
                if (distance <= territory.size.width / 2) {
                    return true;
                }
            }
        }

        return false;
    }

    // Advanced matchmaking with system integration
    findOptimalMatch(playerId, mode) {
        const playerRating = this.getPlayerRating(playerId);
        const playerGuild = this.getPlayerGuild(playerId);
        const playerRegion = this.getPlayerRegion(playerId);

        // Find players with similar ratings and from different guilds
        const potentialOpponents = Array.from(this.playerRankings.entries())
            .filter(([id, data]) => {
                if (id === playerId) return false;
                if (this.isPlayerInQueue(id)) return false;
                if (this.pvpPlayers.has(id)) return false;

                // Rating difference check
                const ratingDiff = Math.abs(data.rating - playerRating);
                if (ratingDiff > 300) return false;

                // Guild check - prefer non-guild mates
                const opponentGuild = this.getPlayerGuild(id);
                if (playerGuild !== 'independent' && opponentGuild === playerGuild) {
                    return false; // Don't match guild mates
                }

                // Region check
                const opponentRegion = this.getPlayerRegion(id);
                if (this.pvpSettings.regionLock && opponentRegion !== playerRegion) {
                    return false;
                }

                return true;
            })
            .sort(([, a], [, b]) => Math.abs(a.rating - playerRating) - Math.abs(b.rating - playerRating))
            .slice(0, 10); // Top 10 matches

        return potentialOpponents;
    }

    // Seasonal events integration
    startSeasonalEvent(eventType, duration = 604800000) { // 1 week default
        const eventData = {
            type: eventType,
            startTime: Date.now(),
            endTime: Date.now() + duration,
            modifiers: this.getSeasonalModifiers(eventType)
        };

        this.currentSeasonalEvent = eventData;

        // Apply event modifiers
        this.applySeasonalModifiers(eventData.modifiers);

        console.log(`Seasonal PvP event started: ${eventType}`);
    }

    getSeasonalModifiers(eventType) {
        const modifiers = {
            'double_xp': { xpMultiplier: 2.0, description: 'Double XP for all PvP matches' },
            'ranked_boost': { ratingMultiplier: 1.5, description: 'Increased rating gains' },
            'territory_war': { territoryBonus: 1.5, description: 'Enhanced territory rewards' },
            'guild_battle': { guildBonus: 2.0, description: 'Guild-based bonuses active' }
        };

        return modifiers[eventType] || {};
    }

    applySeasonalModifiers(modifiers) {
        if (modifiers.xpMultiplier) {
            this.seasonalXpMultiplier = modifiers.xpMultiplier;
        }
        if (modifiers.ratingMultiplier) {
            this.seasonalRatingMultiplier = modifiers.ratingMultiplier;
        }
        if (modifiers.territoryBonus) {
            this.seasonalTerritoryBonus = modifiers.territoryBonus;
        }
    }

    // Advanced statistics and analytics
    getPlayerPvPStats(playerId) {
        const rankingData = this.playerRankings.get(playerId);
        if (!rankingData) return null;

        return {
            rating: rankingData.rating,
            tier: rankingData.tierName,
            division: rankingData.division,
            rankPoints: rankingData.rankPoints,
            winRate: rankingData.wins + rankingData.losses > 0 ?
                (rankingData.wins / (rankingData.wins + rankingData.losses) * 100).toFixed(1) : 0,
            totalMatches: rankingData.wins + rankingData.losses + rankingData.draws,
            winStreak: rankingData.winStreak,
            bestRating: rankingData.bestRating,
            seasonalStats: this.getSeasonStats(playerId)
        };
    }

    getGuildPvPStats(guildId) {
        const members = this.guildSystem ? this.guildSystem.getGuildMembers(guildId) : [];
        const territories = Array.from(this.guildTerritories.entries())
            .filter(([, gid]) => gid === guildId)
            .map(([territoryId]) => territoryId);

        let totalRating = 0;
        let totalWins = 0;
        let totalMatches = 0;

        members.forEach(memberId => {
            const stats = this.getPlayerPvPStats(memberId);
            if (stats) {
                totalRating += stats.rating;
                totalWins += stats.totalMatches > 0 ? (stats.winRate / 100 * stats.totalMatches) : 0;
                totalMatches += stats.totalMatches;
            }
        });

        return {
            averageRating: members.length > 0 ? Math.round(totalRating / members.length) : 0,
            winRate: totalMatches > 0 ? (totalWins / totalMatches * 100).toFixed(1) : 0,
            controlledTerritories: territories.length,
            memberCount: members.length,
            guildStrength: this.calculateGuildPvPStrength(guildId)
        };
    }

    // Real-time notifications and events
    subscribeToPvPEvents(callback) {
        this.eventCallback = callback;
    }

    emitPvPEvent(eventType, data) {
        if (this.eventCallback) {
            this.eventCallback(eventType, data);
        }

        // Also log the event
        console.log(`PvP Event: ${eventType}`, data);
    }

    // Performance monitoring
    getSystemPerformanceStats() {
        return {
            activeMatches: this.activeMatches.size,
            queuedPlayers: Object.values(this.matchmakingQueue).reduce((sum, queue) => sum + queue.length, 0),
            contestedTerritories: this.contestedZones.size,
            totalRankedPlayers: this.playerRankings.size,
            averageQueueTime: this.calculateAverageQueueTime(),
            systemUptime: Date.now() - (this.initializationTime || Date.now())
        };
    }

    calculateAverageQueueTime() {
        const queueTimes = [];
        Object.values(this.matchmakingQueue).forEach(queue => {
            queue.forEach(player => {
                const waitTime = Date.now() - player.joinTime;
                queueTimes.push(waitTime);
            });
        });

        if (queueTimes.length === 0) return 0;
        return Math.round(queueTimes.reduce((sum, time) => sum + time, 0) / queueTimes.length / 1000);
    }
}

export default PvP;