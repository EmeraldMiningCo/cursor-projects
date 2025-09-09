class Guilds {
    constructor(scene) {
        this.scene = scene;
        this.initializeGuildSystem();
    }

    initializeGuildSystem() {
        // Core guild data
        this.guilds = new Map(); // guildId -> guildData
        this.players = new Map(); // playerId -> playerGuildData
        this.alliances = new Map(); // allianceId -> allianceData
        this.territories = new Map(); // territoryId -> territoryData

        // Guild creation settings
        this.guildCreationCost = 5000; // Currency cost to create guild
        this.maxGuildSize = 50;
        this.minGuildSize = 3;

        // Guild ranks and permissions
        this.guildRanks = {
            'recruit': { level: 1, permissions: ['chat'] },
            'member': { level: 2, permissions: ['chat', 'contribute'] },
            'officer': { level: 3, permissions: ['chat', 'contribute', 'invite', 'kick'] },
            'leader': { level: 4, permissions: ['all'] }
        };

        // Guild benefits
        this.guildBenefits = {
            1: { name: 'Basic Perks', bonuses: { xpBonus: 0.05, resourceBonus: 0.05 } },
            2: { name: 'Enhanced Training', bonuses: { xpBonus: 0.10, resourceBonus: 0.10 } },
            3: { name: 'Elite Status', bonuses: { xpBonus: 0.15, resourceBonus: 0.15, combatBonus: 0.05 } },
            4: { name: 'Legendary Guild', bonuses: { xpBonus: 0.20, resourceBonus: 0.20, combatBonus: 0.10 } },
            5: { name: 'Mythical Alliance', bonuses: { xpBonus: 0.25, resourceBonus: 0.25, combatBonus: 0.15 } }
        };

        // Guild activities
        this.activeRaids = new Map();
        this.guildEvents = [];
        this.tournamentHistory = [];

        console.log('Guild system initialized');
    }

    // ==================== GUILD MANAGEMENT ====================

    createGuild(leaderId, guildName, description = '') {
        // Check if player already in guild
        if (this.players.has(leaderId) && this.players.get(leaderId).guildId) {
            return { success: false, message: 'Player already in a guild' };
        }

        // Check creation cost
        if (this.scene.player.currency < this.guildCreationCost) {
            return { success: false, message: `Insufficient funds. Need ${this.guildCreationCost} currency` };
        }

        // Check name uniqueness
        const existingGuild = Array.from(this.guilds.values()).find(g => g.name.toLowerCase() === guildName.toLowerCase());
        if (existingGuild) {
            return { success: false, message: 'Guild name already exists' };
        }

        const guildId = this.generateGuildId();
        const guildData = {
            id: guildId,
            name: guildName,
            description: description,
            leader: leaderId,
            level: 1,
            experience: 0,
            experienceToNext: 1000,
            members: new Map([[leaderId, { rank: 'leader', joinedAt: Date.now(), contributions: 0 }]]),
            bank: {
                currency: 0,
                ebits: 0,
                resources: new Map()
            },
            settings: {
                recruitment: 'open', // open, invite, closed
                taxRate: 0.05, // 5% tax on member transactions
                minLevel: 1
            },
            achievements: [],
            territory: null,
            alliances: new Set(),
            rivalries: new Set(),
            createdAt: Date.now(),
            lastActivity: Date.now()
        };

        this.guilds.set(guildId, guildData);
        this.players.set(leaderId, {
            guildId: guildId,
            rank: 'leader',
            joinedAt: Date.now()
        });

        // Deduct creation cost
        this.scene.player.currency -= this.guildCreationCost;

        console.log(`Guild "${guildName}" created by ${leaderId}`);
        return { success: true, guildId: guildId, message: `Guild "${guildName}" created successfully!` };
    }

    joinGuild(playerId, guildId) {
        const guild = this.guilds.get(guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        // Check if player already in guild
        if (this.players.has(playerId) && this.players.get(playerId).guildId) {
            return { success: false, message: 'Player already in a guild' };
        }

        // Check guild capacity
        if (guild.members.size >= this.maxGuildSize) {
            return { success: false, message: 'Guild is full' };
        }

        // Check recruitment settings
        if (guild.settings.recruitment === 'closed') {
            return { success: false, message: 'Guild recruitment is closed' };
        }

        // Add member
        guild.members.set(playerId, {
            rank: 'recruit',
            joinedAt: Date.now(),
            contributions: 0
        });

        this.players.set(playerId, {
            guildId: guildId,
            rank: 'recruit',
            joinedAt: Date.now()
        });

        guild.lastActivity = Date.now();

        console.log(`Player ${playerId} joined guild ${guild.name}`);
        return { success: true, message: `Successfully joined ${guild.name}!` };
    }

    leaveGuild(playerId) {
        const playerData = this.players.get(playerId);
        if (!playerData || !playerData.guildId) {
            return { success: false, message: 'Player not in a guild' };
        }

        const guild = this.guilds.get(playerData.guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        // If leaving player is leader, disband guild or transfer leadership
        if (guild.leader === playerId) {
            if (guild.members.size > 1) {
                // Transfer leadership to oldest officer
                const officers = Array.from(guild.members.entries())
                    .filter(([id, data]) => data.rank === 'officer' && id !== playerId)
                    .sort((a, b) => a[1].joinedAt - b[1].joinedAt);

                if (officers.length > 0) {
                    guild.leader = officers[0][0];
                    guild.members.get(officers[0][0]).rank = 'leader';
                    console.log(`Leadership transferred to ${officers[0][0]}`);
                } else {
                    // No officers, promote oldest member
                    const members = Array.from(guild.members.entries())
                        .filter(([id]) => id !== playerId)
                        .sort((a, b) => a[1].joinedAt - b[1].joinedAt);

                    if (members.length > 0) {
                        guild.leader = members[0][0];
                        guild.members.get(members[0][0]).rank = 'leader';
                        console.log(`Leadership transferred to ${members[0][0]}`);
                    } else {
                        // No other members, disband guild
                        return this.disbandGuild(guild.id);
                    }
                }
            } else {
                // Only member, disband guild
                return this.disbandGuild(guild.id);
            }
        }

        // Remove member
        guild.members.delete(playerId);
        this.players.delete(playerId);

        console.log(`Player ${playerId} left guild ${guild.name}`);
        return { success: true, message: `Left guild ${guild.name}` };
    }

    disbandGuild(guildId) {
        const guild = this.guilds.get(guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        // Return guild bank to leader
        if (guild.leader && this.scene.player.currency !== undefined) {
            this.scene.player.currency += guild.bank.currency;
        }

        // Remove all members
        guild.members.forEach((_, playerId) => {
            this.players.delete(playerId);
        });

        // Remove guild
        this.guilds.delete(guildId);

        console.log(`Guild "${guild.name}" disbanded`);
        return { success: true, message: `Guild "${guild.name}" has been disbanded` };
    }

    // ==================== MEMBER MANAGEMENT ====================

    promoteMember(leaderId, targetPlayerId, newRank) {
        const leaderData = this.players.get(leaderId);
        if (!leaderData || !leaderData.guildId) {
            return { success: false, message: 'Leader not in a guild' };
        }

        const guild = this.guilds.get(leaderData.guildId);
        if (!guild || guild.leader !== leaderId) {
            return { success: false, message: 'Not guild leader' };
        }

        const targetData = guild.members.get(targetPlayerId);
        if (!targetData) {
            return { success: false, message: 'Target not in guild' };
        }

        if (!this.guildRanks[newRank]) {
            return { success: false, message: 'Invalid rank' };
        }

        const currentRankLevel = this.guildRanks[targetData.rank].level;
        const newRankLevel = this.guildRanks[newRank].level;

        if (newRankLevel <= currentRankLevel) {
            return { success: false, message: 'Cannot demote members' };
        }

        targetData.rank = newRank;
        this.players.get(targetPlayerId).rank = newRank;

        console.log(`Player ${targetPlayerId} promoted to ${newRank} in guild ${guild.name}`);
        return { success: true, message: `Promoted to ${newRank}` };
    }

    kickMember(leaderId, targetPlayerId) {
        const leaderData = this.players.get(leaderId);
        if (!leaderData || !leaderData.guildId) {
            return { success: false, message: 'Leader not in a guild' };
        }

        const guild = this.guilds.get(leaderData.guildId);
        if (!guild || guild.leader !== leaderId) {
            return { success: false, message: 'Not guild leader' };
        }

        if (!guild.members.has(targetPlayerId)) {
            return { success: false, message: 'Target not in guild' };
        }

        if (targetPlayerId === leaderId) {
            return { success: false, message: 'Cannot kick yourself' };
        }

        guild.members.delete(targetPlayerId);
        this.players.delete(targetPlayerId);

        console.log(`Player ${targetPlayerId} kicked from guild ${guild.name}`);
        return { success: true, message: 'Member kicked successfully' };
    }

    // ==================== GUILD ECONOMY ====================

    contributeToGuildBank(playerId, currency = 0, ebits = 0) {
        const playerData = this.players.get(playerId);
        if (!playerData || !playerData.guildId) {
            return { success: false, message: 'Player not in a guild' };
        }

        const guild = this.guilds.get(playerData.guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        // Check player has enough resources
        if (currency > 0 && this.scene.player.currency < currency) {
            return { success: false, message: 'Insufficient currency' };
        }
        if (ebits > 0 && this.scene.economy?.ebits < ebits) {
            return { success: false, message: 'Insufficient Ebits' };
        }

        // Transfer resources
        if (currency > 0) {
            this.scene.player.currency -= currency;
            guild.bank.currency += currency;
        }
        if (ebits > 0 && this.scene.economy) {
            this.scene.economy.ebits -= ebits;
            guild.bank.ebits += ebits;
        }

        // Update member contributions
        const memberData = guild.members.get(playerId);
        memberData.contributions += currency + (ebits * 10); // Ebits worth more

        // Add experience to guild
        this.addGuildExperience(guild.id, Math.floor((currency + ebits) / 10));

        console.log(`Player ${playerId} contributed ${currency} currency and ${ebits} Ebits to guild ${guild.name}`);
        return { success: true, message: `Contributed ${currency} currency and ${ebits} Ebits` };
    }

    // ==================== GUILD ACTIVITIES ====================

    startGuildRaid(guildId, raidType, difficulty = 'normal') {
        const guild = this.guilds.get(guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        // Check minimum members
        if (guild.members.size < 3) {
            return { success: false, message: 'Need at least 3 members for raid' };
        }

        const raidId = this.generateRaidId();
        const raidData = {
            id: raidId,
            guildId: guildId,
            type: raidType,
            difficulty: difficulty,
            participants: Array.from(guild.members.keys()),
            status: 'forming',
            startTime: Date.now(),
            duration: this.getRaidDuration(raidType, difficulty),
            rewards: this.calculateRaidRewards(raidType, difficulty, guild.level),
            progress: 0
        };

        this.activeRaids.set(raidId, raidData);

        console.log(`Guild ${guild.name} started ${difficulty} ${raidType} raid`);
        return { success: true, raidId: raidId, message: `Raid started! Duration: ${raidData.duration}ms` };
    }

    updateRaidProgress(raidId) {
        const raid = this.activeRaids.get(raidId);
        if (!raid) return;

        const now = Date.now();
        const elapsed = now - raid.startTime;
        const progress = Math.min(elapsed / raid.duration, 1);

        raid.progress = progress;

        if (progress >= 1) {
            this.completeRaid(raidId);
        }
    }

    completeRaid(raidId) {
        const raid = this.activeRaids.get(raidId);
        if (!raid) return;

        const guild = this.guilds.get(raid.guildId);
        if (!guild) return;

        // Distribute rewards
        const memberReward = {
            currency: Math.floor(raid.rewards.currency / raid.participants.length),
            ebits: Math.floor(raid.rewards.ebits / raid.participants.length),
            experience: Math.floor(raid.rewards.experience / raid.participants.length)
        };

        raid.participants.forEach(playerId => {
            if (this.scene.player && playerId === 'currentPlayer') {
                this.scene.player.currency += memberReward.currency;
                if (this.scene.economy) {
                    this.scene.economy.ebits += memberReward.ebits;
                }
            }
        });

        // Guild rewards
        guild.bank.currency += raid.rewards.guildCurrency;
        this.addGuildExperience(guild.id, raid.rewards.guildExperience);

        console.log(`Raid ${raidId} completed! Guild ${guild.name} earned ${raid.rewards.guildCurrency} currency`);
        this.activeRaids.delete(raidId);
    }

    // ==================== GUILD PROGRESSION ====================

    addGuildExperience(guildId, amount) {
        const guild = this.guilds.get(guildId);
        if (!guild) return;

        guild.experience += amount;

        // Check for level up
        while (guild.experience >= guild.experienceToNext) {
            guild.experience -= guild.experienceToNext;
            guild.level++;
            guild.experienceToNext = Math.floor(guild.experienceToNext * 1.5);

            console.log(`Guild ${guild.name} reached level ${guild.level}!`);
        }
    }

    getGuildBenefits(guildId) {
        const guild = this.guilds.get(guildId);
        if (!guild) return null;

        return this.guildBenefits[Math.min(guild.level, 5)];
    }

    // ==================== SOCIAL FEATURES ====================

    sendGuildMessage(playerId, message) {
        const playerData = this.players.get(playerId);
        if (!playerData || !playerData.guildId) {
            return { success: false, message: 'Player not in a guild' };
        }

        const guild = this.guilds.get(playerData.guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        const chatMessage = {
            playerId: playerId,
            playerName: `Player_${playerId}`,
            message: message,
            timestamp: Date.now(),
            type: 'guild'
        };

        // In a real implementation, this would broadcast to all guild members
        console.log(`[Guild ${guild.name}] ${chatMessage.playerName}: ${message}`);
        return { success: true };
    }

    // ==================== LEGACY METHODS (UPDATED) ====================

    groupMint() {
        // Enhanced group minting with guild benefits
        const playerData = this.players.get('currentPlayer');
        if (playerData && playerData.guildId) {
            const guild = this.guilds.get(playerData.guildId);
            const benefits = this.getGuildBenefits(playerData.guildId);

            let bonusMultiplier = 1.0;
            if (benefits && benefits.bonuses.resourceBonus) {
                bonusMultiplier += benefits.bonuses.resourceBonus;
            }

            const baseAmount = Math.floor(Math.random() * 50) + 25;
            const totalAmount = Math.floor(baseAmount * bonusMultiplier);

            if (this.scene.economy) {
                this.scene.economy.ebits += totalAmount;
            }

            console.log(`Group mint successful! Generated ${totalAmount} Ebits (${bonusMultiplier > 1 ? 'with guild bonus' : 'base amount'})`);
            return totalAmount;
        } else {
            console.log('Group minting requires guild membership');
            return 0;
        }
    }

    // ==================== UTILITY METHODS ====================

    generateGuildId() {
        return 'guild_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateRaidId() {
        return 'raid_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getRaidDuration(type, difficulty) {
        const baseDurations = {
            'dungeon': 300000, // 5 minutes
            'boss': 600000,    // 10 minutes
            'pvp': 180000      // 3 minutes
        };

        const multipliers = {
            'easy': 0.8,
            'normal': 1.0,
            'hard': 1.5,
            'expert': 2.0
        };

        return baseDurations[type] * multipliers[difficulty];
    }

    calculateRaidRewards(type, difficulty, guildLevel) {
        const baseRewards = {
            'dungeon': { currency: 1000, ebits: 50, experience: 500 },
            'boss': { currency: 2500, ebits: 100, experience: 1000 },
            'pvp': { currency: 750, ebits: 25, experience: 250 }
        };

        const multipliers = {
            'easy': 0.7,
            'normal': 1.0,
            'hard': 1.4,
            'expert': 2.0
        };

        const levelMultiplier = 1 + (guildLevel - 1) * 0.1;
        const difficultyMultiplier = multipliers[difficulty];

        const base = baseRewards[type];
        return {
            currency: Math.floor(base.currency * difficultyMultiplier * levelMultiplier),
            ebits: Math.floor(base.ebits * difficultyMultiplier * levelMultiplier),
            experience: Math.floor(base.experience * difficultyMultiplier * levelMultiplier),
            guildCurrency: Math.floor(base.currency * difficultyMultiplier * levelMultiplier * 0.2),
            guildExperience: Math.floor(base.experience * difficultyMultiplier * levelMultiplier * 0.3)
        };
    }

    // ==================== GETTERS ====================

    getGuildInfo(guildId) {
        const guild = this.guilds.get(guildId);
        if (!guild) return null;

        return {
            id: guild.id,
            name: guild.name,
            description: guild.description,
            level: guild.level,
            experience: guild.experience,
            experienceToNext: guild.experienceToNext,
            memberCount: guild.members.size,
            maxSize: this.maxGuildSize,
            leader: guild.leader,
            bank: {
                currency: guild.bank.currency,
                ebits: guild.bank.ebits
            },
            benefits: this.getGuildBenefits(guildId),
            createdAt: guild.createdAt
        };
    }

    getPlayerGuildInfo(playerId) {
        const playerData = this.players.get(playerId);
        if (!playerData || !playerData.guildId) {
            return { inGuild: false };
        }

        const guild = this.guilds.get(playerData.guildId);
        if (!guild) {
            return { inGuild: false };
        }

        const memberData = guild.members.get(playerId);
        return {
            inGuild: true,
            guildId: playerData.guildId,
            guildName: guild.name,
            rank: playerData.rank,
            joinedAt: playerData.joinedAt,
            contributions: memberData?.contributions || 0,
            permissions: this.guildRanks[playerData.rank]?.permissions || []
        };
    }

    getAllGuilds() {
        return Array.from(this.guilds.values()).map(guild => ({
            id: guild.id,
            name: guild.name,
            level: guild.level,
            memberCount: guild.members.size,
            maxSize: this.maxGuildSize,
            recruitment: guild.settings.recruitment
        }));
    }

    // ==================== DIPLOMACY SYSTEM ====================

    formAlliance(initiatorGuildId, targetGuildId, allianceType = 'trade') {
        const initiatorGuild = this.guilds.get(initiatorGuildId);
        const targetGuild = this.guilds.get(targetGuildId);

        if (!initiatorGuild || !targetGuild) {
            return { success: false, message: 'One or both guilds not found' };
        }

        // Check if already allied or rivals
        if (initiatorGuild.alliances.has(targetGuildId) || initiatorGuild.rivalries.has(targetGuildId)) {
            return { success: false, message: 'Already have a relationship with this guild' };
        }

        const allianceId = this.generateAllianceId();
        const allianceData = {
            id: allianceId,
            guilds: [initiatorGuildId, targetGuildId],
            type: allianceType, // trade, military, full
            createdAt: Date.now(),
            benefits: this.getAllianceBenefits(allianceType),
            status: 'pending' // pending, active, dissolved
        };

        this.alliances.set(allianceId, allianceData);

        // Add to guild relationships
        initiatorGuild.alliances.add(targetGuildId);
        targetGuild.alliances.add(initiatorGuildId);

        console.log(`Alliance proposed between ${initiatorGuild.name} and ${targetGuild.name}`);
        return { success: true, allianceId: allianceId, message: 'Alliance proposal sent' };
    }

    acceptAlliance(allianceId, acceptingGuildId) {
        const alliance = this.alliances.get(allianceId);
        if (!alliance) {
            return { success: false, message: 'Alliance not found' };
        }

        if (!alliance.guilds.includes(acceptingGuildId)) {
            return { success: false, message: 'Guild not part of this alliance' };
        }

        alliance.status = 'active';

        const [guild1Id, guild2Id] = alliance.guilds;
        const guild1 = this.guilds.get(guild1Id);
        const guild2 = this.guilds.get(guild2Id);

        console.log(`Alliance formed between ${guild1.name} and ${guild2.name} (${alliance.type})`);
        return { success: true, message: 'Alliance accepted!' };
    }

    declareRivalry(initiatorGuildId, targetGuildId, reason = '') {
        const initiatorGuild = this.guilds.get(initiatorGuildId);
        const targetGuild = this.guilds.get(targetGuildId);

        if (!initiatorGuild || !targetGuild) {
            return { success: false, message: 'One or both guilds not found' };
        }

        // Check if already rivals or allied
        if (initiatorGuild.rivalries.has(targetGuildId) || initiatorGuild.alliances.has(targetGuildId)) {
            return { success: false, message: 'Already have a relationship with this guild' };
        }

        // Add rivalry
        initiatorGuild.rivalries.add(targetGuildId);
        targetGuild.rivalries.add(initiatorGuildId);

        console.log(`Rivalry declared between ${initiatorGuild.name} and ${targetGuild.name}`);
        return { success: true, message: 'Rivalry declared!' };
    }

    claimTerritory(guildId, territoryId) {
        const guild = this.guilds.get(guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        // Check if territory is already claimed
        const existingClaim = Array.from(this.guilds.values()).find(g => g.territory === territoryId);
        if (existingClaim) {
            if (existingClaim.id === guildId) {
                return { success: false, message: 'Territory already claimed by your guild' };
            } else {
                return { success: false, message: 'Territory already claimed by another guild' };
            }
        }

        // Claim territory
        guild.territory = territoryId;
        console.log(`Guild ${guild.name} claimed territory ${territoryId}`);
        return { success: true, message: `Territory ${territoryId} claimed!` };
    }

    getAllianceBenefits(allianceType) {
        const benefits = {
            'trade': {
                resourceBonus: 0.1,
                taxReduction: 0.05,
                description: 'Trade alliance - reduced taxes and resource bonuses'
            },
            'military': {
                combatBonus: 0.15,
                defenseBonus: 0.1,
                description: 'Military alliance - combat bonuses when fighting together'
            },
            'full': {
                resourceBonus: 0.15,
                combatBonus: 0.1,
                taxReduction: 0.1,
                description: 'Full alliance - all benefits combined'
            }
        };
        return benefits[allianceType] || benefits['trade'];
    }

    generateAllianceId() {
        return 'alliance_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // ==================== GUILD EVENTS & TOURNAMENTS ====================

    createGuildEvent(guildId, eventData) {
        const guild = this.guilds.get(guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        const event = {
            id: this.generateEventId(),
            guildId: guildId,
            type: eventData.type,
            title: eventData.title,
            description: eventData.description,
            startTime: eventData.startTime,
            duration: eventData.duration,
            participants: new Set(),
            rewards: eventData.rewards,
            status: 'scheduled'
        };

        this.guildEvents.push(event);
        return { success: true, eventId: event.id };
    }

    generateEventId() {
        return 'event_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // ==================== PVP TOURNAMENTS ====================

    startGuildTournament(tournamentType = 'guild_vs_guild') {
        // Find eligible guilds (minimum members, not in alliance)
        const eligibleGuilds = Array.from(this.guilds.values()).filter(guild =>
            guild.members.size >= 3 &&
            guild.level >= 2
        );

        if (eligibleGuilds.length < 2) {
            return { success: false, message: 'Not enough eligible guilds for tournament' };
        }

        const tournamentId = this.generateTournamentId();
        const tournament = {
            id: tournamentId,
            type: tournamentType,
            participants: eligibleGuilds.slice(0, 8), // Max 8 guilds
            status: 'forming',
            startTime: Date.now(),
            duration: 3600000, // 1 hour
            rewards: this.calculateTournamentRewards(tournamentType, eligibleGuilds.length),
            bracket: this.generateTournamentBracket(eligibleGuilds.slice(0, 8))
        };

        this.tournamentHistory.push(tournament);

        console.log(`Guild tournament started with ${eligibleGuilds.length} participating guilds`);
        return { success: true, tournamentId: tournamentId, message: 'Tournament started!' };
    }

    generateTournamentId() {
        return 'tournament_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateTournamentBracket(guilds) {
        // Simple single elimination bracket
        const bracket = [];
        const shuffled = [...guilds].sort(() => Math.random() - 0.5);

        for (let i = 0; i < shuffled.length; i += 2) {
            if (i + 1 < shuffled.length) {
                bracket.push({
                    round: 1,
                    matchId: `match_${i/2 + 1}`,
                    guild1: shuffled[i],
                    guild2: shuffled[i + 1],
                    winner: null,
                    status: 'pending'
                });
            }
        }

        return bracket;
    }

    calculateTournamentRewards(type, participantCount) {
        const baseRewards = {
            'guild_vs_guild': { currency: 10000, ebits: 500, experience: 2000 },
            'ffa': { currency: 7500, ebits: 300, experience: 1500 }
        };

        const multiplier = Math.min(participantCount / 4, 3); // Scale with participants
        const base = baseRewards[type] || baseRewards['guild_vs_guild'];

        return {
            currency: Math.floor(base.currency * multiplier),
            ebits: Math.floor(base.ebits * multiplier),
            experience: Math.floor(base.experience * multiplier)
        };
    }

    update() {
        // Update raid progress
        this.activeRaids.forEach((raid, raidId) => {
            this.updateRaidProgress(raidId);
        });

        // Clean up old events
        const now = Date.now();
        this.guildEvents = this.guildEvents.filter(event => {
            if (event.startTime + event.duration < now && event.status !== 'completed') {
                event.status = 'expired';
            }
            return event.startTime + event.duration + 86400000 > now; // Keep for 24 hours after end
        });

        // Update guild activity
        this.guilds.forEach(guild => {
            // Decay inactive guilds (reduce benefits over time)
            const daysSinceActivity = (now - guild.lastActivity) / (1000 * 60 * 60 * 24);
            if (daysSinceActivity > 7) {
                // Could implement activity decay here
            }
        });
    }
}

export default Guilds;