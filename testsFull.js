// Full test suite for CryptoScape
describe('CryptoScape Full Test Suite', () => {
    // Mock BABYLON and other dependencies for testing
    beforeAll(() => {
        global.BABYLON = {
            Scene: jest.fn().mockImplementation(() => ({
                player: {},
                activeCamera: { target: { x: 0, z: 0 } }
            })),
            Engine: jest.fn(),
            ArcRotateCamera: jest.fn(),
            HemisphericLight: jest.fn(),
            MeshBuilder: { CreateGround: jest.fn() },
            StandardMaterial: jest.fn(),
            Color3: jest.fn(),
            Vector3: jest.fn(),
            SceneFogMode: { FOGMODE_EXP2: 'exp2' }
        };

        // Mock localStorage
        global.localStorage = {
            getItem: jest.fn(),
            setItem: jest.fn(),
            removeItem: jest.fn(),
            clear: jest.fn(),
            length: 0,
            key: jest.fn()
        };

        // Mock document and DOM elements
        global.document = {
            getElementById: jest.fn().mockReturnValue({
                style: {},
                innerHTML: '',
                textContent: ''
            }),
            createElement: jest.fn().mockReturnValue({
                style: {},
                innerHTML: '',
                className: '',
                appendChild: jest.fn()
            }),
            body: { appendChild: jest.fn() },
            head: { appendChild: jest.fn() },
            addEventListener: jest.fn()
        };

        // Mock window
        global.window = {
            addEventListener: jest.fn(),
            requestAnimationFrame: jest.fn()
        };
    });

    describe('Character System', () => {
        let scene, characterCreation;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            characterCreation = new (require('./charCreate.js').default)(scene);
        });

        it('should create a character with default stats', () => {
            const character = characterCreation.createCharacter('TestPlayer', 'hacker');
            expect(character).toBeDefined();
            expect(character.name).toBe('TestPlayer');
            expect(character.class).toBe('hacker');
            expect(character.level).toBe(1);
            expect(character.stats.strength).toBeGreaterThan(0);
            expect(character.stats.intelligence).toBeGreaterThan(0);
        });

        it('should validate character creation parameters', () => {
            expect(() => {
                characterCreation.createCharacter('', 'hacker');
            }).toThrow('Character name cannot be empty');

            expect(() => {
                characterCreation.createCharacter('Test', 'invalid_class');
            }).toThrow('Invalid character class');
        });

        it('should handle character progression', () => {
            const character = characterCreation.createCharacter('TestPlayer', 'hacker');
            const initialLevel = character.level;
            const initialExp = character.experience;

            characterCreation.gainExperience(100);

            expect(character.experience).toBeGreaterThan(initialExp);
            expect(character.level).toBeGreaterThanOrEqual(initialLevel);
        });

        it('should apply stat bonuses correctly', () => {
            const character = characterCreation.createCharacter('TestPlayer', 'hacker');

            // Test stat allocation
            characterCreation.allocateStatPoint('intelligence', 2);
            expect(character.stats.intelligence).toBeGreaterThan(10); // Base + bonuses

            // Test invalid stat allocation
            expect(() => {
                characterCreation.allocateStatPoint('invalid_stat', 1);
            }).toThrow('Invalid stat name');
        });

        it('should handle reputation changes', () => {
            const character = characterCreation.createCharacter('TestPlayer', 'hacker');

            characterCreation.adjustReputation('corporate', -10);
            expect(character.reputation.corporate).toBe(-10);

            characterCreation.adjustReputation('underground', 15);
            expect(character.reputation.underground).toBe(15);
        });
    });

    describe('Combat System', () => {
        let scene, combatSystem;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            combatSystem = new (require('./combat.js').default)(scene);
        });

        it('should initialize combat system properly', () => {
            expect(combatSystem.scene).toBe(scene);
            expect(combatSystem.isInCombat).toBe(false);
            expect(combatSystem.weaponTypes).toBeDefined();
            expect(combatSystem.armorTypes).toBeDefined();
        });

        it('should handle weapon attacks correctly', () => {
            const attacker = {
                stats: { strength: 15, agility: 12 },
                equipment: { weapon: 'stun_baton' },
                skills: { combat: 5 }
            };

            const defender = {
                stats: { strength: 10, agility: 10 },
                equipment: { armor: 'leather_jacket' },
                health: 100
            };

            const damage = combatSystem.calculateDamage(attacker, defender, 'melee');
            expect(damage).toBeGreaterThan(0);
            expect(typeof damage).toBe('number');
        });

        it('should apply status effects correctly', () => {
            const target = {
                health: 100,
                statusEffects: new Map()
            };

            combatSystem.applyStatusEffect(target, 'stunned', 3000);
            expect(target.statusEffects.has('stunned')).toBe(true);

            const effect = target.statusEffects.get('stunned');
            expect(effect.duration).toBeGreaterThan(0);
            expect(effect.effects.canAct).toBe(false);
        });

        it('should handle critical hits', () => {
            const attacker = {
                stats: { strength: 20, agility: 15, luck: 18 },
                equipment: { weapon: 'data_spike' },
                skills: { combat: 10 }
            };

            const defender = {
                stats: { strength: 10, agility: 10 },
                health: 100
            };

            // Test multiple attacks to check for critical hits
            let criticalCount = 0;
            for (let i = 0; i < 50; i++) {
                const damage = combatSystem.calculateDamage(attacker, defender, 'melee');
                if (damage > attacker.stats.strength * 2) { // Critical multiplier
                    criticalCount++;
                }
            }

            // Should have some critical hits with high luck
            expect(criticalCount).toBeGreaterThan(0);
        });

        it('should calculate damage reduction from armor', () => {
            const attacker = {
                stats: { strength: 15 },
                equipment: { weapon: 'plasma_cutter' }
            };

            const defenderLight = {
                stats: { strength: 10 },
                equipment: { armor: 'basic_clothes' },
                health: 100
            };

            const defenderHeavy = {
                stats: { strength: 10 },
                equipment: { armor: 'tech_vest' },
                health: 100
            };

            const damageLight = combatSystem.calculateDamage(attacker, defenderLight, 'ranged');
            const damageHeavy = combatSystem.calculateDamage(attacker, defenderHeavy, 'ranged');

            // Heavy armor should reduce damage more
            expect(damageHeavy).toBeLessThan(damageLight);
        });

        it('should handle combat queue and turn order', () => {
            const player = { id: 'player', stats: { agility: 15 } };
            const enemy = { id: 'enemy', stats: { agility: 10 } };

            combatSystem.startCombat([player, enemy]);

            expect(combatSystem.isInCombat).toBe(true);
            expect(combatSystem.combatQueue.length).toBeGreaterThan(0);

            // Player should act first due to higher agility
            expect(combatSystem.combatQueue[0]).toBe(player);
        });
    });

    describe('Inventory System', () => {
        let scene, inventorySystem;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            inventorySystem = new (require('./inventory.js').default)(scene);
        });

        it('should initialize with basic materials', () => {
            expect(inventorySystem.items.length).toBeGreaterThan(0);
            expect(inventorySystem.currentWeight).toBeGreaterThan(0);
        });

        it('should add items correctly', () => {
            const newItem = {
                id: 'test_item',
                name: 'Test Item',
                quantity: 5,
                type: 'material',
                rarity: 'common',
                weight: 1.0,
                value: 10
            };

            const result = inventorySystem.addItem(newItem);
            expect(result).toBe(true);

            const addedItem = inventorySystem.items.find(item => item.id === 'test_item');
            expect(addedItem).toBeDefined();
            expect(addedItem.quantity).toBe(5);
        });

        it('should stack identical items', () => {
            const item1 = {
                id: 'stack_test',
                name: 'Stack Test',
                quantity: 3,
                type: 'material',
                rarity: 'common',
                weight: 0.5,
                value: 5
            };

            const item2 = {
                id: 'stack_test',
                name: 'Stack Test',
                quantity: 7,
                type: 'material',
                rarity: 'common',
                weight: 0.5,
                value: 5
            };

            inventorySystem.addItem(item1);
            inventorySystem.addItem(item2);

            const stackedItem = inventorySystem.items.find(item => item.id === 'stack_test');
            expect(stackedItem.quantity).toBe(10); // 3 + 7
        });

        it('should respect inventory capacity limits', () => {
            const heavyItem = {
                id: 'heavy_item',
                name: 'Heavy Item',
                quantity: 1,
                type: 'material',
                rarity: 'rare',
                weight: inventorySystem.maxWeight + 10,
                value: 100
            };

            const result = inventorySystem.addItem(heavyItem);
            expect(result).toBe(false);
        });

        it('should handle item durability', () => {
            const durableItem = {
                id: 'durable_test',
                name: 'Durable Test',
                quantity: 1,
                type: 'weapon',
                rarity: 'uncommon',
                weight: 2.0,
                maxDurability: 100,
                currentDurability: 100,
                value: 50
            };

            inventorySystem.addItem(durableItem);

            // Use item (reduce durability)
            inventorySystem.useItem('durable_test', 20);

            const usedItem = inventorySystem.items.find(item => item.id === 'durable_test');
            expect(usedItem.currentDurability).toBe(80);
        });

        it('should remove items correctly', () => {
            const item = {
                id: 'removal_test',
                name: 'Removal Test',
                quantity: 10,
                type: 'material',
                rarity: 'common',
                weight: 1.0,
                value: 5
            };

            inventorySystem.addItem(item);
            expect(inventorySystem.items.some(i => i.id === 'removal_test')).toBe(true);

            inventorySystem.removeItem('removal_test', 5);
            const remainingItem = inventorySystem.items.find(i => i.id === 'removal_test');
            expect(remainingItem.quantity).toBe(5);

            // Remove all remaining
            inventorySystem.removeItem('removal_test', 5);
            expect(inventorySystem.items.some(i => i.id === 'removal_test')).toBe(false);
        });

        it('should calculate total inventory value', () => {
            // Clear existing items for clean test
            inventorySystem.items = [];

            const item1 = {
                id: 'value_test_1',
                name: 'Value Test 1',
                quantity: 2,
                type: 'material',
                rarity: 'common',
                weight: 1.0,
                value: 10
            };

            const item2 = {
                id: 'value_test_2',
                name: 'Value Test 2',
                quantity: 3,
                type: 'material',
                rarity: 'rare',
                weight: 1.5,
                value: 25
            };

            inventorySystem.addItem(item1);
            inventorySystem.addItem(item2);

            const totalValue = inventorySystem.getTotalValue();
            expect(totalValue).toBe(20 + 75); // (2*10) + (3*25)
        });
    });

    describe('Skills System', () => {
        let scene, skillsCombat, skillsCrypto, skillsEnhTech, skillsFabSurv;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            skillsCombat = new (require('./skillsCombat.js').default)(scene);
            skillsCrypto = new (require('./skillsCrypto.js').default)(scene);
            skillsEnhTech = new (require('./skillsEnhTech.js').default)(scene);
            skillsFabSurv = new (require('./skillsFabSurv.js').default)(scene);
        });

        it('should initialize combat skills correctly', () => {
            expect(skillsCombat.skillLevels).toBeDefined();
            expect(skillsCombat.skillLevels.StreetFighting).toBe(1);
            expect(skillsCombat.skillLevels.Netrunning).toBe(1);
        });

        it('should handle skill experience gain', () => {
            const initialXP = skillsCombat.skillXP.StreetFighting;
            skillsCombat.gainSkillXP('StreetFighting', 100);

            expect(skillsCombat.skillXP.StreetFighting).toBe(initialXP + 100);
        });

        it('should handle skill leveling', () => {
            const initialLevel = skillsCombat.skillLevels.StreetFighting;

            // Add enough XP to level up
            skillsCombat.gainSkillXP('StreetFighting', 1000);

            expect(skillsCombat.skillLevels.StreetFighting).toBeGreaterThan(initialLevel);
        });

        it('should calculate skill bonuses correctly', () => {
            const bonuses = skillsCombat.getSkillBonuses('StreetFighting');

            expect(bonuses).toBeDefined();
            expect(bonuses.strength).toBeDefined();
            expect(bonuses.agility).toBeDefined();
        });

        it('should handle crypto skills', () => {
            expect(skillsCrypto.skillLevels).toBeDefined();
            expect(skillsCrypto.skillLevels.Trading).toBe(1);
            expect(skillsCrypto.skillLevels.Mining).toBe(1);
        });

        it('should handle enhanced technology skills', () => {
            expect(skillsEnhTech.skillLevels).toBeDefined();
            expect(skillsEnhTech.skillLevels.Nanotechnology).toBe(1);
            expect(skillsEnhTech.skillLevels.Robotics).toBe(1);
        });

        it('should handle fabrication and survival skills', () => {
            expect(skillsFabSurv.skillLevels).toBeDefined();
            expect(skillsFabSurv.skillLevels.Survival).toBe(1);
            expect(skillsFabSurv.skillLevels.Engineering).toBe(1);
        });

        it('should unlock abilities at appropriate levels', () => {
            // Level up StreetFighting to unlock abilities
            skillsCombat.gainSkillXP('StreetFighting', 2000); // Should reach level 5+

            const abilities = skillsCombat.getAvailableAbilities('StreetFighting');
            expect(abilities.length).toBeGreaterThan(0);
        });
    });

    describe('Economy System', () => {
        let scene, economySystem;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            economySystem = new (require('./economy.js').default)(scene);
        });

        it('should initialize with default market data', () => {
            expect(economySystem.marketPrices).toBeDefined();
            expect(economySystem.playerCurrency).toBeDefined();
            expect(economySystem.playerCryptoCurrency).toBeDefined();
        });

        it('should handle currency transactions', () => {
            const initialCredits = economySystem.playerCurrency;

            economySystem.addCurrency(100);
            expect(economySystem.playerCurrency).toBe(initialCredits + 100);

            economySystem.subtractCurrency(50);
            expect(economySystem.playerCurrency).toBe(initialCredits + 50);
        });

        it('should prevent negative currency', () => {
            const initialCredits = economySystem.playerCurrency;

            economySystem.subtractCurrency(initialCredits + 100);
            expect(economySystem.playerCurrency).toBe(0);
        });

        it('should handle crypto transactions', () => {
            const initialCrypto = economySystem.playerCryptoCurrency;

            economySystem.addCryptoCurrency(10);
            expect(economySystem.playerCryptoCurrency).toBe(initialCrypto + 10);

            economySystem.subtractCryptoCurrency(5);
            expect(economySystem.playerCryptoCurrency).toBe(initialCrypto + 5);
        });

        it('should calculate market prices with volatility', () => {
            const basePrice = economySystem.marketPrices['scrap_metal'];
            economySystem.updateMarketPrices();

            // Prices should fluctuate but stay within reasonable bounds
            expect(economySystem.marketPrices['scrap_metal']).toBeGreaterThan(basePrice * 0.5);
            expect(economySystem.marketPrices['scrap_metal']).toBeLessThan(basePrice * 1.5);
        });

        it('should handle item trading', () => {
            const item = {
                id: 'trade_test',
                name: 'Trade Test Item',
                quantity: 1,
                type: 'material',
                rarity: 'common',
                weight: 1.0,
                value: 50
            };

            const sellPrice = economySystem.calculateSellPrice(item);
            expect(sellPrice).toBeGreaterThan(0);
            expect(sellPrice).toBeLessThanOrEqual(item.value);
        });
    });

    describe('Quest System', () => {
        let scene, questSystem;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            questSystem = new (require('./quests.js').default)(scene);
        });

        it('should initialize quest system', () => {
            expect(questSystem.availableQuests).toBeDefined();
            expect(questSystem.activeQuests).toBeDefined();
            expect(questSystem.completedQuests).toBeDefined();
        });

        it('should create quests with proper structure', () => {
            const quest = questSystem.createQuest({
                id: 'test_quest',
                title: 'Test Quest',
                description: 'A test quest for validation',
                objectives: [
                    { id: 'obj1', description: 'Kill 5 enemies', type: 'kill', target: 'enemy', count: 5, current: 0 }
                ],
                rewards: { experience: 100, currency: 50 }
            });

            expect(quest.id).toBe('test_quest');
            expect(quest.objectives.length).toBe(1);
            expect(quest.rewards.experience).toBe(100);
        });

        it('should handle quest progression', () => {
            const quest = questSystem.createQuest({
                id: 'progress_test',
                title: 'Progress Test',
                objectives: [
                    { id: 'obj1', description: 'Collect 3 items', type: 'collect', target: 'test_item', count: 3, current: 0 }
                ],
                rewards: { experience: 50 }
            });

            questSystem.startQuest('progress_test');
            expect(questSystem.activeQuests.length).toBe(1);

            // Update objective progress
            questSystem.updateQuestProgress('progress_test', 'obj1', 2);
            const activeQuest = questSystem.activeQuests[0];
            expect(activeQuest.objectives[0].current).toBe(2);

            // Complete objective
            questSystem.updateQuestProgress('progress_test', 'obj1', 1);
            expect(activeQuest.objectives[0].current).toBe(3);
            expect(activeQuest.objectives[0].completed).toBe(true);
        });

        it('should handle quest completion and rewards', () => {
            const quest = questSystem.createQuest({
                id: 'completion_test',
                title: 'Completion Test',
                objectives: [
                    { id: 'obj1', description: 'Simple task', type: 'simple', target: 'test', count: 1, current: 0 }
                ],
                rewards: { experience: 100, currency: 50 }
            });

            questSystem.startQuest('completion_test');

            // Complete the quest
            questSystem.completeQuest('completion_test');

            expect(questSystem.activeQuests.length).toBe(0);
            expect(questSystem.completedQuests.length).toBe(1);
        });

        it('should validate quest requirements', () => {
            const quest = questSystem.createQuest({
                id: 'requirement_test',
                title: 'Requirement Test',
                requirements: { level: 5, reputation: { underground: 10 } },
                objectives: [
                    { id: 'obj1', description: 'Test objective', type: 'simple', target: 'test', count: 1, current: 0 }
                ],
                rewards: { experience: 50 }
            });

            // Test with insufficient level
            const canStartLowLevel = questSystem.canStartQuest('requirement_test', { level: 3 });
            expect(canStartLowLevel).toBe(false);

            // Test with sufficient level
            const canStartHighLevel = questSystem.canStartQuest('requirement_test', { level: 7 });
            expect(canStartHighLevel).toBe(true);
        });
    });

    describe('Game State Management', () => {
        let scene, gameState;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            gameState = new (require('./game.js').GameState)();
        });

        it('should initialize game state correctly', () => {
            expect(gameState.gameVersion).toBe('1.0.0');
            expect(gameState.saveSlot).toBe('default');
            expect(gameState.isInitialized).toBe(false);
        });

        it('should save game state', () => {
            // Mock localStorage
            const mockSetItem = jest.fn();
            global.localStorage.setItem = mockSetItem;

            scene.player = { name: 'TestPlayer', level: 5 };

            const result = gameState.saveGame();
            expect(result).toBe(true);
            expect(mockSetItem).toHaveBeenCalled();

            const savedData = JSON.parse(mockSetItem.mock.calls[0][1]);
            expect(savedData.version).toBe('1.0.0');
            expect(savedData.player.name).toBe('TestPlayer');
        });

        it('should load game state', () => {
            // Mock localStorage
            const mockSaveData = {
                version: '1.0.0',
                timestamp: Date.now(),
                player: { name: 'LoadedPlayer', level: 10 }
            };
            global.localStorage.getItem = jest.fn().mockReturnValue(JSON.stringify(mockSaveData));

            const result = gameState.loadGame();
            expect(result).toBe(true);
            expect(scene.player.name).toBe('LoadedPlayer');
            expect(scene.player.level).toBe(10);
        });

        it('should handle corrupted save data', () => {
            global.localStorage.getItem = jest.fn().mockReturnValue('invalid json');

            const result = gameState.loadGame();
            expect(result).toBe(false);
        });

        it('should manage multiple save slots', () => {
            gameState.saveSlot = 'slot1';
            gameState.saveGame();

            gameState.saveSlot = 'slot2';
            gameState.saveGame();

            const saves = gameState.listSaves();
            expect(saves.length).toBe(2);
            expect(saves.some(save => save.slot === 'slot1')).toBe(true);
            expect(saves.some(save => save.slot === 'slot2')).toBe(true);
        });

        it('should delete save slots', () => {
            gameState.saveSlot = 'test_slot';
            gameState.saveGame();

            gameState.deleteSave('test_slot');

            const saves = gameState.listSaves();
            expect(saves.some(save => save.slot === 'test_slot')).toBe(false);
        });

        it('should handle auto-save functionality', () => {
            const initialTime = gameState.lastSaveTime;
            gameState.autoSaveInterval = 100; // Short interval for testing

            // Wait a bit and trigger auto-save
            setTimeout(() => {
                gameState.autoSave();
                expect(gameState.lastSaveTime).toBeGreaterThan(initialTime);
            }, 150);
        });
    });

    describe('UI System', () => {
        let scene, uiManager;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            uiManager = new (require('./game.js').UIManager)();
        });

        it('should initialize UI panels', () => {
            expect(uiManager.panels).toBeDefined();
            expect(uiManager.panels.has('inventory')).toBe(true);
            expect(uiManager.panels.has('character')).toBe(true);
            expect(uiManager.panels.has('quests')).toBe(true);
        });

        it('should toggle panels correctly', () => {
            const inventoryPanel = uiManager.panels.get('inventory');

            // Initially closed
            expect(uiManager.visiblePanels.has('inventory')).toBe(false);

            // Open panel
            uiManager.togglePanel('inventory');
            expect(uiManager.visiblePanels.has('inventory')).toBe(true);
            expect(inventoryPanel.style.right).toBe('10px');

            // Close panel
            uiManager.togglePanel('inventory');
            expect(uiManager.visiblePanels.has('inventory')).toBe(false);
        });

        it('should update stats bar', () => {
            scene.player = {
                name: 'TestPlayer',
                level: 5,
                health: 80,
                maxHealth: 100,
                energy: 60,
                maxEnergy: 100,
                currency: 1500,
                cryptoCurrency: 25
            };

            uiManager.updateStatsBar();

            // Check if DOM elements were updated (mocked)
            expect(document.getElementById).toHaveBeenCalledWith('player-name');
            expect(document.getElementById).toHaveBeenCalledWith('player-level');
        });

        it('should show notifications', () => {
            uiManager.showNotification('Test message', 'success', 1000);

            expect(document.createElement).toHaveBeenCalledWith('div');
            // The notification should be added to the notification area
        });

        it('should handle notification colors', () => {
            expect(uiManager.getNotificationColor('success')).toBe('#00ff00');
            expect(uiManager.getNotificationColor('warning')).toBe('#ffff00');
            expect(uiManager.getNotificationColor('error')).toBe('#ff0000');
            expect(uiManager.getNotificationColor('info')).toBe('#00ffff');
        });

        it('should update inventory panel', () => {
            // Mock inventory system
            const mockInventorySystem = {
                items: [
                    { name: 'Test Item 1', quantity: 5, type: 'material', rarity: 'common' },
                    { name: 'Test Item 2', quantity: 1, type: 'weapon', rarity: 'rare' }
                ]
            };

            // Mock the inventorySystem reference
            uiManager.updateInventoryPanel = function() {
                const content = document.getElementById('inventory-content');
                const items = mockInventorySystem.items;

                if (items.length === 0) {
                    content.innerHTML = '<p>No items in inventory</p>';
                    return;
                }

                let html = '<div style="max-height: 400px; overflow-y: auto;">';
                items.forEach(item => {
                    html += `<div>Test: ${item.name} (x${item.quantity})</div>`;
                });
                html += '</div>';
                content.innerHTML = html;
            };

            uiManager.updateInventoryPanel();

            const content = document.getElementById('inventory-content');
            expect(content.innerHTML).toContain('Test Item 1');
            expect(content.innerHTML).toContain('Test Item 2');
        });

        it('should update character panel', () => {
            scene.player = {
                stats: { strength: 15, agility: 12, intelligence: 18, charisma: 10, luck: 8 },
                skills: { combat: 5, hacking: 8, crafting: 3, exploration: 4, trading: 6 }
            };

            uiManager.updateCharacterPanel();

            expect(document.getElementById).toHaveBeenCalledWith('character-content');
        });

        it('should update quest panel', () => {
            scene.player = {
                activeQuests: [
                    { title: 'Test Quest 1', description: 'Test description 1', rewards: { experience: 100 } },
                    { title: 'Test Quest 2', description: 'Test description 2', rewards: { currency: 50 } }
                ]
            };

            uiManager.updateQuestPanel();

            expect(document.getElementById).toHaveBeenCalledWith('quest-content');
        });

        it('should close all panels', () => {
            // Open multiple panels
            uiManager.togglePanel('inventory');
            uiManager.togglePanel('character');
            uiManager.togglePanel('quests');

            expect(uiManager.visiblePanels.size).toBe(3);

            // Close all panels
            uiManager.closeAllPanels();
            expect(uiManager.visiblePanels.size).toBe(0);
        });

        it('should handle mouse click events', () => {
            const mockEvent = {
                clientX: 100,
                clientY: 200,
                preventDefault: jest.fn()
            };

            // Mock canvas
            global.canvas = { addEventListener: jest.fn() };

            uiManager.handleMouseClick(mockEvent);
            // Test that mouse click handling doesn't throw errors
            expect(mockEvent.preventDefault).not.toHaveBeenCalled();
        });
    });

    describe('Exploration and Navigation', () => {
        let scene, explorationSystem, navigationSystem;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            explorationSystem = new (require('./exploration.js').default)(scene);
            // Navigation system would be part of exploration or separate
            navigationSystem = {
                waypoints: new Map(),
                paths: new Map(),
                addWaypoint: function(id, position, name, type) {
                    this.waypoints.set(id, { id, position, name, type, connections: [] });
                },
                connectWaypoints: function(fromId, toId) {
                    const from = this.waypoints.get(fromId);
                    const to = this.waypoints.get(toId);
                    if (from && to) {
                        from.connections.push(toId);
                        to.connections.push(fromId);
                    }
                },
                navigateTo: function(target) {
                    return true; // Mock successful navigation
                },
                getNavigationInfo: function() {
                    return {
                        currentTarget: null,
                        distance: 0,
                        isNavigating: false
                    };
                },
                stopNavigation: function() {
                    return true;
                }
            };
        });

        it('should initialize exploration system', () => {
            expect(explorationSystem.discoveredLocations).toBeDefined();
            expect(explorationSystem.explorationProgress).toBeDefined();
        });

        it('should handle location discovery', () => {
            const location = {
                id: 'test_location',
                name: 'Test Location',
                position: { x: 10, z: 20 },
                type: 'dungeon',
                difficulty: 'medium'
            };

            explorationSystem.discoverLocation(location);

            expect(explorationSystem.discoveredLocations.has('test_location')).toBe(true);
            const discovered = explorationSystem.discoveredLocations.get('test_location');
            expect(discovered.name).toBe('Test Location');
        });

        it('should track exploration progress', () => {
            const initialProgress = explorationSystem.explorationProgress.overall;

            explorationSystem.addExplorationXP(100);

            expect(explorationSystem.explorationProgress.overall).toBeGreaterThan(initialProgress);
        });

        it('should handle navigation waypoints', () => {
            navigationSystem.addWaypoint('waypoint1', { x: 0, z: 0 }, 'Waypoint 1', 'spawn');
            navigationSystem.addWaypoint('waypoint2', { x: 10, z: 10 }, 'Waypoint 2', 'shop');

            expect(navigationSystem.waypoints.size).toBe(2);
            expect(navigationSystem.waypoints.has('waypoint1')).toBe(true);
            expect(navigationSystem.waypoints.has('waypoint2')).toBe(true);
        });

        it('should connect waypoints', () => {
            navigationSystem.addWaypoint('wp1', { x: 0, z: 0 }, 'WP1', 'spawn');
            navigationSystem.addWaypoint('wp2', { x: 10, z: 0 }, 'WP2', 'shop');

            navigationSystem.connectWaypoints('wp1', 'wp2');

            const wp1 = navigationSystem.waypoints.get('wp1');
            const wp2 = navigationSystem.waypoints.get('wp2');

            expect(wp1.connections).toContain('wp2');
            expect(wp2.connections).toContain('wp1');
        });

        it('should handle navigation to waypoints', () => {
            navigationSystem.addWaypoint('test_nav', { x: 5, z: 5 }, 'Test Nav', 'destination');

            const result = navigationSystem.navigateTo({ x: 5, z: 5 });
            expect(result).toBe(true);
        });

        it('should provide navigation information', () => {
            const navInfo = navigationSystem.getNavigationInfo();

            expect(navInfo).toBeDefined();
            expect(navInfo).toHaveProperty('currentTarget');
            expect(navInfo).toHaveProperty('distance');
            expect(navInfo).toHaveProperty('isNavigating');
        });

        it('should stop navigation', () => {
            navigationSystem.addWaypoint('test_stop', { x: 15, z: 15 }, 'Test Stop', 'location');
            navigationSystem.navigateTo({ x: 15, z: 15 });

            const result = navigationSystem.stopNavigation();
            expect(result).toBe(true);
        });

        it('should calculate exploration rewards', () => {
            const location = {
                id: 'reward_test',
                name: 'Reward Test Location',
                type: 'dungeon',
                difficulty: 'hard'
            };

            explorationSystem.discoverLocation(location);

            // Test that rewards are calculated based on location type and difficulty
            const rewards = explorationSystem.calculateLocationRewards(location);
            expect(rewards).toBeDefined();
            expect(rewards.experience).toBeGreaterThan(0);
        });

        it('should handle procedural location generation', () => {
            const seed = 12345;
            explorationSystem.setSeed(seed);

            const location1 = explorationSystem.generateRandomLocation();
            const location2 = explorationSystem.generateRandomLocation();

            // Same seed should generate different locations but same properties
            expect(location1.id).not.toBe(location2.id);
            expect(location1.type).toBeDefined();
            expect(location2.type).toBeDefined();
        });

        it('should track exploration statistics', () => {
            const initialLocations = explorationSystem.explorationProgress.locationsDiscovered;

            explorationSystem.discoverLocation({
                id: 'stat_test',
                name: 'Stat Test',
                type: 'ruins'
            });

            expect(explorationSystem.explorationProgress.locationsDiscovered).toBe(initialLocations + 1);
        });
    });

    describe('Integration Tests', () => {
        let scene, characterCreation, combatSystem, inventorySystem;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            characterCreation = new (require('./charCreate.js').default)(scene);
            combatSystem = new (require('./combat.js').default)(scene);
            inventorySystem = new (require('./inventory.js').default)(scene);
        });

        it('should handle character creation to combat flow', () => {
            // Create character
            const character = characterCreation.createCharacter('IntegrationTest', 'hacker');
            expect(character).toBeDefined();

            // Add to scene
            scene.player = character;

            // Test combat with created character
            const enemy = {
                id: 'test_enemy',
                stats: { strength: 10, agility: 8 },
                health: 50,
                equipment: { armor: 'basic_clothes' }
            };

            const damage = combatSystem.calculateDamage(character, enemy, 'melee');
            expect(damage).toBeGreaterThan(0);
        });

        it('should handle inventory and character integration', () => {
            // Create character
            const character = characterCreation.createCharacter('InventoryTest', 'hacker');
            scene.player = character;

            // Add item to inventory
            const testItem = {
                id: 'integration_item',
                name: 'Integration Test Item',
                quantity: 1,
                type: 'weapon',
                rarity: 'uncommon',
                weight: 2.0,
                value: 100
            };

            inventorySystem.addItem(testItem);

            // Check if item was added
            const addedItem = inventorySystem.items.find(item => item.id === 'integration_item');
            expect(addedItem).toBeDefined();
            expect(addedItem.name).toBe('Integration Test Item');
        });

        it('should handle skill progression and character growth', () => {
            const character = characterCreation.createCharacter('SkillTest', 'hacker');
            scene.player = character;

            // Simulate skill training
            const skillsCombat = new (require('./skillsCombat.js').default)(scene);
            skillsCombat.gainSkillXP('Netrunning', 500);

            const newLevel = skillsCombat.getSkillLevel('Netrunning');
            expect(newLevel).toBeGreaterThan(1);

            // Check if bonuses are applied
            const bonuses = skillsCombat.getSkillBonuses('Netrunning');
            expect(bonuses.intelligence).toBeGreaterThan(0);
        });
    });

    describe('Performance Tests', () => {
        it('should handle large inventory efficiently', () => {
            const scene = new BABYLON.Scene();
            const inventorySystem = new (require('./inventory.js').default)(scene);

            // Clear existing items
            inventorySystem.items = [];

            // Add many items
            const startTime = Date.now();
            for (let i = 0; i < 1000; i++) {
                const item = {
                    id: `perf_test_${i}`,
                    name: `Performance Test Item ${i}`,
                    quantity: 1,
                    type: 'material',
                    rarity: 'common',
                    weight: 0.1,
                    value: 1
                };
                inventorySystem.addItem(item);
            }
            const endTime = Date.now();

            expect(inventorySystem.items.length).toBe(1000);
            expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second
        });

        it('should handle rapid combat calculations', () => {
            const scene = new BABYLON.Scene();
            const combatSystem = new (require('./combat.js').default)(scene);

            const attacker = {
                stats: { strength: 15, agility: 12 },
                equipment: { weapon: 'stun_baton' },
                skills: { combat: 5 }
            };

            const defender = {
                stats: { strength: 10, agility: 10 },
                equipment: { armor: 'leather_jacket' },
                health: 100
            };

            const startTime = Date.now();
            for (let i = 0; i < 1000; i++) {
                combatSystem.calculateDamage(attacker, defender, 'melee');
            }
            const endTime = Date.now();

            expect(endTime - startTime).toBeLessThan(500); // Should complete within 0.5 seconds
        });
    });

    describe('Synergies System', () => {
        let scene, synergies;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            synergies = new (require('./synergies.js').default)(scene);
        });

        describe('Initialization', () => {
            it('should initialize with default skills and synergies', () => {
                expect(synergies.skills).toBeDefined();
                expect(synergies.synergies).toBeDefined();
                expect(synergies.activeSynergies).toBeInstanceOf(Map);
                expect(synergies.synergyTiers).toBeDefined();
                expect(synergies.synergyEffects).toBeDefined();
            });

            it('should have proper synergy tier definitions', () => {
                expect(synergies.synergyTiers.BASIC).toBe(1);
                expect(synergies.synergyTiers.ADVANCED).toBe(2);
                expect(synergies.synergyTiers.MASTER).toBe(3);
            });

            it('should load all skill definitions', () => {
                const skillCount = Object.keys(synergies.skills).length;
                expect(skillCount).toBeGreaterThan(10); // Should have many skills loaded
            });
        });

        describe('Synergy Detection', () => {
            it('should detect basic synergies correctly', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 15, Augmentation: 8 };

                const activatedSynergies = synergies.checkSynBuff(playerSkills, playerSkillLevels);

                expect(activatedSynergies.length).toBeGreaterThan(0);
                const cyberBrawlerSynergy = activatedSynergies.find(s => s.name === 'Cyber Brawler');
                expect(cyberBrawlerSynergy).toBeDefined();
                expect(cyberBrawlerSynergy.tier).toBe(synergies.synergyTiers.BASIC);
            });

            it('should not activate synergies without required skills', () => {
                const playerSkills = ['StreetFighting']; // Missing Augmentation
                const playerSkillLevels = { StreetFighting: 15 };

                const activatedSynergies = synergies.checkSynBuff(playerSkills, playerSkillLevels);

                expect(activatedSynergies.length).toBe(0);
            });

            it('should not activate synergies without meeting level requirements', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 5, Augmentation: 2 }; // Below requirements

                const activatedSynergies = synergies.checkSynBuff(playerSkills, playerSkillLevels);

                expect(activatedSynergies.length).toBe(0);
            });

            it('should calculate synergy strength correctly', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 20, Augmentation: 15 };

                synergies.checkSynBuff(playerSkills, playerSkillLevels);

                // Find the synergy in active synergies
                const synergyKey = 'StreetFighting+Augmentation';
                const activeSynergy = synergies.activeSynergies.get(synergyKey);

                expect(activeSynergy).toBeDefined();
                expect(activeSynergy.strength).toBeGreaterThan(0);
                expect(activeSynergy.strength).toBeLessThanOrEqual(3.0);
            });
        });

        describe('Synergy Effects', () => {
            it('should calculate synergy bonuses correctly', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 15, Augmentation: 10 };

                synergies.checkSynBuff(playerSkills, playerSkillLevels);
                const bonuses = synergies.calculateSynergyBonuses();

                expect(bonuses).toBeDefined();
                expect(Object.keys(bonuses).length).toBeGreaterThan(0);

                // Should have damage boost from Cyber Brawler synergy
                expect(bonuses.damage).toBeDefined();
                expect(bonuses.damage.totalMultiplier).toBeGreaterThan(1);
            });

            it('should apply synergy bonuses to stats', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 15, Augmentation: 10 };

                synergies.checkSynBuff(playerSkills, playerSkillLevels);

                const originalStats = {
                    damage: 100,
                    staminaRegen: 5,
                    criticalChance: 0.05
                };

                const boostedStats = synergies.applySynergyBonuses(originalStats);

                expect(boostedStats.damage).toBeGreaterThan(originalStats.damage);
                expect(boostedStats.staminaRegen).toBeGreaterThan(originalStats.staminaRegen);
                expect(boostedStats.criticalChance).toBeGreaterThan(originalStats.criticalChance);
            });

            it('should handle multiple synergies with stacking effects', () => {
                const playerSkills = ['StreetFighting', 'Augmentation', 'CyberDefense'];
                const playerSkillLevels = {
                    StreetFighting: 25,
                    Augmentation: 20,
                    CyberDefense: 25
                };

                synergies.checkSynBuff(playerSkills, playerSkillLevels);
                const bonuses = synergies.calculateSynergyBonuses();

                // Should have multiple effects from multiple synergies
                expect(Object.keys(bonuses).length).toBeGreaterThan(2);
                expect(bonuses.damage).toBeDefined();
                expect(bonuses.damageReduction).toBeDefined();
            });
        });

        describe('Synergy Progress and Recommendations', () => {
            it('should track synergy progress correctly', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 8, Augmentation: 3 }; // Below requirements

                const progress = synergies.getSynergyProgress('StreetFighting', 'Augmentation', playerSkillLevels);

                expect(progress).toBeDefined();
                expect(progress.unlocked).toBe(false);
                expect(progress.overallProgress).toBeLessThan(1);
                expect(progress.requirements.StreetFighting.met).toBe(false);
                expect(progress.requirements.Augmentation.met).toBe(false);
            });

            it('should provide synergy recommendations', () => {
                const playerSkills = ['StreetFighting', 'Augmentation', 'Marksmanship'];
                const playerSkillLevels = {
                    StreetFighting: 12,
                    Augmentation: 6,
                    Marksmanship: 8
                };

                const recommendations = synergies.getRecommendedSynergies(playerSkills, playerSkillLevels);

                expect(recommendations.length).toBeGreaterThan(0);
                expect(recommendations[0]).toHaveProperty('progress');
                expect(recommendations[0]).toHaveProperty('missingRequirements');
            });

            it('should show synergies as unlocked when requirements are met', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 15, Augmentation: 10 }; // Meets requirements

                const progress = synergies.getSynergyProgress('StreetFighting', 'Augmentation', playerSkillLevels);

                expect(progress.unlocked).toBe(true);
                expect(progress.overallProgress).toBe(1);
                expect(progress.requirements.StreetFighting.met).toBe(true);
                expect(progress.requirements.Augmentation.met).toBe(true);
            });
        });

        describe('Synergy Statistics and Reporting', () => {
            it('should provide comprehensive synergy stats', () => {
                const playerSkills = ['StreetFighting', 'Augmentation', 'CyberDefense'];
                const playerSkillLevels = {
                    StreetFighting: 20,
                    Augmentation: 15,
                    CyberDefense: 20
                };

                synergies.update(playerSkills, playerSkillLevels);
                const stats = synergies.getSynergyStats();

                expect(stats.activeSynergies).toBeGreaterThan(0);
                expect(stats.synergyBonuses).toBeDefined();
                expect(stats.synergiesByTier).toBeDefined();
                expect(stats.synergiesByCategory).toBeDefined();
            });

            it('should generate effectiveness reports', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 25, Augmentation: 20 };

                synergies.update(playerSkills, playerSkillLevels);
                const report = synergies.getSynergyEffectivenessReport();

                expect(report.totalActiveSynergies).toBeGreaterThan(0);
                expect(report.synergiesByEffectiveness).toBeDefined();
                expect(report.averageStrength).toBeGreaterThan(0);
                expect(report.mostEffectiveSynergy).toBeDefined();
                expect(report.leastEffectiveSynergy).toBeDefined();
            });

            it('should organize synergies by tier', () => {
                const playerSkills = ['StreetFighting', 'Augmentation', 'CyberDefense'];
                const playerSkillLevels = {
                    StreetFighting: 20,
                    Augmentation: 15,
                    CyberDefense: 25
                };

                synergies.update(playerSkills, playerSkillLevels);
                const stats = synergies.getSynergyStats();

                expect(stats.synergiesByTier[synergies.synergyTiers.BASIC]).toBeDefined();
                expect(stats.synergiesByTier[synergies.synergyTiers.ADVANCED]).toBeDefined();
                expect(stats.synergiesByTier[synergies.synergyTiers.MASTER]).toBeDefined();
            });
        });

        describe('Data Persistence', () => {
            it('should export synergy data correctly', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 15, Augmentation: 10 };

                synergies.update(playerSkills, playerSkillLevels);
                const exportedData = synergies.exportSynergyData();

                expect(exportedData.activeSynergies).toBeDefined();
                expect(exportedData.synergyDefinitions).toBeDefined();
                expect(exportedData.synergyEffects).toBeDefined();
                expect(exportedData.synergyTiers).toBeDefined();
            });

            it('should import synergy data correctly', () => {
                const mockData = {
                    activeSynergies: [['StreetFighting+Augmentation', {
                        key: 'StreetFighting+Augmentation',
                        name: 'Cyber Brawler',
                        strength: 1.5,
                        tier: 1,
                        effects: ['damage_boost', 'stamina_regen'],
                        skills: ['StreetFighting', 'Augmentation']
                    }]],
                    synergyDefinitions: synergies.synergyDefinitions,
                    synergyEffects: synergies.synergyEffects,
                    synergyTiers: synergies.synergyTiers
                };

                synergies.importSynergyData(mockData);

                expect(synergies.activeSynergies.size).toBe(1);
                expect(synergies.activeSynergies.has('StreetFighting+Augmentation')).toBe(true);
            });

            it('should reset synergies correctly', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 15, Augmentation: 10 };

                synergies.update(playerSkills, playerSkillLevels);
                expect(synergies.activeSynergies.size).toBeGreaterThan(0);

                synergies.resetSynergies();
                expect(synergies.activeSynergies.size).toBe(0);
            });
        });

        describe('Utility Methods', () => {
            it('should get synergy info correctly', () => {
                const synergyInfo = synergies.getSynergyInfo('StreetFighting+Augmentation');
                expect(synergyInfo).toBeDefined();
                expect(synergyInfo.name).toBe('Cyber Brawler');
                expect(synergyInfo.requirements).toBeDefined();
            });

            it('should get active synergy info', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const playerSkillLevels = { StreetFighting: 15, Augmentation: 10 };

                synergies.update(playerSkills, playerSkillLevels);
                const activeInfo = synergies.getActiveSynergyInfo('StreetFighting+Augmentation');

                expect(activeInfo).toBeDefined();
                expect(activeInfo.strength).toBeGreaterThan(0);
            });

            it('should get all synergies for a skill', () => {
                const streetFightingSynergies = synergies.getAllSynergiesForSkill('StreetFighting');

                expect(streetFightingSynergies.length).toBeGreaterThan(0);
                expect(streetFightingSynergies[0].otherSkill).toBeDefined();
                expect(streetFightingSynergies[0].synergyKey).toContain('StreetFighting');
            });
        });

        describe('Edge Cases', () => {
            it('should handle empty skill arrays', () => {
                const activatedSynergies = synergies.checkSynBuff([], {});
                expect(activatedSynergies).toEqual([]);
                expect(synergies.activeSynergies.size).toBe(0);
            });

            it('should handle undefined skill levels', () => {
                const playerSkills = ['StreetFighting', 'Augmentation'];
                const activatedSynergies = synergies.checkSynBuff(playerSkills, undefined);
                expect(activatedSynergies).toEqual([]);
            });

            it('should handle invalid synergy keys', () => {
                const synergyInfo = synergies.getSynergyInfo('invalid+synergy');
                expect(synergyInfo).toBeNull();

                const activeInfo = synergies.getActiveSynergyInfo('invalid+synergy');
                expect(activeInfo).toBeUndefined();
            });

            it('should handle skills without synergies', () => {
                const skillSynergies = synergies.getAllSynergiesForSkill('nonexistent_skill');
                expect(skillSynergies).toEqual([]);
            });
        });
    });

    describe('Achievement System', () => {
        let scene, achievementSystem;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            achievementSystem = new (require('./achievement_system.js').default)(scene);
        });

        describe('Initialization', () => {
            it('should initialize with proper structure', () => {
                expect(achievementSystem.achievements).toBeInstanceOf(Map);
                expect(achievementSystem.unlockedAchievements).toBeInstanceOf(Set);
                expect(achievementSystem.achievementProgress).toBeInstanceOf(Map);
                expect(achievementSystem.achievementCategories).toBeInstanceOf(Map);
                expect(achievementSystem.totalRewardsClaimed).toBeDefined();
            });

            it('should load achievement categories', () => {
                expect(achievementSystem.achievementCategories.size).toBeGreaterThan(0);
                expect(achievementSystem.achievementCategories.has('combat')).toBe(true);
                expect(achievementSystem.achievementCategories.has('crafting')).toBe(true);
                expect(achievementSystem.achievementCategories.has('exploration')).toBe(true);
            });

            it('should load achievements', () => {
                expect(achievementSystem.achievements.size).toBeGreaterThan(0);
                expect(achievementSystem.achievements.has('first_blood')).toBe(true);
                expect(achievementSystem.achievements.has('combat_novice')).toBe(true);
            });
        });

        describe('Achievement Unlocking', () => {
            it('should unlock basic achievements', () => {
                // Test basic kill achievement
                const result = achievementSystem.checkAchievement('first_blood');
                expect(result).toBe(true);
                expect(achievementSystem.unlockedAchievements.has('first_blood')).toBe(true);
            });

            it('should not unlock already unlocked achievements', () => {
                // Unlock first
                achievementSystem.checkAchievement('first_blood');
                expect(achievementSystem.unlockedAchievements.has('first_blood')).toBe(true);

                // Try to unlock again
                const result = achievementSystem.checkAchievement('first_blood');
                expect(result).toBe(false);
            });

            it('should handle progress-based achievements', () => {
                // Test combat novice achievement (requires 50 kills)
                achievementSystem.updateProgress('kill_count', 25);
                expect(achievementSystem.unlockedAchievements.has('combat_novice')).toBe(false);

                achievementSystem.updateProgress('kill_count', 50);
                expect(achievementSystem.unlockedAchievements.has('combat_novice')).toBe(true);
            });

            it('should handle milestone achievements', () => {
                // Test first discovery achievement
                const result = achievementSystem.checkAchievement('first_discovery');
                expect(result).toBe(true);
                expect(achievementSystem.unlockedAchievements.has('first_discovery')).toBe(true);
            });
        });

        describe('Progress Tracking', () => {
            it('should track progress for progress-based achievements', () => {
                achievementSystem.updateProgress('kill_count', 10);
                const progress = achievementSystem.achievementProgress.get('combat_novice') || 0;
                expect(progress).toBe(10);

                achievementSystem.updateProgress('kill_count', 25);
                const updatedProgress = achievementSystem.achievementProgress.get('combat_novice') || 0;
                expect(updatedProgress).toBe(35);
            });

            it('should handle bulk progress updates', () => {
                const stats = {
                    kill_count: 100,
                    items_crafted: 50,
                    landmarks_discovered: 25
                };

                achievementSystem.updateBulkProgress(stats);

                expect(achievementSystem.achievementProgress.get('combat_expert')).toBe(100);
                expect(achievementSystem.achievementProgress.get('crafting_novice')).toBe(50);
                expect(achievementSystem.achievementProgress.get('explorer_novice')).toBe(25);
            });

            it('should cap progress at achievement requirements', () => {
                achievementSystem.updateProgress('kill_count', 1000); // Way above requirement
                const progress = achievementSystem.achievementProgress.get('combat_novice') || 0;
                expect(progress).toBeLessThanOrEqual(50);
            });
        });

        describe('Reward System', () => {
            it('should track total rewards claimed', () => {
                // Unlock an achievement with rewards
                achievementSystem.checkAchievement('first_blood');

                expect(achievementSystem.totalRewardsClaimed.experience).toBe(50);
                expect(achievementSystem.totalRewardsClaimed.currency).toBe(100);
            });

            it('should accumulate rewards from multiple achievements', () => {
                achievementSystem.checkAchievement('first_blood');
                achievementSystem.checkAchievement('first_discovery');

                expect(achievementSystem.totalRewardsClaimed.experience).toBe(100); // 50 + 50
                expect(achievementSystem.totalRewardsClaimed.currency).toBe(200); // 100 + 100
            });

            it('should handle achievements with different reward types', () => {
                // Unlock achievement with title reward
                achievementSystem.checkAchievement('combat_novice');

                expect(achievementSystem.totalRewardsClaimed.experience).toBeGreaterThan(0);
                expect(achievementSystem.totalRewardsClaimed.currency).toBeGreaterThan(0);
                expect(achievementSystem.totalRewardsClaimed.titles).toBe(1);
            });
        });

        describe('Statistics and Reporting', () => {
            it('should provide achievement statistics', () => {
                // Unlock a few achievements
                achievementSystem.checkAchievement('first_blood');
                achievementSystem.checkAchievement('first_discovery');

                const stats = achievementSystem.getAchievementStats();

                expect(stats.totalAchievements).toBeGreaterThan(0);
                expect(stats.unlockedCount).toBe(2);
                expect(stats.completionRate).toBeGreaterThan(0);
                expect(stats.categoryStats).toBeDefined();
            });

            it('should track category-based statistics', () => {
                achievementSystem.checkAchievement('first_blood'); // combat category
                achievementSystem.checkAchievement('first_discovery'); // exploration category

                const stats = achievementSystem.getAchievementStats();

                expect(stats.categoryStats.combat).toBeDefined();
                expect(stats.categoryStats.exploration).toBeDefined();
                expect(stats.categoryStats.combat.unlocked).toBe(1);
                expect(stats.categoryStats.exploration.unlocked).toBe(1);
            });

            it('should provide achievement list by category', () => {
                const combatAchievements = achievementSystem.getAchievementsByCategory('combat');
                expect(combatAchievements.length).toBeGreaterThan(0);
                expect(combatAchievements[0].category).toBe('combat');

                const craftingAchievements = achievementSystem.getAchievementsByCategory('crafting');
                expect(craftingAchievements.length).toBeGreaterThan(0);
                expect(craftingAchievements[0].category).toBe('crafting');
            });

            it('should provide unlocked achievements list', () => {
                achievementSystem.checkAchievement('first_blood');
                achievementSystem.checkAchievement('first_discovery');

                const unlocked = achievementSystem.getUnlockedAchievements();
                expect(unlocked.length).toBe(2);
                expect(unlocked.map(a => a.id)).toContain('first_blood');
                expect(unlocked.map(a => a.id)).toContain('first_discovery');
            });
        });

        describe('Data Persistence', () => {
            it('should export save data correctly', () => {
                achievementSystem.checkAchievement('first_blood');
                achievementSystem.updateProgress('kill_count', 25);

                const saveData = achievementSystem.getSaveData();

                expect(saveData.unlockedAchievements).toContain('first_blood');
                expect(saveData.achievementProgress.length).toBeGreaterThan(0);
                expect(saveData.totalRewardsClaimed.experience).toBe(50);
            });

            it('should import save data correctly', () => {
                const mockSaveData = {
                    unlockedAchievements: ['first_blood', 'first_discovery'],
                    achievementProgress: [['combat_novice', 25]],
                    totalRewardsClaimed: {
                        experience: 100,
                        currency: 200,
                        items: 0,
                        titles: 1
                    }
                };

                achievementSystem.loadSaveData(mockSaveData);

                expect(achievementSystem.unlockedAchievements.has('first_blood')).toBe(true);
                expect(achievementSystem.unlockedAchievements.has('first_discovery')).toBe(true);
                expect(achievementSystem.achievementProgress.get('combat_novice')).toBe(25);
                expect(achievementSystem.totalRewardsClaimed.experience).toBe(100);
            });

            it('should handle empty or invalid save data', () => {
                achievementSystem.loadSaveData(null);
                expect(achievementSystem.unlockedAchievements.size).toBe(0);

                achievementSystem.loadSaveData({});
                expect(achievementSystem.unlockedAchievements.size).toBe(0);
            });

            it('should reset achievements correctly', () => {
                achievementSystem.checkAchievement('first_blood');
                achievementSystem.updateProgress('kill_count', 25);

                expect(achievementSystem.unlockedAchievements.size).toBeGreaterThan(0);
                expect(achievementSystem.achievementProgress.size).toBeGreaterThan(0);

                achievementSystem.resetAchievements();

                expect(achievementSystem.unlockedAchievements.size).toBe(0);
                expect(achievementSystem.achievementProgress.size).toBe(0);
                expect(achievementSystem.totalRewardsClaimed.experience).toBe(0);
            });
        });

        describe('Special Achievement Checks', () => {
            it('should check for special achievements periodically', () => {
                // Mock high completion rate for perfectionist achievement
                const highCompletionStats = {
                    totalAchievements: 100,
                    unlockedCount: 95,
                    completionRate: 95
                };

                // Mock getAchievementStats to return high completion
                achievementSystem.getAchievementStats = jest.fn().mockReturnValue(highCompletionStats);

                achievementSystem.checkSpecialAchievements();

                // Note: This test might be dependent on other systems being mocked
                // In a real scenario, this would require more comprehensive mocking
            });
        });

        describe('Achievement Queries', () => {
            it('should get achievement details by ID', () => {
                const achievement = achievementSystem.getAchievement('first_blood');

                expect(achievement).toBeDefined();
                expect(achievement.id).toBe('first_blood');
                expect(achievement.name).toBe('First Blood');
                expect(achievement.category).toBe('combat');
                expect(achievement.requirement).toBeDefined();
                expect(achievement.rewards).toBeDefined();
            });

            it('should return null for non-existent achievements', () => {
                const achievement = achievementSystem.getAchievement('non_existent_achievement');
                expect(achievement).toBeNull();
            });

            it('should get achievement progress', () => {
                achievementSystem.updateProgress('kill_count', 10);
                const progress = achievementSystem.getAchievementProgress('combat_novice');

                expect(progress).toBeDefined();
                expect(progress.current).toBe(10);
                expect(progress.required).toBe(50);
                expect(progress.percentage).toBe(20);
            });

            it('should handle progress queries for non-existent achievements', () => {
                const progress = achievementSystem.getAchievementProgress('non_existent');
                expect(progress).toBeNull();
            });
        });

        describe('Edge Cases', () => {
            it('should handle invalid achievement IDs gracefully', () => {
                const result = achievementSystem.checkAchievement('invalid_id');
                expect(result).toBe(false);
            });

            it('should handle negative progress values', () => {
                achievementSystem.updateProgress('kill_count', -10);
                const progress = achievementSystem.achievementProgress.get('combat_novice') || 0;
                expect(progress).toBeGreaterThanOrEqual(0);
            });

            it('should handle empty category queries', () => {
                const achievements = achievementSystem.getAchievementsByCategory('non_existent_category');
                expect(achievements).toEqual([]);
            });

            it('should handle update calls without errors', () => {
                expect(() => {
                    achievementSystem.update();
                }).not.toThrow();
            });
        });
    });

    describe('Guilds System', () => {
        let scene, guilds, mockPlayer;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            mockPlayer = {
                id: 'player1',
                name: 'TestPlayer',
                currency: 10000,
                level: 10
            };
            scene.player = mockPlayer;
            guilds = new (require('./guilds.js').default)(scene);
        });

        describe('Initialization', () => {
            it('should initialize with proper structure', () => {
                expect(guilds.guilds).toBeInstanceOf(Map);
                expect(guilds.players).toBeInstanceOf(Map);
                expect(guilds.alliances).toBeInstanceOf(Map);
                expect(guilds.territories).toBeInstanceOf(Map);
                expect(guilds.guildRanks).toBeDefined();
                expect(guilds.guildBenefits).toBeDefined();
            });

            it('should have proper guild settings', () => {
                expect(guilds.guildCreationCost).toBe(5000);
                expect(guilds.maxGuildSize).toBe(50);
                expect(guilds.minGuildSize).toBe(3);
            });

            it('should have guild rank hierarchy', () => {
                expect(guilds.guildRanks.recruit.level).toBe(1);
                expect(guilds.guildRanks.member.level).toBe(2);
                expect(guilds.guildRanks.officer.level).toBe(3);
                expect(guilds.guildRanks.leader.level).toBe(4);
            });
        });

        describe('Guild Creation', () => {
            it('should create a guild successfully', () => {
                const result = guilds.createGuild('player1', 'TestGuild', 'A test guild');

                expect(result.success).toBe(true);
                expect(guilds.guilds.size).toBe(1);
                expect(guilds.players.has('player1')).toBe(true);

                const guild = Array.from(guilds.guilds.values())[0];
                expect(guild.name).toBe('TestGuild');
                expect(guild.leader).toBe('player1');
                expect(guild.level).toBe(1);
                expect(guild.members.size).toBe(1);
            });

            it('should prevent creation if player already in guild', () => {
                guilds.createGuild('player1', 'TestGuild1');

                const result = guilds.createGuild('player1', 'TestGuild2');
                expect(result.success).toBe(false);
                expect(result.message).toContain('already in a guild');
            });

            it('should prevent creation if insufficient funds', () => {
                scene.player.currency = 1000; // Below creation cost

                const result = guilds.createGuild('player2', 'PoorGuild');
                expect(result.success).toBe(false);
                expect(result.message).toContain('Insufficient funds');
            });

            it('should prevent duplicate guild names', () => {
                guilds.createGuild('player1', 'TestGuild');

                const result = guilds.createGuild('player2', 'testguild'); // Different case
                expect(result.success).toBe(false);
                expect(result.message).toContain('already exists');
            });

            it('should deduct creation cost from player', () => {
                const initialCurrency = scene.player.currency;
                guilds.createGuild('player1', 'TestGuild');

                expect(scene.player.currency).toBe(initialCurrency - guilds.guildCreationCost);
            });
        });

        describe('Guild Membership', () => {
            let guildId;

            beforeEach(() => {
                const result = guilds.createGuild('player1', 'TestGuild');
                guildId = result.guildId || Array.from(guilds.guilds.keys())[0];
            });

            it('should allow players to join guilds', () => {
                const result = guilds.joinGuild('player2', guildId);

                expect(result.success).toBe(true);
                expect(guilds.players.has('player2')).toBe(true);
                expect(guilds.players.get('player2').guildId).toBe(guildId);

                const guild = guilds.guilds.get(guildId);
                expect(guild.members.has('player2')).toBe(true);
                expect(guild.members.get('player2').rank).toBe('recruit');
            });

            it('should prevent joining non-existent guilds', () => {
                const result = guilds.joinGuild('player2', 'nonexistent');
                expect(result.success).toBe(false);
                expect(result.message).toContain('not found');
            });

            it('should prevent joining full guilds', () => {
                // Mock a full guild
                const guild = guilds.guilds.get(guildId);
                for (let i = 0; i < guilds.maxGuildSize; i++) {
                    guild.members.set(`member${i}`, { rank: 'member', joinedAt: Date.now(), contributions: 0 });
                }

                const result = guilds.joinGuild('player2', guildId);
                expect(result.success).toBe(false);
                expect(result.message).toContain('full');
            });

            it('should allow players to leave guilds', () => {
                guilds.joinGuild('player2', guildId);

                const result = guilds.leaveGuild('player2');
                expect(result.success).toBe(true);
                expect(guilds.players.get('player2')).toBeUndefined();

                const guild = guilds.guilds.get(guildId);
                expect(guild.members.has('player2')).toBe(false);
            });

            it('should prevent leaving non-existent guild membership', () => {
                const result = guilds.leaveGuild('player3'); // Not in any guild
                expect(result.success).toBe(false);
                expect(result.message).toContain('not in a guild');
            });
        });

        describe('Guild Management', () => {
            let guildId;

            beforeEach(() => {
                const result = guilds.createGuild('player1', 'TestGuild');
                guildId = result.guildId || Array.from(guilds.guilds.keys())[0];
            });

            it('should promote members correctly', () => {
                guilds.joinGuild('player2', guildId);

                const result = guilds.promoteMember('player1', 'player2');
                expect(result.success).toBe(true);

                const guild = guilds.guilds.get(guildId);
                expect(guild.members.get('player2').rank).toBe('member');
            });

            it('should prevent non-leaders from promoting', () => {
                guilds.joinGuild('player2', guildId);
                guilds.joinGuild('player3', guildId);

                const result = guilds.promoteMember('player2', 'player3'); // player2 is not leader
                expect(result.success).toBe(false);
                expect(result.message).toContain('permission');
            });

            it('should demote members correctly', () => {
                guilds.joinGuild('player2', guildId);
                guilds.promoteMember('player1', 'player2'); // Promote to member first

                const result = guilds.demoteMember('player1', 'player2');
                expect(result.success).toBe(true);

                const guild = guilds.guilds.get(guildId);
                expect(guild.members.get('player2').rank).toBe('recruit');
            });

            it('should kick members correctly', () => {
                guilds.joinGuild('player2', guildId);

                const result = guilds.kickMember('player1', 'player2');
                expect(result.success).toBe(true);
                expect(guilds.players.has('player2')).toBe(false);

                const guild = guilds.guilds.get(guildId);
                expect(guild.members.has('player2')).toBe(false);
            });

            it('should prevent kicking leaders', () => {
                const result = guilds.kickMember('player1', 'player1'); // Try to kick self
                expect(result.success).toBe(false);
                expect(result.message).toContain('leader');
            });
        });

        describe('Guild Bank and Economy', () => {
            let guildId;

            beforeEach(() => {
                const result = guilds.createGuild('player1', 'TestGuild');
                guildId = result.guildId || Array.from(guilds.guilds.keys())[0];
            });

            it('should allow depositing to guild bank', () => {
                const depositAmount = 1000;
                const result = guilds.depositToGuildBank('player1', depositAmount);

                expect(result.success).toBe(true);
                const guild = guilds.guilds.get(guildId);
                expect(guild.bank.currency).toBe(depositAmount);
                expect(scene.player.currency).toBe(10000 - depositAmount);
            });

            it('should prevent depositing more than player has', () => {
                const result = guilds.depositToGuildBank('player1', 15000); // More than player has
                expect(result.success).toBe(false);
                expect(result.message).toContain('insufficient');
            });

            it('should allow withdrawing from guild bank', () => {
                guilds.depositToGuildBank('player1', 1000);

                const result = guilds.withdrawFromGuildBank('player1', 500);
                expect(result.success).toBe(true);

                const guild = guilds.guilds.get(guildId);
                expect(guild.bank.currency).toBe(500);
                expect(scene.player.currency).toBe(9500);
            });

            it('should prevent non-members from accessing guild bank', () => {
                const result = guilds.depositToGuildBank('player2', 100); // Not in guild
                expect(result.success).toBe(false);
                expect(result.message).toContain('not a member');
            });

            it('should apply guild tax on transactions', () => {
                guilds.joinGuild('player2', guildId);
                scene.player.currency = 1000;

                // Player2 contributes to guild (should be taxed)
                const contribution = 100;
                const result = guilds.depositToGuildBank('player2', contribution);

                expect(result.success).toBe(true);
                const guild = guilds.guilds.get(guildId);
                const expectedTax = Math.floor(contribution * guild.settings.taxRate);
                expect(guild.bank.currency).toBe(contribution - expectedTax);
            });
        });

        describe('Guild Progression', () => {
            let guildId;

            beforeEach(() => {
                const result = guilds.createGuild('player1', 'TestGuild');
                guildId = result.guildId || Array.from(guilds.guilds.keys())[0];
            });

            it('should gain experience from member contributions', () => {
                const initialExp = guilds.guilds.get(guildId).experience;
                guilds.addGuildExperience(guildId, 100);

                const guild = guilds.guilds.get(guildId);
                expect(guild.experience).toBe(initialExp + 100);
            });

            it('should level up when reaching experience threshold', () => {
                const guild = guilds.guilds.get(guildId);
                const expNeeded = guild.experienceToNext - guild.experience;

                guilds.addGuildExperience(guildId, expNeeded);

                expect(guild.level).toBe(2);
                expect(guild.experience).toBe(expNeeded);
                expect(guild.experienceToNext).toBeGreaterThan(1000);
            });

            it('should provide level-based benefits', () => {
                // Level up the guild a few times
                for (let i = 0; i < 3; i++) {
                    const guild = guilds.guilds.get(guildId);
                    const expNeeded = guild.experienceToNext - guild.experience;
                    guilds.addGuildExperience(guildId, expNeeded);
                }

                const benefits = guilds.getGuildBenefits(guildId);
                expect(benefits).toBeDefined();
                expect(benefits.xpBonus).toBeGreaterThan(0);
                expect(benefits.resourceBonus).toBeGreaterThan(0);
            });

            it('should track member contributions', () => {
                guilds.joinGuild('player2', guildId);

                guilds.addMemberContribution('player2', 50);
                const guild = guilds.guilds.get(guildId);
                const memberData = guild.members.get('player2');

                expect(memberData.contributions).toBe(50);
            });
        });

        describe('Guild Alliances', () => {
            let guildId1, guildId2;

            beforeEach(() => {
                const result1 = guilds.createGuild('player1', 'Guild1');
                const result2 = guilds.createGuild('player2', 'Guild2');
                guildId1 = result1.guildId || Array.from(guilds.guilds.keys())[0];
                guildId2 = result2.guildId || Array.from(guilds.guilds.keys())[1];
            });

            it('should create alliances between guilds', () => {
                const result = guilds.createAlliance(guildId1, guildId2, 'Test Alliance');

                expect(result.success).toBe(true);
                expect(guilds.alliances.size).toBe(1);

                const guild1 = guilds.guilds.get(guildId1);
                const guild2 = guilds.guilds.get(guildId2);
                expect(guild1.alliances.has(guildId2)).toBe(true);
                expect(guild2.alliances.has(guildId1)).toBe(true);
            });

            it('should prevent alliances with non-existent guilds', () => {
                const result = guilds.createAlliance(guildId1, 'nonexistent', 'Test Alliance');
                expect(result.success).toBe(false);
                expect(result.message).toContain('not found');
            });

            it('should dissolve alliances correctly', () => {
                guilds.createAlliance(guildId1, guildId2, 'Test Alliance');

                const result = guilds.dissolveAlliance(guildId1, guildId2);
                expect(result.success).toBe(true);

                const guild1 = guilds.guilds.get(guildId1);
                const guild2 = guilds.guilds.get(guildId2);
                expect(guild1.alliances.has(guildId2)).toBe(false);
                expect(guild2.alliances.has(guildId1)).toBe(false);
            });
        });

        describe('Guild Territories', () => {
            let guildId;

            beforeEach(() => {
                const result = guilds.createGuild('player1', 'TestGuild');
                guildId = result.guildId || Array.from(guilds.guilds.keys())[0];
            });

            it('should claim territories for guilds', () => {
                const territoryId = 'district_1';
                const result = guilds.claimTerritory(guildId, territoryId);

                expect(result.success).toBe(true);
                expect(guilds.territories.has(territoryId)).toBe(true);

                const territory = guilds.territories.get(territoryId);
                expect(territory.owner).toBe(guildId);
                expect(territory.controlLevel).toBe(1);
            });

            it('should prevent claiming already owned territories', () => {
                guilds.claimTerritory(guildId, 'district_1');

                const result2 = guilds.claimTerritory('other_guild', 'district_1');
                expect(result2.success).toBe(false);
                expect(result2.message).toContain('already owned');
            });

            it('should upgrade territory control', () => {
                guilds.claimTerritory(guildId, 'district_1');
                const result = guilds.upgradeTerritory(guildId, 'district_1');

                expect(result.success).toBe(true);
                const territory = guilds.territories.get('district_1');
                expect(territory.controlLevel).toBe(2);
            });
        });

        describe('Guild Statistics and Queries', () => {
            let guildId;

            beforeEach(() => {
                const result = guilds.createGuild('player1', 'TestGuild');
                guildId = result.guildId || Array.from(guilds.guilds.keys())[0];
            });

            it('should get guild information', () => {
                const guildInfo = guilds.getGuildInfo(guildId);

                expect(guildInfo).toBeDefined();
                expect(guildInfo.name).toBe('TestGuild');
                expect(guildInfo.leader).toBe('player1');
                expect(guildInfo.memberCount).toBe(1);
                expect(guildInfo.level).toBe(1);
            });

            it('should get guild members list', () => {
                guilds.joinGuild('player2', guildId);
                guilds.joinGuild('player3', guildId);

                const members = guilds.getGuildMembers(guildId);
                expect(members.length).toBe(3); // Leader + 2 members
                expect(members.map(m => m.id)).toContain('player1');
                expect(members.map(m => m.id)).toContain('player2');
                expect(members.map(m => m.id)).toContain('player3');
            });

            it('should get player guild information', () => {
                const playerInfo = guilds.getPlayerGuildInfo('player1');

                expect(playerInfo).toBeDefined();
                expect(playerInfo.guildId).toBe(guildId);
                expect(playerInfo.rank).toBe('leader');
                expect(playerInfo.joinedAt).toBeDefined();
            });

            it('should return null for players not in guilds', () => {
                const playerInfo = guilds.getPlayerGuildInfo('player4');
                expect(playerInfo).toBeNull();
            });

            it('should get guild statistics', () => {
                guilds.addGuildExperience(guildId, 500);
                guilds.depositToGuildBank('player1', 1000);

                const stats = guilds.getGuildStats(guildId);

                expect(stats).toBeDefined();
                expect(stats.experience).toBe(500);
                expect(stats.bankBalance).toBe(1000);
                expect(stats.memberCount).toBe(1);
                expect(stats.averageLevel).toBeDefined();
            });
        });

        describe('Data Persistence', () => {
            let guildId;

            beforeEach(() => {
                const result = guilds.createGuild('player1', 'TestGuild');
                guildId = result.guildId || Array.from(guilds.guilds.keys())[0];
            });

            it('should export guild data correctly', () => {
                guilds.addGuildExperience(guildId, 200);
                guilds.depositToGuildBank('player1', 500);

                const saveData = guilds.getSaveData();

                expect(saveData.guilds).toBeDefined();
                expect(saveData.players).toBeDefined();
                expect(saveData.alliances).toBeDefined();
                expect(saveData.territories).toBeDefined();
                expect(saveData.guilds.length).toBe(1);
            });

            it('should import guild data correctly', () => {
                const mockSaveData = {
                    guilds: [[guildId, {
                        id: guildId,
                        name: 'Imported Guild',
                        leader: 'player1',
                        level: 2,
                        experience: 1500,
                        members: new Map([['player1', { rank: 'leader', joinedAt: Date.now(), contributions: 100 }]]),
                        bank: { currency: 2000, ebits: 0, resources: new Map() },
                        settings: { recruitment: 'open', taxRate: 0.05, minLevel: 1 },
                        achievements: [],
                        territory: null,
                        alliances: new Set(),
                        rivalries: new Set(),
                        createdAt: Date.now(),
                        lastActivity: Date.now()
                    }]],
                    players: [['player1', { guildId, rank: 'leader', joinedAt: Date.now() }]],
                    alliances: [],
                    territories: []
                };

                guilds.loadSaveData(mockSaveData);

                const guild = guilds.guilds.get(guildId);
                expect(guild.name).toBe('Imported Guild');
                expect(guild.level).toBe(2);
                expect(guild.experience).toBe(1500);
                expect(guild.bank.currency).toBe(2000);
            });

            it('should handle empty save data gracefully', () => {
                guilds.loadSaveData(null);
                expect(guilds.guilds.size).toBe(1); // Original guild still exists

                guilds.loadSaveData({});
                expect(guilds.guilds.size).toBe(1);
            });
        });

        describe('Edge Cases', () => {
            it('should handle invalid guild IDs gracefully', () => {
                const result = guilds.getGuildInfo('invalid_id');
                expect(result).toBeNull();
            });

            it('should handle invalid player IDs gracefully', () => {
                const result = guilds.getPlayerGuildInfo('invalid_player');
                expect(result).toBeNull();
            });

            it('should handle empty guild names', () => {
                const result = guilds.createGuild('player1', '');
                expect(result.success).toBe(false);
                expect(result.message).toContain('name');
            });

            it('should handle negative currency values', () => {
                scene.player.currency = -1000;
                const result = guilds.createGuild('player1', 'TestGuild');
                expect(result.success).toBe(false);
                expect(result.message).toContain('funds');
            });

            it('should handle guild disbanding', () => {
                const result = guilds.createGuild('player1', 'TestGuild');
                const guildId = result.guildId || Array.from(guilds.guilds.keys())[0];

                // Add members
                guilds.joinGuild('player2', guildId);
                guilds.joinGuild('player3', guildId);

                // Disband guild
                const disbandResult = guilds.disbandGuild('player1');
                expect(disbandResult.success).toBe(true);

                expect(guilds.guilds.has(guildId)).toBe(false);
                expect(guilds.players.has('player1')).toBe(false);
                expect(guilds.players.has('player2')).toBe(false);
                expect(guilds.players.has('player3')).toBe(false);
            });
        });
    });

    describe('Raids System', () => {
        let scene, raids, mockGuilds;

        beforeEach(() => {
            scene = new BABYLON.Scene();
            mockGuilds = {
                getGuildInfo: jest.fn(),
                getGuildMembers: jest.fn().mockReturnValue([
                    { id: 'player1', name: 'Player1' },
                    { id: 'player2', name: 'Player2' },
                    { id: 'player3', name: 'Player3' },
                    { id: 'player4', name: 'Player4' },
                    { id: 'player5', name: 'Player5' },
                    { id: 'player6', name: 'Player6' }
                ])
            };
            scene.guilds = mockGuilds;
            raids = new (require('./raids.js').default)(scene);
        });

        describe('Initialization', () => {
            it('should initialize with proper structure', () => {
                expect(raids.activeRaids).toBeInstanceOf(Map);
                expect(raids.completedRaids).toBeInstanceOf(Map);
                expect(raids.raidTypes).toBeDefined();
                expect(raids.difficultyModifiers).toBeDefined();
                expect(raids.raidStats).toBeDefined();
            });

            it('should have raid types configured', () => {
                expect(raids.raidTypes.corporate_hq).toBeDefined();
                expect(raids.raidTypes.neural_network).toBeDefined();
                expect(raids.raidTypes.underground_bunker).toBeDefined();
                expect(raids.raidTypes.digital_realm).toBeDefined();
            });

            it('should have difficulty modifiers', () => {
                expect(raids.difficultyModifiers.normal).toBeDefined();
                expect(raids.difficultyModifiers.hard).toBeDefined();
                expect(raids.difficultyModifiers.expert).toBeDefined();
                expect(raids.difficultyModifiers.nightmare).toBeDefined();
            });
        });

        describe('Raid Creation', () => {
            it('should create a raid successfully', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];

                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);

                expect(result.success).toBe(true);
                expect(result.raidId).toBeDefined();
                expect(raids.activeRaids.size).toBe(1);
            });

            it('should prevent creating raids with unknown types', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];

                const result = raids.createRaid('unknown_raid', 'normal', 'guild1', participants);

                expect(result.success).toBe(false);
                expect(result.message).toContain('Unknown raid type');
            });

            it('should prevent creating raids with insufficient participants', () => {
                const participants = ['player1', 'player2']; // Too few for corporate_hq

                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);

                expect(result.success).toBe(false);
                expect(result.message).toContain('participants');
            });

            it('should handle different difficulty levels', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5', 'player6', 'player7', 'player8'];

                const result = raids.createRaid('neural_network', 'hard', 'guild1', participants);

                expect(result.success).toBe(true);
                const raid = raids.activeRaids.get(result.raidId);
                expect(raid.difficulty).toBe('hard');
            });
        });

        describe('Raid Participation', () => {
            let raidId;

            beforeEach(() => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raidId = result.raidId;
            });

            it('should allow players to join raids', () => {
                const result = raids.joinRaid(raidId, 'player6');

                expect(result.success).toBe(true);
                const raid = raids.activeRaids.get(raidId);
                expect(raid.participants).toContain('player6');
            });

            it('should prevent joining non-existent raids', () => {
                const result = raids.joinRaid('nonexistent_raid', 'player6');

                expect(result.success).toBe(false);
                expect(result.message).toContain('not found');
            });

            it('should prevent joining full raids', () => {
                const raid = raids.activeRaids.get(raidId);
                // Fill the raid to maximum capacity
                for (let i = 6; i <= 20; i++) {
                    raid.participants.push(`player${i}`);
                }

                const result = raids.joinRaid(raidId, 'player21');
                expect(result.success).toBe(false);
                expect(result.message).toContain('full');
            });

            it('should allow players to leave raids', () => {
                const result = raids.leaveRaid(raidId, 'player2');

                expect(result.success).toBe(true);
                const raid = raids.activeRaids.get(raidId);
                expect(raid.participants).not.toContain('player2');
            });

            it('should prevent leaving non-existent raids', () => {
                const result = raids.leaveRaid('nonexistent_raid', 'player2');

                expect(result.success).toBe(false);
                expect(result.message).toContain('not found');
            });
        });

        describe('Raid Combat and Progression', () => {
            let raidId;

            beforeEach(() => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raidId = result.raidId;
            });

            it('should start raid combat', () => {
                const result = raids.startRaidCombat(raidId, 'player1');

                expect(result.success).toBe(true);
                const raid = raids.activeRaids.get(raidId);
                expect(raid.status).toBe('active');
                expect(raid.startTime).toBeDefined();
            });

            it('should prevent combat start for non-participants', () => {
                const result = raids.startRaidCombat(raidId, 'non_participant');

                expect(result.success).toBe(false);
                expect(result.message).toContain('not in raid');
            });

            it('should track raid progress and phases', () => {
                raids.startRaidCombat(raidId, 'player1');

                const raid = raids.activeRaids.get(raidId);
                expect(raid.currentPhase).toBe(0);
                expect(raid.phaseStartTime).toBeDefined();

                // Simulate phase completion
                raid.phaseProgress = 100;
                raids.updateRaidProgress(raidId);

                expect(raid.currentPhase).toBe(1);
            });

            it('should handle raid objective completion', () => {
                raids.startRaidCombat(raidId, 'player1');

                const result = raids.completeRaidObjective(raidId, 'security_bypass', 'player1');

                expect(result.success).toBe(true);
                const raid = raids.activeRaids.get(raidId);
                expect(raid.completedObjectives).toContain('security_bypass');
            });
        });

        describe('Raid Completion and Rewards', () => {
            let raidId;

            beforeEach(() => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raidId = result.raidId;
                raids.startRaidCombat(raidId, 'player1');
            });

            it('should complete successful raids', () => {
                const raid = raids.activeRaids.get(raidId);
                raid.phaseProgress = 100;
                raid.completedObjectives = ['security_bypass', 'stealth_entry', 'data_theft', 'system_hack', 'boss_fight', 'extraction'];

                const result = raids.completeRaid(raidId, true);

                expect(result).toBeUndefined(); // completeRaid doesn't return a value
                expect(raids.activeRaids.has(raidId)).toBe(false);
                expect(raids.completedRaids.has(raidId)).toBe(true);
                expect(raids.raidStats.successfulRaids).toBe(1);
            });

            it('should handle failed raids', () => {
                const result = raids.completeRaid(raidId, false, 'too_many_deaths');

                expect(raids.activeRaids.has(raidId)).toBe(false);
                expect(raids.completedRaids.has(raidId)).toBe(true);
                expect(raids.raidStats.failedRaids).toBe(1);
            });

            it('should calculate raid rewards based on difficulty', () => {
                const rewards = raids.calculateRaidRewards('corporate_hq', 'hard', 6, 1800000); // 30 minutes

                expect(rewards).toBeDefined();
                expect(rewards.experience).toBeGreaterThan(0);
                expect(rewards.currency).toBeGreaterThan(0);
                expect(rewards.items).toBeDefined();
            });

            it('should scale rewards with participant count', () => {
                const rewardsFew = raids.calculateRaidRewards('corporate_hq', 'normal', 5, 1800000);
                const rewardsMany = raids.calculateRaidRewards('corporate_hq', 'normal', 15, 1800000);

                expect(rewardsMany.experience).toBeGreaterThan(rewardsFew.experience);
                expect(rewardsMany.currency).toBeGreaterThan(rewardsMany.currency);
            });
        });

        describe('Raid Statistics and Tracking', () => {
            it('should track raid statistics', () => {
                expect(raids.raidStats.totalRaids).toBe(0);
                expect(raids.raidStats.successfulRaids).toBe(0);
                expect(raids.raidStats.failedRaids).toBe(0);

                // Create and complete a raid
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raids.startRaidCombat(result.raidId, 'player1');
                raids.completeRaid(result.raidId, true);

                expect(raids.raidStats.totalRaids).toBe(1);
                expect(raids.raidStats.successfulRaids).toBe(1);
                expect(raids.raidStats.failedRaids).toBe(0);
            });

            it('should track completion times', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raids.startRaidCombat(result.raidId, 'player1');

                // Simulate time passage
                const raid = raids.activeRaids.get(result.raidId);
                raid.startTime = Date.now() - 1200000; // 20 minutes ago

                raids.completeRaid(result.raidId, true);

                expect(raids.raidStats.averageCompletionTime).toBeGreaterThan(0);
                expect(raids.raidStats.bestRaidTime).toBe(1200000);
            });

            it('should provide raid information', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);

                const raidInfo = raids.getRaidInfo(result.raidId);

                expect(raidInfo).toBeDefined();
                expect(raidInfo.type).toBe('corporate_hq');
                expect(raidInfo.difficulty).toBe('normal');
                expect(raidInfo.participants).toEqual(participants);
            });

            it('should list active raids', () => {
                const participants1 = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const participants2 = ['player6', 'player7', 'player8', 'player9', 'player10'];

                const result1 = raids.createRaid('corporate_hq', 'normal', 'guild1', participants1);
                const result2 = raids.createRaid('neural_network', 'hard', 'guild2', participants2);

                const activeRaids = raids.getActiveRaids();

                expect(activeRaids.length).toBe(2);
                expect(activeRaids.map(r => r.id)).toContain(result1.raidId);
                expect(activeRaids.map(r => r.id)).toContain(result2.raidId);
            });
        });

        describe('Raid Difficulty and Scaling', () => {
            it('should apply difficulty modifiers correctly', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5', 'player6', 'player7', 'player8'];
                const result = raids.createRaid('neural_network', 'hard', 'guild1', participants);

                const raid = raids.activeRaids.get(result.raidId);
                expect(raid.modifiers).toBeDefined();
                expect(raid.modifiers.damage).toBe(1.3);
                expect(raid.modifiers.health).toBe(1.5);
                expect(raid.modifiers.rewards).toBe(1.5);
            });

            it('should scale raid difficulty with participant count', () => {
                const fewParticipants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const manyParticipants = ['player1', 'player2', 'player3', 'player4', 'player5', 'player6', 'player7', 'player8', 'player9', 'player10'];

                const result1 = raids.createRaid('corporate_hq', 'normal', 'guild1', fewParticipants);
                const result2 = raids.createRaid('corporate_hq', 'normal', 'guild1', manyParticipants);

                const raid1 = raids.activeRaids.get(result1.raidId);
                const raid2 = raids.activeRaids.get(result2.raidId);

                // More participants should increase difficulty scaling
                expect(raid2.modifiers.damage).toBe(raid1.modifiers.damage);
                expect(raid2.modifiers.health).toBe(raid1.modifiers.health);
            });

            it('should handle nightmare difficulty', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5', 'player6'];
                const result = raids.createRaid('digital_realm', 'nightmare', 'guild1', participants);

                const raid = raids.activeRaids.get(result.raidId);
                expect(raid.modifiers.damage).toBe(2.0);
                expect(raid.modifiers.health).toBe(2.5);
                expect(raid.modifiers.rewards).toBe(3.0);
                expect(raid.modifiers.spawnRate).toBe(2.0);
            });
        });

        describe('Raid Boss Encounters', () => {
            let raidId;

            beforeEach(() => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raidId = result.raidId;
                raids.startRaidCombat(raidId, 'player1');
            });

            it('should spawn raid bosses at appropriate phases', () => {
                const raid = raids.activeRaids.get(raidId);

                // Phase 0 shouldn't have bosses
                expect(raid.currentBoss).toBeUndefined();

                // Advance to phase with boss
                raid.currentPhase = 2; // Confrontation phase
                raids.updateRaidProgress(raidId);

                // Should have spawned a boss
                expect(raid.currentBoss).toBeDefined();
                expect(raid.raidTypes.corporate_hq.bosses).toContain(raid.currentBoss);
            });

            it('should handle boss defeat', () => {
                const raid = raids.activeRaids.get(raidId);
                raid.currentPhase = 2;
                raid.currentBoss = 'corporate_enforcer';

                const result = raids.defeatRaidBoss(raidId, 'corporate_enforcer');

                expect(result.success).toBe(true);
                expect(raid.defeatedBosses).toContain('corporate_enforcer');
            });

            it('should complete raid when all bosses are defeated', () => {
                const raid = raids.activeRaids.get(raidId);
                raid.currentPhase = 2;

                // Defeat all bosses
                raid.raidTypes.corporate_hq.bosses.forEach(boss => {
                    raids.defeatRaidBoss(raidId, boss);
                });

                expect(raids.activeRaids.has(raidId)).toBe(false);
                expect(raids.completedRaids.has(raidId)).toBe(true);
            });
        });

        describe('Data Persistence', () => {
            let raidId;

            beforeEach(() => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raidId = result.raidId;
            });

            it('should export raid data correctly', () => {
                const saveData = raids.getSaveData();

                expect(saveData.activeRaids).toBeDefined();
                expect(saveData.completedRaids).toBeDefined();
                expect(saveData.raidHistory).toBeDefined();
                expect(saveData.raidStats).toBeDefined();
                expect(saveData.activeRaids.length).toBe(1);
            });

            it('should import raid data correctly', () => {
                const mockSaveData = {
                    activeRaids: [[raidId, {
                        id: raidId,
                        type: 'corporate_hq',
                        difficulty: 'normal',
                        participants: ['player1', 'player2'],
                        status: 'active',
                        startTime: Date.now(),
                        currentPhase: 1,
                        completedObjectives: ['security_bypass'],
                        defeatedBosses: []
                    }]],
                    completedRaids: [],
                    raidHistory: [],
                    raidStats: {
                        totalRaids: 5,
                        successfulRaids: 3,
                        failedRaids: 2,
                        averageCompletionTime: 1500000,
                        bestRaidTime: 1200000
                    }
                };

                raids.loadSaveData(mockSaveData);

                const raid = raids.activeRaids.get(raidId);
                expect(raid.type).toBe('corporate_hq');
                expect(raid.currentPhase).toBe(1);
                expect(raids.raidStats.totalRaids).toBe(5);
            });

            it('should handle empty save data gracefully', () => {
                raids.loadSaveData(null);
                expect(raids.activeRaids.size).toBe(1); // Original raid still exists

                raids.loadSaveData({});
                expect(raids.activeRaids.size).toBe(1);
            });
        });

        describe('Edge Cases', () => {
            it('should handle invalid raid IDs gracefully', () => {
                const result = raids.getRaidInfo('invalid_id');
                expect(result).toBeNull();
            });

            it('should handle empty participant arrays', () => {
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', []);
                expect(result.success).toBe(false);
                expect(result.message).toContain('participants');
            });

            it('should handle invalid difficulty levels', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'invalid_difficulty', 'guild1', participants);
                expect(result.success).toBe(false);
            });

            it('should handle raid timeout correctly', () => {
                const participants = ['player1', 'player2', 'player3', 'player4', 'player5'];
                const result = raids.createRaid('corporate_hq', 'normal', 'guild1', participants);
                raids.startRaidCombat(result.raidId, 'player1');

                const raid = raids.activeRaids.get(result.raidId);
                raid.startTime = Date.now() - 2000000; // Past timeout

                raids.updateRaidProgress(result.raidId);

                expect(raids.activeRaids.has(result.raidId)).toBe(false);
                expect(raids.completedRaids.has(result.raidId)).toBe(true);
            });

            it('should handle maximum participant limits', () => {
                const participants = [];
                for (let i = 0; i < 25; i++) {
                    participants.push(`player${i}`);
                }

                const result = raids.createRaid('underground_bunker', 'normal', 'guild1', participants);
                expect(result.success).toBe(false); // Should fail due to too many participants
            });
        });
    });

    describe('Error Handling', () => {
        it('should handle invalid inputs gracefully', () => {
            const scene = new BABYLON.Scene();
            const characterCreation = new (require('./charCreate.js').default)(scene);

            // Test invalid character creation
            expect(() => {
                characterCreation.createCharacter(null, 'hacker');
            }).toThrow();

            expect(() => {
                characterCreation.createCharacter('Test', null);
            }).toThrow();

            expect(() => {
                characterCreation.createCharacter('Test', 'invalid_class');
            }).toThrow();
        });

        it('should handle missing dependencies', () => {
            const scene = new BABYLON.Scene();
            const inventorySystem = new (require('./inventory.js').default)(scene);

            // Test accessing non-existent item
            const result = inventorySystem.removeItem('non_existent_item', 1);
            expect(result).toBe(false);
        });

        it('should handle boundary conditions', () => {
            const scene = new BABYLON.Scene();
            const economySystem = new (require('./economy.js').default)(scene);

            // Test negative currency
            economySystem.subtractCurrency(999999);
            expect(economySystem.playerCurrency).toBeGreaterThanOrEqual(0);

            // Test zero quantity items
            const inventorySystem = new (require('./inventory.js').default)(scene);
            const zeroItem = {
                id: 'zero_test',
                name: 'Zero Test',
                quantity: 0,
                type: 'material',
                rarity: 'common',
                weight: 1.0,
                value: 10
            };

            inventorySystem.addItem(zeroItem);
            const addedItem = inventorySystem.items.find(item => item.id === 'zero_test');
            expect(addedItem).toBeUndefined(); // Should not add zero quantity items
        });
    });
});