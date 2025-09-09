class NPCSystem {
    constructor(scene) {
        this.scene = scene;
        this.npcs = new Map();
        this.relationships = new Map();
        this.factionReputations = new Map();
        this.dialogueTrees = new Map();
        this.activeConversations = new Map();

        // Initialize faction system
        this.initializeFactions();

        // Initialize dialogue templates
        this.initializeDialogueTemplates();

        // Initialize advanced AI systems
        this.initializeAIPersonalities();
        this.initializeSocialNetwork();
        this.initializeEmotionalStates();
        this.initializeQuestGeneration();

        // Generate initial NPCs
        this.generateInitialNPCs();
    }

    initializeFactions() {
        this.factions = {
            corporate: {
                name: 'Corporate Alliance',
                description: 'Mega-corporations that control the city',
                baseAttitude: 'hostile',
                reputationThresholds: {
                    hated: -100,
                    hostile: -50,
                    unfriendly: -10,
                    neutral: 10,
                    friendly: 50,
                    honored: 100,
                    exalted: 150
                },
                benefits: {
                    neutral: ['basic_trading'],
                    friendly: ['discounted_trading', 'information'],
                    honored: ['exclusive_deals', 'safe_passage'],
                    exalted: ['special_missions', 'faction_gear']
                }
            },
            underground: {
                name: 'Underground Network',
                description: 'Resistance fighters and black market operators',
                baseAttitude: 'friendly',
                reputationThresholds: {
                    hated: -100,
                    hostile: -50,
                    unfriendly: -10,
                    neutral: 10,
                    friendly: 50,
                    honored: 100,
                    exalted: 150
                },
                benefits: {
                    neutral: ['basic_information'],
                    friendly: ['black_market_access'],
                    honored: ['safe_houses', 'illegal_gear'],
                    exalted: ['resistance_missions', 'faction_allies']
                }
            },
            hacker: {
                name: 'Hacker Collective',
                description: 'Digital nomads and information brokers',
                baseAttitude: 'neutral',
                reputationThresholds: {
                    hated: -100,
                    hostile: -50,
                    unfriendly: -10,
                    neutral: 10,
                    friendly: 50,
                    honored: 100,
                    exalted: 150
                },
                benefits: {
                    neutral: ['data_trading'],
                    friendly: ['hacking_tutorials'],
                    honored: ['secure_networks', 'data_vaults'],
                    exalted: ['collective_missions', 'advanced_tech']
                }
            },
            civilian: {
                name: 'Civilian Population',
                description: 'Regular citizens trying to survive',
                baseAttitude: 'neutral',
                reputationThresholds: {
                    hated: -100,
                    hostile: -50,
                    unfriendly: -10,
                    neutral: 10,
                    friendly: 50,
                    honored: 100,
                    exalted: 150
                },
                benefits: {
                    neutral: ['basic_interaction'],
                    friendly: ['local_information'],
                    honored: ['community_support'],
                    exalted: ['civilian_network', 'safe_housing']
                }
            }
        };

        // Initialize faction reputations
        Object.keys(this.factions).forEach(faction => {
            this.factionReputations.set(faction, 0);
        });
    }

    initializeDialogueTemplates() {
        this.dialogueTemplates = {
            greeting: {
                neutral: [
                    "What can I do for you?",
                    "Need something?",
                    "How can I help?"
                ],
                friendly: [
                    "Good to see you! What brings you here?",
                    "Hey there! How's it going?",
                    "Welcome back! What can I do for you today?"
                ],
                hostile: [
                    "What do you want?",
                    "Make it quick.",
                    "This better be important."
                ]
            },
            trading: {
                offer: "I've got some items that might interest you.",
                response_positive: "That sounds good. Let's make a deal.",
                response_negative: "Not interested in that right now.",
                haggle: "How about we meet in the middle?"
            },
            information: {
                request: "I'm looking for information about...",
                response_helpful: "I might know something about that.",
                response_secretive: "That's not something I can discuss openly.",
                response_bribe: "Information like that doesn't come cheap."
            },
            quest: {
                offer: "I have a job that needs doing.",
                accept: "I'll take care of it.",
                decline: "Not interested right now.",
                complete: "Here's what you asked for."
            }
        };
    }

    // Initialize advanced AI personality system
    initializeAIPersonalities() {
        this.aiPersonalities = {
            analytical: {
                traits: ['logical', 'detail_oriented', 'risk_averse'],
                dialogueStyle: 'precise',
                decisionFactors: ['data', 'probability', 'long_term_benefits'],
                emotionalResponse: 'calculated'
            },
            charismatic: {
                traits: ['persuasive', 'social', 'optimistic'],
                dialogueStyle: 'engaging',
                decisionFactors: ['relationships', 'reputation', 'short_term_gains'],
                emotionalResponse: 'expressive'
            },
            pragmatic: {
                traits: ['practical', 'efficient', 'realistic'],
                dialogueStyle: 'direct',
                decisionFactors: ['practicality', 'resources', 'immediate_needs'],
                emotionalResponse: 'reserved'
            },
            idealistic: {
                traits: ['principled', 'visionary', 'altruistic'],
                dialogueStyle: 'passionate',
                decisionFactors: ['morality', 'long_term_vision', 'greater_good'],
                emotionalResponse: 'intense'
            },
            opportunistic: {
                traits: ['adaptable', 'self_interested', 'resourceful'],
                dialogueStyle: 'persuasive',
                decisionFactors: ['personal_gain', 'opportunities', 'risk_reward'],
                emotionalResponse: 'guarded'
            }
        };

        // Personality-driven behavior modifiers
        this.personalityModifiers = {
            analytical: { trustGainRate: 0.8, relationshipGainRate: 0.6, riskTolerance: 0.3 },
            charismatic: { trustGainRate: 1.4, relationshipGainRate: 1.3, riskTolerance: 0.7 },
            pragmatic: { trustGainRate: 1.0, relationshipGainRate: 0.9, riskTolerance: 0.5 },
            idealistic: { trustGainRate: 1.2, relationshipGainRate: 1.1, riskTolerance: 0.4 },
            opportunistic: { trustGainRate: 0.9, relationshipGainRate: 0.8, riskTolerance: 0.9 }
        };
    }

    // Initialize social network system
    initializeSocialNetwork() {
        this.socialNetwork = {
            connections: new Map(), // NPC -> Set of connected NPCs
            influence: new Map(), // NPC -> influence score
            groups: new Map(), // Group ID -> Set of NPCs
            rumors: [], // Active rumors circulating
            alliances: new Map(), // Faction -> allied factions
            rivalries: new Map() // Faction -> rival factions
        };

        // Initialize faction relationships
        this.socialNetwork.alliances.set('corporate', new Set(['hacker']));
        this.socialNetwork.alliances.set('underground', new Set(['civilian']));
        this.socialNetwork.alliances.set('hacker', new Set(['corporate', 'underground']));
        this.socialNetwork.alliances.set('civilian', new Set(['underground']));

        this.socialNetwork.rivalries.set('corporate', new Set(['underground']));
        this.socialNetwork.rivalries.set('underground', new Set(['corporate']));
        this.socialNetwork.rivalries.set('hacker', new Set(['civilian']));
        this.socialNetwork.rivalries.set('civilian', new Set(['hacker']));
    }

    // Initialize emotional state system
    initializeEmotionalStates() {
        this.emotionalStates = {
            happiness: 50, // 0-100, affects general attitude
            stress: 30, // 0-100, affects decision making
            trust: 40, // 0-100, affects willingness to share information
            fear: 20, // 0-100, affects risk-taking
            anger: 10, // 0-100, affects aggression
            hope: 60 // 0-100, affects optimism
        };

        // Emotional state modifiers for different situations
        this.emotionalModifiers = {
            positive_interaction: { happiness: +5, trust: +3, stress: -2 },
            negative_interaction: { happiness: -8, trust: -5, stress: +5, anger: +3 },
            successful_deal: { happiness: +10, trust: +5, hope: +5 },
            failed_deal: { happiness: -15, trust: -8, stress: +8, anger: +5 },
            threat_detected: { fear: +20, stress: +10, trust: -5 },
            alliance_formed: { happiness: +12, trust: +8, hope: +10 },
            betrayal: { anger: +25, trust: -20, stress: +15 }
        };
    }

    // Initialize dynamic quest generation system
    initializeQuestGeneration() {
        this.questTemplates = {
            delivery: {
                type: 'delivery',
                objectives: ['deliver_package', 'avoid_detection', 'meet_deadline'],
                rewards: ['credits', 'reputation', 'information'],
                risks: ['interception', 'damage', 'delay'],
                duration: 'short'
            },
            investigation: {
                type: 'investigation',
                objectives: ['gather_intel', 'interview_contacts', 'uncover_truth'],
                rewards: ['information', 'contacts', 'blackmail_material'],
                risks: ['exposure', 'misinformation', 'dangerous_contacts'],
                duration: 'medium'
            },
            sabotage: {
                type: 'sabotage',
                objectives: ['infiltrate', 'plant_device', 'escape_undetected'],
                rewards: ['credits', 'faction_reputation', 'tech_upgrades'],
                risks: ['detection', 'combat', 'failure_consequences'],
                duration: 'long'
            },
            escort: {
                type: 'escort',
                objectives: ['protect_target', 'reach_destination', 'handle_threats'],
                rewards: ['credits', 'alliance_points', 'safe_passage'],
                risks: ['ambush', 'target_death', 'route_compromised'],
                duration: 'medium'
            },
            heist: {
                type: 'heist',
                objectives: ['plan_operation', 'execute_heist', 'escape_with_loot'],
                rewards: ['valuable_loot', 'reputation', 'tech_upgrades'],
                risks: ['alarm_triggered', 'security_response', 'betrayal'],
                duration: 'long'
            }
        };

        this.activeQuests = new Map();
        this.questCooldowns = new Map();
    }

    generateInitialNPCs() {
        // Generate diverse NPCs for different locations and purposes
        const npcTemplates = [
            {
                type: 'merchant',
                faction: 'civilian',
                personality: 'businesslike',
                skills: ['trading', 'negotiation'],
                dialogueStyle: 'professional'
            },
            {
                type: 'bartender',
                faction: 'underground',
                personality: 'chatty',
                skills: ['information', 'social'],
                dialogueStyle: 'casual'
            },
            {
                type: 'guard',
                faction: 'corporate',
                personality: 'stern',
                skills: ['combat', 'surveillance'],
                dialogueStyle: 'authoritative'
            },
            {
                type: 'hacker',
                faction: 'hacker',
                personality: 'mysterious',
                skills: ['hacking', 'information'],
                dialogueStyle: 'technical'
            },
            {
                type: 'resistance_fighter',
                faction: 'underground',
                personality: 'idealistic',
                skills: ['combat', 'stealth'],
                dialogueStyle: 'passionate'
            }
        ];

        // Generate 20-30 initial NPCs
        const npcCount = Math.floor(Math.random() * 11) + 20;

        for (let i = 0; i < npcCount; i++) {
            const template = npcTemplates[Math.floor(Math.random() * npcTemplates.length)];
            this.createNPC(template);
        }
    }

    createNPC(template) {
        const npcId = `npc_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

        // Assign AI personality based on type and faction
        const aiPersonality = this.assignAIPersonality(template);

        const npc = {
            id: npcId,
            name: this.generateNPCName(template.type),
            type: template.type,
            faction: template.faction,
            personality: template.personality,
            aiPersonality: aiPersonality,
            skills: [...template.skills],
            dialogueStyle: template.dialogueStyle,
            position: this.generateRandomPosition(),
            attitude: this.calculateInitialAttitude(template.faction),
            relationship: 0, // -100 to 100
            trust: 50, // 0 to 100
            lastInteraction: null,
            memory: [], // Store conversation history
            inventory: this.generateNPCInventory(template.type),
            schedule: this.generateNPCSchedule(),
            quests: [],
            reputation: 0,
            level: Math.floor(Math.random() * 10) + 1,
            stats: this.generateNPCStats(template.type),

            // Advanced AI properties
            emotionalState: this.generateEmotionalState(),
            goals: this.generateNPCGoals(template),
            beliefs: this.generateNPCBeliefs(template),
            socialConnections: new Set(),
            influence: Math.floor(Math.random() * 20) + 10,
            decisionHistory: [],
            currentActivity: 'idle',
            mood: 'neutral',
            stressLevel: Math.floor(Math.random() * 40) + 10
        };

        this.npcs.set(npcId, npc);
        this.relationships.set(npcId, 0);

        // Initialize social connections
        this.initializeNPCSocialConnections(npcId);

        return npc;
    }

    // Assign AI personality based on NPC type and faction
    assignAIPersonality(template) {
        const personalityMap = {
            merchant: ['pragmatic', 'opportunistic'],
            bartender: ['charismatic', 'pragmatic'],
            guard: ['pragmatic', 'analytical'],
            hacker: ['analytical', 'opportunistic'],
            resistance_fighter: ['idealistic', 'charismatic']
        };

        const factionModifier = {
            corporate: 'analytical',
            underground: 'idealistic',
            hacker: 'analytical',
            civilian: 'pragmatic'
        };

        const possiblePersonalities = personalityMap[template.type] || ['pragmatic'];
        const factionPersonality = factionModifier[template.faction];

        // Weight towards faction personality but allow variation
        if (Math.random() < 0.6) {
            return factionPersonality;
        } else {
            return possiblePersonalities[Math.floor(Math.random() * possiblePersonalities.length)];
        }
    }

    // Generate initial emotional state for NPC
    generateEmotionalState() {
        return {
            happiness: Math.floor(Math.random() * 40) + 30, // 30-70
            stress: Math.floor(Math.random() * 30) + 10, // 10-40
            trust: Math.floor(Math.random() * 30) + 35, // 35-65
            fear: Math.floor(Math.random() * 20) + 5, // 5-25
            anger: Math.floor(Math.random() * 15) + 5, // 5-20
            hope: Math.floor(Math.random() * 40) + 30 // 30-70
        };
    }

    // Generate NPC goals based on type and personality
    generateNPCGoals(template) {
        const goals = [];

        switch (template.type) {
            case 'merchant':
                goals.push('maximize_profit', 'build_customer_base', 'secure_supply_chain');
                break;
            case 'bartender':
                goals.push('maintain_neutrality', 'gather_information', 'build_reputation');
                break;
            case 'guard':
                goals.push('maintain_order', 'protect_interests', 'advance_career');
                break;
            case 'hacker':
                goals.push('uncover_secrets', 'build_network', 'achieve_technical_mastery');
                break;
            case 'resistance_fighter':
                goals.push('fight_oppression', 'recruit_allies', 'sabotage_enemy_operations');
                break;
        }

        // Add personality-influenced goals
        const personalityGoals = {
            analytical: ['gather_intelligence', 'optimize_processes'],
            charismatic: ['build_alliances', 'influence_others'],
            pragmatic: ['ensure_survival', 'secure_resources'],
            idealistic: ['pursue_justice', 'help_the_weak'],
            opportunistic: ['exploit_opportunities', 'gain_power']
        };

        const personalityGoal = personalityGoals[template.personality];
        if (personalityGoal) {
            goals.push(...personalityGoal);
        }

        return goals;
    }

    // Generate NPC beliefs that influence behavior
    generateNPCBeliefs(template) {
        const beliefs = new Map();

        // Faction-based beliefs
        switch (template.faction) {
            case 'corporate':
                beliefs.set('corporations_rule_world', true);
                beliefs.set('profit_drives_progress', true);
                beliefs.set('individual_freedom_overrated', true);
                break;
            case 'underground':
                beliefs.set('resistance_necessary', true);
                beliefs.set('corporations_evil', true);
                beliefs.set('freedom_more_important_than_security', true);
                break;
            case 'hacker':
                beliefs.set('information_should_be_free', true);
                beliefs.set('technology_can_solve_problems', true);
                beliefs.set('privacy_is_right', true);
                break;
            case 'civilian':
                beliefs.set('survival_most_important', true);
                beliefs.set('change_too_dangerous', true);
                beliefs.set('family_comes_first', true);
                break;
        }

        // Personality-based beliefs
        switch (template.personality) {
            case 'idealistic':
                beliefs.set('good_will_prevail', true);
                beliefs.set('people_basically_good', true);
                break;
            case 'opportunistic':
                beliefs.set('everyone_looks_out_for_number_one', true);
                beliefs.set('trust_must_be_earned', true);
                break;
            case 'analytical':
                beliefs.set('data_drives_decisions', true);
                beliefs.set('emotions_cloud_judgment', true);
                break;
        }

        return beliefs;
    }

    // Initialize social connections for NPC
    initializeNPCSocialConnections(npcId) {
        const npc = this.npcs.get(npcId);
        if (!npc) return;

        // Connect to 2-5 other NPCs of similar faction or allied factions
        const potentialConnections = [];
        this.npcs.forEach((otherNpc, otherId) => {
            if (otherId !== npcId) {
                const alliances = this.socialNetwork.alliances.get(npc.faction) || new Set();
                if (otherNpc.faction === npc.faction || alliances.has(otherNpc.faction)) {
                    potentialConnections.push(otherId);
                }
            }
        });

        // Create random connections
        const connectionCount = Math.min(potentialConnections.length, Math.floor(Math.random() * 4) + 2);
        for (let i = 0; i < connectionCount; i++) {
            const randomIndex = Math.floor(Math.random() * potentialConnections.length);
            const connectionId = potentialConnections.splice(randomIndex, 1)[0];
            npc.socialConnections.add(connectionId);

            // Add reciprocal connection
            const otherNpc = this.npcs.get(connectionId);
            if (otherNpc) {
                otherNpc.socialConnections.add(npcId);
            }
        }

        // Initialize influence score
        this.socialNetwork.influence.set(npcId, npc.influence);
    }

    generateNPCName(type) {
        const nameParts = {
            merchant: {
                first: ['Alex', 'Jordan', 'Casey', 'Morgan', 'Riley'],
                last: ['Chen', 'Rodriguez', 'Kim', 'Thompson', 'Garcia']
            },
            bartender: {
                first: ['Sam', 'Charlie', 'Pat', 'Jamie', 'Taylor'],
                last: ['Murphy', 'O\'Connor', 'Johnson', 'Williams', 'Davis']
            },
            guard: {
                first: ['Sergeant', 'Officer', 'Corporal', 'Agent', 'Inspector'],
                last: ['Smith', 'Brown', 'Wilson', 'Anderson', 'Martinez']
            },
            hacker: {
                first: ['Zero', 'Ghost', 'Cipher', 'Nova', 'Shadow'],
                last: ['404', 'Byte', 'Code', 'Data', 'Net']
            },
            resistance_fighter: {
                first: ['Rebel', 'Freedom', 'Liberty', 'Justice', 'Hope'],
                last: ['Fighter', 'Warrior', 'Guardian', 'Defender', 'Protector']
            }
        };

        const parts = nameParts[type] || nameParts.merchant;
        const first = parts.first[Math.floor(Math.random() * parts.first.length)];
        const last = parts.last[Math.floor(Math.random() * parts.last.length)];

        return `${first} ${last}`;
    }

    generateRandomPosition() {
        return {
            x: Math.floor(Math.random() * 100),
            y: Math.floor(Math.random() * 100),
            location: this.generateLocationName()
        };
    }

    generateLocationName() {
        const prefixes = ['Neo', 'Cyber', 'Tech', 'Metro', 'Urban', 'Digital'];
        const suffixes = ['Plaza', 'District', 'Sector', 'Zone', 'Quarter', 'Block'];

        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];

        return `${prefix} ${suffix}`;
    }

    calculateInitialAttitude(faction) {
        const factionRep = this.factionReputations.get(faction) || 0;
        const factionData = this.factions[faction];

        if (factionRep >= factionData.reputationThresholds.honored) return 'loyal';
        if (factionRep >= factionData.reputationThresholds.friendly) return 'friendly';
        if (factionRep >= factionData.reputationThresholds.neutral) return 'neutral';
        if (factionRep >= factionData.reputationThresholds.unfriendly) return 'unfriendly';
        return 'hostile';
    }

    generateNPCInventory(type) {
        const inventoryTemplates = {
            merchant: ['common_goods', 'basic_tools', 'food_items'],
            bartender: ['drinks', 'snacks', 'information'],
            guard: ['weapons', 'armor', 'security_equipment'],
            hacker: ['tech_devices', 'data_crystals', 'software'],
            resistance_fighter: ['weapons', 'medical_supplies', 'explosives']
        };

        return inventoryTemplates[type] || ['misc_items'];
    }

    generateNPCSchedule() {
        // Generate a daily schedule for the NPC
        const activities = ['working', 'patrolling', 'socializing', 'resting', 'trading'];

        const schedule = {};
        for (let hour = 0; hour < 24; hour++) {
            schedule[hour] = activities[Math.floor(Math.random() * activities.length)];
        }

        return schedule;
    }

    generateNPCStats(type) {
        const baseStats = {
            health: 50 + Math.floor(Math.random() * 50),
            strength: 5 + Math.floor(Math.random() * 15),
            agility: 5 + Math.floor(Math.random() * 15),
            intelligence: 5 + Math.floor(Math.random() * 15),
            charisma: 5 + Math.floor(Math.random() * 15)
        };

        // Adjust stats based on NPC type
        switch (type) {
            case 'guard':
                baseStats.strength += 5;
                baseStats.health += 20;
                break;
            case 'hacker':
                baseStats.intelligence += 10;
                break;
            case 'merchant':
                baseStats.charisma += 8;
                break;
            case 'resistance_fighter':
                baseStats.agility += 5;
                baseStats.strength += 3;
                break;
        }

        return baseStats;
    }

    // Dialogue and interaction methods
    startConversation(npcId) {
        const npc = this.npcs.get(npcId);
        if (!npc) return null;

        const conversationId = `conv_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

        const conversation = {
            id: conversationId,
            npcId: npcId,
            startTime: Date.now(),
            history: [],
            currentTopic: null,
            options: this.generateInitialDialogueOptions(npc),
            status: 'active'
        };

        this.activeConversations.set(conversationId, conversation);

        // Add greeting to conversation history
        this.addDialogueLine(conversationId, npcId, this.getGreeting(npc));

        return conversation;
    }

    getGreeting(npc) {
        const attitude = npc.attitude;
        const greetings = this.dialogueTemplates.greeting[attitude] ||
                         this.dialogueTemplates.greeting.neutral;

        return greetings[Math.floor(Math.random() * greetings.length)];
    }

    generateInitialDialogueOptions(npc) {
        const options = [
            { id: 'greet', text: 'Hello', type: 'greeting' },
            { id: 'trade', text: 'Want to trade?', type: 'trading' },
            { id: 'info', text: 'Got any information?', type: 'information' }
        ];

        // Add faction-specific options
        if (npc.faction === 'underground' || npc.faction === 'resistance') {
            options.push({ id: 'join', text: 'Interested in joining the cause?', type: 'recruitment' });
        }

        if (npc.type === 'merchant') {
            options.push({ id: 'buy', text: 'Show me what you have for sale', type: 'shopping' });
        }

        return options;
    }

    selectDialogueOption(conversationId, optionId) {
        const conversation = this.activeConversations.get(conversationId);
        if (!conversation) return null;

        const npc = this.npcs.get(conversation.npcId);
        if (!npc) return null;

        const option = conversation.options.find(opt => opt.id === optionId);
        if (!option) return null;

        // Add player choice to history
        this.addDialogueLine(conversationId, 'player', option.text);

        // Generate NPC response
        const response = this.generateNPCResponse(npc, option);
        this.addDialogueLine(conversationId, conversation.npcId, response.text);

        // Update conversation state
        conversation.currentTopic = option.type;
        conversation.options = this.generateResponseOptions(npc, option.type);

        // Update NPC relationship and faction reputation
        this.updateRelationship(npc.id, response.sentiment);

        return {
            response: response.text,
            options: conversation.options,
            effects: response.effects || []
        };
    }

    generateNPCResponse(npc, option) {
        const responses = {
            greeting: {
                friendly: "Good to see you too! How can I help?",
                neutral: "What can I do for you?",
                hostile: "What do you want? Make it quick."
            },
            trading: {
                friendly: "I'd be happy to do business with you.",
                neutral: "Let's see what we can work out.",
                hostile: "I'm not sure I want to deal with you."
            },
            information: {
                friendly: "I might be able to help with that.",
                neutral: "Information comes at a price.",
                hostile: "I don't share information with your kind."
            }
        };

        const attitude = npc.attitude;
        const responseText = responses[option.type][attitude] ||
                           responses[option.type].neutral ||
                           "I don't know what to say to that.";

        return {
            text: responseText,
            sentiment: attitude === 'friendly' ? 5 : attitude === 'hostile' ? -5 : 0
        };
    }

    generateResponseOptions(npc, topic) {
        const options = [
            { id: 'continue', text: 'Tell me more', type: 'continue' },
            { id: 'goodbye', text: 'Goodbye', type: 'end' }
        ];

        switch (topic) {
            case 'trading':
                options.unshift(
                    { id: 'buy', text: 'I want to buy something', type: 'purchase' },
                    { id: 'sell', text: 'I want to sell something', type: 'sell' }
                );
                break;
            case 'information':
                options.unshift(
                    { id: 'ask_rumors', text: 'Any interesting rumors?', type: 'rumors' },
                    { id: 'ask_locations', text: 'Know any good locations?', type: 'locations' }
                );
                break;
        }

        return options;
    }

    addDialogueLine(conversationId, speakerId, text) {
        const conversation = this.activeConversations.get(conversationId);
        if (!conversation) return;

        conversation.history.push({
            speaker: speakerId,
            text: text,
            timestamp: Date.now()
        });
    }

    updateRelationship(npcId, sentimentChange) {
        const currentRelationship = this.relationships.get(npcId) || 0;
        const newRelationship = Math.max(-100, Math.min(100, currentRelationship + sentimentChange));

        this.relationships.set(npcId, newRelationship);

        // Update faction reputation if significant change
        const npc = this.npcs.get(npcId);
        if (npc && Math.abs(sentimentChange) >= 10) {
            const factionRep = this.factionReputations.get(npc.faction) || 0;
            this.factionReputations.set(npc.faction, factionRep + sentimentChange);
        }
    }

    endConversation(conversationId) {
        const conversation = this.activeConversations.get(conversationId);
        if (conversation) {
            conversation.status = 'ended';
            conversation.endTime = Date.now();

            // Store in NPC memory
            const npc = this.npcs.get(conversation.npcId);
            if (npc) {
                npc.memory.push({
                    type: 'conversation',
                    conversationId: conversationId,
                    summary: this.summarizeConversation(conversation),
                    timestamp: Date.now()
                });
            }
        }
    }

    summarizeConversation(conversation) {
        const playerLines = conversation.history.filter(line => line.speaker === 'player');
        const npcLines = conversation.history.filter(line => line.speaker === conversation.npcId);

        return {
            duration: conversation.endTime - conversation.startTime,
            playerContributions: playerLines.length,
            npcResponses: npcLines.length,
            topics: [conversation.currentTopic]
        };
    }

    // NPC behavior and AI
    updateNPCBehavior() {
        this.npcs.forEach((npc, npcId) => {
            this.updateNPCSchedule(npc);
            this.updateNPCAttitude(npc);
            this.checkForRandomEvents(npc);
        });
    }

    updateNPCSchedule(npc) {
        const currentHour = new Date().getHours();
        const currentActivity = npc.schedule[currentHour];

        // Update NPC behavior based on schedule
        switch (currentActivity) {
            case 'working':
                npc.availability = 0.8; // 80% chance to interact
                break;
            case 'patrolling':
                npc.aggression = 1.2; // More likely to be confrontational
                break;
            case 'socializing':
                npc.friendliness = 1.3; // More likely to be helpful
                break;
            case 'resting':
                npc.availability = 0.3; // 30% chance to interact
                break;
        }
    }

    updateNPCAttitude(npc) {
        const factionRep = this.factionReputations.get(npc.faction) || 0;
        const relationship = this.relationships.get(npc.id) || 0;

        // Update attitude based on faction reputation and personal relationship
        const combinedScore = factionRep + relationship;

        if (combinedScore >= 100) npc.attitude = 'loyal';
        else if (combinedScore >= 50) npc.attitude = 'friendly';
        else if (combinedScore >= 0) npc.attitude = 'neutral';
        else if (combinedScore >= -50) npc.attitude = 'unfriendly';
        else npc.attitude = 'hostile';
    }

    checkForRandomEvents(npc) {
        // Random events that can affect NPCs
        if (Math.random() < 0.001) { // 0.1% chance per update
            const events = [
                { type: 'mood_change', effect: () => this.changeNPCMood(npc) },
                { type: 'memory_recall', effect: () => this.recallMemory(npc) },
                { type: 'schedule_change', effect: () => this.changeSchedule(npc) }
            ];

            const event = events[Math.floor(Math.random() * events.length)];
            event.effect();
        }
    }

    changeNPCMood(npc) {
        const moods = ['happy', 'sad', 'angry', 'thoughtful', 'excited'];
        npc.currentMood = moods[Math.floor(Math.random() * moods.length)];

        // Mood affects dialogue
        if (npc.currentMood === 'happy') {
            npc.friendliness *= 1.2;
        } else if (npc.currentMood === 'angry') {
            npc.friendliness *= 0.8;
        }
    }

    recallMemory(npc) {
        if (npc.memory.length > 0) {
            const memory = npc.memory[Math.floor(Math.random() * npc.memory.length)];
            // Could trigger NPC to bring up past conversations
            console.log(`${npc.name} recalls: ${memory.summary}`);
        }
    }

    changeSchedule(npc) {
        // Occasionally change NPC behavior
        const hours = Object.keys(npc.schedule);
        const randomHour = hours[Math.floor(Math.random() * hours.length)];
        const activities = ['working', 'patrolling', 'socializing', 'resting', 'trading'];

        npc.schedule[randomHour] = activities[Math.floor(Math.random() * activities.length)];
    }

    // Faction system methods
    getFactionReputation(faction) {
        return this.factionReputations.get(faction) || 0;
    }

    modifyFactionReputation(faction, change) {
        const current = this.factionReputations.get(faction) || 0;
        const newRep = Math.max(-200, Math.min(200, current + change));
        this.factionReputations.set(faction, newRep);

        // Update all NPCs of this faction
        this.npcs.forEach(npc => {
            if (npc.faction === faction) {
                this.updateNPCAttitude(npc);
            }
        });

        return newRep;
    }

    getFactionBenefits(faction) {
        const reputation = this.getFactionReputation(faction);
        const factionData = this.factions[faction];

        const benefits = [];
        Object.keys(factionData.benefits).forEach(threshold => {
            if (reputation >= factionData.reputationThresholds[threshold]) {
                benefits.push(...factionData.benefits[threshold]);
            }
        });

        return benefits;
    }

    // Quest integration
    assignQuestToNPC(npcId, questId) {
        const npc = this.npcs.get(npcId);
        if (npc) {
            npc.quests.push(questId);
            console.log(`Assigned quest ${questId} to ${npc.name}`);
        }
    }

    getNPCQuests(npcId) {
        const npc = this.npcs.get(npcId);
        return npc ? npc.quests : [];
    }

    // Utility methods
    getNPCsByFaction(faction) {
        return Array.from(this.npcs.values()).filter(npc => npc.faction === faction);
    }

    getNPCsByType(type) {
        return Array.from(this.npcs.values()).filter(npc => npc.type === type);
    }

    getNearbyNPCs(position, radius = 10) {
        return Array.from(this.npcs.values()).filter(npc => {
            const distance = Math.sqrt(
                Math.pow(npc.position.x - position.x, 2) +
                Math.pow(npc.position.y - position.y, 2)
            );
            return distance <= radius;
        });
    }

    getNPCStats() {
        return {
            totalNPCs: this.npcs.size,
            factionDistribution: this.calculateFactionDistribution(),
            typeDistribution: this.calculateTypeDistribution(),
            averageRelationship: this.calculateAverageRelationship(),
            factionReputations: Object.fromEntries(this.factionReputations)
        };
    }

    calculateFactionDistribution() {
        const distribution = {};
        this.npcs.forEach(npc => {
            distribution[npc.faction] = (distribution[npc.faction] || 0) + 1;
        });
        return distribution;
    }

    calculateTypeDistribution() {
        const distribution = {};
        this.npcs.forEach(npc => {
            distribution[npc.type] = (distribution[npc.type] || 0) + 1;
        });
        return distribution;
    }

    calculateAverageRelationship() {
        if (this.relationships.size === 0) return 0;

        const total = Array.from(this.relationships.values()).reduce((sum, rel) => sum + rel, 0);
        return total / this.relationships.size;
    }

    // Save/Load functionality
    getSaveData() {
        return {
            npcs: Array.from(this.npcs.entries()),
            relationships: Array.from(this.relationships.entries()),
            factionReputations: Array.from(this.factionReputations.entries()),
            activeConversations: Array.from(this.activeConversations.entries()),
            dialogueTrees: Array.from(this.dialogueTrees.entries())
        };
    }

    loadSaveData(saveData) {
        if (!saveData) return;

        this.npcs = new Map(saveData.npcs || []);
        this.relationships = new Map(saveData.relationships || []);
        this.factionReputations = new Map(saveData.factionReputations || []);
        this.activeConversations = new Map(saveData.activeConversations || []);
        this.dialogueTrees = new Map(saveData.dialogueTrees || []);
    }

    update() {
        this.updateNPCBehavior();

        // Update advanced AI systems
        this.updateEmotionalStates();
        this.updateSocialNetwork();
        this.spreadRumors();
        this.processAIDecisions();
    }

    // Advanced AI conversation system
    startConversation(npcId, player) {
        const npc = this.npcs.get(npcId);
        if (!npc) return null;

        const conversationId = `conv_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const conversation = {
            id: conversationId,
            npcId: npcId,
            playerId: player.id,
            startTime: Date.now(),
            history: [],
            currentNode: 'greeting',
            context: {
                playerReputation: this.calculatePlayerReputation(player),
                npcMood: npc.mood,
                relationship: this.relationships.get(npcId) || 0,
                recentEvents: this.getRecentEventsForNPC(npcId)
            },
            availableOptions: this.generateConversationOptions(npc, 'greeting')
        };

        this.activeConversations.set(conversationId, conversation);
        this.updateEmotionalState(npcId, 'conversation_started');

        return conversation;
    }
}

export default NPCSystem;
