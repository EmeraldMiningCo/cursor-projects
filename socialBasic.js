class SocialBasic {
    constructor(scene) {
        this.scene = scene;
        this.chatSocket = null;

        // Core social data
        this.friends = new Map(); // playerId -> friendData
        this.friendRequests = new Map(); // playerId -> requestData
        this.blockedUsers = new Set();
        this.socialStatus = 'online'; // online, away, busy, offline

        // Chat systems
        this.chatChannels = new Map();
        this.chatHistory = new Map();
        this.activeChannel = 'global';
        this.unreadMessages = new Map();

        // Party system
        this.currentParty = null;
        this.partyInvites = new Map();

        // Social features
        this.emotes = new Map();
        this.socialStats = {
            friendsCount: 0,
            messagesSent: 0,
            partiesJoined: 0,
            achievements: new Set()
        };

        // Notifications
        this.notifications = [];
        this.notificationSettings = {
            friendRequests: true,
            partyInvites: true,
            guildMessages: true,
            privateMessages: true
        };

        this.initializeSocialSystems();
    }

    // ==================== INITIALIZATION ====================

    initializeSocialSystems() {
        this.initializeChatChannels();
        this.initializeEmotes();
        this.initializeSocialStats();
        this.loadSocialData();
        console.log('Social systems initialized');
    }

    initializeChatChannels() {
        this.chatChannels.set('global', {
            name: 'Global',
            messages: [],
            participants: new Set(),
            type: 'public',
            permissions: 'all'
        });

        this.chatChannels.set('party', {
            name: 'Party',
            messages: [],
            participants: new Set(),
            type: 'party',
            permissions: 'party_members'
        });

        this.chatChannels.set('guild', {
            name: 'Guild',
            messages: [],
            participants: new Set(),
            type: 'guild',
            permissions: 'guild_members'
        });
    }

    initializeEmotes() {
        this.emotes.set(':wave:', '👋');
        this.emotes.set(':thumbsup:', '👍');
        this.emotes.set(':heart:', '❤️');
        this.emotes.set(':laugh:', '😂');
        this.emotes.set(':cry:', '😢');
        this.emotes.set(':angry:', '😠');
        this.emotes.set(':celebrate:', '🎉');
        this.emotes.set(':fire:', '🔥');
        this.emotes.set(':cool:', '😎');
        this.emotes.set(':thinking:', '🤔');
        this.emotes.set(':party:', '🥳');
    }

    initializeSocialStats() {
        this.socialStats = {
            friendsCount: this.friends.size,
            messagesSent: 0,
            partiesJoined: 0,
            timeSpentSocializing: 0,
            achievements: new Set(['social_butterfly']) // Default achievement
        };
    }

    loadSocialData() {
        // Load from localStorage or server
        const savedData = localStorage.getItem('socialData');
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.friends = new Map(data.friends || []);
                this.blockedUsers = new Set(data.blockedUsers || []);
                this.socialStats = { ...this.socialStats, ...data.socialStats };
            } catch (error) {
                console.error('Failed to load social data:', error);
            }
        }
    }

    saveSocialData() {
        const data = {
            friends: Array.from(this.friends.entries()),
            blockedUsers: Array.from(this.blockedUsers),
            socialStats: this.socialStats
        };
        localStorage.setItem('socialData', JSON.stringify(data));
    }

    // ==================== FRIENDS SYSTEM ====================

    sendFriendRequest(targetPlayerId) {
        if (this.friends.has(targetPlayerId)) {
            return { success: false, message: 'Already friends with this player' };
        }

        if (this.blockedUsers.has(targetPlayerId)) {
            return { success: false, message: 'Cannot send friend request to blocked user' };
        }

        if (this.friendRequests.has(targetPlayerId)) {
            return { success: false, message: 'Friend request already sent' };
        }

        const requestData = {
            from: 'currentPlayer',
            to: targetPlayerId,
            timestamp: Date.now(),
            status: 'pending'
        };

        this.friendRequests.set(targetPlayerId, requestData);

        // In real implementation, send to server
        console.log(`Friend request sent to player ${targetPlayerId}`);
        this.addNotification({
            type: 'friend_request_sent',
            message: 'Friend request sent!',
            timestamp: Date.now()
        });

        return { success: true, message: 'Friend request sent!' };
    }

    acceptFriendRequest(fromPlayerId) {
        const request = this.friendRequests.get(fromPlayerId);
        if (!request || request.to !== 'currentPlayer') {
            return { success: false, message: 'Friend request not found' };
        }

        // Add to friends list
        this.friends.set(fromPlayerId, {
            playerId: fromPlayerId,
            addedAt: Date.now(),
            status: 'online',
            lastSeen: Date.now(),
            friendshipLevel: 1,
            sharedActivities: 0
        });

        // Remove from requests
        this.friendRequests.delete(fromPlayerId);

        this.socialStats.friendsCount = this.friends.size;
        this.checkSocialAchievements();

        console.log(`Friend request accepted from player ${fromPlayerId}`);
        this.addNotification({
            type: 'friend_request_accepted',
            message: `You are now friends with ${fromPlayerId}!`,
            timestamp: Date.now()
        });

        return { success: true, message: 'Friend request accepted!' };
    }

    declineFriendRequest(fromPlayerId) {
        if (this.friendRequests.has(fromPlayerId)) {
            this.friendRequests.delete(fromPlayerId);
            return { success: true, message: 'Friend request declined' };
        }
        return { success: false, message: 'Friend request not found' };
    }

    removeFriend(playerId) {
        if (this.friends.has(playerId)) {
            this.friends.delete(playerId);
            this.socialStats.friendsCount = this.friends.size;
            console.log(`Removed friend: ${playerId}`);
            return { success: true, message: 'Friend removed' };
        }
        return { success: false, message: 'Player not in friends list' };
    }

    blockUser(playerId) {
        this.blockedUsers.add(playerId);
        this.removeFriend(playerId); // Remove if they were friends

        // Remove any pending requests
        this.friendRequests.delete(playerId);

        console.log(`Blocked user: ${playerId}`);
        return { success: true, message: 'User blocked' };
    }

    unblockUser(playerId) {
        this.blockedUsers.delete(playerId);
        console.log(`Unblocked user: ${playerId}`);
        return { success: true, message: 'User unblocked' };
    }

    updateFriendStatus(playerId, status) {
        if (this.friends.has(playerId)) {
            const friend = this.friends.get(playerId);
            friend.status = status;
            friend.lastSeen = status === 'offline' ? Date.now() : friend.lastSeen;
        }
    }

    getFriendsList() {
        return Array.from(this.friends.values()).map(friend => ({
            ...friend,
            isOnline: friend.status !== 'offline'
        }));
    }

    // ==================== PRIVATE MESSAGING ====================

    sendPrivateMessage(targetPlayerId, message) {
        if (this.blockedUsers.has(targetPlayerId)) {
            return { success: false, message: 'Cannot send message to blocked user' };
        }

        if (!this.friends.has(targetPlayerId) && !this.friendRequests.has(targetPlayerId)) {
            return { success: false, message: 'Can only message friends or pending friend requests' };
        }

        const processedMessage = this.processEmotes(message);
        const messageData = {
            from: 'currentPlayer',
            to: targetPlayerId,
            message: processedMessage,
            timestamp: Date.now(),
            read: false
        };

        // Store in chat history
        const chatId = this.getChatId('currentPlayer', targetPlayerId);
        if (!this.chatHistory.has(chatId)) {
            this.chatHistory.set(chatId, []);
        }
        this.chatHistory.get(chatId).push(messageData);

        // Add to unread if recipient is not current player
        if (targetPlayerId !== 'currentPlayer') {
            if (!this.unreadMessages.has(targetPlayerId)) {
                this.unreadMessages.set(targetPlayerId, 0);
            }
            this.unreadMessages.set(targetPlayerId, this.unreadMessages.get(targetPlayerId) + 1);
        }

        this.socialStats.messagesSent++;
        console.log(`Private message sent to ${targetPlayerId}: ${processedMessage}`);

        return { success: true, message: 'Message sent!' };
    }

    getPrivateMessages(withPlayerId) {
        const chatId = this.getChatId('currentPlayer', withPlayerId);
        return this.chatHistory.get(chatId) || [];
    }

    markMessagesAsRead(withPlayerId) {
        const chatId = this.getChatId('currentPlayer', withPlayerId);
        const messages = this.chatHistory.get(chatId);
        if (messages) {
            messages.forEach(msg => {
                if (msg.to === 'currentPlayer') {
                    msg.read = true;
                }
            });
        }
        this.unreadMessages.delete(withPlayerId);
    }

    getChatId(player1, player2) {
        return [player1, player2].sort().join('_');
    }

    // ==================== CHAT CHANNELS ====================

    sendChannelMessage(channelName, message) {
        const channel = this.chatChannels.get(channelName);
        if (!channel) {
            return { success: false, message: 'Channel not found' };
        }

        // Check permissions
        if (!this.hasChannelPermission(channelName, 'currentPlayer')) {
            return { success: false, message: 'No permission to send messages in this channel' };
        }

        const processedMessage = this.processEmotes(message);
        const messageData = {
            playerId: 'currentPlayer',
            playerName: 'You',
            message: processedMessage,
            timestamp: Date.now(),
            channel: channelName
        };

        channel.messages.push(messageData);
        this.socialStats.messagesSent++;

        console.log(`[${channelName}] You: ${processedMessage}`);
        return { success: true };
    }

    joinChannel(channelName) {
        const channel = this.chatChannels.get(channelName);
        if (channel) {
            channel.participants.add('currentPlayer');
            console.log(`Joined channel: ${channelName}`);
            return { success: true };
        }
        return { success: false, message: 'Channel not found' };
    }

    leaveChannel(channelName) {
        const channel = this.chatChannels.get(channelName);
        if (channel) {
            channel.participants.delete('currentPlayer');
            console.log(`Left channel: ${channelName}`);
            return { success: true };
        }
        return { success: false, message: 'Channel not found' };
    }

    hasChannelPermission(channelName, playerId) {
        const channel = this.chatChannels.get(channelName);
        if (!channel) return false;

        switch (channel.permissions) {
            case 'all':
                return true;
            case 'party_members':
                return this.currentParty && this.currentParty.members.has(playerId);
            case 'guild_members':
                return this.scene.guilds && this.scene.guilds.getPlayerGuildInfo(playerId).inGuild;
            default:
                return false;
        }
    }

    getChannelMessages(channelName, limit = 50) {
        const channel = this.chatChannels.get(channelName);
        if (!channel) return [];

        return channel.messages.slice(-limit);
    }

    // ==================== PARTY SYSTEM ====================

    createParty(partyName = 'My Party') {
        if (this.currentParty) {
            return { success: false, message: 'Already in a party' };
        }

        const partyId = this.generatePartyId();
        this.currentParty = {
            id: partyId,
            name: partyName,
            leader: 'currentPlayer',
            members: new Map([['currentPlayer', { joinedAt: Date.now(), role: 'leader' }]]),
            maxSize: 6,
            createdAt: Date.now(),
            settings: {
                lootSharing: 'round_robin',
                invitePermissions: 'leader_only'
            }
        };

        this.socialStats.partiesJoined++;
        console.log(`Created party: ${partyName}`);
        return { success: true, partyId: partyId };
    }

    inviteToParty(targetPlayerId) {
        if (!this.currentParty) {
            return { success: false, message: 'Not in a party' };
        }

        if (this.currentParty.leader !== 'currentPlayer' &&
            this.currentParty.settings.invitePermissions === 'leader_only') {
            return { success: false, message: 'Only party leader can send invites' };
        }

        if (this.currentParty.members.size >= this.currentParty.maxSize) {
            return { success: false, message: 'Party is full' };
        }

        const inviteData = {
            partyId: this.currentParty.id,
            from: 'currentPlayer',
            to: targetPlayerId,
            timestamp: Date.now(),
            status: 'pending'
        };

        this.partyInvites.set(targetPlayerId, inviteData);

        console.log(`Party invite sent to ${targetPlayerId}`);
        this.addNotification({
            type: 'party_invite_sent',
            message: 'Party invite sent!',
            timestamp: Date.now()
        });

        return { success: true, message: 'Party invite sent!' };
    }

    acceptPartyInvite(fromPlayerId) {
        const invite = this.partyInvites.get(fromPlayerId);
        if (!invite || invite.to !== 'currentPlayer') {
            return { success: false, message: 'Party invite not found' };
        }

        if (this.currentParty) {
            return { success: false, message: 'Already in a party' };
        }

        // Find the party
        // In real implementation, get party from server
        const party = this.currentParty; // Simplified

        if (party.members.size >= party.maxSize) {
            return { success: false, message: 'Party is now full' };
        }

        party.members.set('currentPlayer', {
            joinedAt: Date.now(),
            role: 'member'
        });

        this.currentParty = party;
        this.partyInvites.delete(fromPlayerId);

        console.log(`Joined party: ${party.name}`);
        this.addNotification({
            type: 'party_joined',
            message: `Joined party: ${party.name}!`,
            timestamp: Date.now()
        });

        return { success: true, message: `Joined party: ${party.name}!` };
    }

    leaveParty() {
        if (!this.currentParty) {
            return { success: false, message: 'Not in a party' };
        }

        const wasLeader = this.currentParty.leader === 'currentPlayer';
        this.currentParty.members.delete('currentPlayer');

        if (this.currentParty.members.size === 0) {
            // Party disbanded
            this.currentParty = null;
        } else if (wasLeader) {
            // Transfer leadership
            const newLeader = Array.from(this.currentParty.members.keys())[0];
            this.currentParty.leader = newLeader;
            this.currentParty.members.get(newLeader).role = 'leader';
        }

        console.log('Left party');
        return { success: true, message: 'Left party' };
    }

    // ==================== EMOTES & SOCIAL EXPRESSIONS ====================

    processEmotes(message) {
        let processedMessage = message;
        for (const [emote, emoji] of this.emotes.entries()) {
            processedMessage = processedMessage.replace(new RegExp(emote, 'g'), emoji);
        }
        return processedMessage;
    }

    sendEmote(emoteType, targetPlayer = null) {
        const emoteData = {
            type: emoteType,
            from: 'currentPlayer',
            to: targetPlayer,
            timestamp: Date.now()
        };

        // Send to appropriate channel/recipient
        if (targetPlayer) {
            // Private emote
            console.log(`Sent emote ${emoteType} to ${targetPlayer}`);
        } else {
            // Channel emote
            console.log(`Sent emote ${emoteType} to ${this.activeChannel} channel`);
        }

        return { success: true };
    }

    getAvailableEmotes() {
        return Array.from(this.emotes.keys());
    }

    // ==================== NOTIFICATIONS ====================

    addNotification(notification) {
        this.notifications.unshift(notification);

        // Keep only last 50 notifications
        if (this.notifications.length > 50) {
            this.notifications = this.notifications.slice(0, 50);
        }

        // Trigger UI update if available
        if (this.scene.ui && this.scene.ui.updateNotifications) {
            this.scene.ui.updateNotifications(this.notifications);
        }
    }

    getNotifications() {
        return this.notifications;
    }

    markNotificationAsRead(notificationIndex) {
        if (this.notifications[notificationIndex]) {
            this.notifications[notificationIndex].read = true;
        }
    }

    clearNotifications() {
        this.notifications = [];
    }

    // ==================== SOCIAL ACHIEVEMENTS ====================

    checkSocialAchievements() {
        const achievements = [];

        // Friend collector
        if (this.socialStats.friendsCount >= 10 && !this.socialStats.achievements.has('friend_collector')) {
            achievements.push('friend_collector');
        }

        // Social butterfly
        if (this.socialStats.messagesSent >= 100 && !this.socialStats.achievements.has('chatty')) {
            achievements.push('chatty');
        }

        // Party animal
        if (this.socialStats.partiesJoined >= 5 && !this.socialStats.achievements.has('party_animal')) {
            achievements.push('party_animal');
        }

        // Add achievements
        achievements.forEach(achievement => {
            this.socialStats.achievements.add(achievement);
            this.addNotification({
                type: 'achievement_unlocked',
                message: `Achievement unlocked: ${achievement.replace('_', ' ')}!`,
                timestamp: Date.now()
            });
        });

        return achievements;
    }

    getSocialAchievements() {
        return Array.from(this.socialStats.achievements);
    }

    // ==================== SOCIAL STATUS ====================

    setSocialStatus(status) {
        const validStatuses = ['online', 'away', 'busy', 'offline'];
        if (!validStatuses.includes(status)) {
            return { success: false, message: 'Invalid status' };
        }

        this.socialStatus = status;

        // Update friends about status change
        this.friends.forEach((friend, friendId) => {
            this.updateFriendStatus('currentPlayer', status);
        });

        console.log(`Status changed to: ${status}`);
        return { success: true, message: `Status set to ${status}` };
    }

    getSocialStatus() {
        return this.socialStatus;
    }

    // ==================== UTILITY METHODS ====================

    generatePartyId() {
        return 'party_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getSocialStats() {
        return {
            ...this.socialStats,
            friendsCount: this.friends.size,
            unreadMessages: Array.from(this.unreadMessages.values()).reduce((a, b) => a + b, 0),
            pendingFriendRequests: Array.from(this.friendRequests.values()).filter(r => r.to === 'currentPlayer').length
        };
    }

    // ==================== UPDATE LOOP ====================

    update(deltaTime) {
        // Update social activity time
        this.socialStats.timeSpentSocializing += deltaTime;

        // Clean up old notifications (keep last 24 hours)
        const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
        this.notifications = this.notifications.filter(n => n.timestamp > oneDayAgo);

        // Update party activity
        if (this.currentParty) {
            // Could implement party activity checks here
        }

        // Auto-save social data periodically
        if (Math.random() < 0.01) { // 1% chance per update
            this.saveSocialData();
    }
}

export default SocialBasic;