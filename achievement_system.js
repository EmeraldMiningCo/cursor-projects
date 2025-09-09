class AchievementSystem {
    constructor(scene) {
        this.scene = scene;
        this.achievements = new Map();
        this.unlockedAchievements = new Set();
        this.achievementProgress = new Map();
        this.achievementCategories = new Map();

        // Initialize achievement categories
        this.initializeAchievementCategories();

        // Initialize all achievements
        this.initializeAchievements();

        // Achievement rewards tracking
        this.totalRewardsClaimed = {
            experience: 0,
            currency: 0,
            items: 0,
            titles: 0
        };

        console.log('Achievement System initialized with', this.achievements.size, 'achievements');
    }

    initializeAchievementCategories() {
        this.achievementCategories.set('combat', {
            name: 'Combat Mastery',
            description: 'Master the art of cyber-combat',
            icon: '⚔️',
            color: '#ff4444'
        });

        this.achievementCategories.set('crafting', {
            name: 'Artisan Excellence',
            description: 'Perfect your crafting skills',
            icon: '🔧',
            color: '#44ff44'
        });

        this.achievementCategories.set('exploration', {
            name: 'World Explorer',
            description: 'Discover the secrets of Neo-Tokyo',
            icon: '🗺️',
            color: '#4444ff'
        });

        this.achievementCategories.set('social', {
            name: 'Social Butterfly',
            description: 'Build relationships and reputation',
            icon: '🤝',
            color: '#ff44ff'
        });

        this.achievementCategories.set('economic', {
            name: 'Economic Empire',
            description: 'Master the flow of digital currency',
            icon: '💰',
            color: '#ffff44'
        });

        this.achievementCategories.set('progression', {
            name: 'Character Growth',
            description: 'Advance your cybernetic journey',
            icon: '📈',
            color: '#44ffff'
        });

        this.achievementCategories.set('special', {
            name: 'Special Achievements',
            description: 'Rare and unique accomplishments',
            icon: '⭐',
            color: '#ffffff'
        });
    }

    initializeAchievements() {
        const achievements = [
            // ===== COMBAT ACHIEVEMENTS =====
            {
                id: 'first_blood',
                name: 'First Blood',
                description: 'Defeat your first enemy',
                category: 'combat',
                type: 'progress',
                requirement: { type: 'kill_count', value: 1 },
                rewards: { experience: 50, currency: 100 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'combat_novice',
                name: 'Street Fighter',
                description: 'Defeat 50 enemies',
                category: 'combat',
                type: 'progress',
                requirement: { type: 'kill_count', value: 50 },
                rewards: { experience: 500, currency: 500, title: 'Street Fighter' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'combat_expert',
                name: 'Cyber Warrior',
                description: 'Defeat 500 enemies',
                category: 'combat',
                type: 'progress',
                requirement: { type: 'kill_count', value: 500 },
                rewards: { experience: 2500, currency: 2500, title: 'Cyber Warrior' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'combat_master',
                name: 'Legendary Fighter',
                description: 'Defeat 2000 enemies',
                category: 'combat',
                type: 'progress',
                requirement: { type: 'kill_count', value: 2000 },
                rewards: { experience: 10000, currency: 10000, title: 'Legendary Fighter' },
                rarity: 'epic',
                hidden: false
            },
            {
                id: 'critical_master',
                name: 'Critical Hit Master',
                description: 'Land 100 critical hits',
                category: 'combat',
                type: 'progress',
                requirement: { type: 'critical_hits', value: 100 },
                rewards: { experience: 750, currency: 750, item: 'critical_focus_implant' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'status_effect_expert',
                name: 'Status Effect Specialist',
                description: 'Apply 200 status effects to enemies',
                category: 'combat',
                type: 'progress',
                requirement: { type: 'status_effects_applied', value: 200 },
                rewards: { experience: 1000, currency: 1000, item: 'status_booster' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'perfect_fight',
                name: 'Perfect Victory',
                description: 'Win a combat without taking any damage',
                category: 'combat',
                type: 'milestone',
                requirement: { type: 'perfect_victory', value: 1 },
                rewards: { experience: 300, currency: 300, title: 'Untouchable' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'combo_master',
                name: 'Combo Master',
                description: 'Achieve a 10-hit combo',
                category: 'combat',
                type: 'milestone',
                requirement: { type: 'max_combo', value: 10 },
                rewards: { experience: 500, currency: 500, item: 'combo_amplifier' },
                rarity: 'rare',
                hidden: false
            },

            // ===== CRAFTING ACHIEVEMENTS =====
            {
                id: 'first_craft',
                name: 'Apprentice Crafter',
                description: 'Successfully craft your first item',
                category: 'crafting',
                type: 'milestone',
                requirement: { type: 'items_crafted', value: 1 },
                rewards: { experience: 25, currency: 50 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'crafting_novice',
                name: 'Skilled Artisan',
                description: 'Craft 100 items',
                category: 'crafting',
                type: 'progress',
                requirement: { type: 'items_crafted', value: 100 },
                rewards: { experience: 500, currency: 500, title: 'Artisan' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'crafting_expert',
                name: 'Master Craftsman',
                description: 'Craft 1000 items',
                category: 'crafting',
                type: 'progress',
                requirement: { type: 'items_crafted', value: 1000 },
                rewards: { experience: 5000, currency: 5000, title: 'Master Craftsman' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'quality_master',
                name: 'Quality Assurance',
                description: 'Craft 50 superior or better quality items',
                category: 'crafting',
                type: 'progress',
                requirement: { type: 'high_quality_items', value: 50 },
                rewards: { experience: 1500, currency: 1500, item: 'quality_enhancer' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'critical_crafter',
                name: 'Critical Crafter',
                description: 'Achieve 25 critical crafting successes',
                category: 'crafting',
                type: 'progress',
                requirement: { type: 'critical_crafts', value: 25 },
                rewards: { experience: 1000, currency: 1000, item: 'luck_charm' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'specialization_master',
                name: 'Specialization Master',
                description: 'Max out a crafting specialization',
                category: 'crafting',
                type: 'milestone',
                requirement: { type: 'max_specialization', value: 1 },
                rewards: { experience: 2000, currency: 2000, title: 'Specialist' },
                rarity: 'epic',
                hidden: false
            },
            {
                id: 'station_master',
                name: 'Workshop Owner',
                description: 'Unlock all crafting stations',
                category: 'crafting',
                type: 'milestone',
                requirement: { type: 'stations_unlocked', value: 6 },
                rewards: { experience: 3000, currency: 3000, item: 'master_workbench' },
                rarity: 'epic',
                hidden: false
            },
            {
                id: 'recipe_collector',
                name: 'Recipe Collector',
                description: 'Discover 50 crafting recipes',
                category: 'crafting',
                type: 'progress',
                requirement: { type: 'recipes_discovered', value: 50 },
                rewards: { experience: 1000, currency: 1000, title: 'Recipe Master' },
                rarity: 'rare',
                hidden: false
            },

            // ===== EXPLORATION ACHIEVEMENTS =====
            {
                id: 'first_discovery',
                name: 'Curious Explorer',
                description: 'Discover your first landmark',
                category: 'exploration',
                type: 'milestone',
                requirement: { type: 'landmarks_discovered', value: 1 },
                rewards: { experience: 50, currency: 100 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'explorer_novice',
                name: 'Urban Explorer',
                description: 'Discover 25 landmarks',
                category: 'exploration',
                type: 'progress',
                requirement: { type: 'landmarks_discovered', value: 25 },
                rewards: { experience: 500, currency: 500, title: 'Explorer' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'explorer_expert',
                name: 'Master Cartographer',
                description: 'Discover 100 landmarks',
                category: 'exploration',
                type: 'progress',
                requirement: { type: 'landmarks_discovered', value: 100 },
                rewards: { experience: 2500, currency: 2500, item: 'exploration_boots' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'world_traveler',
                name: 'World Traveler',
                description: 'Visit all major biomes',
                category: 'exploration',
                type: 'milestone',
                requirement: { type: 'biomes_visited', value: 5 },
                rewards: { experience: 1000, currency: 1000, title: 'World Traveler' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'treasure_hunter',
                name: 'Treasure Hunter',
                description: 'Find 100 hidden treasures',
                category: 'exploration',
                type: 'progress',
                requirement: { type: 'treasures_found', value: 100 },
                rewards: { experience: 1500, currency: 1500, item: 'treasure_detector' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'secret_keeper',
                name: 'Keeper of Secrets',
                description: 'Discover 10 hidden areas',
                category: 'exploration',
                type: 'progress',
                requirement: { type: 'secrets_discovered', value: 10 },
                rewards: { experience: 800, currency: 800, title: 'Secret Keeper' },
                rarity: 'uncommon',
                hidden: true
            },

            // ===== SOCIAL ACHIEVEMENTS =====
            {
                id: 'first_conversation',
                name: 'Social Butterfly',
                description: 'Have your first conversation with an NPC',
                category: 'social',
                type: 'milestone',
                requirement: { type: 'conversations_had', value: 1 },
                rewards: { experience: 25, currency: 50 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'diplomat',
                name: 'Diplomat',
                description: 'Reach friendly reputation with 3 factions',
                category: 'social',
                type: 'milestone',
                requirement: { type: 'friendly_factions', value: 3 },
                rewards: { experience: 750, currency: 750, title: 'Diplomat' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'faction_leader',
                name: 'Faction Leader',
                description: 'Reach honored reputation with any faction',
                category: 'social',
                type: 'milestone',
                requirement: { type: 'honored_factions', value: 1 },
                rewards: { experience: 2000, currency: 2000, title: 'Faction Leader' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'peace_maker',
                name: 'Peace Maker',
                description: 'Achieve neutral or better reputation with all factions',
                category: 'social',
                type: 'milestone',
                requirement: { type: 'all_factions_neutral', value: 1 },
                rewards: { experience: 5000, currency: 5000, item: 'diplomacy_implant' },
                rarity: 'epic',
                hidden: false
            },
            {
                id: 'guild_master',
                name: 'Guild Master',
                description: 'Found or lead a successful guild',
                category: 'social',
                type: 'milestone',
                requirement: { type: 'guild_master', value: 1 },
                rewards: { experience: 3000, currency: 3000, title: 'Guild Master' },
                rarity: 'epic',
                hidden: false
            },
            {
                id: 'relationship_expert',
                name: 'Relationship Expert',
                description: 'Have 10 NPCs with positive relationship',
                category: 'social',
                type: 'progress',
                requirement: { type: 'positive_relationships', value: 10 },
                rewards: { experience: 1000, currency: 1000, item: 'charisma_booster' },
                rarity: 'rare',
                hidden: false
            },

            // ===== ECONOMIC ACHIEVEMENTS =====
            {
                id: 'first_transaction',
                name: 'Entrepreneur',
                description: 'Complete your first transaction',
                category: 'economic',
                type: 'milestone',
                requirement: { type: 'transactions_completed', value: 1 },
                rewards: { experience: 25, currency: 50 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'wealthy_trader',
                name: 'Wealthy Trader',
                description: 'Accumulate 100,000 credits',
                category: 'economic',
                type: 'milestone',
                requirement: { type: 'currency_owned', value: 100000 },
                rewards: { experience: 1000, currency: 1000, title: 'Wealthy Trader' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'crypto_tycoon',
                name: 'Crypto Tycoon',
                description: 'Accumulate 10,000 crypto currency',
                category: 'economic',
                type: 'milestone',
                requirement: { type: 'crypto_owned', value: 10000 },
                rewards: { experience: 1500, currency: 1500, title: 'Crypto Tycoon' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'investment_guru',
                name: 'Investment Guru',
                description: 'Successfully complete 50 investments',
                category: 'economic',
                type: 'progress',
                requirement: { type: 'successful_investments', value: 50 },
                rewards: { experience: 2000, currency: 2000, item: 'investment_guide' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'staking_master',
                name: 'Staking Master',
                description: 'Earn 100,000 credits from staking',
                category: 'economic',
                type: 'progress',
                requirement: { type: 'staking_rewards', value: 100000 },
                rewards: { experience: 2500, currency: 2500, title: 'Staking Master' },
                rarity: 'epic',
                hidden: false
            },
            {
                id: 'market_manipulator',
                name: 'Market Manipulator',
                description: 'Experience 10 different market events',
                category: 'economic',
                type: 'progress',
                requirement: { type: 'market_events_experienced', value: 10 },
                rewards: { experience: 800, currency: 800, item: 'market_analyzer' },
                rarity: 'uncommon',
                hidden: false
            },

            // ===== PROGRESSION ACHIEVEMENTS =====
            {
                id: 'level_up',
                name: 'Getting Stronger',
                description: 'Reach level 10',
                category: 'progression',
                type: 'milestone',
                requirement: { type: 'player_level', value: 10 },
                rewards: { experience: 200, currency: 200 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'experienced',
                name: 'Experienced',
                description: 'Reach level 25',
                category: 'progression',
                type: 'milestone',
                requirement: { type: 'player_level', value: 25 },
                rewards: { experience: 1000, currency: 1000, title: 'Experienced' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'veteran',
                name: 'Veteran',
                description: 'Reach level 50',
                category: 'progression',
                type: 'milestone',
                requirement: { type: 'player_level', value: 50 },
                rewards: { experience: 5000, currency: 5000, title: 'Veteran' },
                rarity: 'rare',
                hidden: false
            },
            {
                id: 'legend',
                name: 'Living Legend',
                description: 'Reach level 100',
                category: 'progression',
                type: 'milestone',
                requirement: { type: 'player_level', value: 100 },
                rewards: { experience: 25000, currency: 25000, item: 'legendary_implant' },
                rarity: 'legendary',
                hidden: false
            },
            {
                id: 'skill_master',
                name: 'Skill Master',
                description: 'Max out any skill to level 99',
                category: 'progression',
                type: 'milestone',
                requirement: { type: 'max_skill', value: 1 },
                rewards: { experience: 10000, currency: 10000, title: 'Skill Master' },
                rarity: 'epic',
                hidden: false
            },
            {
                id: 'jack_of_all_trades',
                name: 'Jack of All Trades',
                description: 'Reach level 25 in all basic skills',
                category: 'progression',
                type: 'milestone',
                requirement: { type: 'all_skills_25', value: 1 },
                rewards: { experience: 15000, currency: 15000, title: 'Jack of All Trades' },
                rarity: 'legendary',
                hidden: false
            },

            // ===== QUEST ACHIEVEMENTS =====
            {
                id: 'quest_starter',
                name: 'Quest Beginner',
                description: 'Complete your first quest',
                category: 'progression',
                type: 'milestone',
                requirement: { type: 'quests_completed', value: 1 },
                rewards: { experience: 50, currency: 100 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'quest_novice',
                name: 'Quest Novice',
                description: 'Complete 10 quests',
                category: 'progression',
                type: 'progress',
                requirement: { type: 'quests_completed', value: 10 },
                rewards: { experience: 200, currency: 200 },
                rarity: 'common',
                hidden: false
            },
            {
                id: 'quest_expert',
                name: 'Quest Expert',
                description: 'Complete 100 quests',
                category: 'progression',
                type: 'progress',
                requirement: { type: 'quests_completed', value: 100 },
                rewards: { experience: 1000, currency: 1000, title: 'Quest Expert' },
                rarity: 'uncommon',
                hidden: false
            },
            {
                id: 'quest_master',
                name: 'Quest Master',
                description: 'Complete 500 quests',
                category: 'progression',
                type: 'progress',
                requirement: { type: 'quests_completed', value: 500 },
                rewards: { experience: 5000, currency: 5000, title: 'Quest Master' },
                rarity: 'rare',
                hidden: false
            },

            // ===== SPECIAL ACHIEVEMENTS =====
            {
                id: 'speedrunner',
                name: 'Speedrunner',
                description: 'Complete the main storyline in under 24 hours',
                category: 'special',
                type: 'milestone',
                requirement: { type: 'main_story_speedrun', value: 86400000 },
                rewards: { experience: 5000, currency: 5000, title: 'Speedrunner' },
                rarity: 'epic',
                hidden: true
            },
            {
                id: 'perfectionist',
                name: 'Perfectionist',
                description: 'Achieve 100% completion in all game systems',
                category: 'special',
                type: 'milestone',
                requirement: { type: 'perfect_completion', value: 1 },
                rewards: { experience: 10000, currency: 10000, item: 'perfection_implant' },
                rarity: 'legendary',
                hidden: true
            },
            {
                id: 'pioneer',
                name: 'Pioneer',
                description: 'Be among the first 100 players to discover a new game feature',
                category: 'special',
                type: 'milestone',
                requirement: { type: 'early_adopter', value: 1 },
                rewards: { experience: 1000, currency: 1000, title: 'Pioneer' },
                rarity: 'rare',
                hidden: true
            },
            {
                id: 'community_helper',
                name: 'Community Helper',
                description: 'Help 50 other players with quests or information',
                category: 'special',
                type: 'progress',
                requirement: { type: 'players_helped', value: 50 },
                rewards: { experience: 2000, currency: 2000, title: 'Community Helper' },
                rarity: 'uncommon',
                hidden: false
            }
        ];

        // Store achievements
        achievements.forEach(achievement => {
            this.achievements.set(achievement.id, achievement);
            this.achievementProgress.set(achievement.id, 0);
        });
    }

    // Achievement checking methods
    checkAchievement(achievementId, progressValue = 1) {
        const achievement = this.achievements.get(achievementId);
        if (!achievement || this.unlockedAchievements.has(achievementId)) {
            return false;
        }

        const currentProgress = this.achievementProgress.get(achievementId) || 0;
        const newProgress = currentProgress + progressValue;

        this.achievementProgress.set(achievementId, newProgress);

        // Check if achievement is completed
        if (this.isAchievementCompleted(achievement, newProgress)) {
            this.unlockAchievement(achievementId);
            return true;
        }

        return false;
    }

    isAchievementCompleted(achievement, progress) {
        switch (achievement.type) {
            case 'progress':
                return progress >= achievement.requirement.value;
            case 'milestone':
                return progress >= achievement.requirement.value;
            default:
                return false;
        }
    }

    unlockAchievement(achievementId) {
        if (this.unlockedAchievements.has(achievementId)) {
            return false;
        }

        const achievement = this.achievements.get(achievementId);
        if (!achievement) return false;

        this.unlockedAchievements.add(achievementId);

        // Grant rewards
        this.grantAchievementRewards(achievement);

        // Log achievement
        console.log(`🏆 ACHIEVEMENT UNLOCKED: ${achievement.name}`);
        console.log(`📝 ${achievement.description}`);
        console.log(`🎁 Rewards:`, achievement.rewards);

        // Emit achievement unlocked event
        if (this.scene && this.scene.emit) {
            this.scene.emit('achievement_unlocked', {
                achievementId: achievementId,
                achievement: achievement
            });
        }

        // Show notification if UI system exists
        if (window.uiManager) {
            const category = this.achievementCategories.get(achievement.category);
            const icon = category ? category.icon : '🏆';
            window.uiManager.showNotification(
                `${icon} ${achievement.name}: ${achievement.description}`,
                'success',
                8000
            );
        }

        return true;
    }

    grantAchievementRewards(achievement) {
        if (!achievement.rewards) return;

        // Experience reward
        if (achievement.rewards.experience) {
            if (window.gameProgression) {
                window.gameProgression.gainExperience(achievement.rewards.experience);
            }
            this.totalRewardsClaimed.experience += achievement.rewards.experience;
        }

        // Currency reward
        if (achievement.rewards.currency) {
            if (this.scene && this.scene.player) {
                this.scene.player.currency += achievement.rewards.currency;
            }
            this.totalRewardsClaimed.currency += achievement.rewards.currency;
        }

        // Item reward
        if (achievement.rewards.item) {
            if (window.inventorySystem) {
                window.inventorySystem.addItem({
                    id: achievement.rewards.item,
                    name: achievement.rewards.item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                    quantity: 1,
                    type: 'reward',
                    rarity: 'rare'
                });
            }
            this.totalRewardsClaimed.items++;
        }

        // Title reward
        if (achievement.rewards.title) {
            if (this.scene && this.scene.player) {
                if (!this.scene.player.titles) {
                    this.scene.player.titles = [];
                }
                this.scene.player.titles.push(achievement.rewards.title);
            }
            this.totalRewardsClaimed.titles++;
        }
    }

    // Progress tracking methods
    updateProgress(statType, value = 1) {
        // Find all achievements that depend on this stat type
        this.achievements.forEach((achievement, achievementId) => {
            if (achievement.requirement.type === statType) {
                this.checkAchievement(achievementId, value);
            }
        });
    }

    // Bulk progress updates for common stats
    updateCombatStats(kills = 0, criticalHits = 0, statusEffects = 0, perfectVictories = 0, maxCombo = 0) {
        if (kills > 0) this.updateProgress('kill_count', kills);
        if (criticalHits > 0) this.updateProgress('critical_hits', criticalHits);
        if (statusEffects > 0) this.updateProgress('status_effects_applied', statusEffects);
        if (perfectVictories > 0) this.updateProgress('perfect_victory', perfectVictories);
        if (maxCombo > 0) this.updateProgress('max_combo', maxCombo);
    }

    updateCraftingStats(itemsCrafted = 0, highQualityItems = 0, criticalCrafts = 0, recipesDiscovered = 0, specializationsMaxed = 0, stationsUnlocked = 0) {
        if (itemsCrafted > 0) this.updateProgress('items_crafted', itemsCrafted);
        if (highQualityItems > 0) this.updateProgress('high_quality_items', highQualityItems);
        if (criticalCrafts > 0) this.updateProgress('critical_crafts', criticalCrafts);
        if (recipesDiscovered > 0) this.updateProgress('recipes_discovered', recipesDiscovered);
        if (specializationsMaxed > 0) this.updateProgress('max_specialization', specializationsMaxed);
        if (stationsUnlocked > 0) this.updateProgress('stations_unlocked', stationsUnlocked);
    }

    updateExplorationStats(landmarksDiscovered = 0, biomesVisited = 0, treasuresFound = 0, secretsDiscovered = 0) {
        if (landmarksDiscovered > 0) this.updateProgress('landmarks_discovered', landmarksDiscovered);
        if (biomesVisited > 0) this.updateProgress('biomes_visited', biomesVisited);
        if (treasuresFound > 0) this.updateProgress('treasures_found', treasuresFound);
        if (secretsDiscovered > 0) this.updateProgress('secrets_discovered', secretsDiscovered);
    }

    updateSocialStats(conversations = 0, friendlyFactions = 0, honoredFactions = 0, positiveRelationships = 0, guildMaster = 0) {
        if (conversations > 0) this.updateProgress('conversations_had', conversations);
        if (friendlyFactions > 0) this.updateProgress('friendly_factions', friendlyFactions);
        if (honoredFactions > 0) this.updateProgress('honored_factions', honoredFactions);
        if (positiveRelationships > 0) this.updateProgress('positive_relationships', positiveRelationships);
        if (guildMaster > 0) this.updateProgress('guild_master', guildMaster);
    }

    updateEconomicStats(transactions = 0, currencyOwned = 0, cryptoOwned = 0, successfulInvestments = 0, stakingRewards = 0, marketEvents = 0) {
        if (transactions > 0) this.updateProgress('transactions_completed', transactions);
        if (currencyOwned > 0) this.updateProgress('currency_owned', currencyOwned);
        if (cryptoOwned > 0) this.updateProgress('crypto_owned', cryptoOwned);
        if (successfulInvestments > 0) this.updateProgress('successful_investments', successfulInvestments);
        if (stakingRewards > 0) this.updateProgress('staking_rewards', stakingRewards);
        if (marketEvents > 0) this.updateProgress('market_events_experienced', marketEvents);
    }

    updateProgressionStats(playerLevel = 0, maxSkill = 0, allSkills25 = 0, questsCompleted = 0) {
        if (playerLevel > 0) this.updateProgress('player_level', playerLevel);
        if (maxSkill > 0) this.updateProgress('max_skill', maxSkill);
        if (allSkills25 > 0) this.updateProgress('all_skills_25', allSkills25);
        if (questsCompleted > 0) this.updateProgress('quests_completed', questsCompleted);
    }

    // Achievement query methods
    getAchievement(achievementId) {
        return this.achievements.get(achievementId);
    }

    getUnlockedAchievements() {
        const unlocked = [];
        this.unlockedAchievements.forEach(achievementId => {
            const achievement = this.achievements.get(achievementId);
            if (achievement) {
                unlocked.push(achievement);
            }
        });
        return unlocked;
    }

    getLockedAchievements() {
        const locked = [];
        this.achievements.forEach(achievement => {
            if (!this.unlockedAchievements.has(achievement.id)) {
                const progress = this.achievementProgress.get(achievement.id) || 0;
                locked.push({
                    ...achievement,
                    currentProgress: progress,
                    progressPercent: achievement.requirement.value > 0 ?
                        Math.min(100, (progress / achievement.requirement.value) * 100) : 0
                });
            }
        });
        return locked;
    }

    getAchievementProgress(achievementId) {
        const achievement = this.achievements.get(achievementId);
        if (!achievement) return null;

        const currentProgress = this.achievementProgress.get(achievementId) || 0;
        const requiredProgress = achievement.requirement.value;

        return {
            achievement: achievement,
            currentProgress: currentProgress,
            requiredProgress: requiredProgress,
            progressPercent: requiredProgress > 0 ? (currentProgress / requiredProgress) * 100 : 0,
            isCompleted: this.unlockedAchievements.has(achievementId)
        };
    }

    getAchievementsByCategory(category) {
        const achievements = [];
        this.achievements.forEach(achievement => {
            if (achievement.category === category) {
                const isUnlocked = this.unlockedAchievements.has(achievement.id);
                const progress = this.achievementProgress.get(achievement.id) || 0;

                achievements.push({
                    ...achievement,
                    isUnlocked: isUnlocked,
                    currentProgress: progress,
                    progressPercent: achievement.requirement.value > 0 ?
                        Math.min(100, (progress / achievement.requirement.value) * 100) : (isUnlocked ? 100 : 0)
                });
            }
        });
        return achievements;
    }

    getAchievementStats() {
        const totalAchievements = this.achievements.size;
        const unlockedCount = this.unlockedAchievements.size;
        const completionRate = totalAchievements > 0 ? (unlockedCount / totalAchievements) * 100 : 0;

        const categoryStats = {};
        this.achievementCategories.forEach((category, categoryId) => {
            const categoryAchievements = this.getAchievementsByCategory(categoryId);
            const categoryUnlocked = categoryAchievements.filter(a => a.isUnlocked).length;

            categoryStats[categoryId] = {
                total: categoryAchievements.length,
                unlocked: categoryUnlocked,
                completionRate: categoryAchievements.length > 0 ?
                    (categoryUnlocked / categoryAchievements.length) * 100 : 0
            };
        });

        return {
            totalAchievements: totalAchievements,
            unlockedAchievements: unlockedCount,
            completionRate: completionRate,
            categoryStats: categoryStats,
            totalRewardsClaimed: this.totalRewardsClaimed
        };
    }

    // Special achievement checks
    checkSpecialAchievements() {
        // Check for "all factions neutral" achievement
        if (window.npcSystem) {
            const factionReps = window.npcSystem.factionReputations;
            const allNeutral = Array.from(factionReps.values()).every(rep =>
                rep >= window.npcSystem.factions[Array.from(factionReps.keys())[0]].reputationThresholds.neutral
            );
            if (allNeutral) {
                this.checkAchievement('peace_maker');
            }
        }

        // Check for "perfect completion" (very rare)
        const stats = this.getAchievementStats();
        if (stats.completionRate >= 95) {
            // Additional checks for truly complete gameplay
            this.checkAchievement('perfectionist');
        }
    }

    // Save/Load functionality
    getSaveData() {
        return {
            unlockedAchievements: Array.from(this.unlockedAchievements),
            achievementProgress: Array.from(this.achievementProgress.entries()),
            totalRewardsClaimed: this.totalRewardsClaimed
        };
    }

    loadSaveData(saveData) {
        if (!saveData) return;

        if (saveData.unlockedAchievements) {
            this.unlockedAchievements = new Set(saveData.unlockedAchievements);
        }
        if (saveData.achievementProgress) {
            this.achievementProgress = new Map(saveData.achievementProgress);
        }
        if (saveData.totalRewardsClaimed) {
            this.totalRewardsClaimed = saveData.totalRewardsClaimed;
        }
    }

    // Reset functionality (for testing or new game)
    resetAchievements() {
        this.unlockedAchievements.clear();
        this.achievementProgress.clear();
        this.totalRewardsClaimed = {
            experience: 0,
            currency: 0,
            items: 0,
            titles: 0
        };
        console.log('Achievement system reset');
    }

    update() {
        // Periodic checks for special achievements
        this.checkSpecialAchievements();
    }
}

export default AchievementSystem;
