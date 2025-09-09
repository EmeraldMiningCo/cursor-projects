class SocialSystem {
    constructor(scene) {
        this.scene = scene;
        this.player = scene.player;

        // Initialize social systems
        this.chatSystem = this.initializeChatSystem();
        this.guildSystem = this.initializeGuildSystem();
        this.friendsSystem = this.initializeFriendsSystem();
        this.reputationSystem = this.initializeReputationSystem();
        this.communityEvents = this.initializeCommunityEvents();

        console.log('Social System initialized');
    }

    // Chat System
    initializeChatSystem() {
        return {
            channels: new Map([
                ['global', { name: 'Global', messages: [], users: new Set(), type: 'public' }],
                ['trade', { name: 'Trade', messages: [], users: new Set(), type: 'public' }],
                ['help', { name: 'Help', messages: [], users: new Set(), type: 'public' }],
                ['local', { name: 'Local', messages: [], users: new Set(), type: 'area', range: 50 }]
            ]),
            privateMessages: new Map(),
            activeChannel: 'global',
            messageHistory: [],
            maxMessages: 100,
            mutedUsers: new Set(),
            blockedUsers: new Set()
        };
    }

    sendMessage(channel, message, sender = this.player?.name || 'Player') {
        if (!message.trim()) return false;

        const channelData = this.chatSystem.channels.get(channel);
        if (!channelData) return false;

        // Check if user is muted or blocked
        if (this.chatSystem.mutedUsers.has(sender) ||
            this.chatSystem.blockedUsers.has(sender)) {
            return false;
        }

        const messageObj = {
            id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            sender: sender,
            message: message.trim(),
            timestamp: Date.now(),
            channel: channel,
            type: 'chat'
        };

        // Add to channel
        channelData.messages.push(messageObj);
        if (channelData.messages.length > this.chatSystem.maxMessages) {
            channelData.messages.shift();
        }

        // Add to global history
        this.chatSystem.messageHistory.push(messageObj);
        if (this.chatSystem.messageHistory.length > this.chatSystem.maxMessages) {
            this.chatSystem.messageHistory.shift();
        }

        // Add user to channel if not present
        channelData.users.add(sender);

        console.log(`[${channel}] ${sender}: ${message}`);
        return true;
    }

    sendPrivateMessage(recipient, message, sender = this.player?.name || 'Player') {
        if (!message.trim() || !recipient) return false;

        if (this.chatSystem.blockedUsers.has(recipient)) {
            return false;
        }

        const messageObj = {
            id: `pm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            sender: sender,
            recipient: recipient,
            message: message.trim(),
            timestamp: Date.now(),
            type: 'private'
        };

        // Initialize conversation if it doesn't exist
        if (!this.chatSystem.privateMessages.has(recipient)) {
            this.chatSystem.privateMessages.set(recipient, []);
        }

        this.chatSystem.privateMessages.get(recipient).push(messageObj);

        // Also store in sender's conversation
        if (!this.chatSystem.privateMessages.has(sender)) {
            this.chatSystem.privateMessages.set(sender, []);
        }
        this.chatSystem.privateMessages.get(sender).push(messageObj);

        console.log(`[PM] ${sender} -> ${recipient}: ${message}`);
        return true;
    }

    joinChannel(channelName) {
        const channel = this.chatSystem.channels.get(channelName);
        if (!channel) return false;

        const playerName = this.player?.name || 'Player';
        channel.users.add(playerName);
        this.chatSystem.activeChannel = channelName;

        this.sendMessage(channelName, `${playerName} joined the channel`, 'System');
        return true;
    }

    leaveChannel(channelName) {
        const channel = this.chatSystem.channels.get(channelName);
        if (!channel) return false;

        const playerName = this.player?.name || 'Player';
        channel.users.delete(playerName);

        this.sendMessage(channelName, `${playerName} left the channel`, 'System');
        return true;
    }

    getChannelMessages(channelName, limit = 50) {
        const channel = this.chatSystem.channels.get(channelName);
        if (!channel) return [];

        return channel.messages.slice(-limit);
    }

    getPrivateMessages(otherUser, limit = 50) {
        const conversation = this.chatSystem.privateMessages.get(otherUser);
        if (!conversation) return [];

        return conversation.slice(-limit);
    }

    muteUser(username) {
        this.chatSystem.mutedUsers.add(username);
        return true;
    }

    unmuteUser(username) {
        this.chatSystem.mutedUsers.delete(username);
        return true;
    }

    blockUser(username) {
        this.chatSystem.blockedUsers.add(username);
        return true;
    }

    unblockUser(username) {
        this.chatSystem.blockedUsers.delete(username);
        return true;
    }

    // Guild System
    initializeGuildSystem() {
        return {
            guilds: new Map(),
            playerGuild: null,
            guildInvites: new Map(),
            guildRanks: {
                member: { level: 1, permissions: ['chat', 'view_members'] },
                officer: { level: 2, permissions: ['chat', 'view_members', 'invite', 'kick'] },
                leader: { level: 3, permissions: ['all'] }
            },
            maxGuildSize: 50,
            guildCreationCost: 10000
        };
    }

    createGuild(name, description, founder = this.player?.name || 'Player') {
        if (this.guildSystem.playerGuild) {
            return { success: false, message: 'You are already in a guild' };
        }

        if (this.player && this.player.currency < this.guildSystem.guildCreationCost) {
            return { success: false, message: 'Insufficient funds to create guild' };
        }

        // Deduct creation cost
        if (this.player) {
            this.player.currency -= this.guildSystem.guildCreationCost;
        }

        const guild = {
            id: `guild_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: name,
            description: description,
            founder: founder,
            leader: founder,
            members: new Map([[founder, { rank: 'leader', joinedAt: Date.now(), contributions: 0 }]]),
            level: 1,
            experience: 0,
            reputation: 0,
            treasury: 0,
            createdAt: Date.now(),
            motd: 'Welcome to our guild!',
            settings: {
                recruitment: 'open',
                taxRate: 0.05,
                minLevel: 1
            },
            achievements: [],
            events: []
        };

        this.guildSystem.guilds.set(guild.id, guild);
        this.guildSystem.playerGuild = guild.id;

        console.log(`Guild "${name}" created by ${founder}`);
        return { success: true, guild: guild };
    }

    joinGuild(guildId) {
        if (this.guildSystem.playerGuild) {
            return { success: false, message: 'You are already in a guild' };
        }

        const guild = this.guildSystem.guilds.get(guildId);
        if (!guild) {
            return { success: false, message: 'Guild not found' };
        }

        if (guild.members.size >= this.guildSystem.maxGuildSize) {
            return { success: false, message: 'Guild is full' };
        }

        if (guild.settings.recruitment === 'invite_only') {
            return { success: false, message: 'This guild requires an invitation' };
        }

        const playerName = this.player?.name || 'Player';
        const playerLevel = this.player?.level || 1;

        if (playerLevel < guild.settings.minLevel) {
            return { success: false, message: `You must be level ${guild.settings.minLevel} to join` };
        }

        // Add member
        guild.members.set(playerName, {
            rank: 'member',
            joinedAt: Date.now(),
            contributions: 0
        });

        this.guildSystem.playerGuild = guildId;

        // Send guild notification
        this.sendMessage('guild', `${playerName} joined the guild!`, 'System');

        return { success: true, message: `Joined guild "${guild.name}"` };
    }

    leaveGuild() {
        if (!this.guildSystem.playerGuild) {
            return { success: false, message: 'You are not in a guild' };
        }

        const guild = this.guildSystem.guilds.get(this.guildSystem.playerGuild);
        const playerName = this.player?.name || 'Player';

        if (guild && guild.leader === playerName) {
            return { success: false, message: 'Guild leader cannot leave. Transfer leadership first.' };
        }

        // Remove member
        if (guild) {
            guild.members.delete(playerName);
            this.sendMessage('guild', `${playerName} left the guild.`, 'System');

            // Check if guild should be disbanded
            if (guild.members.size === 0) {
                this.guildSystem.guilds.delete(this.guildSystem.playerGuild);
            }
        }

        this.guildSystem.playerGuild = null;
        return { success: true, message: 'Left guild successfully' };
    }

    inviteToGuild(targetPlayer) {
        if (!this.guildSystem.playerGuild) {
            return { success: false, message: 'You are not in a guild' };
        }

        const guild = this.guildSystem.guilds.get(this.guildSystem.playerGuild);
        const playerName = this.player?.name || 'Player';
        const memberData = guild.members.get(playerName);

        if (!memberData || !this.hasGuildPermission(memberData.rank, 'invite')) {
            return { success: false, message: 'Insufficient permissions' };
        }

        // Create invite
        const invite = {
            id: `invite_${Date.now()}`,
            guildId: this.guildSystem.playerGuild,
            inviter: playerName,
            target: targetPlayer,
            expiresAt: Date.now() + 86400000, // 24 hours
            status: 'pending'
        };

        if (!this.guildSystem.guildInvites.has(targetPlayer)) {
            this.guildSystem.guildInvites.set(targetPlayer, []);
        }
        this.guildSystem.guildInvites.get(targetPlayer).push(invite);

        return { success: true, message: `Invited ${targetPlayer} to join the guild` };
    }

    acceptGuildInvite(inviteId) {
        const playerName = this.player?.name || 'Player';
        const invites = this.guildSystem.guildInvites.get(playerName);

        if (!invites) return { success: false, message: 'No invites found' };

        const invite = invites.find(inv => inv.id === inviteId);
        if (!invite) return { success: false, message: 'Invite not found' };

        if (invite.expiresAt < Date.now()) {
            return { success: false, message: 'Invite has expired' };
        }

        // Accept the invite
        const result = this.joinGuild(invite.guildId);
        if (result.success) {
            invite.status = 'accepted';
            // Clean up other invites from same guild
            this.guildSystem.guildInvites.set(playerName,
                invites.filter(inv => inv.guildId !== invite.guildId || inv.id === inviteId));
        }

        return result;
    }

    promoteMember(targetPlayer, newRank) {
        if (!this.guildSystem.playerGuild) {
            return { success: false, message: 'You are not in a guild' };
        }

        const guild = this.guildSystem.guilds.get(this.guildSystem.playerGuild);
        const playerName = this.player?.name || 'Player';
        const memberData = guild.members.get(playerName);

        if (!memberData || !this.hasGuildPermission(memberData.rank, 'promote')) {
            return { success: false, message: 'Insufficient permissions' };
        }

        const targetMember = guild.members.get(targetPlayer);
        if (!targetMember) {
            return { success: false, message: 'Member not found in guild' };
        }

        const currentRankLevel = this.guildSystem.guildRanks[memberData.rank].level;
        const targetRankLevel = this.guildSystem.guildRanks[newRank].level;

        if (targetRankLevel >= currentRankLevel) {
            return { success: false, message: 'Cannot promote to equal or higher rank' };
        }

        targetMember.rank = newRank;
        this.sendMessage('guild', `${targetPlayer} has been promoted to ${newRank}!`, 'System');

        return { success: true, message: `Promoted ${targetPlayer} to ${newRank}` };
    }

    hasGuildPermission(rank, permission) {
        const rankData = this.guildSystem.guildRanks[rank];
        if (!rankData) return false;

        return rankData.permissions.includes(permission) || rankData.permissions.includes('all');
    }

    contributeToGuild(amount) {
        if (!this.guildSystem.playerGuild) {
            return { success: false, message: 'You are not in a guild' };
        }

        if (!this.player || this.player.currency < amount) {
            return { success: false, message: 'Insufficient funds' };
        }

        const guild = this.guildSystem.guilds.get(this.guildSystem.playerGuild);
        const playerName = this.player.name;

        // Transfer funds
        this.player.currency -= amount;
        guild.treasury += amount;

        // Record contribution
        const memberData = guild.members.get(playerName);
        memberData.contributions += amount;

        // Award guild experience
        guild.experience += Math.floor(amount / 10);

        // Check for level up
        const expForNextLevel = guild.level * 1000;
        if (guild.experience >= expForNextLevel) {
            guild.level++;
            guild.experience -= expForNextLevel;
            this.sendMessage('guild', `Guild leveled up to level ${guild.level}!`, 'System');
        }

        this.sendMessage('guild', `${playerName} contributed ${amount} credits to the treasury!`, 'System');

        return { success: true, message: `Contributed ${amount} credits to guild treasury` };
    }

    // Friends System
    initializeFriendsSystem() {
        return {
            friends: new Map(),
            friendRequests: new Map(),
            onlineFriends: new Set(),
            friendActivities: new Map(),
            maxFriends: 100
        };
    }

    sendFriendRequest(targetPlayer) {
        const playerName = this.player?.name || 'Player';

        if (this.friendsSystem.friends.has(targetPlayer)) {
            return { success: false, message: 'Already friends with this player' };
        }

        // Create friend request
        const request = {
            id: `friend_req_${Date.now()}`,
            from: playerName,
            to: targetPlayer,
            timestamp: Date.now(),
            status: 'pending'
        };

        if (!this.friendsSystem.friendRequests.has(targetPlayer)) {
            this.friendsSystem.friendRequests.set(targetPlayer, []);
        }
        this.friendsSystem.friendRequests.get(targetPlayer).push(request);

        return { success: true, message: `Friend request sent to ${targetPlayer}` };
    }

    acceptFriendRequest(requestId) {
        const playerName = this.player?.name || 'Player';
        const requests = this.friendsSystem.friendRequests.get(playerName);

        if (!requests) return { success: false, message: 'No friend requests found' };

        const request = requests.find(req => req.id === requestId);
        if (!request) return { success: false, message: 'Friend request not found' };

        // Add as friends
        const friendData = {
            name: request.from,
            addedAt: Date.now(),
            status: 'offline',
            lastSeen: Date.now()
        };

        this.friendsSystem.friends.set(request.from, friendData);

        // Add reciprocal friendship
        const reciprocalFriend = {
            name: playerName,
            addedAt: Date.now(),
            status: 'online',
            lastSeen: Date.now()
        };

        // In a real multiplayer system, this would be sent to the other player
        // For now, we'll simulate it
        if (!this.friendsSystem.friends.has(playerName)) {
            this.friendsSystem.friends.set(playerName, reciprocalFriend);
        }

        // Remove request
        this.friendsSystem.friendRequests.set(playerName,
            requests.filter(req => req.id !== requestId));

        request.status = 'accepted';

        return { success: true, message: `You are now friends with ${request.from}!` };
    }

    removeFriend(friendName) {
        if (!this.friendsSystem.friends.has(friendName)) {
            return { success: false, message: 'Friend not found' };
        }

        this.friendsSystem.friends.delete(friendName);
        this.friendsSystem.onlineFriends.delete(friendName);

        return { success: true, message: `Removed ${friendName} from friends list` };
    }

    updateFriendStatus(friendName, status, activity = null) {
        const friend = this.friendsSystem.friends.get(friendName);
        if (!friend) return;

        friend.status = status;
        friend.lastSeen = Date.now();

        if (status === 'online') {
            this.friendsSystem.onlineFriends.add(friendName);
        } else {
            this.friendsSystem.onlineFriends.delete(friendName);
        }

        if (activity) {
            this.friendsSystem.friendActivities.set(friendName, {
                activity: activity,
                timestamp: Date.now()
            });
        }
    }

    getFriendsList() {
        const friends = Array.from(this.friendsSystem.friends.values());
        return friends.map(friend => ({
            ...friend,
            activity: this.friendsSystem.friendActivities.get(friend.name)
        }));
    }

    // Reputation System
    initializeReputationSystem() {
        return {
            reputation: new Map([
                ['overall', 0],
                ['combat', 0],
                ['trading', 0],
                ['social', 0],
                ['criminal', 0],
                ['heroic', 0]
            ]),
            reputationHistory: [],
            reputationTitles: {
                hated: { threshold: -100, title: 'Despised' },
                hostile: { threshold: -50, title: 'Hostile' },
                unfriendly: { threshold: -10, title: 'Unfriendly' },
                neutral: { threshold: 10, title: 'Neutral' },
                friendly: { threshold: 50, title: 'Friendly' },
                honored: { threshold: 100, title: 'Honored' },
                revered: { threshold: 150, title: 'Revered' },
                legendary: { threshold: 200, title: 'Legendary' }
            },
            reputationBonuses: new Map()
        };
    }

    modifyReputation(category, amount, reason = '') {
        const currentRep = this.reputationSystem.reputation.get(category) || 0;
        const newRep = currentRep + amount;

        this.reputationSystem.reputation.set(category, newRep);

        // Record in history
        this.reputationSystem.reputationHistory.push({
            category: category,
            change: amount,
            newTotal: newRep,
            reason: reason,
            timestamp: Date.now()
        });

        // Check for title changes
        const oldTitle = this.getReputationTitle(currentRep);
        const newTitle = this.getReputationTitle(newRep);

        if (oldTitle !== newTitle) {
            console.log(`Reputation changed: ${category} - ${oldTitle} -> ${newTitle}`);
        }

        // Apply reputation effects
        this.applyReputationEffects(category, newRep);

        return { oldRep: currentRep, newRep: newRep, title: newTitle };
    }

    getReputationTitle(reputation) {
        const titles = Object.entries(this.reputationSystem.reputationTitles)
            .sort(([,a], [,b]) => b.threshold - a.threshold);

        for (const [key, data] of titles) {
            if (reputation >= data.threshold) {
                return data.title;
            }
        }

        return 'Unknown';
    }

    applyReputationEffects(category, reputation) {
        const effects = this.calculateReputationEffects(category, reputation);

        // Apply trading discounts
        if (effects.tradingDiscount) {
            this.reputationSystem.reputationBonuses.set('trading_discount', effects.tradingDiscount);
        }

        // Apply social bonuses
        if (effects.socialBonus) {
            this.reputationSystem.reputationBonuses.set('social_bonus', effects.socialBonus);
        }

        // Apply quest rewards
        if (effects.questBonus) {
            this.reputationSystem.reputationBonuses.set('quest_bonus', effects.questBonus);
        }
    }

    calculateReputationEffects(category, reputation) {
        const effects = {};

        // Trading effects
        if (category === 'trading' || category === 'overall') {
            if (reputation >= 100) {
                effects.tradingDiscount = 0.1; // 10% discount
            } else if (reputation >= 50) {
                effects.tradingDiscount = 0.05; // 5% discount
            } else if (reputation < -50) {
                effects.tradingDiscount = -0.1; // 10% markup
            }
        }

        // Social effects
        if (category === 'social' || category === 'overall') {
            if (reputation >= 100) {
                effects.socialBonus = 0.15; // 15% better social outcomes
            } else if (reputation < -50) {
                effects.socialBonus = -0.2; // 20% worse social outcomes
            }
        }

        // Quest effects
        if (category === 'overall') {
            if (reputation >= 150) {
                effects.questBonus = 0.2; // 20% better quest rewards
            } else if (reputation >= 100) {
                effects.questBonus = 0.1; // 10% better quest rewards
            }
        }

        return effects;
    }

    getReputationInfo() {
        const reputation = Object.fromEntries(this.reputationSystem.reputation);
        const titles = {};

        Object.keys(reputation).forEach(category => {
            titles[category] = this.getReputationTitle(reputation[category]);
        });

        return {
            reputation: reputation,
            titles: titles,
            bonuses: Object.fromEntries(this.reputationSystem.reputationBonuses),
            history: this.reputationSystem.reputationHistory.slice(-10) // Last 10 entries
        };
    }

    // Community Events System
    initializeCommunityEvents() {
        return {
            activeEvents: new Map(),
            completedEvents: new Map(),
            eventTemplates: {
                guild_war: {
                    type: 'guild_war',
                    name: 'Guild War',
                    description: 'Compete with other guilds in various challenges',
                    duration: 604800000, // 1 week
                    participants: 'guilds',
                    rewards: { guild_exp: 1000, member_rewards: true }
                },
                trading_competition: {
                    type: 'trading_competition',
                    name: 'Trading Championship',
                    description: 'Show off your trading skills in a global competition',
                    duration: 259200000, // 3 days
                    participants: 'individuals',
                    rewards: { currency: 5000, reputation: 50, title: 'Trading Champion' }
                },
                social_gathering: {
                    type: 'social_gathering',
                    name: 'Community Festival',
                    description: 'Join the community for games, trades, and celebrations',
                    duration: 86400000, // 1 day
                    participants: 'everyone',
                    rewards: { social_rep: 25, random_items: true }
                },
                achievement_showcase: {
                    type: 'achievement_showcase',
                    name: 'Achievement Showcase',
                    description: 'Celebrate player achievements and milestones',
                    duration: 3600000, // 1 hour
                    participants: 'everyone',
                    rewards: { recognition: true, bonus_exp: 100 }
                }
            },
            eventSchedule: [],
            playerEventParticipation: new Map()
        };
    }

    createCommunityEvent(eventType, creator = this.player?.name || 'System') {
        const template = this.communityEvents.eventTemplates[eventType];
        if (!template) return { success: false, message: 'Event type not found' };

        const event = {
            id: `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: eventType,
            name: template.name,
            description: template.description,
            creator: creator,
            startTime: Date.now(),
            endTime: Date.now() + template.duration,
            participants: new Set(),
            status: 'active',
            rewards: template.rewards,
            progress: {},
            leaderboard: new Map()
        };

        this.communityEvents.activeEvents.set(event.id, event);

        // Announce event
        this.sendMessage('global', `🎉 New community event: ${template.name}! ${template.description}`, 'System');

        return { success: true, event: event };
    }

    joinCommunityEvent(eventId) {
        const event = this.communityEvents.activeEvents.get(eventId);
        if (!event) return { success: false, message: 'Event not found' };

        if (event.endTime < Date.now()) {
            return { success: false, message: 'Event has ended' };
        }

        const playerName = this.player?.name || 'Player';
        event.participants.add(playerName);

        // Track participation
        if (!this.communityEvents.playerEventParticipation.has(playerName)) {
            this.communityEvents.playerEventParticipation.set(playerName, new Set());
        }
        this.communityEvents.playerEventParticipation.get(playerName).add(eventId);

        return { success: true, message: `Joined ${event.name}!` };
    }

    updateEventProgress(eventId, playerName, progress) {
        const event = this.communityEvents.activeEvents.get(eventId);
        if (!event) return;

        event.progress[playerName] = (event.progress[playerName] || 0) + progress;

        // Update leaderboard
        event.leaderboard.set(playerName, event.progress[playerName]);

        // Check for event completion
        if (Date.now() >= event.endTime) {
            this.completeCommunityEvent(eventId);
        }
    }

    completeCommunityEvent(eventId) {
        const event = this.communityEvents.activeEvents.get(eventId);
        if (!event) return;

        event.status = 'completed';
        this.communityEvents.completedEvents.set(eventId, event);
        this.communityEvents.activeEvents.delete(eventId);

        // Calculate winners and distribute rewards
        const winners = this.calculateEventWinners(event);

        winners.forEach((winner, index) => {
            this.awardEventRewards(event, winner, index + 1);
        });

        // Announce results
        this.sendMessage('global', `🏆 ${event.name} completed! Winners: ${winners.slice(0, 3).join(', ')}`, 'System');
    }

    calculateEventWinners(event) {
        const sortedParticipants = Array.from(event.leaderboard.entries())
            .sort(([,a], [,b]) => b - a)
            .map(([name]) => name);

        return sortedParticipants;
    }

    awardEventRewards(event, winner, position) {
        const rewards = event.rewards;

        // Position-based multipliers
        const multipliers = [1.0, 0.75, 0.5, 0.25]; // 1st, 2nd, 3rd, 4th+
        const multiplier = multipliers[Math.min(position - 1, multipliers.length - 1)];

        if (rewards.currency) {
            const amount = Math.floor(rewards.currency * multiplier);
            if (this.player && this.player.name === winner) {
                this.player.currency += amount;
            }
        }

        if (rewards.reputation) {
            this.modifyReputation('social', Math.floor(rewards.reputation * multiplier),
                `Won ${position} place in ${event.name}`);
        }

        if (rewards.guild_exp && this.guildSystem.playerGuild) {
            const guild = this.guildSystem.guilds.get(this.guildSystem.playerGuild);
            if (guild) {
                guild.experience += Math.floor(rewards.guild_exp * multiplier);
            }
        }
    }

    getActiveEvents() {
        return Array.from(this.communityEvents.activeEvents.values());
    }

    getEventLeaderboard(eventId) {
        const event = this.communityEvents.activeEvents.get(eventId);
        if (!event) return [];

        return Array.from(event.leaderboard.entries())
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10); // Top 10
    }

    // Social System Update
    update() {
        // Update friend statuses
        this.updateFriendStatuses();

        // Check for expired events
        this.checkExpiredEvents();

        // Process community events
        this.processCommunityEvents();
    }

    updateFriendStatuses() {
        // In a real multiplayer system, this would check server for friend statuses
        // For now, we'll simulate some activity
        this.friendsSystem.friends.forEach((friend, name) => {
            if (Math.random() < 0.1) { // 10% chance to change status
                const statuses = ['online', 'offline', 'away', 'busy'];
                const newStatus = statuses[Math.floor(Math.random() * statuses.length)];
                this.updateFriendStatus(name, newStatus);
            }
        });
    }

    checkExpiredEvents() {
        const now = Date.now();
        this.communityEvents.activeEvents.forEach((event, eventId) => {
            if (now >= event.endTime) {
                this.completeCommunityEvent(eventId);
            }
        });
    }

    processCommunityEvents() {
        // Process ongoing events
        this.communityEvents.activeEvents.forEach((event, eventId) => {
            // Simulate event progress for participants
            event.participants.forEach(participant => {
                if (Math.random() < 0.05) { // 5% chance per participant per update
                    const progress = Math.floor(Math.random() * 10) + 1;
                    this.updateEventProgress(eventId, participant, progress);
                }
            });
        });
    }

    // Get comprehensive social information
    getSocialInfo() {
        return {
            chat: {
                activeChannel: this.chatSystem.activeChannel,
                channels: Array.from(this.chatSystem.channels.keys()),
                unreadMessages: this.getUnreadMessageCount()
            },
            guild: this.getGuildInfo(),
            friends: this.getFriendsList(),
            reputation: this.getReputationInfo(),
            events: this.getActiveEvents()
        };
    }

    getGuildInfo() {
        if (!this.guildSystem.playerGuild) {
            return null;
        }

        const guild = this.guildSystem.guilds.get(this.guildSystem.playerGuild);
        if (!guild) return null;

        const playerName = this.player?.name || 'Player';
        const memberData = guild.members.get(playerName);

        return {
            id: guild.id,
            name: guild.name,
            description: guild.description,
            level: guild.level,
            memberCount: guild.members.size,
            playerRank: memberData?.rank || 'member',
            treasury: guild.treasury,
            motd: guild.motd
        };
    }

    getUnreadMessageCount() {
        // Simplified - in a real system this would track read/unread messages
        return 0;
    }
}

export default SocialSystem;</contents>
</xai:function_call">There was an error creating the file. The file social_system.js already exists.
