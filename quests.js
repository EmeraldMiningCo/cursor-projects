class Quests {
    constructor(scene) {
        this.scene = scene;
        this.activeQuests = [];
        this.completedQuests = [];
        this.availableQuests = [];
        this.questLog = [];
        this.achievementTracker = new Map();

        // Quest progression tracking
        this.questProgression = {
            totalQuestsCompleted: 0,
            totalExperienceGained: 0,
            totalRewardsClaimed: 0,
            questCompletionRate: 0,
            favoriteQuestTypes: new Map(),
            questDifficultyStats: { easy: 0, medium: 0, hard: 0, epic: 0 }
        };

        // Initialize quest chains and sequences
        this.initializeQuestChains();

        // Initialize quest branching system
        this.initializeQuestBranching();

        // Initialize enhanced reward system
        this.initializeRewardSystem();

        // Initialize quest hints and guidance system
        this.initializeQuestHints();

        // Initialize quest categories and filtering system
        this.initializeQuestCategories();

        // Initialize quest tracking and mini-map system
        this.initializeQuestTracking();

        // Initialize quest database
        this.initializeQuestDatabase();
    }

    initializeQuestChains() {
        this.questChains = {
            // Main storyline chain
            awakening_path: {
                id: 'awakening_path',
                name: 'Path of Awakening',
                description: 'The journey from ordinary citizen to legendary figure',
                quests: ['awakening', 'first_contact', 'neon_underworld', 'corporate_shadow'],
                currentQuest: 0,
                completed: false,
                rewards: {
                    experience: 2500,
                    currency: 5000,
                    reputation: { underground: 50, corporate: -10 },
                    title: 'Awakened'
                }
            },

            // Delivery service chain
            courier_network: {
                id: 'courier_network',
                name: 'Courier Network',
                description: 'Build your reputation as a reliable courier in the city',
                quests: ['street_runner', 'district_delivery', 'high_value_cargo', 'network_expansion'],
                currentQuest: 0,
                completed: false,
                rewards: {
                    experience: 1800,
                    currency: 3200,
                    reputation: { civilian: 40, underground: 20 },
                    title: 'Trusted Courier'
                }
            },

            // Combat training chain
            street_warrior: {
                id: 'street_warrior',
                name: 'Street Warrior',
                description: 'Master the art of urban combat',
                quests: ['basic_training', 'gang_territory', 'rival_faction', 'turf_war'],
                currentQuest: 0,
                completed: false,
                rewards: {
                    experience: 2200,
                    currency: 2800,
                    reputation: { gangs: 35, underground: 15 },
                    title: 'Street Warrior'
                }
            }
        };

        this.activeChains = [];
        this.completedChains = [];
    }

    initializeQuestBranching() {
        this.questBranches = {
            // Corporate Alliance Quest
            corporate_encounter: {
                id: 'corporate_encounter',
                title: 'Corporate Alliance',
                description: 'A corporate executive approaches you with an offer',
                triggerQuest: 'first_contact',
                branches: [
                    {
                        id: 'accept_offer',
                        description: 'Accept the corporate partnership offer',
                        requirements: { reputation: { corporate: 10 } },
                        consequences: {
                            reputation: { corporate: 25, underground: -15 },
                            unlocks: ['corporate_questline'],
                            blocks: ['resistance_questline']
                        },
                        rewards: {
                            experience: 300,
                            currency: 1500,
                            items: ['corporate_id_card']
                        }
                    },
                    {
                        id: 'negotiate_terms',
                        description: 'Negotiate better terms for the partnership',
                        requirements: { reputation: { corporate: 5 }, skills: { negotiation: 2 } },
                        consequences: {
                            reputation: { corporate: 20, underground: -5 },
                            unlocks: ['corporate_questline'],
                            blocks: []
                        },
                        rewards: {
                            experience: 400,
                            currency: 2000,
                            items: ['corporate_contract', 'bonus_credits']
                        }
                    },
                    {
                        id: 'reject_offer',
                        description: 'Reject the corporate offer and maintain independence',
                        requirements: {},
                        consequences: {
                            reputation: { underground: 20, corporate: -10 },
                            unlocks: ['resistance_questline'],
                            blocks: ['corporate_questline']
                        },
                        rewards: {
                            experience: 200,
                            currency: 500,
                            items: ['resistance_contacts']
                        }
                    }
                ]
            },

            // Gang Territory Dispute
            territory_dispute: {
                id: 'territory_dispute',
                title: 'Territory Dispute',
                description: 'Two gangs are fighting over control of a district',
                triggerQuest: 'basic_training',
                branches: [
                    {
                        id: 'support_red_gang',
                        description: 'Support the Red Lotus gang',
                        requirements: { reputation: { gangs: 15 } },
                        consequences: {
                            reputation: { gangs: 30, red_lotus: 50 },
                            unlocks: ['red_lotus_quests'],
                            blocks: ['blue_dragon_quests']
                        },
                        rewards: {
                            experience: 350,
                            currency: 800,
                            items: ['red_lotus_insignia']
                        }
                    },
                    {
                        id: 'support_blue_gang',
                        description: 'Support the Blue Dragon gang',
                        requirements: { reputation: { gangs: 15 } },
                        consequences: {
                            reputation: { gangs: 30, blue_dragon: 50 },
                            unlocks: ['blue_dragon_quests'],
                            blocks: ['red_lotus_quests']
                        },
                        rewards: {
                            experience: 350,
                            currency: 800,
                            items: ['blue_dragon_insignia']
                        }
                    },
                    {
                        id: 'mediate_conflict',
                        description: 'Try to mediate between the gangs',
                        requirements: { skills: { diplomacy: 3 }, reputation: { civilian: 20 } },
                        consequences: {
                            reputation: { civilian: 40, gangs: 15 },
                            unlocks: ['diplomat_quests'],
                            blocks: []
                        },
                        rewards: {
                            experience: 500,
                            currency: 1200,
                            items: ['peace_mediator_badge']
                        }
                    },
                    {
                        id: 'exploit_conflict',
                        description: 'Take advantage of the situation for personal gain',
                        requirements: { skills: { stealth: 2 } },
                        consequences: {
                            reputation: { underground: 25 },
                            unlocks: ['opportunist_quests'],
                            blocks: []
                        },
                        rewards: {
                            experience: 450,
                            currency: 1000,
                            items: ['stolen_goods']
                        }
                    }
                ]
            }
        };

        this.playerChoices = new Map(); // Store player choices for quest branches
        this.unlockedContent = new Set(); // Track unlocked content from choices
        this.blockedContent = new Set(); // Track blocked content from choices
    }

    initializeRewardSystem() {
        this.rewardTiers = {
            // Standard rewards
            standard: {
                experience: { min: 100, max: 1000 },
                currency: { min: 200, max: 2000 },
                reputation: { min: 5, max: 25 }
            },
            // Bonus rewards for perfect completion
            perfect: {
                experience: { min: 150, max: 1500 },
                currency: { min: 300, max: 3000 },
                reputation: { min: 10, max: 40 }
            },
            // Chain completion bonuses
            chain_bonus: {
                experience: { min: 500, max: 2500 },
                currency: { min: 1000, max: 5000 },
                reputation: { min: 25, max: 100 }
            }
        };

        this.itemRewards = {
            // Equipment items
            equipment: [
                { id: 'neon_blade', name: 'Neon Blade', type: 'weapon', rarity: 'uncommon', stats: { damage: 15, energy: 5 } },
                { id: 'cyber_armor', name: 'Cyber Armor', type: 'armor', rarity: 'rare', stats: { defense: 20, resistance: 10 } },
                { id: 'stealth_cloak', name: 'Stealth Cloak', type: 'accessory', rarity: 'epic', stats: { stealth: 25, evasion: 15 } },
                { id: 'data_implant', name: 'Data Implant', type: 'implant', rarity: 'legendary', stats: { hacking: 30, intelligence: 20 } }
            ],

            // Consumable items
            consumables: [
                { id: 'health_pack', name: 'Health Pack', type: 'consumable', rarity: 'common', effect: 'restore_50_hp' },
                { id: 'energy_cell', name: 'Energy Cell', type: 'consumable', rarity: 'common', effect: 'restore_30_energy' },
                { id: 'nano_repair_kit', name: 'Nano Repair Kit', type: 'consumable', rarity: 'uncommon', effect: 'repair_equipment' },
                { id: 'stealth_serum', name: 'Stealth Serum', type: 'consumable', rarity: 'rare', effect: 'temporary_stealth' }
            ],

            // Material items
            materials: [
                { id: 'neural_chip', name: 'Neural Chip', type: 'material', rarity: 'uncommon', value: 150 },
                { id: 'cybernetic_parts', name: 'Cybernetic Parts', type: 'material', rarity: 'rare', value: 300 },
                { id: 'quantum_core', name: 'Quantum Core', type: 'material', rarity: 'epic', value: 750 },
                { id: 'ai_fragment', name: 'AI Fragment', type: 'material', rarity: 'legendary', value: 2000 }
            ],

            // Special items
            special: [
                { id: 'hacking_toolkit', name: 'Hacking Toolkit', type: 'tool', rarity: 'rare', ability: 'bypass_security' },
                { id: 'corporate_pass', name: 'Corporate Access Pass', type: 'access', rarity: 'epic', ability: 'corporate_access' },
                { id: 'resistance_beacon', name: 'Resistance Beacon', type: 'tool', rarity: 'legendary', ability: 'summon_allies' }
            ]
        };

        this.rewardModifiers = {
            difficulty: {
                easy: 0.8,
                medium: 1.0,
                hard: 1.3,
                epic: 1.6
            },
            completion_speed: {
                fast: 1.2,      // Completed quickly
                normal: 1.0,    // Normal completion
                slow: 0.9       // Took longer than expected
            },
            performance: {
                perfect: 1.5,   // All objectives completed perfectly
                good: 1.2,      // Most objectives completed well
                average: 1.0,   // Standard completion
                poor: 0.8       // Some objectives failed
            }
        };

        this.rewardHistory = []; // Track all rewards given
    }

    initializeQuestHints() {
        this.hintDatabase = {
            // Location-based hints
            location_hints: {
                underground_bar: "The entrance is hidden behind a maintenance panel in the alley",
                corporate_office: "Take the service elevator to avoid security checkpoints",
                mentor_hideout: "Look for the flickering neon sign that says 'Repairs'",
                training_ground: "The old warehouse district has what you're looking for",
                sector_7_vendor: "Ask the locals about 'fresh deliveries' - they know the code",
                merchant_stall: "Check the market district during peak hours"
            },

            // NPC interaction hints
            npc_hints: {
                corporate_executive: "Executives respond well to data and efficiency metrics",
                underground_contact: "They prefer to meet in neutral locations after dark",
                gang_leader: "Show respect and don't ask too many questions upfront",
                merchant: "Merchants are always interested in profit and protection",
                training_instructor: "Prove your dedication through actions, not words"
            },

            // Combat hints
            combat_hints: {
                general: "Study your opponent's patterns before engaging",
                corporate_security: "Their weakness is in their predictable patrol routes",
                street_gang: "They fight dirty - watch for ambushes and distractions",
                cyber_enhanced: "EMP devices can temporarily disable their augmentations",
                training_dummy: "Focus on form over speed when practicing"
            },

            // Puzzle/objective hints
            objective_hints: {
                data_fragment: "Look for hidden terminals and abandoned devices",
                info_chip: "Sometimes the most valuable information is in plain sight",
                hacking_terminal: "Corporate systems often have backdoors for maintenance",
                social_encounter: "People are more willing to talk when they trust you",
                delivery_package: "Some packages require special handling to avoid damage"
            }
        };

        this.playerHints = new Map(); // questId -> unlocked hints
        this.hintProgression = new Map(); // questId -> hint progression level
        this.stuckDetection = {
            timeThreshold: 1800000, // 30 minutes
            progressThreshold: 0.1, // 10% progress threshold
            hintCooldown: 300000 // 5 minutes between hints
        };

        this.hintUnlockConditions = {
            time_based: (quest, hintLevel) => {
                const startTime = quest.startedAt || Date.now();
                const timePassed = Date.now() - startTime;
                const requiredTime = hintLevel * 600000; // 10 minutes per hint level
                return timePassed >= requiredTime;
            },

            progress_based: (quest, hintLevel) => {
                const progressThreshold = hintLevel * 0.2; // 20% progress per hint level
                return quest.progress >= progressThreshold;
            },

            failure_based: (quest, hintLevel) => {
                const failureCount = quest.failureCount || 0;
                return failureCount >= hintLevel;
            },

            random_chance: (quest, hintLevel) => {
                const baseChance = 0.1; // 10% base chance
                const hintBonus = hintLevel * 0.05; // +5% per hint level
                return Math.random() < (baseChance + hintBonus);
            }
        };
    }

    initializeQuestCategories() {
        this.questCategories = {
            // Main categories
            main_storyline: {
                id: 'main_storyline',
                name: 'Main Storyline',
                description: 'Core narrative quests that drive the story forward',
                icon: '📖',
                color: '#FFD700',
                priority: 10,
                criteria: { type: 'main_storyline' }
            },

            faction: {
                id: 'faction',
                name: 'Faction Quests',
                description: 'Reputation-building quests for different factions',
                icon: '🏛️',
                color: '#4A90E2',
                priority: 8,
                criteria: { faction: 'exists' }
            },

            side_quests: {
                id: 'side_quests',
                name: 'Side Quests',
                description: 'Optional quests that provide additional rewards and story',
                icon: '📜',
                color: '#7ED321',
                priority: 6,
                criteria: { type: 'side_quest' }
            },

            daily: {
                id: 'daily',
                name: 'Daily Quests',
                description: 'Repeatable daily challenges and tasks',
                icon: '📅',
                color: '#BD10E0',
                priority: 5,
                criteria: { isDaily: true }
            },

            event: {
                id: 'event',
                name: 'Event Quests',
                description: 'Special quests tied to events and limited-time content',
                icon: '🎪',
                color: '#FF6B35',
                priority: 9,
                criteria: { isEvent: true }
            },

            // Sub-categories by difficulty
            beginner: {
                id: 'beginner',
                name: 'Beginner',
                description: 'Easy quests suitable for new players',
                icon: '🌱',
                color: '#50E3C2',
                priority: 3,
                criteria: { difficulty: 'easy' }
            },

            intermediate: {
                id: 'intermediate',
                name: 'Intermediate',
                description: 'Moderately challenging quests',
                icon: '⚖️',
                color: '#F5A623',
                priority: 4,
                criteria: { difficulty: 'medium' }
            },

            advanced: {
                id: 'advanced',
                name: 'Advanced',
                description: 'Difficult quests for experienced players',
                icon: '💎',
                color: '#D0021B',
                priority: 7,
                criteria: { difficulty: ['hard', 'epic'] }
            },

            // Sub-categories by type
            combat: {
                id: 'combat',
                name: 'Combat',
                description: 'Quests involving combat and fighting',
                icon: '⚔️',
                color: '#B8E986',
                priority: 2,
                criteria: { type: 'combat' }
            },

            exploration: {
                id: 'exploration',
                name: 'Exploration',
                description: 'Quests involving discovery and travel',
                icon: '🗺️',
                color: '#9013FE',
                priority: 2,
                criteria: { type: 'exploration' }
            },

            social: {
                id: 'social',
                name: 'Social',
                description: 'Quests involving NPC interactions and relationships',
                icon: '👥',
                color: '#FF9500',
                priority: 2,
                criteria: { type: 'social' }
            },

            crafting: {
                id: 'crafting',
                name: 'Crafting',
                description: 'Quests involving item creation and gathering',
                icon: '🔨',
                color: '#8B572A',
                priority: 2,
                criteria: { type: 'crafting' }
            },

            mystery: {
                id: 'mystery',
                name: 'Mystery',
                description: 'Quests involving investigation and puzzle-solving',
                icon: '🔍',
                color: '#9B9B9B',
                priority: 2,
                criteria: { type: 'mystery' }
            }
        };

        // Sorting options
        this.sortOptions = {
            priority: {
                id: 'priority',
                name: 'Priority',
                sortFn: (a, b) => this.getQuestPriority(b) - this.getQuestPriority(a)
            },

            difficulty: {
                id: 'difficulty',
                name: 'Difficulty',
                sortFn: (a, b) => {
                    const difficultyOrder = { easy: 1, medium: 2, hard: 3, epic: 4 };
                    return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
                }
            },

            rewards: {
                id: 'rewards',
                name: 'Reward Value',
                sortFn: (a, b) => {
                    const aValue = (a.rewards.experience || 0) + (a.rewards.currency || 0);
                    const bValue = (b.rewards.experience || 0) + (b.rewards.currency || 0);
                    return bValue - aValue;
                }
            },

            timeLimit: {
                id: 'timeLimit',
                name: 'Time Pressure',
                sortFn: (a, b) => {
                    const aTime = a.timeLimit || Infinity;
                    const bTime = b.timeLimit || Infinity;
                    return aTime - bTime;
                }
            },

            alphabetical: {
                id: 'alphabetical',
                name: 'A-Z',
                sortFn: (a, b) => a.title.localeCompare(b.title)
            },

            newest: {
                id: 'newest',
                name: 'Recently Added',
                sortFn: (a, b) => (b.addedAt || 0) - (a.addedAt || 0)
            }
        };

        // Current filter and sort state
        this.currentFilters = new Set();
        this.currentSort = 'priority';
        this.searchQuery = '';

        // Category preferences
        this.categoryPreferences = new Map();
    }

    initializeQuestTracking() {
        // Mini-map and radar settings
        this.miniMapSettings = {
            enabled: true,
            range: 1000, // meters
            markerSize: 8,
            showCompletedObjectives: false,
            showInactiveQuests: false,
            autoTrackNearest: true,
            compassEnabled: true,
            waypointMarkers: true
        };

        // Quest markers and waypoints
        this.activeMarkers = new Map(); // questId -> markers
        this.waypoints = new Map(); // questId -> waypoints
        this.objectiveMarkers = new Map(); // objectiveId -> marker data

        // Tracking state
        this.trackedQuest = null; // Currently tracked quest
        this.nearestObjective = null;
        this.compassDirection = 0;

        // Location data cache
        this.locationCache = new Map(); // locationId -> coordinates
        this.playerPosition = { x: 0, y: 0, z: 0 };

        // Distance and navigation
        this.waypointQueue = []; // Queue of waypoints for navigation
        this.navigationPath = []; // Current navigation path
        this.autoNavigation = false;

        // Marker types and styles
        this.markerTypes = {
            quest_start: {
                icon: '📍',
                color: '#FFD700',
                size: 12,
                priority: 10,
                animation: 'pulse'
            },
            objective_active: {
                icon: '🎯',
                color: '#FF6B35',
                size: 10,
                priority: 8,
                animation: 'bounce'
            },
            objective_completed: {
                icon: '✅',
                color: '#7ED321',
                size: 8,
                priority: 5,
                animation: 'fade'
            },
            npc_questgiver: {
                icon: '👤',
                color: '#4A90E2',
                size: 10,
                priority: 7,
                animation: 'glow'
            },
            location_target: {
                icon: '📌',
                color: '#BD10E0',
                size: 9,
                priority: 6,
                animation: 'static'
            },
            waypoint: {
                icon: '🔸',
                color: '#50E3C2',
                size: 6,
                priority: 3,
                animation: 'blink'
            }
        };

        // Initialize location database
        this.initializeLocationDatabase();
    }

    initializeLocationDatabase() {
        // Pre-defined locations for quest objectives
        this.locationDatabase = {
            underground_bar: { x: 245, y: 0, z: 189, name: 'Underground Bar', type: 'poi' },
            corporate_office: { x: 567, y: 0, z: 432, name: 'Corporate Office', type: 'building' },
            mentor_hideout: { x: 123, y: 0, z: 678, name: 'Mentor Hideout', type: 'hideout' },
            training_ground: { x: 890, y: 0, z: 234, name: 'Training Ground', type: 'area' },
            sector_7_vendor: { x: 345, y: 0, z: 567, name: 'Sector 7 Vendor', type: 'vendor' },
            merchant_stall: { x: 678, y: 0, z: 123, name: 'Merchant Stall', type: 'vendor' },
            underground_safehouse: { x: 456, y: 0, z: 789, name: 'Underground Safehouse', type: 'hideout' },
            corporate_meeting: { x: 789, y: 0, z: 456, name: 'Corporate Meeting Room', type: 'room' },
            training_dummy: { x: 234, y: 0, z: 890, name: 'Training Dummy', type: 'object' },
            mentor_location: { x: 567, y: 0, z: 345, name: 'Mentor Location', type: 'npc' }
        };

        // Dynamic location generation for procedural quests
        this.dynamicLocations = new Map();
    }

    initializeQuestDatabase() {
        this.questDatabase = {
            main_storyline: [
                {
                    id: 'awakening',
                    title: 'The Awakening',
                    description: 'Your journey begins in the neon-lit streets of Neo-Tokyo.',
                    type: 'main_storyline',
                    difficulty: 'easy',
                    objectives: [
                        { id: 'find_contact', description: 'Locate underground contact', type: 'location', target: 'underground_bar', completed: false },
                        { id: 'gather_info', description: 'Gather intelligence', type: 'collect', target: 'data_fragment', amount: 3, current: 0, completed: false }
                    ],
                    rewards: { experience: 500, currency: 1000, reputation: { underground: 10 } },
                    prerequisites: [],
                    timeLimit: null
                }
            ],
            side_quests: [
                {
                    id: 'street_runner',
                    title: 'Street Runner',
                    description: 'Help local street vendors by delivering packages.',
                    type: 'delivery',
                    difficulty: 'medium',
                    objectives: [
                        { id: 'deliver_package_1', description: 'Deliver to Sector 7', type: 'location', target: 'sector_7_vendor', completed: false }
                    ],
                    rewards: { experience: 300, currency: 750, reputation: { civilian: 15 } },
                    prerequisites: [],
                    timeLimit: null,
                    chainId: 'courier_network',
                    chainIndex: 0
                },
                {
                    id: 'first_contact',
                    title: 'First Contact',
                    description: 'Make contact with the underground network.',
                    type: 'main_storyline',
                    difficulty: 'easy',
                    objectives: [
                        { id: 'meet_mentor', description: 'Meet your mentor in the shadows', type: 'location', target: 'mentor_hideout', completed: false },
                        { id: 'prove_worth', description: 'Complete a simple task to prove yourself', type: 'collect', target: 'info_chip', amount: 1, current: 0, completed: false }
                    ],
                    rewards: { experience: 400, currency: 800, reputation: { underground: 20 } },
                    prerequisites: ['awakening'],
                    timeLimit: 3600000, // 1 hour
                    chainId: 'awakening_path',
                    chainIndex: 1
                },
                {
                    id: 'basic_training',
                    title: 'Basic Training',
                    description: 'Learn the fundamentals of street combat.',
                    type: 'combat',
                    difficulty: 'easy',
                    objectives: [
                        { id: 'practice_combat', description: 'Defeat 5 training dummies', type: 'kill', target: 'training_dummy', amount: 5, current: 0, completed: false },
                        { id: 'learn_stances', description: 'Learn basic combat stances', type: 'location', target: 'training_ground', completed: false }
                    ],
                    rewards: { experience: 250, currency: 500, reputation: { gangs: 10 } },
                    prerequisites: [],
                    timeLimit: null,
                    chainId: 'street_warrior',
                    chainIndex: 0
                },

                // Faction-specific quests
                {
                    id: 'corporate_internship',
                    title: 'Corporate Internship',
                    description: 'Complete your first corporate assignment to prove your worth.',
                    type: 'corporate',
                    difficulty: 'medium',
                    objectives: [
                        { id: 'deliver_report', description: 'Deliver confidential report to supervisor', type: 'location', target: 'corporate_office', completed: false },
                        { id: 'attend_meeting', description: 'Attend mandatory orientation meeting', type: 'social', target: 'corporate_meeting', completed: false }
                    ],
                    rewards: { experience: 350, currency: 800, reputation: { corporate: 15 } },
                    prerequisites: [],
                    timeLimit: 7200000, // 2 hours
                    reputationRequired: { corporate: 10 },
                    faction: 'corporate'
                },
                {
                    id: 'underground_contact',
                    title: 'Underground Contact',
                    description: 'Make contact with the underground network and prove your loyalty.',
                    type: 'underground',
                    difficulty: 'medium',
                    objectives: [
                        { id: 'find_safehouse', description: 'Locate the hidden safehouse', type: 'location', target: 'underground_safehouse', completed: false },
                        { id: 'deliver_message', description: 'Deliver encrypted message', type: 'social', target: 'underground_contact', completed: false }
                    ],
                    rewards: { experience: 400, currency: 600, reputation: { underground: 20 } },
                    prerequisites: [],
                    timeLimit: null,
                    reputationRequired: { underground: 15 },
                    faction: 'underground'
                },
                {
                    id: 'gang_loyalty_test',
                    title: 'Gang Loyalty Test',
                    description: 'Prove your loyalty to the street gangs through a series of challenges.',
                    type: 'gangs',
                    difficulty: 'hard',
                    objectives: [
                        { id: 'collect_tribute', description: 'Collect protection money from 3 merchants', type: 'social', target: 'merchant', amount: 3, current: 0, completed: false },
                        { id: 'defend_territory', description: 'Defend gang territory from rival gang', type: 'combat', target: 'rival_gang_member', amount: 2, current: 0, completed: false }
                    ],
                    rewards: { experience: 600, currency: 1000, reputation: { gangs: 25 } },
                    prerequisites: [],
                    timeLimit: 10800000, // 3 hours
                    reputationRequired: { gangs: 20 },
                    faction: 'gangs'
                },
                {
                    id: 'civilian_outreach',
                    title: 'Civilian Outreach',
                    description: 'Help local civilians with their daily problems to build community trust.',
                    type: 'civilian',
                    difficulty: 'easy',
                    objectives: [
                        { id: 'help_merchant', description: 'Help merchant recover stolen goods', type: 'location', target: 'merchant_stall', completed: false },
                        { id: 'mediate_dispute', description: 'Mediate neighborhood dispute', type: 'social', target: 'disputing_civilians', completed: false }
                    ],
                    rewards: { experience: 300, currency: 400, reputation: { civilian: 30 } },
                    prerequisites: [],
                    timeLimit: null,
                    reputationRequired: { civilian: 5 },
                    faction: 'civilian'
                }
            ]
        };

        this.generateAvailableQuests();
    }

    generateAvailableQuests() {
        this.availableQuests = [];

        // Add main storyline quests that meet prerequisites
        this.questDatabase.main_storyline.forEach(quest => {
            if (this.checkPrerequisites(quest) && !this.isQuestCompleted(quest.id)) {
                this.availableQuests.push(quest);
            }
        });

        // Add some random side quests
        const availableSideQuests = this.questDatabase.side_quests.filter(quest =>
            this.checkPrerequisites(quest) && !this.isQuestCompleted(quest.id)
        );

        const shuffledSideQuests = availableSideQuests.sort(() => 0.5 - Math.random());
        this.availableQuests.push(...shuffledSideQuests.slice(0, 2));
    }

    checkPrerequisites(quest) {
        if (!quest.prerequisites || quest.prerequisites.length === 0) {
            return true;
        }
        return quest.prerequisites.every(prereqId => this.isQuestCompleted(prereqId));
    }

    isQuestCompleted(questId) {
        return this.completedQuests.some(quest => quest.id === questId);
    }

    isQuestActive(questId) {
        return this.activeQuests.some(quest => quest.id === questId);
    }

    startQuest(questId) {
        const quest = this.availableQuests.find(q => q.id === questId);
        if (!quest) {
            console.log(`Quest ${questId} not found or not available`);
            return false;
        }

        if (this.isQuestActive(questId)) {
            console.log(`Quest ${questId} is already active`);
            return false;
        }

        // Create a copy of the quest for the player
        const playerQuest = {
            ...quest,
            startedAt: Date.now(),
            objectives: quest.objectives.map(obj => ({ ...obj })),
            progress: 0
        };

        this.activeQuests.push(playerQuest);

        // Remove from available quests
        this.availableQuests = this.availableQuests.filter(q => q.id !== questId);

        this.addQuestLog(`Started quest: ${quest.title}`);

        console.log(`Started quest: ${quest.title}`);
        return true;
    }

    updateQuestProgress(questId, objectiveId, progress = 1) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (!quest) return false;

        const objective = quest.objectives.find(obj => obj.id === objectiveId);
        if (!objective) return false;

        // Update objective progress
        switch (objective.type) {
            case 'collect':
            case 'kill':
                objective.current = Math.min(objective.amount, objective.current + progress);
                if (objective.current >= objective.amount) {
                    objective.completed = true;
                }
                break;
            case 'location':
            case 'hack':
            case 'social':
                objective.completed = true;
                break;
        }

        // Update overall quest progress
        const totalObjectives = quest.objectives.length;
        const completedObjectives = quest.objectives.filter(obj => obj.completed).length;
        quest.progress = Math.floor((completedObjectives / totalObjectives) * 100);

        // Check if quest is completed
        if (quest.objectives.every(obj => obj.completed)) {
            this.completeQuest(questId);
        }

        return true;
    }

    completeQuest(questId) {
        const questIndex = this.activeQuests.findIndex(q => q.id === questId);
        if (questIndex === -1) {
            console.log(`Quest ${questId} not found in active quests`);
            return false;
        }

        const quest = this.activeQuests[questIndex];

        // Grant rewards
        this.grantQuestRewards(quest);

        // Move to completed quests
        quest.completedAt = Date.now();
        quest.timeTaken = quest.completedAt - quest.startedAt;
        this.completedQuests.push(quest);
        this.activeQuests.splice(questIndex, 1);

        // Update progression stats
        this.updateQuestProgressionStats(quest);

        this.addQuestLog(`Completed quest: ${quest.title}`);

        console.log(`Completed quest: ${quest.title}`);
        return true;
    }

    grantQuestRewards(quest) {
        const player = this.scene.player;

        // Experience
        if (quest.rewards.experience) {
            if (window.gameProgression) {
                window.gameProgression.gainExperience(quest.rewards.experience);
            }
        }

        // Currency
        if (quest.rewards.currency) {
            player.currency += quest.rewards.currency;
        }

        // Reputation
        if (quest.rewards.reputation) {
            Object.keys(quest.rewards.reputation).forEach(faction => {
                if (player.reputation[faction] !== undefined) {
                    player.reputation[faction] += quest.rewards.reputation[faction];
                }
            });
        }

        this.questProgression.totalRewardsClaimed++;
    }

    updateQuestProgressionStats(quest) {
        this.questProgression.totalQuestsCompleted++;
        this.questProgression.totalExperienceGained += quest.rewards.experience || 0;

        // Track quest types
        const type = quest.type;
        this.questProgression.favoriteQuestTypes.set(
            type,
            (this.questProgression.favoriteQuestTypes.get(type) || 0) + 1
        );

        // Track difficulty
        this.questProgression.questDifficultyStats[quest.difficulty]++;

        // Update completion rate
        const totalQuests = this.activeQuests.length + this.completedQuests.length;
        this.questProgression.questCompletionRate = totalQuests > 0 ?
            (this.completedQuests.length / totalQuests) * 100 : 0;
    }

    addQuestLog(message) {
        const timestamp = new Date().toLocaleTimeString();
        this.questLog.push({
            message: message,
            timestamp: timestamp,
            date: Date.now()
        });

        // Keep only last 100 entries
        if (this.questLog.length > 100) {
            this.questLog.shift();
        }
    }

    getActiveQuests() {
        return this.activeQuests.map(quest => ({
            id: quest.id,
            title: quest.title,
            description: quest.description,
            type: quest.type,
            difficulty: quest.difficulty,
            progress: quest.progress,
            objectives: quest.objectives,
            timeLimit: quest.timeLimit,
            timeRemaining: quest.timeLimit ? Math.max(0, quest.timeLimit - (Date.now() - quest.startedAt)) : null
        }));
    }

    getAvailableQuests() {
        return this.availableQuests;
    }

    getCompletedQuests() {
        return this.completedQuests;
    }

    getQuestProgressionStats() {
        return {
            ...this.questProgression,
            favoriteQuestType: this.getFavoriteQuestType(),
            averageCompletionTime: this.getAverageCompletionTime(),
            currentActiveQuests: this.activeQuests.length,
            totalAvailableQuests: this.availableQuests.length
        };
    }

    getFavoriteQuestType() {
        let favorite = null;
        let maxCount = 0;

        for (const [type, count] of this.questProgression.favoriteQuestTypes) {
            if (count > maxCount) {
                maxCount = count;
                favorite = type;
            }
        }

        return favorite;
    }

    getAverageCompletionTime() {
        if (this.completedQuests.length === 0) return 0;

        const totalTime = this.completedQuests.reduce((sum, quest) => {
            return sum + (quest.timeTaken || 0);
        }, 0);

        return Math.floor(totalTime / this.completedQuests.length / 1000 / 60); // Minutes
    }

    update() {
        // Check for quest timeouts
        this.checkQuestTimeouts();

        // Update quest timers
        this.activeQuests.forEach(quest => {
            if (quest.timeLimit) {
                quest.timeRemaining = Math.max(0, quest.timeLimit - (Date.now() - quest.startedAt));
            }
        });
    }

    checkQuestTimeouts() {
        const currentTime = Date.now();
        const timedOutQuests = [];

        this.activeQuests.forEach(quest => {
            if (quest.timeLimit && (currentTime - quest.startedAt) > quest.timeLimit) {
                timedOutQuests.push(quest.id);
            }
        });

        timedOutQuests.forEach(questId => {
            this.failQuest(questId, 'timeout');
        });
    }

    failQuest(questId, reason = 'unknown') {
        const questIndex = this.activeQuests.findIndex(q => q.id === questId);
        if (questIndex === -1) return false;

        const quest = this.activeQuests[questIndex];

        // Main quests can't fail, just reset progress
        if (quest.type === 'main_storyline') {
            quest.objectives.forEach(obj => {
                obj.completed = false;
                if (obj.current !== undefined) obj.current = 0;
            });
            quest.progress = 0;
            this.addQuestLog(`Quest failed: ${quest.title} (${reason}) - Objectives reset`);
            return true;
        }

        // For other quests, remove them and apply penalties
        this.activeQuests.splice(questIndex, 1);

        // Experience penalty
        const penalty = Math.floor((quest.rewards.experience || 0) * 0.2);
        this.scene.player.experience = Math.max(0, this.scene.player.experience - penalty);

        // Add back to available after cooldown
        setTimeout(() => {
            if (!this.isQuestCompleted(questId)) {
                this.availableQuests.push(quest);
            }
        }, 7200000); // 2 hour cooldown

        this.addQuestLog(`Quest failed: ${quest.title} (${reason}) -${penalty} XP`);

        return true;
    }

    // Quest Chain Methods
    startQuestChain(chainId) {
        const chain = this.questChains[chainId];
        if (!chain) {
            console.log(`Quest chain ${chainId} not found`);
            return false;
        }

        if (this.activeChains.includes(chainId)) {
            console.log(`Quest chain ${chainId} is already active`);
            return false;
        }

        // Check if first quest in chain is available
        const firstQuestId = chain.quests[0];
        const firstQuest = this.findQuestById(firstQuestId);
        if (!firstQuest || !this.checkPrerequisites(firstQuest)) {
            console.log(`Cannot start chain ${chainId}: prerequisites not met`);
            return false;
        }

        this.activeChains.push(chainId);
        this.addQuestLog(`Started quest chain: ${chain.name}`);

        // Auto-start first quest if not already active
        if (!this.isQuestActive(firstQuestId)) {
            this.startQuest(firstQuestId);
        }

        return true;
    }

    advanceQuestChain(chainId) {
        const chain = this.questChains[chainId];
        if (!chain || !this.activeChains.includes(chainId)) {
            return false;
        }

        const currentQuestId = chain.quests[chain.currentQuest];
        if (!this.isQuestCompleted(currentQuestId)) {
            return false; // Current quest not completed yet
        }

        chain.currentQuest++;

        // Check if chain is completed
        if (chain.currentQuest >= chain.quests.length) {
            this.completeQuestChain(chainId);
            return true;
        }

        // Start next quest in chain
        const nextQuestId = chain.quests[chain.currentQuest];
        const nextQuest = this.findQuestById(nextQuestId);

        if (nextQuest && this.checkPrerequisites(nextQuest)) {
            this.startQuest(nextQuestId);
            this.addQuestLog(`Advanced to next quest in chain: ${nextQuest.title}`);
        }

        return true;
    }

    completeQuestChain(chainId) {
        const chain = this.questChains[chainId];
        if (!chain) return false;

        chain.completed = true;
        this.activeChains = this.activeChains.filter(id => id !== chainId);
        this.completedChains.push(chainId);

        // Grant chain rewards
        this.grantChainRewards(chain);

        this.addQuestLog(`Completed quest chain: ${chain.name}`);
        console.log(`Completed quest chain: ${chain.name}`);

        return true;
    }

    grantChainRewards(chain) {
        const player = this.scene.player;

        // Experience
        if (chain.rewards.experience) {
            if (window.gameProgression) {
                window.gameProgression.gainExperience(chain.rewards.experience);
            }
        }

        // Currency
        if (chain.rewards.currency) {
            player.currency += chain.rewards.currency;
        }

        // Reputation
        if (chain.rewards.reputation) {
            Object.keys(chain.rewards.reputation).forEach(faction => {
                if (player.reputation[faction] !== undefined) {
                    player.reputation[faction] += chain.rewards.reputation[faction];
                }
            });
        }

        // Title
        if (chain.rewards.title) {
            if (!player.titles) player.titles = [];
            if (!player.titles.includes(chain.rewards.title)) {
                player.titles.push(chain.rewards.title);
                this.addQuestLog(`Earned title: ${chain.rewards.title}`);
            }
        }
    }

    findQuestById(questId) {
        // Search in all quest categories
        for (const category of Object.values(this.questDatabase)) {
            const quest = category.find(q => q.id === questId);
            if (quest) return quest;
        }
        return null;
    }

    getActiveChains() {
        return this.activeChains.map(chainId => {
            const chain = this.questChains[chainId];
            const currentQuestId = chain.quests[chain.currentQuest];
            const currentQuest = this.findQuestById(currentQuestId);

            return {
                id: chain.id,
                name: chain.name,
                description: chain.description,
                progress: Math.floor((chain.currentQuest / chain.quests.length) * 100),
                currentQuest: currentQuest ? {
                    id: currentQuest.id,
                    title: currentQuest.title,
                    progress: this.getActiveQuests().find(q => q.id === currentQuestId)?.progress || 0
                } : null,
                totalQuests: chain.quests.length,
                completedQuests: chain.currentQuest
            };
        });
    }

    getAvailableChains() {
        return Object.values(this.questChains).filter(chain => {
            if (chain.completed || this.activeChains.includes(chain.id)) return false;

            const firstQuest = this.findQuestById(chain.quests[0]);
            return firstQuest && this.checkPrerequisites(firstQuest);
        });
    }

    // Enhanced quest completion to handle chains
    completeQuest(questId) {
        const questIndex = this.activeQuests.findIndex(q => q.id === questId);
        if (questIndex === -1) {
            console.log(`Quest ${questId} not found in active quests`);
            return false;
        }

        const quest = this.activeQuests[questIndex];

        // Grant rewards
        this.grantQuestRewards(quest);

        // Move to completed quests
        quest.completedAt = Date.now();
        quest.timeTaken = quest.completedAt - quest.startedAt;
        this.completedQuests.push(quest);
        this.activeQuests.splice(questIndex, 1);

        // Update progression stats
        this.updateQuestProgressionStats(quest);

        // Check if this quest advances a chain
        if (quest.chainId) {
            this.advanceQuestChain(quest.chainId);
        }

        this.addQuestLog(`Completed quest: ${quest.title}`);

        console.log(`Completed quest: ${quest.title}`);
        return true;
    }

    // Dynamic Quest Generation
    generateDynamicQuest(options = {}) {
        const {
            type = 'side_quest',
            difficulty = 'medium',
            location = null,
            targetFaction = null,
            rewardMultiplier = 1
        } = options;

        const questTypes = {
            delivery: this.generateDeliveryQuest,
            combat: this.generateCombatQuest,
            exploration: this.generateExplorationQuest,
            social: this.generateSocialQuest
        };

        if (!questTypes[type]) {
            console.log(`Unknown quest type: ${type}`);
            return null;
        }

        const quest = questTypes[type].call(this, difficulty, location, targetFaction);

        // Apply reward multiplier
        if (rewardMultiplier !== 1) {
            quest.rewards.experience = Math.floor(quest.rewards.experience * rewardMultiplier);
            quest.rewards.currency = Math.floor(quest.rewards.currency * rewardMultiplier);
        }

        return quest;
    }

    generateDeliveryQuest(difficulty, location, targetFaction) {
        const targets = ['package', 'data_chip', 'prototype_device', 'medical_supplies'];
        const target = targets[Math.floor(Math.random() * targets.length)];

        const difficulties = {
            easy: { exp: 150, currency: 300, objectives: 1 },
            medium: { exp: 300, currency: 600, objectives: 2 },
            hard: { exp: 500, currency: 1000, objectives: 3 }
        };

        const config = difficulties[difficulty] || difficulties.medium;

        const objectives = [
            {
                id: `deliver_${target}`,
                description: `Deliver ${target.replace('_', ' ')} to ${location || 'designated location'}`,
                type: 'location',
                target: location || 'random_location',
                completed: false
            }
        ];

        // Add additional objectives for harder difficulties
        if (config.objectives > 1) {
            objectives.push({
                id: 'avoid_detection',
                description: 'Avoid detection by security systems',
                type: 'social',
                target: 'security_system',
                completed: false
            });
        }

        return {
            id: `dynamic_delivery_${Date.now()}`,
            title: `Urgent Delivery: ${target.replace('_', ' ')}`,
            description: `Deliver sensitive ${target.replace('_', ' ')} to ${location || 'a secure location'}. Time is critical.`,
            type: 'delivery',
            difficulty: difficulty,
            objectives: objectives,
            rewards: {
                experience: config.exp,
                currency: config.currency,
                reputation: targetFaction ? { [targetFaction]: 5 } : {}
            },
            prerequisites: [],
            timeLimit: difficulty === 'hard' ? 1800000 : null, // 30 minutes for hard
            dynamic: true
        };
    }

    generateCombatQuest(difficulty, location, targetFaction) {
        const enemies = ['corporate_security', 'street_gang', 'cyber_enhanced', 'mech_guard'];
        const enemy = enemies[Math.floor(Math.random() * enemies.length)];

        const difficulties = {
            easy: { exp: 200, currency: 400, count: 3 },
            medium: { exp: 400, currency: 800, count: 5 },
            hard: { exp: 700, currency: 1400, count: 8 }
        };

        const config = difficulties[difficulty] || difficulties.medium;

        return {
            id: `dynamic_combat_${Date.now()}`,
            title: `Eliminate ${enemy.replace('_', ' ')} Threat`,
            description: `Clear out ${config.count} ${enemy.replace('_', ' ')} units in ${location || 'the area'}.`,
            type: 'combat',
            difficulty: difficulty,
            objectives: [
                {
                    id: 'defeat_enemies',
                    description: `Defeat ${config.count} ${enemy.replace('_', ' ')}`,
                    type: 'kill',
                    target: enemy,
                    amount: config.count,
                    current: 0,
                    completed: false
                }
            ],
            rewards: {
                experience: config.exp,
                currency: config.currency,
                reputation: targetFaction ? { [targetFaction]: 10 } : { gangs: 5 }
            },
            prerequisites: [],
            timeLimit: difficulty === 'hard' ? 2400000 : null, // 40 minutes for hard
            dynamic: true
        };
    }

    generateExplorationQuest(difficulty, location, targetFaction) {
        const locations = ['abandoned_facility', 'underground_bunker', 'rooftop_garden', 'neon_market'];
        const target = locations[Math.floor(Math.random() * locations.length)];

        const difficulties = {
            easy: { exp: 180, currency: 350 },
            medium: { exp: 350, currency: 700 },
            hard: { exp: 600, currency: 1200 }
        };

        const config = difficulties[difficulty] || difficulties.medium;

        return {
            id: `dynamic_exploration_${Date.now()}`,
            title: `Explore ${target.replace('_', ' ')}`,
            description: `Investigate the ${target.replace('_', ' ')} and gather information.`,
            type: 'exploration',
            difficulty: difficulty,
            objectives: [
                {
                    id: 'reach_location',
                    description: `Reach the ${target.replace('_', ' ')}`,
                    type: 'location',
                    target: target,
                    completed: false
                },
                {
                    id: 'gather_info',
                    description: 'Collect evidence or data',
                    type: 'collect',
                    target: 'evidence',
                    amount: 3,
                    current: 0,
                    completed: false
                }
            ],
            rewards: {
                experience: config.exp,
                currency: config.currency,
                reputation: targetFaction ? { [targetFaction]: 8 } : { civilian: 5 }
            },
            prerequisites: [],
            timeLimit: difficulty === 'hard' ? 2100000 : null, // 35 minutes for hard
            dynamic: true
        };
    }

    generateSocialQuest(difficulty, location, targetFaction) {
        const contacts = ['informant', 'merchant', 'technician', 'official'];
        const contact = contacts[Math.floor(Math.random() * contacts.length)];

        const difficulties = {
            easy: { exp: 160, currency: 320 },
            medium: { exp: 320, currency: 640 },
            hard: { exp: 550, currency: 1100 }
        };

        const config = difficulties[difficulty] || difficulties.medium;

        return {
            id: `dynamic_social_${Date.now()}`,
            title: `Contact ${contact}`,
            description: `Make contact with a ${contact} and extract valuable information.`,
            type: 'social',
            difficulty: difficulty,
            objectives: [
                {
                    id: 'locate_contact',
                    description: `Find the ${contact}`,
                    type: 'location',
                    target: `${contact}_location`,
                    completed: false
                },
                {
                    id: 'extract_info',
                    description: 'Convince them to share information',
                    type: 'social',
                    target: contact,
                    completed: false
                }
            ],
            rewards: {
                experience: config.exp,
                currency: config.currency,
                reputation: targetFaction ? { [targetFaction]: 12 } : { underground: 8 }
            },
            prerequisites: [],
            timeLimit: difficulty === 'hard' ? 2700000 : null, // 45 minutes for hard
            dynamic: true
        };
    }

    // Add dynamic quest to available quests
    addDynamicQuest(options = {}) {
        const quest = this.generateDynamicQuest(options);
        if (quest) {
            this.availableQuests.push(quest);
            return quest.id;
        }
        return null;
    }

    // Quest Branching Methods
    getAvailableBranches(questId) {
        const branch = this.questBranches[questId];
        if (!branch) return [];

        // Check if the trigger quest has been completed
        if (!this.isQuestCompleted(branch.triggerQuest)) {
            return [];
        }

        // Filter branches based on player requirements
        return branch.branches.filter(branchOption => {
            return this.checkBranchRequirements(branchOption.requirements);
        });
    }

    checkBranchRequirements(requirements) {
        const player = this.scene.player;

        // Check reputation requirements
        if (requirements.reputation) {
            for (const [faction, required] of Object.entries(requirements.reputation)) {
                const current = player.reputation[faction] || 0;
                if (current < required) return false;
            }
        }

        // Check skill requirements
        if (requirements.skills) {
            for (const [skill, required] of Object.entries(requirements.skills)) {
                const current = player.skills?.[skill] || 0;
                if (current < required) return false;
            }
        }

        // Check item requirements
        if (requirements.items) {
            for (const item of requirements.items) {
                if (!player.inventory?.hasItem(item)) return false;
            }
        }

        return true;
    }

    makeBranchChoice(questId, choiceId) {
        const branch = this.questBranches[questId];
        if (!branch) {
            console.log(`Branch ${questId} not found`);
            return false;
        }

        const choice = branch.branches.find(b => b.id === choiceId);
        if (!choice) {
            console.log(`Choice ${choiceId} not found for branch ${questId}`);
            return false;
        }

        // Store the choice
        this.playerChoices.set(questId, choiceId);

        // Apply consequences
        this.applyBranchConsequences(choice.consequences);

        // Grant rewards
        this.grantBranchRewards(choice.rewards);

        this.addQuestLog(`Made choice in ${branch.title}: ${choice.description}`);

        console.log(`Player chose: ${choice.description} in ${branch.title}`);
        return true;
    }

    applyBranchConsequences(consequences) {
        const player = this.scene.player;

        // Apply reputation changes
        if (consequences.reputation) {
            Object.keys(consequences.reputation).forEach(faction => {
                if (player.reputation[faction] !== undefined) {
                    player.reputation[faction] += consequences.reputation[faction];
                }
            });
        }

        // Unlock content
        if (consequences.unlocks) {
            consequences.unlocks.forEach(contentId => {
                this.unlockedContent.add(contentId);
            });
        }

        // Block content
        if (consequences.blocks) {
            consequences.blocks.forEach(contentId => {
                this.blockedContent.add(contentId);
            });
        }
    }

    grantBranchRewards(rewards) {
        const player = this.scene.player;

        // Experience
        if (rewards.experience) {
            if (window.gameProgression) {
                window.gameProgression.gainExperience(rewards.experience);
            }
        }

        // Currency
        if (rewards.currency) {
            player.currency += rewards.currency;
        }

        // Items
        if (rewards.items && player.inventory) {
            rewards.items.forEach(itemId => {
                player.inventory.addItem(itemId);
            });
        }

        // Reputation (additional)
        if (rewards.reputation) {
            Object.keys(rewards.reputation).forEach(faction => {
                if (player.reputation[faction] !== undefined) {
                    player.reputation[faction] += rewards.reputation[faction];
                }
            });
        }
    }

    getPlayerChoice(questId) {
        return this.playerChoices.get(questId);
    }

    isContentUnlocked(contentId) {
        return this.unlockedContent.has(contentId);
    }

    isContentBlocked(contentId) {
        return this.blockedContent.has(contentId);
    }

    getBranchingStats() {
        const stats = {
            totalChoices: this.playerChoices.size,
            choices: Array.from(this.playerChoices.entries()).map(([questId, choiceId]) => {
                const branch = this.questBranches[questId];
                const choice = branch?.branches.find(b => b.id === choiceId);
                return {
                    questId,
                    questTitle: branch?.title || 'Unknown',
                    choiceId,
                    choiceDescription: choice?.description || 'Unknown'
                };
            }),
            unlockedContent: Array.from(this.unlockedContent),
            blockedContent: Array.from(this.blockedContent)
        };

        return stats;
    }

    // Enhanced quest availability check to include branching consequences
    checkPrerequisites(quest) {
        // Check standard prerequisites
        if (!quest.prerequisites || quest.prerequisites.length === 0) {
            // No standard prerequisites, continue with branching checks
        } else {
            const standardCheck = quest.prerequisites.every(prereqId => this.isQuestCompleted(prereqId));
            if (!standardCheck) return false;
        }

        // Check if quest is blocked by player choices
        if (quest.blockedBy && this.isContentBlocked(quest.blockedBy)) {
            return false;
        }

        // Check if quest requires specific content to be unlocked
        if (quest.requires && !this.isContentUnlocked(quest.requires)) {
            return false;
        }

        return true;
    }

    // Enhanced generateAvailableQuests to include branching logic
    generateAvailableQuests() {
        this.availableQuests = [];

        // Add main storyline quests that meet prerequisites
        this.questDatabase.main_storyline.forEach(quest => {
            if (this.checkPrerequisites(quest) && !this.isQuestCompleted(quest.id)) {
                this.availableQuests.push(quest);
            }
        });

        // Add side quests with branching considerations
        const availableSideQuests = this.questDatabase.side_quests.filter(quest =>
            this.checkPrerequisites(quest) && !this.isQuestCompleted(quest.id)
        );

        const shuffledSideQuests = availableSideQuests.sort(() => 0.5 - Math.random());
        this.availableQuests.push(...shuffledSideQuests.slice(0, 2));

        // Add dynamic quests
        this.generateDynamicQuests();
    }

    generateDynamicQuests() {
        // Generate 1-2 dynamic quests based on player progress
        const dynamicCount = Math.floor(Math.random() * 2) + 1;

        for (let i = 0; i < dynamicCount; i++) {
            const questTypes = ['delivery', 'combat', 'exploration', 'social'];
            const randomType = questTypes[Math.floor(Math.random() * questTypes.length)];

            const difficulties = ['easy', 'medium', 'hard'];
            const randomDifficulty = difficulties[Math.floor(Math.random() * difficulties.length)];

            const quest = this.generateDynamicQuest({
                type: randomType,
                difficulty: randomDifficulty,
                rewardMultiplier: this.getRewardMultiplier()
            });

            if (quest) {
                this.availableQuests.push(quest);
            }
        }
    }

    getRewardMultiplier() {
        // Increase rewards based on player level or quest completion rate
        const completionRate = this.questProgression.questCompletionRate || 0;
        const baseMultiplier = 1 + (completionRate / 200); // Max 1.5x multiplier

        // Add random variance
        const variance = (Math.random() - 0.5) * 0.2; // ±0.1

        return Math.max(0.8, Math.min(2.0, baseMultiplier + variance));
    }

    // Enhanced Reward System Methods
    calculateQuestRewards(quest, performance = 'average', completionSpeed = 'normal') {
        const baseRewards = { ...quest.rewards };
        const modifiers = this.calculateRewardModifiers(quest, performance, completionSpeed);

        // Apply modifiers to base rewards
        const enhancedRewards = {
            experience: Math.floor((baseRewards.experience || 0) * modifiers.total),
            currency: Math.floor((baseRewards.currency || 0) * modifiers.total),
            reputation: { ...baseRewards.reputation }
        };

        // Apply reputation modifiers
        if (enhancedRewards.reputation) {
            Object.keys(enhancedRewards.reputation).forEach(faction => {
                enhancedRewards.reputation[faction] = Math.floor(
                    enhancedRewards.reputation[faction] * modifiers.reputation
                );
            });
        }

        // Add conditional item rewards
        enhancedRewards.items = this.generateConditionalItemRewards(quest, performance, modifiers);

        // Add bonus rewards for special achievements
        enhancedRewards.bonuses = this.calculateBonusRewards(quest, performance, completionSpeed);

        return {
            base: baseRewards,
            enhanced: enhancedRewards,
            modifiers: modifiers,
            performance: performance,
            completionSpeed: completionSpeed
        };
    }

    calculateRewardModifiers(quest, performance, completionSpeed) {
        const difficultyModifier = this.rewardModifiers.difficulty[quest.difficulty] || 1.0;
        const performanceModifier = this.rewardModifiers.performance[performance] || 1.0;
        const speedModifier = this.rewardModifiers.completion_speed[completionSpeed] || 1.0;

        const totalModifier = difficultyModifier * performanceModifier * speedModifier;

        return {
            difficulty: difficultyModifier,
            performance: performanceModifier,
            speed: speedModifier,
            total: totalModifier,
            reputation: performance === 'perfect' ? 1.2 : 1.0
        };
    }

    generateConditionalItemRewards(quest, performance, modifiers) {
        const items = [];
        const itemDropChance = this.calculateItemDropChance(quest, performance);

        // Base item drops
        if (Math.random() < itemDropChance.base) {
            const item = this.selectRandomItem('consumables');
            if (item) items.push(item);
        }

        // Performance-based drops
        if (performance === 'perfect' && Math.random() < itemDropChance.perfect) {
            const item = this.selectRandomItem('equipment');
            if (item) items.push(item);
        }

        // Quest-specific drops
        if (quest.itemRewards && Math.random() < itemDropChance.quest) {
            quest.itemRewards.forEach(itemId => {
                const item = this.findItemById(itemId);
                if (item) items.push(item);
            });
        }

        // Rare drops for hard/epic quests
        if ((quest.difficulty === 'hard' || quest.difficulty === 'epic') &&
            Math.random() < itemDropChance.rare) {
            const item = this.selectRandomItem('materials');
            if (item) items.push(item);
        }

        return items;
    }

    calculateItemDropChance(quest, performance) {
        const baseRates = {
            easy: { base: 0.3, perfect: 0.1, quest: 0.5, rare: 0.05 },
            medium: { base: 0.4, perfect: 0.15, quest: 0.6, rare: 0.08 },
            hard: { base: 0.5, perfect: 0.2, quest: 0.7, rare: 0.12 },
            epic: { base: 0.6, perfect: 0.25, quest: 0.8, rare: 0.15 }
        };

        const rates = baseRates[quest.difficulty] || baseRates.medium;

        // Boost rates for perfect performance
        if (performance === 'perfect') {
            return {
                base: Math.min(0.8, rates.base * 1.5),
                perfect: Math.min(0.4, rates.perfect * 2),
                quest: Math.min(0.9, rates.quest * 1.2),
                rare: Math.min(0.25, rates.rare * 1.8)
            };
        }

        return rates;
    }

    selectRandomItem(category) {
        const items = this.itemRewards[category];
        if (!items || items.length === 0) return null;

        // Weighted random selection based on rarity
        const weights = items.map(item => {
            const rarityWeights = {
                common: 50,
                uncommon: 25,
                rare: 15,
                epic: 8,
                legendary: 2
            };
            return rarityWeights[item.rarity] || 10;
        });

        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        let random = Math.random() * totalWeight;

        for (let i = 0; i < items.length; i++) {
            random -= weights[i];
            if (random <= 0) {
                return items[i];
            }
        }

        return items[0]; // Fallback
    }

    findItemById(itemId) {
        for (const category of Object.values(this.itemRewards)) {
            const item = category.find(item => item.id === itemId);
            if (item) return item;
        }
        return null;
    }

    calculateBonusRewards(quest, performance, completionSpeed) {
        const bonuses = {};

        // Speed bonus
        if (completionSpeed === 'fast') {
            bonuses.speedBonus = {
                currency: Math.floor((quest.rewards.currency || 0) * 0.2),
                description: 'Speed completion bonus'
            };
        }

        // Perfect performance bonus
        if (performance === 'perfect') {
            bonuses.perfectBonus = {
                experience: Math.floor((quest.rewards.experience || 0) * 0.25),
                description: 'Perfect completion bonus'
            };
        }

        // First time completion bonus
        if (!this.rewardHistory.some(r => r.questId === quest.id)) {
            bonuses.firstTimeBonus = {
                currency: Math.floor((quest.rewards.currency || 0) * 0.15),
                description: 'First completion bonus'
            };
        }

        return bonuses;
    }

    // Enhanced grantQuestRewards method
    grantQuestRewards(quest, performance = 'average', completionSpeed = 'normal') {
        const rewardData = this.calculateQuestRewards(quest, performance, completionSpeed);
        const player = this.scene.player;

        // Grant experience
        if (rewardData.enhanced.experience) {
            if (window.gameProgression) {
                window.gameProgression.gainExperience(rewardData.enhanced.experience);
            }
        }

        // Grant currency
        if (rewardData.enhanced.currency) {
            player.currency += rewardData.enhanced.currency;
        }

        // Grant reputation
        if (rewardData.enhanced.reputation) {
            Object.keys(rewardData.enhanced.reputation).forEach(faction => {
                if (player.reputation[faction] !== undefined) {
                    player.reputation[faction] += rewardData.enhanced.reputation[faction];
                }
            });
        }

        // Grant items
        if (rewardData.enhanced.items && player.inventory) {
            rewardData.enhanced.items.forEach(item => {
                player.inventory.addItem(item.id);
                this.addQuestLog(`Received item: ${item.name}`);
            });
        }

        // Grant bonuses
        if (rewardData.enhanced.bonuses) {
            Object.values(rewardData.enhanced.bonuses).forEach(bonus => {
                if (bonus.experience) {
                    if (window.gameProgression) {
                        window.gameProgression.gainExperience(bonus.experience);
                    }
                }
                if (bonus.currency) {
                    player.currency += bonus.currency;
                }
                this.addQuestLog(`Bonus reward: ${bonus.description}`);
            });
        }

        // Record reward in history
        this.rewardHistory.push({
            questId: quest.id,
            questTitle: quest.title,
            timestamp: Date.now(),
            performance: performance,
            completionSpeed: completionSpeed,
            rewards: rewardData.enhanced
        });

        this.questProgression.totalRewardsClaimed++;

        // Log detailed reward information
        this.addQuestLog(`Rewards: ${rewardData.enhanced.experience || 0} XP, ${rewardData.enhanced.currency || 0} credits`);
        if (rewardData.enhanced.items && rewardData.enhanced.items.length > 0) {
            this.addQuestLog(`Items received: ${rewardData.enhanced.items.map(item => item.name).join(', ')}`);
        }

        return rewardData;
    }

    // Override completeQuest to include performance evaluation
    completeQuest(questId, performance = 'average', completionSpeed = 'normal') {
        const questIndex = this.activeQuests.findIndex(q => q.id === questId);
        if (questIndex === -1) {
            console.log(`Quest ${questId} not found in active quests`);
            return false;
        }

        const quest = this.activeQuests[questIndex];

        // Grant enhanced rewards
        this.grantQuestRewards(quest, performance, completionSpeed);

        // Move to completed quests
        quest.completedAt = Date.now();
        quest.timeTaken = quest.completedAt - quest.startedAt;
        quest.performance = performance;
        quest.completionSpeed = completionSpeed;

        this.completedQuests.push(quest);
        this.activeQuests.splice(questIndex, 1);

        // Update progression stats
        this.updateQuestProgressionStats(quest);

        // Check if this quest advances a chain
        if (quest.chainId) {
            this.advanceQuestChain(quest.chainId);
        }

        this.addQuestLog(`Completed quest: ${quest.title} (${performance} performance)`);

        console.log(`Completed quest: ${quest.title} with ${performance} performance`);
        return true;
    }

    // Get reward statistics
    getRewardStats() {
        const stats = {
            totalRewards: this.rewardHistory.length,
            totalExperience: this.rewardHistory.reduce((sum, r) => sum + (r.rewards.experience || 0), 0),
            totalCurrency: this.rewardHistory.reduce((sum, r) => sum + (r.rewards.currency || 0), 0),
            totalItems: this.rewardHistory.reduce((sum, r) => sum + (r.rewards.items?.length || 0), 0),
            perfectCompletions: this.rewardHistory.filter(r => r.performance === 'perfect').length,
            averagePerformance: this.calculateAveragePerformance()
        };

        return stats;
    }

    calculateAveragePerformance() {
        if (this.rewardHistory.length === 0) return 'unknown';

        const performanceValues = {
            perfect: 4,
            good: 3,
            average: 2,
            poor: 1
        };

        const totalScore = this.rewardHistory.reduce((sum, r) => {
            return sum + (performanceValues[r.performance] || 2);
        }, 0);

        const average = totalScore / this.rewardHistory.length;

        if (average >= 3.5) return 'perfect';
        if (average >= 2.5) return 'good';
        if (average >= 1.5) return 'average';
        return 'poor';
    }

    // Get item drop rates for UI display
    getItemDropRates(quest) {
        const rates = this.calculateItemDropChance(quest, 'average');
        return {
            consumableDrop: Math.floor(rates.base * 100),
            equipmentDrop: Math.floor(rates.perfect * 100),
            materialDrop: Math.floor(rates.rare * 100),
            questSpecificDrop: Math.floor(rates.quest * 100)
        };
    }

    // Reputation and Faction Methods
    checkReputationRequirements(requirements) {
        const player = this.scene.player;
        if (!requirements || Object.keys(requirements).length === 0) return true;

        for (const [faction, required] of Object.entries(requirements)) {
            const current = player.reputation?.[faction] || 0;
            if (current < required) return false;
        }
        return true;
    }

    getFactionStanding(faction) {
        const player = this.scene.player;
        const reputation = player.reputation?.[faction] || 0;

        if (reputation >= 100) return 'exalted';
        if (reputation >= 75) return 'revered';
        if (reputation >= 50) return 'honored';
        if (reputation >= 25) return 'friendly';
        if (reputation >= 0) return 'neutral';
        if (reputation >= -25) return 'unfriendly';
        if (reputation >= -50) return 'hostile';
        return 'hated';
    }

    getFactionQuests(faction) {
        return this.availableQuests.filter(quest =>
            quest.faction === faction &&
            this.checkReputationRequirements(quest.reputationRequired)
        );
    }

    getReputationGatedQuests() {
        return this.availableQuests.filter(quest =>
            quest.reputationRequired &&
            !this.checkReputationRequirements(quest.reputationRequired)
        );
    }

    getFactionRewards(faction, standing) {
        const rewards = {
            corporate: {
                exalted: { discount: 0.2, access: ['executive_lounge', 'corporate_database'] },
                revered: { discount: 0.15, access: ['corporate_database'] },
                honored: { discount: 0.1, access: [] },
                friendly: { discount: 0.05, access: [] }
            },
            underground: {
                exalted: { discount: 0.25, access: ['black_market', 'underground_network'] },
                revered: { discount: 0.2, access: ['black_market'] },
                honored: { discount: 0.15, access: [] },
                friendly: { discount: 0.1, access: [] }
            },
            gangs: {
                exalted: { discount: 0.3, access: ['gang_hideout', 'weapon_cache'] },
                revered: { discount: 0.25, access: ['weapon_cache'] },
                honored: { discount: 0.2, access: [] },
                friendly: { discount: 0.15, access: [] }
            },
            civilian: {
                exalted: { discount: 0.15, access: ['community_center', 'neighborhood_watch'] },
                revered: { discount: 0.1, access: ['neighborhood_watch'] },
                honored: { discount: 0.05, access: [] },
                friendly: { discount: 0.02, access: [] }
            }
        };

        return rewards[faction]?.[standing] || {};
    }

    // Enhanced quest availability with reputation checks
    generateAvailableQuests() {
        this.availableQuests = [];

        // Add main storyline quests that meet prerequisites
        this.questDatabase.main_storyline.forEach(quest => {
            if (this.checkPrerequisites(quest) &&
                this.checkReputationRequirements(quest.reputationRequired)) {
                this.availableQuests.push(quest);
            }
        });

        // Add side quests with branching considerations
        const availableSideQuests = this.questDatabase.side_quests.filter(quest =>
            this.checkPrerequisites(quest) &&
            this.checkReputationRequirements(quest.reputationRequired)
        );

        const shuffledSideQuests = availableSideQuests.sort(() => 0.5 - Math.random());
        this.availableQuests.push(...shuffledSideQuests.slice(0, 2));

        // Add dynamic quests
        this.generateDynamicQuests();
    }

    // Get quests by faction
    getQuestsByFaction(faction) {
        const allQuests = [
            ...this.questDatabase.main_storyline,
            ...this.questDatabase.side_quests
        ];

        return allQuests.filter(quest => quest.faction === faction);
    }

    // Get faction reputation stats
    getFactionStats() {
        const player = this.scene.player;
        const factions = ['corporate', 'underground', 'gangs', 'civilian'];

        const stats = {};
        factions.forEach(faction => {
            const reputation = player.reputation?.[faction] || 0;
            const standing = this.getFactionStanding(faction);
            const rewards = this.getFactionRewards(faction, standing);
            const availableQuests = this.getFactionQuests(faction).length;
            const totalQuests = this.getQuestsByFaction(faction).length;

            stats[faction] = {
                reputation: reputation,
                standing: standing,
                rewards: rewards,
                questProgress: `${availableQuests}/${totalQuests}`,
                nextThreshold: this.getNextReputationThreshold(faction, reputation)
            };
        });

        return stats;
    }

    getNextReputationThreshold(faction, currentRep) {
        const thresholds = [
            { name: 'Friendly', value: 25 },
            { name: 'Honored', value: 50 },
            { name: 'Revered', value: 75 },
            { name: 'Exalted', value: 100 }
        ];

        for (const threshold of thresholds) {
            if (currentRep < threshold.value) {
                return {
                    name: threshold.name,
                    value: threshold.value,
                    remaining: threshold.value - currentRep
                };
            }
        }

        return { name: 'Max', value: 100, remaining: 0 };
    }

    // Generate faction-specific dynamic quests
    generateFactionDynamicQuest(faction, difficulty = 'medium') {
        const factionThemes = {
            corporate: {
                types: ['corporate', 'hacking', 'social'],
                locations: ['corporate_office', 'data_center', 'executive_suite'],
                targets: ['corporate_spy', 'data_packet', 'confidential_report']
            },
            underground: {
                types: ['underground', 'stealth', 'social'],
                locations: ['underground_bar', 'black_market', 'safehouse'],
                targets: ['informant', 'stolen_data', 'contraband']
            },
            gangs: {
                types: ['combat', 'social', 'delivery'],
                locations: ['gang_territory', 'alleyway', 'warehouse'],
                targets: ['rival_gang', 'protection_money', 'territory_marker']
            },
            civilian: {
                types: ['delivery', 'social', 'exploration'],
                locations: ['market_stall', 'residential_area', 'community_center'],
                targets: ['merchant', 'neighbor', 'lost_item']
            }
        };

        const theme = factionThemes[faction];
        if (!theme) return null;

        const questType = theme.types[Math.floor(Math.random() * theme.types.length)];
        const quest = this.generateDynamicQuest({
            type: questType,
            difficulty: difficulty,
            targetFaction: faction,
            rewardMultiplier: 1.2 // Faction quests give better rewards
        });

        if (quest) {
            quest.faction = faction;
            quest.reputationRequired = { [faction]: Math.max(0, (this.scene.player.reputation?.[faction] || 0) - 10) };
            this.availableQuests.push(quest);
            return quest.id;
        }

        return null;
    }

    // Reputation change notifications
    checkReputationMilestones(faction, oldRep, newRep) {
        const milestones = [25, 50, 75, 100];
        const crossedMilestones = milestones.filter(milestone =>
            oldRep < milestone && newRep >= milestone
        );

        crossedMilestones.forEach(milestone => {
            const standing = this.getFactionStanding(faction);
            this.addQuestLog(`🎉 ${faction.charAt(0).toUpperCase() + faction.slice(1)} standing improved to ${standing}!`);
        });
    }

    // Quest Hints and Guidance Methods
    getQuestHints(questId) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (!quest) return [];

        const hints = this.playerHints.get(questId) || [];
        return hints.map(hint => ({
            ...hint,
            isNew: hint.unlockedAt > (quest.lastHintView || 0)
        }));
    }

    requestHint(questId) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (!quest) {
            return { success: false, message: 'Quest not found' };
        }

        const currentLevel = this.hintProgression.get(questId) || 0;
        const lastHintTime = quest.lastHintRequest || 0;
        const timeSinceLastHint = Date.now() - lastHintTime;

        // Check cooldown
        if (timeSinceLastHint < this.stuckDetection.hintCooldown) {
            const remainingTime = Math.ceil((this.stuckDetection.hintCooldown - timeSinceLastHint) / 60000);
            return {
                success: false,
                message: `Please wait ${remainingTime} minutes before requesting another hint`
            };
        }

        // Check if player can get a hint
        if (!this.canUnlockHint(quest, currentLevel + 1)) {
            return {
                success: false,
                message: 'You need to make more progress before getting another hint'
            };
        }

        // Generate and unlock hint
        const hint = this.generateHint(quest, currentLevel + 1);
        if (!hint) {
            return { success: false, message: 'No hints available for this quest' };
        }

        // Store hint
        if (!this.playerHints.has(questId)) {
            this.playerHints.set(questId, []);
        }

        this.playerHints.get(questId).push({
            ...hint,
            unlockedAt: Date.now(),
            level: currentLevel + 1
        });

        // Update progression
        this.hintProgression.set(questId, currentLevel + 1);
        quest.lastHintRequest = Date.now();

        this.addQuestLog(`💡 Hint unlocked: ${hint.title}`);

        return {
            success: true,
            hint: hint,
            message: 'Hint unlocked!'
        };
    }

    canUnlockHint(quest, hintLevel) {
        // Always allow first hint
        if (hintLevel === 1) return true;

        // Check various unlock conditions
        const conditions = Object.values(this.hintUnlockConditions);
        return conditions.some(condition => condition(quest, hintLevel));
    }

    generateHint(quest, hintLevel) {
        const hintTypes = this.categorizeQuestObjectives(quest);

        // Generate hints based on incomplete objectives
        const incompleteObjectives = quest.objectives.filter(obj => !obj.completed);

        if (incompleteObjectives.length === 0) {
            return this.generateGeneralHint(quest, hintLevel);
        }

        const targetObjective = incompleteObjectives[Math.floor(Math.random() * incompleteObjectives.length)];
        return this.generateObjectiveHint(targetObjective, hintLevel);
    }

    categorizeQuestObjectives(quest) {
        const categories = {
            location: [],
            combat: [],
            social: [],
            collection: [],
            other: []
        };

        quest.objectives.forEach(obj => {
            if (obj.type === 'location') {
                categories.location.push(obj);
            } else if (obj.type === 'kill' || obj.type === 'combat') {
                categories.combat.push(obj);
            } else if (obj.type === 'social') {
                categories.social.push(obj);
            } else if (obj.type === 'collect') {
                categories.collection.push(obj);
            } else {
                categories.other.push(obj);
            }
        });

        return categories;
    }

    generateObjectiveHint(objective, hintLevel) {
        const hints = {
            location: this.generateLocationHint,
            combat: this.generateCombatHint,
            social: this.generateSocialHint,
            collection: this.generateCollectionHint,
            other: this.generateGeneralHint
        };

        const hintGenerator = hints[objective.type] || hints.other;
        return hintGenerator.call(this, objective, hintLevel);
    }

    generateLocationHint(objective, hintLevel) {
        const locationHints = this.hintDatabase.location_hints;
        const targetHint = locationHints[objective.target];

        if (targetHint) {
            return {
                title: 'Location Clue',
                content: targetHint,
                type: 'location',
                objectiveId: objective.id
            };
        }

        // Generic location hints based on hint level
        const genericHints = [
            "Check the immediate area for hidden entrances or markers",
            "Ask local residents for directions - they might know shortcuts",
            "Look for environmental clues like unusual markings or symbols",
            "Some locations require specific access codes or permissions",
            "Try approaching from a different direction or at different times"
        ];

        return {
            title: 'Location Guidance',
            content: genericHints[Math.min(hintLevel - 1, genericHints.length - 1)],
            type: 'location',
            objectiveId: objective.id
        };
    }

    generateCombatHint(objective, hintLevel) {
        const combatHints = this.hintDatabase.combat_hints;
        const targetHint = combatHints[objective.target] || combatHints.general;

        if (hintLevel === 1) {
            return {
                title: 'Combat Strategy',
                content: targetHint,
                type: 'combat',
                objectiveId: objective.id
            };
        }

        // Advanced combat hints
        const advancedHints = [
            "Consider using the environment to your advantage",
            "Timing your attacks can make the difference",
            "Some enemies have exploitable weaknesses",
            "Positioning and awareness are key to survival",
            "Don't forget about defensive options and evasion"
        ];

        return {
            title: 'Advanced Combat Tactics',
            content: advancedHints[Math.min(hintLevel - 2, advancedHints.length - 1)],
            type: 'combat',
            objectiveId: objective.id
        };
    }

    generateSocialHint(objective, hintLevel) {
        const npcHints = this.hintDatabase.npc_hints;
        const socialHints = this.hintDatabase.objective_hints;

        const targetHint = npcHints[objective.target] || socialHints.social_encounter;

        if (hintLevel === 1) {
            return {
                title: 'Social Approach',
                content: targetHint,
                type: 'social',
                objectiveId: objective.id
            };
        }

        // Advanced social hints
        const advancedHints = [
            "Building trust takes time and multiple interactions",
            "Different people respond to different communication styles",
            "Sometimes indirect approaches work better than direct confrontation",
            "Pay attention to body language and environmental cues",
            "Relationships can open up unexpected opportunities"
        ];

        return {
            title: 'Social Strategy',
            content: advancedHints[Math.min(hintLevel - 2, advancedHints.length - 1)],
            type: 'social',
            objectiveId: objective.id
        };
    }

    generateCollectionHint(objective, hintLevel) {
        const collectionHints = this.hintDatabase.objective_hints;
        const targetHint = collectionHints[objective.target] || collectionHints.data_fragment;

        if (hintLevel === 1) {
            return {
                title: 'Collection Clue',
                content: targetHint,
                type: 'collection',
                objectiveId: objective.id
            };
        }

        // Advanced collection hints
        const advancedHints = [
            "Search in places others might overlook",
            "Sometimes items are hidden in plain sight",
            "Check for patterns in where items appear",
            "Multiple collection points might exist for the same item",
            "Environmental storytelling can lead to hidden caches"
        ];

        return {
            title: 'Collection Strategy',
            content: advancedHints[Math.min(hintLevel - 2, advancedHints.length - 1)],
            type: 'collection',
            objectiveId: objective.id
        };
    }

    generateGeneralHint(quest, hintLevel) {
        const generalHints = [
            "Take a step back and review what you've learned so far",
            "Sometimes the solution is simpler than you think",
            "Try approaching the problem from a different angle",
            "Look for connections between different objectives",
            "Don't be afraid to explore and experiment",
            "Previous quests might contain relevant information",
            "Pay attention to details in your environment",
            "Sometimes help comes from unexpected sources"
        ];

        return {
            title: 'General Guidance',
            content: generalHints[Math.min(hintLevel - 1, generalHints.length - 1)],
            type: 'general'
        };
    }

    detectStuckPlayer(questId) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (!quest) return false;

        const timeSinceStart = Date.now() - quest.startedAt;
        const progressMade = quest.progress;

        // Player is stuck if they've been working for a while with little progress
        const isStuckByTime = timeSinceStart > this.stuckDetection.timeThreshold;
        const isStuckByProgress = progressMade < this.stuckDetection.progressThreshold;

        return isStuckByTime && isStuckByProgress;
    }

    getStuckQuests() {
        return this.activeQuests.filter(quest => this.detectStuckPlayer(quest.id));
    }

    getGuidanceForStuckPlayer(questId) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (!quest) return null;

        const guidance = {
            questId: quest.id,
            isStuck: this.detectStuckPlayer(questId),
            suggestions: [],
            alternativeApproaches: []
        };

        // Analyze incomplete objectives
        const incompleteObjectives = quest.objectives.filter(obj => !obj.completed);

        incompleteObjectives.forEach(obj => {
            const suggestion = this.generateObjectiveSuggestion(obj);
            if (suggestion) {
                guidance.suggestions.push(suggestion);
            }
        });

        // Generate alternative approaches
        guidance.alternativeApproaches = this.generateAlternativeApproaches(quest);

        // Check for related quests that might help
        guidance.relatedQuests = this.findRelatedQuests(quest);

        return guidance;
    }

    generateObjectiveSuggestion(objective) {
        const suggestions = {
            location: [
                "Try exploring nearby areas you haven't visited yet",
                "Ask NPCs in the area for directions or clues",
                "Look for environmental clues or landmarks"
            ],
            combat: [
                "Consider your equipment and combat strategy",
                "Try fighting during different times of day",
                "Look for environmental advantages or cover"
            ],
            social: [
                "Try different conversation approaches or topics",
                "Build rapport through multiple interactions",
                "Consider your reputation with this faction"
            ],
            collection: [
                "Search in less obvious locations",
                "Check if other players have found similar items",
                "Look for patterns in item locations"
            ]
        };

        const typeSuggestions = suggestions[objective.type] || suggestions.location;
        const randomSuggestion = typeSuggestions[Math.floor(Math.random() * typeSuggestions.length)];

        return {
            objectiveId: objective.id,
            description: randomSuggestion,
            type: objective.type
        };
    }

    generateAlternativeApproaches(quest) {
        const approaches = [
            "Take a break and return with fresh perspective",
            "Try completing other quests first for experience/items",
            "Seek help from other players or online resources",
            "Experiment with different strategies or approaches",
            "Look for quest-related lore or background information"
        ];

        // Shuffle and return 3 random approaches
        const shuffled = approaches.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 3);
    }

    findRelatedQuests(quest) {
        const related = [];

        // Find quests with similar objectives or locations
        this.availableQuests.forEach(availableQuest => {
            if (availableQuest.id === quest.id) return;

            const hasSimilarObjectives = availableQuest.objectives.some(obj =>
                quest.objectives.some(qObj => qObj.type === obj.type || qObj.target === obj.target)
            );

            if (hasSimilarObjectives) {
                related.push({
                    id: availableQuest.id,
                    title: availableQuest.title,
                    reason: 'Similar objectives or challenges'
                });
            }
        });

        return related.slice(0, 3); // Return top 3 related quests
    }

    markHintsViewed(questId) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (quest) {
            quest.lastHintView = Date.now();
        }
    }

    getHintStats() {
        const stats = {
            totalHintsUnlocked: 0,
            hintsByQuest: {},
            averageHintsPerQuest: 0,
            mostHelpedQuests: []
        };

        this.playerHints.forEach((hints, questId) => {
            stats.totalHintsUnlocked += hints.length;
            stats.hintsByQuest[questId] = hints.length;
        });

        if (this.activeQuests.length > 0) {
            stats.averageHintsPerQuest = stats.totalHintsUnlocked / this.activeQuests.length;
        }

        // Find most helped quests
        const sortedQuests = Object.entries(stats.hintsByQuest)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5);

        stats.mostHelpedQuests = sortedQuests.map(([questId, hintCount]) => {
            const quest = this.findQuestById(questId);
            return {
                questId,
                title: quest?.title || 'Unknown Quest',
                hintsUsed: hintCount
            };
        });

        return stats;
    }

    // Quest Categories, Filtering, and Sorting Methods
    getQuestPriority(quest) {
        // Calculate priority based on multiple factors
        let priority = 0;

        // Base priority from categories
        const categories = this.getQuestCategories(quest);
        const maxCategoryPriority = Math.max(...categories.map(cat => cat.priority));
        priority += maxCategoryPriority * 10;

        // Time-sensitive quests get higher priority
        if (quest.timeLimit) {
            const timeRemaining = quest.timeLimit - (Date.now() - quest.startedAt);
            if (timeRemaining < 3600000) { // Less than 1 hour
                priority += 50;
            } else if (timeRemaining < 7200000) { // Less than 2 hours
                priority += 25;
            }
        }

        // Quests with prerequisites get lower priority
        if (quest.prerequisites && quest.prerequisites.length > 0) {
            priority -= 10;
        }

        // Main storyline gets highest priority
        if (quest.type === 'main_storyline') {
            priority += 100;
        }

        // Daily quests get medium priority
        if (quest.isDaily) {
            priority += 20;
        }

        // Event quests get high priority
        if (quest.isEvent) {
            priority += 75;
        }

        return priority;
    }

    getQuestCategories(quest) {
        const categories = [];

        for (const [categoryId, category] of Object.entries(this.questCategories)) {
            if (this.matchesCategoryCriteria(quest, category.criteria)) {
                categories.push(category);
            }
        }

        return categories;
    }

    matchesCategoryCriteria(quest, criteria) {
        for (const [key, value] of Object.entries(criteria)) {
            const questValue = quest[key];

            if (value === 'exists' && !questValue) {
                return false;
            }

            if (Array.isArray(value)) {
                if (!value.includes(questValue)) {
                    return false;
                }
            } else if (questValue !== value) {
                return false;
            }
        }

        return true;
    }

    // Filtering methods
    setFilters(filterIds) {
        this.currentFilters = new Set(filterIds);
    }

    addFilter(filterId) {
        this.currentFilters.add(filterId);
    }

    removeFilter(filterId) {
        this.currentFilters.delete(filterId);
    }

    clearFilters() {
        this.currentFilters.clear();
    }

    getFilteredQuests(quests = null) {
        let questList = quests || this.availableQuests;

        if (this.currentFilters.size === 0) {
            return questList;
        }

        return questList.filter(quest => {
            // If no filters are active, show all
            if (this.currentFilters.size === 0) return true;

            // Check if quest matches any active filter
            for (const filterId of this.currentFilters) {
                const category = this.questCategories[filterId];
                if (category && this.matchesCategoryCriteria(quest, category.criteria)) {
                    return true;
                }
            }

            return false;
        });
    }

    // Sorting methods
    setSortOption(sortId) {
        if (this.sortOptions[sortId]) {
            this.currentSort = sortId;
        }
    }

    getSortedQuests(quests = null) {
        let questList = quests || this.availableQuests;
        const sortOption = this.sortOptions[this.currentSort];

        if (!sortOption) {
            return questList;
        }

        return [...questList].sort(sortOption.sortFn);
    }

    // Search functionality
    setSearchQuery(query) {
        this.searchQuery = query.toLowerCase().trim();
    }

    getSearchResults(quests = null) {
        if (!this.searchQuery) {
            return quests || this.availableQuests;
        }

        let questList = quests || this.availableQuests;

        return questList.filter(quest => {
            const searchableText = [
                quest.title,
                quest.description,
                quest.type,
                quest.difficulty,
                ...(quest.objectives?.map(obj => obj.description) || []),
                ...(quest.tags || [])
            ].join(' ').toLowerCase();

            return searchableText.includes(this.searchQuery);
        });
    }

    // Combined filtering, searching, and sorting
    getProcessedQuests(options = {}) {
        const {
            quests = null,
            filters = null,
            sort = null,
            search = null
        } = options;

        let questList = quests || this.availableQuests;

        // Apply search first
        if (search !== null) {
            this.setSearchQuery(search);
        }
        questList = this.getSearchResults(questList);

        // Apply filters
        if (filters !== null) {
            this.setFilters(filters);
        }
        questList = this.getFilteredQuests(questList);

        // Apply sorting
        if (sort !== null) {
            this.setSortOption(sort);
        }
        questList = this.getSortedQuests(questList);

        return questList;
    }

    // Category management
    getAllCategories() {
        return Object.values(this.questCategories).sort((a, b) => b.priority - a.priority);
    }

    getCategoryById(categoryId) {
        return this.questCategories[categoryId];
    }

    getCategoriesForQuest(quest) {
        return this.getQuestCategories(quest);
    }

    // Advanced filtering options
    getQuestsByDifficulty(difficulty) {
        return this.availableQuests.filter(quest => quest.difficulty === difficulty);
    }

    getQuestsByType(type) {
        return this.availableQuests.filter(quest => quest.type === type);
    }

    getQuestsByFaction(faction) {
        return this.availableQuests.filter(quest => quest.faction === faction);
    }

    getTimeSensitiveQuests() {
        return this.availableQuests.filter(quest => quest.timeLimit);
    }

    getHighPriorityQuests() {
        return this.availableQuests.filter(quest => this.getQuestPriority(quest) > 50);
    }

    getLowEffortQuests() {
        return this.availableQuests.filter(quest => {
            const objectives = quest.objectives || [];
            return objectives.length <= 2 && quest.difficulty === 'easy';
        });
    }

    getHighRewardQuests() {
        return this.availableQuests.filter(quest => {
            const rewardValue = (quest.rewards.experience || 0) + (quest.rewards.currency || 0);
            return rewardValue > 1000;
        });
    }

    // Quick filter presets
    getQuickFilters() {
        return {
            recommended: {
                id: 'recommended',
                name: 'Recommended for You',
                description: 'Quests based on your progress and preferences',
                getQuests: () => this.getRecommendedQuests()
            },

            quick: {
                id: 'quick',
                name: 'Quick Quests',
                description: 'Short quests that can be completed quickly',
                getQuests: () => this.getLowEffortQuests()
            },

            lucrative: {
                id: 'lucrative',
                name: 'High Reward',
                description: 'Quests with the best rewards',
                getQuests: () => this.getHighRewardQuests()
            },

            urgent: {
                id: 'urgent',
                name: 'Time Sensitive',
                description: 'Quests with time limits',
                getQuests: () => this.getTimeSensitiveQuests()
            },

            story: {
                id: 'story',
                name: 'Story Quests',
                description: 'Main storyline and important narrative quests',
                getQuests: () => this.getQuestsByType('main_storyline')
            },

            faction: {
                id: 'faction',
                name: 'Faction Quests',
                description: 'Reputation-building quests',
                getQuests: () => this.availableQuests.filter(quest => quest.faction)
            }
        };
    }

    getRecommendedQuests() {
        const player = this.scene.player;
        const recommendations = [];

        // Recommend main storyline first
        const mainStoryQuests = this.getQuestsByType('main_storyline');
        recommendations.push(...mainStoryQuests.slice(0, 2));

        // Recommend faction quests based on reputation
        const factionQuests = this.availableQuests.filter(quest => quest.faction);
        const sortedFactionQuests = factionQuests.sort((a, b) => {
            const aRep = player.reputation?.[a.faction] || 0;
            const bRep = player.reputation?.[b.faction] || 0;
            return bRep - aRep; // Higher reputation first
        });
        recommendations.push(...sortedFactionQuests.slice(0, 2));

        // Add some variety with different quest types
        const remainingQuests = this.availableQuests.filter(quest =>
            !recommendations.includes(quest)
        );

        // Add one quest from each difficulty level
        const difficulties = ['easy', 'medium', 'hard'];
        difficulties.forEach(difficulty => {
            const quest = remainingQuests.find(q => q.difficulty === difficulty);
            if (quest) {
                recommendations.push(quest);
            }
        });

        return recommendations.slice(0, 6); // Return top 6 recommendations
    }

    // Category preferences
    setCategoryPreference(categoryId, preference) {
        this.categoryPreferences.set(categoryId, preference);
    }

    getCategoryPreference(categoryId) {
        return this.categoryPreferences.get(categoryId) || 'neutral';
    }

    // Statistics and analytics
    getCategoryStats() {
        const stats = {};

        Object.keys(this.questCategories).forEach(categoryId => {
            const category = this.questCategories[categoryId];
            const matchingQuests = this.availableQuests.filter(quest =>
                this.matchesCategoryCriteria(quest, category.criteria)
            );

            stats[categoryId] = {
                name: category.name,
                icon: category.icon,
                color: category.color,
                totalQuests: matchingQuests.length,
                completedQuests: matchingQuests.filter(quest =>
                    this.isQuestCompleted(quest.id)
                ).length,
                activeQuests: matchingQuests.filter(quest =>
                    this.isQuestActive(quest.id)
                ).length
            };
        });

        return stats;
    }

    // Export/import filter settings
    exportFilterSettings() {
        return {
            filters: Array.from(this.currentFilters),
            sort: this.currentSort,
            search: this.searchQuery,
            preferences: Object.fromEntries(this.categoryPreferences)
        };
    }

    importFilterSettings(settings) {
        if (settings.filters) {
            this.setFilters(settings.filters);
        }
        if (settings.sort) {
            this.setSortOption(settings.sort);
        }
        if (settings.search) {
            this.setSearchQuery(settings.search);
        }
        if (settings.preferences) {
            this.categoryPreferences = new Map(Object.entries(settings.preferences));
        }
    }

    // Quest Tracking and Mini-map Methods
    updatePlayerPosition(position) {
        this.playerPosition = { ...position };
        this.updateCompassDirection();
        this.updateNearestObjective();
    }

    // Marker management
    createQuestMarkers(questId) {
        const quest = this.activeQuests.find(q => q.id === questId) ||
                     this.availableQuests.find(q => q.id === questId);

        if (!quest) return;

        const markers = [];
        const waypoints = [];

        // Create markers for each objective
        quest.objectives.forEach(objective => {
            if (objective.type === 'location' || objective.type === 'social') {
                const location = this.getLocationCoordinates(objective.target);
                if (location) {
                    const marker = this.createObjectiveMarker(objective, location, questId);
                    markers.push(marker);
                }
            }
        });

        // Create quest start marker if applicable
        if (quest.questGiver) {
            const giverLocation = this.getLocationCoordinates(quest.questGiver);
            if (giverLocation) {
                const marker = this.createQuestGiverMarker(quest, giverLocation);
                markers.push(marker);
            }
        }

        this.activeMarkers.set(questId, markers);
        this.waypoints.set(questId, waypoints);

        return markers;
    }

    createObjectiveMarker(objective, location, questId) {
        const markerType = objective.completed ? 'objective_completed' : 'objective_active';
        const markerStyle = this.markerTypes[markerType];

        return {
            id: `${questId}_${objective.id}`,
            type: markerType,
            position: location,
            style: markerStyle,
            objective: objective,
            questId: questId,
            distance: this.calculateDistance(this.playerPosition, location),
            direction: this.calculateDirection(this.playerPosition, location),
            visible: this.isMarkerVisible(location),
            priority: markerStyle.priority
        };
    }

    createQuestGiverMarker(quest, location) {
        const markerStyle = this.markerTypes.npc_questgiver;

        return {
            id: `${quest.id}_giver`,
            type: 'npc_questgiver',
            position: location,
            style: markerStyle,
            quest: quest,
            distance: this.calculateDistance(this.playerPosition, location),
            direction: this.calculateDirection(this.playerPosition, location),
            visible: this.isMarkerVisible(location),
            priority: markerStyle.priority
        };
    }

    // Location utilities
    getLocationCoordinates(locationId) {
        // Check cache first
        if (this.locationCache.has(locationId)) {
            return this.locationCache.get(locationId);
        }

        // Check predefined locations
        if (this.locationDatabase[locationId]) {
            const coords = this.locationDatabase[locationId];
            this.locationCache.set(locationId, coords);
            return coords;
        }

        // Check dynamic locations
        if (this.dynamicLocations.has(locationId)) {
            const coords = this.dynamicLocations.get(locationId);
            this.locationCache.set(locationId, coords);
            return coords;
        }

        // Generate dynamic location if not found
        const coords = this.generateDynamicLocation(locationId);
        this.dynamicLocations.set(locationId, coords);
        this.locationCache.set(locationId, coords);
        return coords;
    }

    generateDynamicLocation(locationId) {
        // Generate pseudo-random coordinates based on locationId hash
        const hash = this.hashString(locationId);
        const x = (hash % 1000) - 500;
        const z = ((hash * 31) % 1000) - 500;
        const y = 0;

        return {
            x: x,
            y: y,
            z: z,
            name: locationId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            type: 'dynamic'
        };
    }

    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash);
    }

    // Distance and direction calculations
    calculateDistance(pos1, pos2) {
        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        const dz = pos2.z - pos1.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    calculateDirection(fromPos, toPos) {
        const dx = toPos.x - fromPos.x;
        const dz = toPos.z - fromPos.z;
        return Math.atan2(dx, dz);
    }

    updateCompassDirection() {
        // Update compass based on tracked quest or nearest objective
        if (this.trackedQuest && this.nearestObjective) {
            this.compassDirection = this.nearestObjective.direction;
        }
    }

    updateNearestObjective() {
        let nearest = null;
        let minDistance = Infinity;

        this.activeMarkers.forEach((markers, questId) => {
            markers.forEach(marker => {
                if (marker.type === 'objective_active' && marker.distance < minDistance) {
                    minDistance = marker.distance;
                    nearest = marker;
                }
            });
        });

        this.nearestObjective = nearest;
    }

    // Mini-map methods
    getMiniMapMarkers(range = null) {
        const effectiveRange = range || this.miniMapSettings.range;
        const markers = [];

        this.activeMarkers.forEach((questMarkers, questId) => {
            questMarkers.forEach(marker => {
                if (this.isMarkerInRange(marker, effectiveRange) &&
                    this.shouldShowMarker(marker)) {
                    markers.push(marker);
                }
            });
        });

        // Sort by priority and distance
        return markers.sort((a, b) => {
            if (a.priority !== b.priority) {
                return b.priority - a.priority;
            }
            return a.distance - b.distance;
        });
    }

    isMarkerInRange(marker, range) {
        return marker.distance <= range;
    }

    isMarkerVisible(position) {
        // Check if marker is within mini-map range
        const distance = this.calculateDistance(this.playerPosition, position);
        return distance <= this.miniMapSettings.range;
    }

    shouldShowMarker(marker) {
        // Check mini-map settings
        if (!this.miniMapSettings.enabled) return false;

        if (marker.type === 'objective_completed' && !this.miniMapSettings.showCompletedObjectives) {
            return false;
        }

        // Check if quest is being tracked
        if (this.trackedQuest && marker.questId !== this.trackedQuest) {
            return false;
        }

        return true;
    }

    // Waypoint and navigation system
    setTrackedQuest(questId) {
        const quest = this.activeQuests.find(q => q.id === questId);
        if (!quest) {
            return { success: false, message: 'Quest not found or not active' };
        }

        this.trackedQuest = questId;
        this.createQuestMarkers(questId);

        this.addQuestLog(`Now tracking: ${quest.title}`);

        return { success: true, message: `Tracking quest: ${quest.title}` };
    }

    clearTrackedQuest() {
        this.trackedQuest = null;
        this.activeMarkers.clear();
        this.waypoints.clear();
        this.addQuestLog('Quest tracking cleared');
    }

    addWaypoint(questId, position, label = 'Waypoint') {
        const waypoint = {
            id: `waypoint_${Date.now()}`,
            position: position,
            label: label,
            questId: questId,
            created: Date.now(),
            marker: this.createWaypointMarker(position, questId)
        };

        if (!this.waypoints.has(questId)) {
            this.waypoints.set(questId, []);
        }

        this.waypoints.get(questId).push(waypoint);
        this.waypointQueue.push(waypoint);

        return waypoint;
    }

    createWaypointMarker(position, questId) {
        const markerStyle = this.markerTypes.waypoint;

        return {
            id: `waypoint_${Date.now()}`,
            type: 'waypoint',
            position: position,
            style: markerStyle,
            questId: questId,
            distance: this.calculateDistance(this.playerPosition, position),
            direction: this.calculateDirection(this.playerPosition, position),
            visible: this.isMarkerVisible(position),
            priority: markerStyle.priority
        };
    }

    getNavigationPath(destination) {
        // Simple pathfinding - in a real implementation, this would use A* or similar
        const path = [];
        const steps = 10;
        const dx = (destination.x - this.playerPosition.x) / steps;
        const dz = (destination.z - this.playerPosition.z) / steps;

        for (let i = 1; i <= steps; i++) {
            path.push({
                x: this.playerPosition.x + dx * i,
                y: 0,
                z: this.playerPosition.z + dz * i
            });
        }

        this.navigationPath = path;
        return path;
    }

    // Auto-navigation
    startAutoNavigation(destination) {
        this.autoNavigation = true;
        this.getNavigationPath(destination);
        this.addQuestLog('Auto-navigation started');
    }

    stopAutoNavigation() {
        this.autoNavigation = false;
        this.navigationPath = [];
        this.addQuestLog('Auto-navigation stopped');
    }

    // Radar/compass functionality
    getCompassData() {
        if (!this.miniMapSettings.compassEnabled) {
            return null;
        }

        return {
            direction: this.compassDirection,
            trackedQuest: this.trackedQuest,
            nearestObjective: this.nearestObjective,
            waypoints: this.waypointQueue,
            navigationActive: this.autoNavigation
        };
    }

    getRadarData() {
        return {
            center: this.playerPosition,
            range: this.miniMapSettings.range,
            markers: this.getMiniMapMarkers(),
            waypoints: Array.from(this.waypoints.values()).flat(),
            navigationPath: this.navigationPath
        };
    }

    // Objective completion detection
    checkObjectiveProximity(questId, objectiveId) {
        const markers = this.activeMarkers.get(questId);
        if (!markers) return false;

        const marker = markers.find(m => m.objective?.id === objectiveId);
        if (!marker) return false;

        const proximityThreshold = 10; // 10 units/meters
        return marker.distance <= proximityThreshold;
    }

    // Settings management
    updateMiniMapSettings(settings) {
        this.miniMapSettings = { ...this.miniMapSettings, ...settings };
        this.refreshMarkers();
    }

    refreshMarkers() {
        // Recreate all markers with new settings
        this.activeMarkers.clear();
        this.waypoints.clear();

        this.activeQuests.forEach(quest => {
            if (this.shouldTrackQuest(quest)) {
                this.createQuestMarkers(quest.id);
            }
        });
    }

    shouldTrackQuest(quest) {
        if (this.trackedQuest === quest.id) return true;
        if (this.miniMapSettings.showInactiveQuests) return true;
        return false;
    }

    // Performance optimization
    updateMarkersVisibility() {
        this.activeMarkers.forEach((markers, questId) => {
            markers.forEach(marker => {
                marker.distance = this.calculateDistance(this.playerPosition, marker.position);
                marker.direction = this.calculateDirection(this.playerPosition, marker.position);
                marker.visible = this.isMarkerVisible(marker.position);
            });
        });
    }

    // Export/import tracking data
    exportTrackingData() {
        return {
            trackedQuest: this.trackedQuest,
            waypoints: Array.from(this.waypoints.entries()),
            miniMapSettings: this.miniMapSettings,
            locationCache: Array.from(this.locationCache.entries()),
            dynamicLocations: Array.from(this.dynamicLocations.entries())
        };
    }

    importTrackingData(data) {
        if (data.trackedQuest) {
            this.trackedQuest = data.trackedQuest;
        }
        if (data.waypoints) {
            this.waypoints = new Map(data.waypoints);
        }
        if (data.miniMapSettings) {
            this.miniMapSettings = { ...this.miniMapSettings, ...data.miniMapSettings };
        }
        if (data.locationCache) {
            this.locationCache = new Map(data.locationCache);
        }
        if (data.dynamicLocations) {
            this.dynamicLocations = new Map(data.dynamicLocations);
        }
    }

    // Utility methods
    getMarkerById(markerId) {
        for (const markers of this.activeMarkers.values()) {
            const marker = markers.find(m => m.id === markerId);
            if (marker) return marker;
        }
        return null;
    }

    getMarkersByQuest(questId) {
        return this.activeMarkers.get(questId) || [];
    }

    getAllVisibleMarkers() {
        const allMarkers = [];
        this.activeMarkers.forEach(markers => {
            allMarkers.push(...markers.filter(m => m.visible));
        });
        return allMarkers;
    }

    // Debug methods
    debugMarkerInfo() {
        const info = {
            totalMarkers: 0,
            visibleMarkers: 0,
            markersByType: {},
            trackedQuest: this.trackedQuest,
            playerPosition: this.playerPosition
        };

        this.activeMarkers.forEach((markers, questId) => {
            info.totalMarkers += markers.length;
            markers.forEach(marker => {
                if (marker.visible) info.visibleMarkers++;
                info.markersByType[marker.type] = (info.markersByType[marker.type] || 0) + 1;
            });
        });

        return info;
    }

    // Enhanced Time-Sensitive Mission System
    createTimeSensitiveMission(templateType, difficulty = 1) {
        const templates = {
            urgent_delivery: {
                type: 'urgent_delivery',
                baseTimeLimit: 1800000, // 30 minutes
                timePressure: 'high',
                title: 'Emergency Package Delivery',
                description: 'A critical package must be delivered within the time limit.',
                objectives: [
                    { id: 'pickup', description: 'Pick up the package', completed: false },
                    { id: 'transport', description: 'Transport safely', completed: false },
                    { id: 'deliver', description: 'Deliver before time runs out', completed: false }
                ]
            },
            corporate_deadline: {
                type: 'corporate_deadline',
                baseTimeLimit: 3600000, // 1 hour
                timePressure: 'medium',
                title: 'Executive Deadline Project',
                description: 'Corporate executives demand results within timeframe.',
                objectives: [
                    { id: 'gather_data', description: 'Collect required data', completed: false },
                    { id: 'process_info', description: 'Process information', completed: false },
                    { id: 'deliver_results', description: 'Present results before deadline', completed: false }
                ]
            },
            resistance_operation: {
                type: 'resistance_operation',
                baseTimeLimit: 2700000, // 45 minutes
                timePressure: 'high',
                title: 'Resistance Strike Mission',
                description: 'The resistance has a narrow window to strike.',
                objectives: [
                    { id: 'infiltrate', description: 'Infiltrate target location', completed: false },
                    { id: 'execute_plan', description: 'Execute operation plan', completed: false },
                    { id: 'extract', description: 'Extract safely', completed: false }
                ]
            }
        };

        const template = templates[templateType];
        if (!template) return null;

        // Adjust time limit based on difficulty
        const timeAdjustment = 1 - (difficulty - 1) * 0.2;
        const adjustedTimeLimit = template.baseTimeLimit * timeAdjustment;

        const mission = {
            id: `tsm_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            template: templateType,
            title: template.title + (difficulty > 1 ? ` ${difficulty}` : ''),
            description: template.description,
            objectives: [...template.objectives],
            timeLimit: adjustedTimeLimit,
            startTime: Date.now(),
            deadline: Date.now() + adjustedTimeLimit,
            timePressure: template.timePressure,
            difficulty: difficulty,
            status: 'active',
            progress: 0,
            stressLevel: 0,
            bonusesEarned: [],
            dynamicEvents: this.generateDynamicEvents(template, difficulty)
        };

        // Start monitoring
        this.monitorTimeSensitiveMission(mission.id);

        this.addQuestLog(`Time-sensitive mission started: ${mission.title}`, 'warning');
        return mission;
    }

    monitorTimeSensitiveMission(missionId) {
        // Simplified monitoring - in full implementation would track progress
        const mission = this.activeQuests.find(q => q.id === missionId);
        if (!mission) return;

        setTimeout(() => {
            if (mission.progress < 100) {
                mission.status = 'failed';
                this.addQuestLog(`Time-sensitive mission failed: ${mission.title}`, 'danger');
            }
        }, mission.timeLimit);
    }

    generateDynamicEvents(template, difficulty) {
        // Generate random events based on difficulty
        const events = [];
        const eventCount = Math.floor(difficulty / 2) + 1;

        for (let i = 0; i < eventCount; i++) {
            events.push({
                id: `event_${i}`,
                type: 'random_complication',
                triggerTime: Math.random() * 0.7 + 0.2,
                triggered: false,
                effect: 'time_penalty'
            });
        }

        return events;
    }

    updateTimeSensitiveMissionProgress(missionId, progressIncrease) {
        const mission = this.activeQuests.find(q => q.id === missionId);
        if (!mission) return;

        mission.progress = Math.min(100, mission.progress + progressIncrease);

        if (mission.progress >= 100) {
            mission.status = 'completed';
            this.addQuestLog(`Time-sensitive mission completed: ${mission.title}!`, 'success');
        }
    }

    // Enhanced Branching Narrative System
    createBranchingNarrative(narrativeType) {
        const narratives = {
            corporate_intrigue: {
                title: 'Corporate Power Play',
                branches: ['loyalist', 'whistleblower', 'double_agent', 'independent'],
                description: 'Navigate corporate politics and intrigue.'
            },
            resistance_campaign: {
                title: 'Shadow War',
                branches: ['militant', 'diplomatic', 'technological'],
                description: 'Lead the resistance campaign.'
            }
        };

        const template = narratives[narrativeType];
        if (!template) return null;

        const narrative = {
            id: `narrative_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            type: narrativeType,
            title: template.title,
            description: template.description,
            branches: template.branches,
            currentBranch: null,
            choices: [],
            status: 'active',
            progress: 0
        };

        this.addQuestLog(`Branching narrative started: ${narrative.title}`, 'info');
        return narrative;
    }

    makeNarrativeChoice(narrativeId, branchChoice) {
        // Simplified narrative choice handling
        this.addQuestLog(`Narrative choice made: ${branchChoice}`, 'info');
        return true;
    }

    // Dynamic Consequences System
    triggerDynamicConsequence(consequenceType, severity = 1) {
        const consequences = {
            reputation_loss: { duration: 604800000, effect: 'reputation_penalty' },
            economic_penalty: { duration: 259200000, effect: 'trading_penalty' },
            faction_hostility: { duration: 432000000, effect: 'hostility_increase' }
        };

        const consequence = consequences[consequenceType];
        if (!consequence) return null;

        const consequenceObj = {
            id: `consequence_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            type: consequenceType,
            duration: consequence.duration * severity,
            effect: consequence.effect,
            severity: severity,
            startTime: Date.now(),
            active: true
        };

        this.addQuestLog(`Dynamic consequence triggered: ${consequenceType}`, 'warning');
        return consequenceObj;
    }
}

export default Quests;