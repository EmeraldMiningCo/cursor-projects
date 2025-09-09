import CharacterCreation from './charCreate.js';
import Bosses from './bosses.js';
import Forge from './forge.js';
import Economy from './economy.js';
import Combat from './combat.js';
import Inventory from './inventory.js';
import Exploration from './exploration.js';
import Quests from './quests.js';
import Guilds from './guilds.js';
import WorldGeneration from './world_generation.js';
import NPCSystem from './npc_system.js';
import AchievementSystem from './achievement_system.js';
import Tycoon from './tycoon.js';

const canvas = document.getElementById('renderCanvas');
const engine = new BABYLON.Engine(canvas, true);

// Game state management
class GameState {
    constructor() {
        this.gameVersion = '1.0.0';
        this.saveSlot = 'default';
        this.autoSaveInterval = 30000; // 30 seconds
        this.lastSaveTime = Date.now();
        this.isInitialized = false;
    }

    saveGame() {
        const gameData = {
            version: this.gameVersion,
            timestamp: Date.now(),
            player: scene.player,
            systems: {
                characterCreation: characterCreation.getSaveData ? characterCreation.getSaveData() : null,
                combat: combatSystem.getSaveData ? combatSystem.getSaveData() : null,
                inventory: inventorySystem.getSaveData ? inventorySystem.getSaveData() : null,
                exploration: explorationSystem.getSaveData ? explorationSystem.getSaveData() : null,
                forge: forgeSystem.getSaveData ? forgeSystem.getSaveData() : null,
                economy: economySystem.getSaveData ? economySystem.getSaveData() : null,
                quests: questSystem.getSaveData ? questSystem.getSaveData() : null,
                guilds: guildSystem.getSaveData ? guildSystem.getSaveData() : null,
                bosses: bossSystem.getSaveData ? bossSystem.getSaveData() : null,
                worldGeneration: worldGeneration.getSaveData ? worldGeneration.getSaveData() : null,
                npcSystem: npcSystem.getSaveData ? npcSystem.getSaveData() : null,
                achievementSystem: achievementSystem.getSaveData ? achievementSystem.getSaveData() : null,
                tycoon: tycoonSystem.getSaveData ? tycoonSystem.getSaveData() : null
            }
        };

        localStorage.setItem(`cryptoscape_${this.saveSlot}`, JSON.stringify(gameData));
        this.lastSaveTime = Date.now();
        console.log('Game saved successfully!');
        return true;
    }

    loadGame(saveSlot = 'default') {
        this.saveSlot = saveSlot;
        const saveData = localStorage.getItem(`cryptoscape_${saveSlot}`);

        if (!saveData) {
            console.log('No save data found, starting new game');
            return false;
        }

        try {
            const gameData = JSON.parse(saveData);
            console.log('Game loaded successfully!');

            // Load player data
            if (gameData.player) {
                scene.player = { ...scene.player, ...gameData.player };
            }

            // Load system data
            if (gameData.systems) {
                if (gameData.systems.characterCreation && characterCreation.loadSaveData) {
                    characterCreation.loadSaveData(gameData.systems.characterCreation);
                }
                if (gameData.systems.combat && combatSystem.loadSaveData) {
                    combatSystem.loadSaveData(gameData.systems.combat);
                }
                if (gameData.systems.inventory && inventorySystem.loadSaveData) {
                    inventorySystem.loadSaveData(gameData.systems.inventory);
                }
                if (gameData.systems.exploration && explorationSystem.loadSaveData) {
                    explorationSystem.loadSaveData(gameData.systems.exploration);
                }
                if (gameData.systems.forge && forgeSystem.loadSaveData) {
                    forgeSystem.loadSaveData(gameData.systems.forge);
                }
                if (gameData.systems.economy && economySystem.loadSaveData) {
                    economySystem.loadSaveData(gameData.systems.economy);
                }
                if (gameData.systems.quests && questSystem.loadSaveData) {
                    questSystem.loadSaveData(gameData.systems.quests);
                }
                if (gameData.systems.guilds && guildSystem.loadSaveData) {
                    guildSystem.loadSaveData(gameData.systems.guilds);
                }
                if (gameData.systems.bosses && bossSystem.loadSaveData) {
                    bossSystem.loadSaveData(gameData.systems.bosses);
                }
                if (gameData.systems.worldGeneration && worldGeneration.loadSaveData) {
                    worldGeneration.loadSaveData(gameData.systems.worldGeneration);
                }
                if (gameData.systems.npcSystem && npcSystem.loadSaveData) {
                    npcSystem.loadSaveData(gameData.systems.npcSystem);
                }
                if (gameData.systems.achievementSystem && achievementSystem.loadSaveData) {
                    achievementSystem.loadSaveData(gameData.systems.achievementSystem);
                }
                if (gameData.systems.tycoon && tycoonSystem.loadSaveData) {
                    tycoonSystem.loadSaveData(gameData.systems.tycoon);
                }
            }

            return true;
        } catch (error) {
            console.error('Error loading game:', error);
            return false;
        }
    }

    deleteSave(saveSlot = 'default') {
        localStorage.removeItem(`cryptoscape_${saveSlot}`);
        console.log(`Save slot '${saveSlot}' deleted`);
    }

    listSaves() {
        const saves = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('cryptoscape_')) {
                const saveSlot = key.replace('cryptoscape_', '');
                const saveData = JSON.parse(localStorage.getItem(key));
                saves.push({
                    slot: saveSlot,
                    timestamp: saveData.timestamp,
                    version: saveData.version
                });
            }
        }
        return saves;
    }

    autoSave() {
        if (Date.now() - this.lastSaveTime >= this.autoSaveInterval) {
            this.saveGame();
        }
    }
}

function createScene() {
    const scene = new BABYLON.Scene(engine);
    const camera = new BABYLON.ArcRotateCamera('camera', Math.PI / 2, Math.PI / 4, 10, new BABYLON.Vector3(0, 0, 0), scene);
    camera.lowerRadiusLimit = 5;
    camera.upperRadiusLimit = 20;
    camera.wheelPrecision = 50;

    const light = new BABYLON.HemisphericLight('light', new BABYLON.Vector3(0, 1, 0), scene);
    light.intensity = 0.7;

    // Create a more detailed ground mesh with texture
    const ground = BABYLON.MeshBuilder.CreateGround('ground', { width: 100, height: 100 }, scene);
    ground.material = new BABYLON.StandardMaterial('groundMat', scene);
    ground.material.diffuseColor = new BABYLON.Color3(0.1, 0.2, 0.4); // Darker cyberpunk ground
    ground.material.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);

    // Add some atmospheric fog
    scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
    scene.fogColor = new BABYLON.Color3(0.1, 0.1, 0.2);
    scene.fogDensity = 0.01;

    // Enhanced player object
    scene.player = {
        id: 'player_' + Date.now(),
        name: 'Player',
        level: 1,
        experience: 0,
        experienceToNext: 100,
        currency: 1000,
        cryptoCurrency: 0,
        health: 100,
        maxHealth: 100,
        energy: 100,
        maxEnergy: 100,
        position: new BABYLON.Vector3(0, 0, 0),
        stats: {
            strength: 10,
            agility: 10,
            intelligence: 10,
            charisma: 10,
            luck: 10
        },
        skills: {
            combat: 1,
            hacking: 1,
            crafting: 1,
            exploration: 1,
            trading: 1
        },
        reputation: {
            corporate: 0,
            underground: 0,
            hacker: 0,
            civilian: 0
        },
        inventory: [],
        equipment: {
            weapon: null,
            armor: null,
            implant: null,
            accessory: null
        },
        achievements: [],
        activeQuests: [],
        completedQuests: [],
        guild: null,
        lastLogin: Date.now(),
        playTime: 0
    };

    return scene;
}

const scene = createScene();
const gameState = new GameState();

// Initialize all game systems
const characterCreation = new CharacterCreation(scene);
const bossSystem = new Bosses(scene);
const economySystem = new Economy(scene);
const forgeSystem = new Forge(scene);
const combatSystem = new Combat(scene);
const inventorySystem = new Inventory(scene);
const explorationSystem = new Exploration(scene);
const questSystem = new Quests(scene);
const guildSystem = new Guilds(scene);

// Initialize enhanced systems
const worldGeneration = new WorldGeneration(scene);
const npcSystem = new NPCSystem(scene);
const achievementSystem = new AchievementSystem(scene);
const tycoonSystem = new Tycoon(scene);

// Initialize tycoon visual system
const tycoonVisuals = new TycoonVisualSystem(scene, tycoonSystem);

// Input handling system
class InputManager {
    constructor(scene) {
        this.scene = scene;
        this.keys = new Set();
        this.mousePosition = { x: 0, y: 0 };
        this.isMouseDown = false;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Keyboard events
        window.addEventListener('keydown', (event) => {
            this.keys.add(event.code);
            this.handleKeyDown(event);
        });

        window.addEventListener('keyup', (event) => {
            this.keys.delete(event.code);
        });

        // Mouse events
        window.addEventListener('mousemove', (event) => {
            this.mousePosition.x = event.clientX;
            this.mousePosition.y = event.clientY;
        });

        window.addEventListener('mousedown', (event) => {
            this.isMouseDown = true;
            this.handleMouseDown(event);
        });

        window.addEventListener('mouseup', (event) => {
            this.isMouseDown = false;
        });

        // Prevent context menu
        canvas.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });
    }

    handleKeyDown(event) {
        switch (event.code) {
            case 'KeyI':
                // Toggle inventory
                uiManager.togglePanel('inventory');
                break;
            case 'KeyC':
                // Toggle character panel
                uiManager.togglePanel('character');
                break;
            case 'KeyM':
                // Toggle map
                uiManager.togglePanel('map');
                break;
            case 'KeyQ':
                // Toggle quests
                uiManager.togglePanel('quests');
                break;
            case 'KeyS':
                // Manual save
                if (event.ctrlKey) {
                    gameState.saveGame();
                }
                break;
            case 'Escape':
                // Close all panels
                uiManager.closeAllPanels();
                break;
            case 'KeyN':
                // Toggle navigation debug mode
                if (event.ctrlKey) {
                    navigationSystem.debugMode = !navigationSystem.debugMode;
                    uiManager.showNotification(
                        `Navigation debug ${navigationSystem.debugMode ? 'enabled' : 'disabled'}`,
                        'info'
                    );
                }
                break;
            case 'KeyT':
                // Toggle tycoon panel
                uiManager.togglePanel('tycoon');
                break;
            case 'KeyY':
                // Quick tycoon actions
                if (event.ctrlKey) {
                    // Quick build all buildings
                    if (tycoonSystem) {
                        tycoonSystem.instantBuildAll();
                        uiManager.showNotification('Quick-built all buildings!', 'success');
                        if (uiManager.visiblePanels.has('tycoon')) {
                            uiManager.updateTycoonPanel();
                        }
                    }
                } else {
                    // Quick gain experience
                    if (tycoonSystem) {
                        tycoonSystem.gainExperience(500);
                        uiManager.showNotification('Gained 500 tycoon experience!', 'success');
                        if (uiManager.visiblePanels.has('tycoon')) {
                            uiManager.updateTycoonPanel();
                        }
                    }
                }
                break;
            case 'KeyP':
                // Navigate to a test position
                if (event.ctrlKey) {
                    const testPosition = new BABYLON.Vector3(
                        (Math.random() - 0.5) * 80,
                        0,
                        (Math.random() - 0.5) * 80
                    );
                    navigationSystem.navigateTo(testPosition);
                }
                break;
            case 'KeyX':
                // Stop navigation
                if (event.ctrlKey) {
                    navigationSystem.stopNavigation();
                    uiManager.showNotification('Navigation stopped', 'warning');
                }
                break;
        }
    }

    handleMouseDown(event) {
        // Handle UI interactions
        uiManager.handleMouseClick(event);
    }

    isKeyPressed(keyCode) {
        return this.keys.has(keyCode);
    }

    update() {
        // Handle continuous key presses
        if (this.isKeyPressed('KeyW') || this.isKeyPressed('ArrowUp')) {
            // Move forward
            this.handleMovement('forward');
        }
        if (this.isKeyPressed('KeyS') || this.isKeyPressed('ArrowDown')) {
            // Move backward
            this.handleMovement('backward');
        }
        if (this.isKeyPressed('KeyA') || this.isKeyPressed('ArrowLeft')) {
            // Move left
            this.handleMovement('left');
        }
        if (this.isKeyPressed('KeyD') || this.isKeyPressed('ArrowRight')) {
            // Move right
            this.handleMovement('right');
        }
    }

    handleMovement(direction) {
        const speed = 0.1;
        const camera = this.scene.activeCamera;

        switch (direction) {
            case 'forward':
                camera.target.addInPlace(camera.getDirection(BABYLON.Vector3.Forward()).scale(speed));
                break;
            case 'backward':
                camera.target.addInPlace(camera.getDirection(BABYLON.Vector3.Forward()).scale(-speed));
                break;
            case 'left':
                camera.target.addInPlace(camera.getDirection(BABYLON.Vector3.Left()).scale(speed));
                break;
            case 'right':
                camera.target.addInPlace(camera.getDirection(BABYLON.Vector3.Left()).scale(-speed));
                break;
        }
    }
}

// UI overlay system
class UIManager {
    constructor() {
        this.panels = new Map();
        this.visiblePanels = new Set();
        this.createUI();
    }

    createUI() {
        this.createStatsBar();
        this.createInventoryPanel();
        this.createCharacterPanel();
        this.createQuestPanel();
        this.createMapPanel();
        this.createTycoonPanel();
        this.createNotificationArea();
    }

    createStatsBar() {
        const statsBar = document.createElement('div');
        statsBar.id = 'stats-bar';
        statsBar.style.cssText = `
            position: fixed;
            top: 10px;
            left: 10px;
            background: rgba(0, 0, 0, 0.8);
            border: 2px solid #00ffff;
            border-radius: 5px;
            padding: 10px;
            color: #00ffff;
            font-family: monospace;
            font-size: 12px;
            z-index: 1000;
            min-width: 300px;
        `;
        statsBar.innerHTML = `
            <div id="player-name">Player: Loading...</div>
            <div id="player-level">Level: 1</div>
            <div id="player-health">Health: 100/100</div>
            <div id="player-energy">Energy: 100/100</div>
            <div id="player-currency">Credits: 1000</div>
            <div id="player-crypto">Crypto: 0</div>
        `;
        document.body.appendChild(statsBar);
    }

    createInventoryPanel() {
        const panel = document.createElement('div');
        panel.id = 'inventory-panel';
        panel.className = 'ui-panel';
        panel.style.cssText = `
            position: fixed;
            top: 50%;
            right: -400px;
            width: 350px;
            height: 500px;
            background: rgba(0, 0, 0, 0.9);
            border: 2px solid #00ff00;
            border-radius: 5px;
            padding: 10px;
            color: #00ff00;
            font-family: monospace;
            font-size: 12px;
            z-index: 1001;
            transition: right 0.3s ease;
            overflow-y: auto;
        `;
        panel.innerHTML = `
            <div style="border-bottom: 1px solid #00ff00; margin-bottom: 10px; padding-bottom: 5px;">
                <h3 style="margin: 0; color: #00ff00;">INVENTORY</h3>
                <button onclick="uiManager.closePanel('inventory')" style="float: right; background: #ff0000; border: none; color: white; cursor: pointer;">X</button>
            </div>
            <div id="inventory-content">Loading inventory...</div>
        `;
        document.body.appendChild(panel);
        this.panels.set('inventory', panel);
    }

    createCharacterPanel() {
        const panel = document.createElement('div');
        panel.id = 'character-panel';
        panel.className = 'ui-panel';
        panel.style.cssText = `
            position: fixed;
            top: 50%;
            left: -400px;
            width: 350px;
            height: 500px;
            background: rgba(0, 0, 0, 0.9);
            border: 2px solid #ffff00;
            border-radius: 5px;
            padding: 10px;
            color: #ffff00;
            font-family: monospace;
            font-size: 12px;
            z-index: 1001;
            transition: left 0.3s ease;
            overflow-y: auto;
        `;
        panel.innerHTML = `
            <div style="border-bottom: 1px solid #ffff00; margin-bottom: 10px; padding-bottom: 5px;">
                <h3 style="margin: 0; color: #ffff00;">CHARACTER</h3>
                <button onclick="uiManager.closePanel('character')" style="float: right; background: #ff0000; border: none; color: white; cursor: pointer;">X</button>
            </div>
            <div id="character-content">Loading character info...</div>
        `;
        document.body.appendChild(panel);
        this.panels.set('character', panel);
    }

    createQuestPanel() {
        const panel = document.createElement('div');
        panel.id = 'quest-panel';
        panel.className = 'ui-panel';
        panel.style.cssText = `
            position: fixed;
            bottom: -400px;
            left: 50%;
            transform: translateX(-50%);
            width: 600px;
            height: 350px;
            background: rgba(0, 0, 0, 0.9);
            border: 2px solid #ff00ff;
            border-radius: 5px;
            padding: 10px;
            color: #ff00ff;
            font-family: monospace;
            font-size: 12px;
            z-index: 1001;
            transition: bottom 0.3s ease;
            overflow-y: auto;
        `;
        panel.innerHTML = `
            <div style="border-bottom: 1px solid #ff00ff; margin-bottom: 10px; padding-bottom: 5px;">
                <h3 style="margin: 0; color: #ff00ff;">QUESTS</h3>
                <button onclick="uiManager.closePanel('quests')" style="float: right; background: #ff0000; border: none; color: white; cursor: pointer;">X</button>
            </div>
            <div id="quest-content">Loading quests...</div>
        `;
        document.body.appendChild(panel);
        this.panels.set('quests', panel);
    }

    createMapPanel() {
        const panel = document.createElement('div');
        panel.id = 'map-panel';
        panel.className = 'ui-panel';
        panel.style.cssText = `
            position: fixed;
            top: 100px;
            left: 50%;
            transform: translateX(-50%);
            width: 400px;
            height: 400px;
            background: rgba(0, 0, 0, 0.9);
            border: 2px solid #ffffff;
            border-radius: 5px;
            padding: 10px;
            color: #ffffff;
            font-family: monospace;
            font-size: 12px;
            z-index: 1001;
            transition: opacity 0.3s ease;
            opacity: 0;
            pointer-events: none;
        `;
        panel.innerHTML = `
            <div style="border-bottom: 1px solid #ffffff; margin-bottom: 10px; padding-bottom: 5px;">
                <h3 style="margin: 0; color: #ffffff;">WORLD MAP</h3>
                <button onclick="uiManager.closePanel('map')" style="float: right; background: #ff0000; border: none; color: white; cursor: pointer;">X</button>
            </div>
            <div id="map-content" style="text-align: center;">Map visualization coming soon...</div>
        `;
        document.body.appendChild(panel);
        this.panels.set('map', panel);
    }

    createTycoonPanel() {
        const panel = document.createElement('div');
        panel.id = 'tycoon-panel';
        panel.className = 'ui-panel';
        panel.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 700px;
            height: 600px;
            background: rgba(0, 0, 0, 0.95);
            border: 2px solid #00ffff;
            border-radius: 8px;
            padding: 15px;
            color: #00ffff;
            font-family: monospace;
            font-size: 11px;
            z-index: 1002;
            overflow-y: auto;
            display: none;
        `;
        panel.innerHTML = `
            <div style="border-bottom: 2px solid #00ffff; margin-bottom: 15px; padding-bottom: 10px;">
                <h2 style="margin: 0; color: #00ffff; text-align: center;">🎯 TYCOON EMPIRE</h2>
                <button onclick="uiManager.closePanel('tycoon')" style="float: right; background: #ff0000; border: none; color: white; cursor: pointer; font-size: 14px;">✕</button>
            </div>

            <div id="tycoon-overview" style="margin-bottom: 15px; padding: 10px; background: rgba(0, 20, 40, 0.5); border-radius: 5px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <span><strong>Level:</strong> <span id="tycoon-level">1</span></span>
                    <span><strong>Experience:</strong> <span id="tycoon-exp">0</span>/<span id="tycoon-exp-next">1000</span></span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span><strong>Skill Chain:</strong> <span id="tycoon-skill-chain">None</span></span>
                    <span><strong>Efficiency:</strong> <span id="tycoon-efficiency">100%</span></span>
                </div>
            </div>

            <div style="display: flex; gap: 15px; margin-bottom: 15px;">
                <div style="flex: 1; padding: 10px; background: rgba(0, 40, 0, 0.5); border-radius: 5px;">
                    <h4 style="margin: 0 0 8px 0; color: #00ff00;">💰 Resources</h4>
                    <div><strong>Credits:</strong> <span id="tycoon-credits">0</span></div>
                    <div><strong>Crypto:</strong> <span id="tycoon-crypto">0</span></div>
                    <div><strong>Energy:</strong> <span id="tycoon-energy">0</span>/100</div>
                    <div><strong>Processing:</strong> <span id="tycoon-processing">0</span></div>
                </div>

                <div style="flex: 1; padding: 10px; background: rgba(40, 0, 40, 0.5); border-radius: 5px;">
                    <h4 style="margin: 0 0 8px 0; color: #ff00ff;">📊 Production</h4>
                    <div><strong>Crypto/s:</strong> <span id="tycoon-crypto-rate">0.00</span></div>
                    <div><strong>Credits/s:</strong> <span id="tycoon-credits-rate">0.00</span></div>
                    <div><strong>Processing/s:</strong> <span id="tycoon-processing-rate">0.00</span></div>
                    <div><strong>Market:</strong> <span id="tycoon-market-trend">Stable</span></div>
                </div>
            </div>

            <div style="margin-bottom: 15px;">
                <h4 style="margin: 0 0 8px 0; color: #ffff00;">🏗️ Buildings</h4>
                <div id="tycoon-buildings" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px;">
                    <!-- Buildings will be populated here -->
                </div>
            </div>

            <div style="margin-bottom: 15px;">
                <h4 style="margin: 0 0 8px 0; color: #00ffff;">🤖 Automation</h4>
                <div id="tycoon-automation" style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <!-- Automation toggles will be populated here -->
                </div>
            </div>

            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                <button onclick="tycoonSystem.addTestResources()" style="background: #00ff00; color: black; border: none; padding: 8px 12px; border-radius: 3px; cursor: pointer; font-size: 11px;">💰 Add Test Resources</button>
                <button onclick="tycoonSystem.upgradeTycoon()" style="background: #ffff00; color: black; border: none; padding: 8px 12px; border-radius: 3px; cursor: pointer; font-size: 11px;">⬆️ Level Up</button>
                <button onclick="tycoonSystem.debugInfo()" style="background: #ff8800; color: white; border: none; padding: 8px 12px; border-radius: 3px; cursor: pointer; font-size: 11px;">🔍 Debug</button>
                <button onclick="uiManager.showTutorialPanel()" style="background: #0088ff; color: white; border: none; padding: 8px 12px; border-radius: 3px; cursor: pointer; font-size: 11px;">🎓 Tutorial</button>
                <button onclick="uiManager.showHelpPanel()" style="background: #8800ff; color: white; border: none; padding: 8px 12px; border-radius: 3px; cursor: pointer; font-size: 11px;">❓ Help</button>
            </div>
        `;
        document.body.appendChild(panel);
        this.panels.set('tycoon', panel);
    }

    createNotificationArea() {
        const notificationArea = document.createElement('div');
        notificationArea.id = 'notification-area';
        notificationArea.style.cssText = `
            position: fixed;
            top: 80px;
            right: 10px;
            width: 300px;
            max-height: 200px;
            z-index: 1002;
            pointer-events: none;
        `;
        document.body.appendChild(notificationArea);
    }

    togglePanel(panelName) {
        const panel = this.panels.get(panelName);
        if (!panel) return;

        if (this.visiblePanels.has(panelName)) {
            this.closePanel(panelName);
        } else {
            this.openPanel(panelName);
        }
    }

    openPanel(panelName) {
        const panel = this.panels.get(panelName);
        if (!panel || this.visiblePanels.has(panelName)) return;

        this.visiblePanels.add(panelName);

        switch (panelName) {
            case 'inventory':
                panel.style.right = '10px';
                this.updateInventoryPanel();
                break;
            case 'character':
                panel.style.left = '10px';
                this.updateCharacterPanel();
                break;
            case 'quests':
                panel.style.bottom = '10px';
                this.updateQuestPanel();
                break;
            case 'map':
                panel.style.opacity = '1';
                panel.style.pointerEvents = 'auto';
                break;
            case 'tycoon':
                panel.style.display = 'block';
                this.updateTycoonPanel();
                break;
        }
    }

    closePanel(panelName) {
        const panel = this.panels.get(panelName);
        if (!panel || !this.visiblePanels.has(panelName)) return;

        this.visiblePanels.delete(panelName);

        switch (panelName) {
            case 'inventory':
                panel.style.right = '-400px';
                break;
            case 'character':
                panel.style.left = '-400px';
                break;
            case 'quests':
                panel.style.bottom = '-400px';
                break;
            case 'map':
                panel.style.opacity = '0';
                panel.style.pointerEvents = 'none';
                break;
            case 'tycoon':
                panel.style.display = 'none';
                break;
        }
    }

    closeAllPanels() {
        const panelsToClose = Array.from(this.visiblePanels);
        panelsToClose.forEach(panelName => this.closePanel(panelName));
    }

    handleMouseClick(event) {
        // Handle clicks on UI elements
        // This would be expanded to handle specific UI interactions
    }

    updateStatsBar() {
        const player = scene.player;
        document.getElementById('player-name').textContent = `Player: ${player.name}`;
        document.getElementById('player-level').textContent = `Level: ${player.level}`;
        document.getElementById('player-health').textContent = `Health: ${player.health}/${player.maxHealth}`;
        document.getElementById('player-energy').textContent = `Energy: ${player.energy}/${player.maxEnergy}`;
        document.getElementById('player-currency').textContent = `Credits: ${player.currency}`;
        document.getElementById('player-crypto').textContent = `Crypto: ${player.cryptoCurrency}`;
    }

    updateInventoryPanel() {
        const content = document.getElementById('inventory-content');
        const items = inventorySystem.items;

        if (items.length === 0) {
            content.innerHTML = '<p>No items in inventory</p>';
            return;
        }

        let html = '<div style="max-height: 400px; overflow-y: auto;">';
        items.forEach(item => {
            html += `
                <div style="border: 1px solid #00ff00; margin: 5px 0; padding: 5px; border-radius: 3px;">
                    <strong>${item.name}</strong> (x${item.quantity})<br>
                    <small>Type: ${item.type} | Rarity: ${item.rarity}</small>
                </div>
            `;
        });
        html += '</div>';
        content.innerHTML = html;
    }

    updateCharacterPanel() {
        const content = document.getElementById('character-content');
        const player = scene.player;

        content.innerHTML = `
            <div style="margin-bottom: 15px;">
                <h4 style="margin: 5px 0; color: #ffff00;">Stats</h4>
                <div>Strength: ${player.stats.strength}</div>
                <div>Agility: ${player.stats.agility}</div>
                <div>Intelligence: ${player.stats.intelligence}</div>
                <div>Charisma: ${player.stats.charisma}</div>
                <div>Luck: ${player.stats.luck}</div>
            </div>

            <div style="margin-bottom: 15px;">
                <h4 style="margin: 5px 0; color: #ffff00;">Skills</h4>
                <div>Combat: ${player.skills.combat}</div>
                <div>Hacking: ${player.skills.hacking}</div>
                <div>Crafting: ${player.skills.crafting}</div>
                <div>Exploration: ${player.skills.exploration}</div>
                <div>Trading: ${player.skills.trading}</div>
            </div>

            <div style="margin-bottom: 15px;">
                <h4 style="margin: 5px 0; color: #ffff00;">Reputation</h4>
                <div>Corporate: ${player.reputation.corporate}</div>
                <div>Underground: ${player.reputation.underground}</div>
                <div>Hacker: ${player.reputation.hacker}</div>
                <div>Civilian: ${player.reputation.civilian}</div>
            </div>
        `;
    }

    updateQuestPanel() {
        const content = document.getElementById('quest-content');
        const activeQuests = scene.player.activeQuests;

        if (activeQuests.length === 0) {
            content.innerHTML = '<p>No active quests</p>';
            return;
        }

        let html = '<div style="max-height: 250px; overflow-y: auto;">';
        activeQuests.forEach(quest => {
            html += `
                <div style="border: 1px solid #ff00ff; margin: 5px 0; padding: 5px; border-radius: 3px;">
                    <strong>${quest.title || 'Unknown Quest'}</strong><br>
                    <small>${quest.description || 'No description available'}</small><br>
                    <small>Rewards: ${quest.rewards ? JSON.stringify(quest.rewards) : 'None'}</small>
                </div>
            `;
        });
        html += '</div>';
        content.innerHTML = html;
    }

    updateTycoonPanel() {
        if (!tycoonSystem) return;

        const stats = tycoonSystem.getTycoonStats();
        const resources = tycoonSystem.getResourceInfo();
        const buildings = tycoonSystem.getBuildingInfo();

        // Update overview
        document.getElementById('tycoon-level').textContent = stats.level;
        document.getElementById('tycoon-exp').textContent = stats.experience;
        document.getElementById('tycoon-exp-next').textContent = stats.experienceToNext;
        document.getElementById('tycoon-skill-chain').textContent = tycoonSystem.skillChain.join(' → ') || 'None';
        document.getElementById('tycoon-efficiency').textContent = Math.round(stats.efficiency * 100) + '%';

        // Update resources
        document.getElementById('tycoon-credits').textContent = Math.floor(resources.credits);
        document.getElementById('tycoon-crypto').textContent = resources.crypto.toFixed(2);
        document.getElementById('tycoon-energy').textContent = Math.floor(resources.energy);
        document.getElementById('tycoon-processing').textContent = Math.floor(resources.processingPower);

        // Update production rates
        document.getElementById('tycoon-crypto-rate').textContent = tycoonSystem.productionRates.cryptoMiners.toFixed(2);
        document.getElementById('tycoon-credits-rate').textContent = tycoonSystem.productionRates.tradingBots.toFixed(2);
        document.getElementById('tycoon-processing-rate').textContent = tycoonSystem.productionRates.dataCenters.toFixed(2);
        document.getElementById('tycoon-market-trend').textContent = stats.marketTrend;

        // Update buildings
        const buildingsContainer = document.getElementById('tycoon-buildings');
        buildingsContainer.innerHTML = '';

        const buildingIcons = {
            cryptoMiners: '⛏️',
            dataCenters: '🖥️',
            tradingBots: '📈',
            securityNodes: '🛡️',
            networkHubs: '🌐'
        };

        const buildingNames = {
            cryptoMiners: 'Crypto Miners',
            dataCenters: 'Data Centers',
            tradingBots: 'Trading Bots',
            securityNodes: 'Security Nodes',
            networkHubs: 'Network Hubs'
        };

        Object.keys(buildings).forEach(buildingType => {
            const building = buildings[buildingType];
            const cost = tycoonSystem.buildingCosts[buildingType];

            const buildingDiv = document.createElement('div');
            buildingDiv.style.cssText = `
                padding: 8px;
                background: rgba(0, 40, 80, 0.5);
                border-radius: 3px;
                border: 1px solid #00ffff;
                margin-bottom: 5px;
            `;

            buildingDiv.innerHTML = `
                <div style="font-weight: bold; margin-bottom: 5px;">
                    ${buildingIcons[buildingType]} ${buildingNames[buildingType]}
                </div>
                <div style="font-size: 10px; margin-bottom: 5px;">
                    Count: ${building.count} | Level: ${building.level}<br>
                    Efficiency: ${Math.round(building.efficiency * 100)}%<br>
                    Cost: ${cost.credits} credits, ${cost.crypto} crypto
                </div>
                <div style="display: flex; gap: 3px;">
                    <button onclick="tycoonSystem.buildBuilding('${buildingType}')"
                            style="background: #00ff00; color: black; border: none; padding: 3px 6px; border-radius: 2px; cursor: pointer; font-size: 9px;">
                        Build
                    </button>
                    <button onclick="tycoonSystem.upgradeBuilding('${buildingType}')"
                            style="background: #ffff00; color: black; border: none; padding: 3px 6px; border-radius: 2px; cursor: pointer; font-size: 9px;">
                        Upgrade
                    </button>
                </div>
            `;

            buildingsContainer.appendChild(buildingDiv);
        });

        // Update automation toggles
        const automationContainer = document.getElementById('tycoon-automation');
        automationContainer.innerHTML = '';

        const automationNames = {
            autoMining: 'Auto Mining',
            autoTrading: 'Auto Trading',
            autoDefense: 'Auto Defense',
            autoExpansion: 'Auto Expansion'
        };

        Object.keys(tycoonSystem.automation).forEach(autoType => {
            if (autoType === 'managerBots') return; // Skip manager bots for now

            const isEnabled = tycoonSystem.automation[autoType];
            const toggleDiv = document.createElement('div');
            toggleDiv.style.cssText = `
                padding: 5px 10px;
                background: ${isEnabled ? 'rgba(0, 100, 0, 0.5)' : 'rgba(100, 0, 0, 0.5)'};
                border-radius: 3px;
                border: 1px solid ${isEnabled ? '#00ff00' : '#ff0000'};
                cursor: pointer;
                font-size: 10px;
                text-align: center;
            `;

            toggleDiv.textContent = `${isEnabled ? '✅' : '❌'} ${automationNames[autoType]}`;
            toggleDiv.onclick = () => {
                tycoonSystem.toggleAutomation(autoType);
                this.updateTycoonPanel(); // Refresh the panel
            };

            automationContainer.appendChild(toggleDiv);
        });

        // Add manager section
        const managerDiv = document.createElement('div');
        managerDiv.style.cssText = `
            padding: 5px 10px;
            background: rgba(100, 100, 0, 0.5);
            border-radius: 3px;
            border: 1px solid #ffff00;
            cursor: pointer;
            font-size: 10px;
            text-align: center;
        `;

        managerDiv.innerHTML = `👔 Managers: ${tycoonSystem.automation.managerBots}`;
        managerDiv.onclick = () => {
            tycoonSystem.hireManager();
            this.updateTycoonPanel(); // Refresh the panel
        };

        automationContainer.appendChild(managerDiv);
    }

    showTutorialPanel() {
        if (!this.tutorialPanel) {
            this.createTutorialPanel();
        }
        this.tutorialPanel.style.display = 'block';
        this.updateTutorialPanel();
    }

    showHelpPanel() {
        if (!this.helpPanel) {
            this.createHelpPanel();
        }
        this.helpPanel.style.display = 'block';
        this.updateHelpPanel();
    }

    createTutorialPanel() {
        this.tutorialPanel = document.createElement('div');
        this.tutorialPanel.id = 'tutorial-panel';
        this.tutorialPanel.className = 'ui-panel';
        this.tutorialPanel.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 600px;
            height: 500px;
            background: rgba(0, 0, 0, 0.95);
            border: 2px solid #0088ff;
            border-radius: 8px;
            padding: 20px;
            color: #0088ff;
            font-family: monospace;
            font-size: 12px;
            z-index: 1003;
            overflow-y: auto;
            display: none;
        `;
        this.tutorialPanel.innerHTML = `
            <div style="border-bottom: 2px solid #0088ff; margin-bottom: 15px; padding-bottom: 10px;">
                <h2 style="margin: 0; color: #0088ff; text-align: center;">🎓 TYCOON TUTORIAL</h2>
                <button onclick="uiManager.tutorialPanel.style.display='none'" style="float: right; background: #ff0000; border: none; color: white; cursor: pointer; font-size: 14px;">✕</button>
            </div>

            <div id="tutorial-progress" style="margin-bottom: 15px; padding: 10px; background: rgba(0, 20, 80, 0.5); border-radius: 5px;">
                <div style="margin-bottom: 8px;"><strong>Progress:</strong> <span id="tutorial-progress-text">Not Started</span></div>
                <div style="width: 100%; height: 8px; background: rgba(255,255,255,0.2); border-radius: 4px;">
                    <div id="tutorial-progress-bar" style="height: 100%; background: #0088ff; border-radius: 4px; width: 0%; transition: width 0.3s;"></div>
                </div>
            </div>

            <div id="tutorial-content" style="margin-bottom: 15px; padding: 15px; background: rgba(0, 40, 120, 0.3); border-radius: 5px; min-height: 200px;">
                <!-- Tutorial content will be populated here -->
            </div>

            <div style="display: flex; gap: 10px; justify-content: center;">
                <button id="tutorial-prev-btn" onclick="tycoonSystem.tutorial.currentStep--; uiManager.updateTutorialPanel()" style="background: #666; color: white; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer;">⬅️ Previous</button>
                <button onclick="tycoonSystem.startTutorial(); uiManager.updateTutorialPanel()" style="background: #00ff00; color: black; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer;">▶️ Start Tutorial</button>
                <button onclick="tycoonSystem.advanceTutorial(); uiManager.updateTutorialPanel()" style="background: #ffff00; color: black; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer;">Next ➡️</button>
                <button onclick="tycoonSystem.skipTutorial(); uiManager.updateTutorialPanel()" style="background: #ff4444; color: white; border: none; padding: 10px 15px; border-radius: 5px; cursor: pointer;">⏭️ Skip Tutorial</button>
            </div>
        `;
        document.body.appendChild(this.tutorialPanel);
    }

    createHelpPanel() {
        this.helpPanel = document.createElement('div');
        this.helpPanel.id = 'help-panel';
        this.helpPanel.className = 'ui-panel';
        this.helpPanel.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 650px;
            height: 550px;
            background: rgba(0, 0, 0, 0.95);
            border: 2px solid #8800ff;
            border-radius: 8px;
            padding: 20px;
            color: #8800ff;
            font-family: monospace;
            font-size: 12px;
            z-index: 1003;
            overflow-y: auto;
            display: none;
        `;
        this.helpPanel.innerHTML = `
            <div style="border-bottom: 2px solid #8800ff; margin-bottom: 15px; padding-bottom: 10px;">
                <h2 style="margin: 0; color: #8800ff; text-align: center;">❓ HELP SYSTEM</h2>
                <button onclick="uiManager.helpPanel.style.display='none'" style="float: right; background: #ff0000; border: none; color: white; cursor: pointer; font-size: 14px;">✕</button>
            </div>

            <div style="margin-bottom: 15px;">
                <select id="help-topic-select" onchange="uiManager.updateHelpPanel()" style="width: 100%; padding: 8px; background: rgba(40, 0, 80, 0.5); border: 1px solid #8800ff; border-radius: 3px; color: #8800ff; font-family: monospace;">
                    <option value="general">🎯 General Overview</option>
                    <option value="buildings">🏗️ Buildings Guide</option>
                    <option value="automation">🤖 Automation Guide</option>
                    <option value="skills">🔗 Skill Chains Guide</option>
                    <option value="market">📊 Market Guide</option>
                    <option value="quests">📋 Quests & Achievements</option>
                </select>
            </div>

            <div id="help-content" style="padding: 15px; background: rgba(60, 0, 120, 0.3); border-radius: 5px; min-height: 300px; white-space: pre-line;">
                <!-- Help content will be populated here -->
            </div>

            <div style="margin-top: 15px; text-align: center; color: #888;">
                💡 Tip: Press T to open the tycoon panel anytime!
            </div>
        `;
        document.body.appendChild(this.helpPanel);
    }

    updateTutorialPanel() {
        if (!this.tutorialPanel) return;

        const progress = tycoonSystem.getTutorialProgress();
        const currentStep = tycoonSystem.getCurrentTutorialStep();

        // Update progress
        document.getElementById('tutorial-progress-text').textContent =
            progress.completed ? 'Completed!' :
            progress.active ? `Step ${progress.currentStep}/${progress.totalSteps}` :
            'Not Started';

        document.getElementById('tutorial-progress-bar').style.width = progress.progressPercent + '%';

        // Update content
        const contentDiv = document.getElementById('tutorial-content');
        if (currentStep) {
            contentDiv.innerHTML = `
                <h3 style="margin: 0 0 10px 0; color: #00aaff;">${currentStep.title}</h3>
                <p style="margin: 0 0 15px 0; line-height: 1.4;">${currentStep.message}</p>
                <div style="padding: 10px; background: rgba(0, 100, 200, 0.3); border-radius: 3px; border-left: 3px solid #00aaff;">
                    <strong>Action Required:</strong> ${currentStep.action}
                </div>
                ${currentStep.completed ? '<div style="margin-top: 10px; color: #00ff00;">✅ Step Completed!</div>' : ''}
            `;
        } else if (progress.completed) {
            contentDiv.innerHTML = `
                <h3 style="margin: 0 0 10px 0; color: #00ff00;">🎉 Tutorial Complete!</h3>
                <p style="margin: 0 0 15px 0; line-height: 1.4;">
                    Congratulations! You've completed the tycoon tutorial and learned all the basics of building and managing your empire.
                </p>
                <div style="padding: 10px; background: rgba(0, 200, 0, 0.3); border-radius: 3px;">
                    <strong>Rewards Earned:</strong><br>
                    • 5,000 Credits<br>
                    • 100 Crypto<br>
                    • 1,000 Experience<br>
                    • Complete understanding of tycoon mechanics!
                </div>
            `;
        } else {
            contentDiv.innerHTML = `
                <h3 style="margin: 0 0 10px 0; color: #888;">Tutorial Not Started</h3>
                <p style="margin: 0; line-height: 1.4;">
                    Ready to learn how to build your tycoon empire? Click "Start Tutorial" to begin your journey into automated wealth generation!
                </p>
            `;
        }

        // Update button states
        const prevBtn = document.getElementById('tutorial-prev-btn');
        if (prevBtn) {
            prevBtn.disabled = progress.currentStep <= 1;
            prevBtn.style.opacity = progress.currentStep <= 1 ? 0.5 : 1;
        }
    }

    updateHelpPanel() {
        if (!this.helpPanel) return;

        const select = document.getElementById('help-topic-select');
        const topic = select ? select.value : 'general';
        const helpData = tycoonSystem.getHelpTopic(topic);

        const contentDiv = document.getElementById('help-content');
        contentDiv.innerHTML = helpData.content;
    }

    showNotification(message, type = 'info', duration = 3000) {
        const notificationArea = document.getElementById('notification-area');

        const notification = document.createElement('div');
        notification.style.cssText = `
            background: rgba(0, 0, 0, 0.8);
            border-left: 4px solid ${this.getNotificationColor(type)};
            border-radius: 3px;
            padding: 8px 12px;
            margin-bottom: 5px;
            color: white;
            font-family: monospace;
            font-size: 11px;
            animation: slideIn 0.3s ease-out;
        `;

        notification.innerHTML = message;

        notificationArea.appendChild(notification);

        // Remove notification after duration
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, duration);
    }

    getNotificationColor(type) {
        switch (type) {
            case 'success': return '#00ff00';
            case 'warning': return '#ffff00';
            case 'error': return '#ff0000';
            default: return '#00ffff';
        }
    }
}

// Initialize input and UI systems
const inputManager = new InputManager(scene);
const uiManager = new UIManager();

// Global references for UI buttons and enhanced systems
window.uiManager = uiManager;
window.gameState = gameState;
window.worldGeneration = worldGeneration;
window.npcSystem = npcSystem;
window.achievementSystem = achievementSystem;
window.tycoonSystem = tycoonSystem;

// Enhanced render loop
let lastUpdateTime = Date.now();
let gameStartTime = Date.now();

function updateGame() {
    const currentTime = Date.now();
    const deltaTime = currentTime - lastUpdateTime;
    lastUpdateTime = currentTime;

    // Update player play time
    scene.player.playTime = Math.floor((currentTime - gameStartTime) / 1000);

    // Update all systems
    inputManager.update();
    characterCreation.update();
    bossSystem.update();
    economySystem.update();
    forgeSystem.update();
    combatSystem.update();
    inventorySystem.update();
    explorationSystem.update();
    questSystem.update();
    guildSystem.update();

    // Update enhanced systems
    worldGeneration.update();
    npcSystem.update();
    achievementSystem.update();
    tycoonSystem.update();
    tycoonVisuals.update();

    // Auto-save
    gameState.autoSave();

    // Check achievements
    gameProgression.checkAchievements();

    // Update UI
    uiManager.updateStatsBar();
}

// Start the game
function initializeGame() {
    console.log('=== CryptoScape Enhanced Game System ===');

    // Try to load existing game
    const loaded = gameState.loadGame();
    if (loaded) {
        uiManager.showNotification('Game loaded successfully!', 'success');
    } else {
        uiManager.showNotification('Starting new game...', 'info');
    }

    // Initialize navigation waypoints
    initializeNavigationWaypoints();

    console.log('Game initialized with enhanced systems!');
}

function initializeNavigationWaypoints() {
    // Create some key locations in the world
    navigationSystem.addWaypoint('spawn', {x: 0, z: 0}, 'Spawn Point', 'spawn');
    navigationSystem.addWaypoint('market', {x: 30, z: 20}, 'Central Market', 'shop');
    navigationSystem.addWaypoint('forge', {x: -25, z: 15}, 'Blacksmith Forge', 'crafting');
    navigationSystem.addWaypoint('tavern', {x: 15, z: -30}, 'Neon Tavern', 'social');
    navigationSystem.addWaypoint('dungeon_entrance', {x: -40, z: -20}, 'Dungeon Entrance', 'dungeon');
    navigationSystem.addWaypoint('boss_lair', {x: 45, z: -35}, 'Boss Lair', 'danger');

    // Connect waypoints with paths
    navigationSystem.connectWaypoints('spawn', 'market');
    navigationSystem.connectWaypoints('spawn', 'tavern');
    navigationSystem.connectWaypoints('market', 'forge');
    navigationSystem.connectWaypoints('tavern', 'dungeon_entrance');
    navigationSystem.connectWaypoints('forge', 'boss_lair');

    console.log('Navigation waypoints initialized!');
}

initializeGame();

engine.runRenderLoop(() => {
    updateGame();
    scene.render();
});

// Handle window resize
window.addEventListener('resize', () => {
    engine.resize();
});

// Demo functions for testing
function demonstrateEnhancedSystems() {
    console.log('=== Enhanced CryptoScape Systems Demo ===');

    // Test inventory
    console.log('Testing inventory system...');
    const testItem = {
        id: 'test_circuit',
        name: 'Test Circuit',
        quantity: 3,
        type: 'component',
        rarity: 'uncommon'
    };
    inventorySystem.addItem(testItem);
    uiManager.updateInventoryPanel();

    // Test notifications
    console.log('Testing notification system...');
    setTimeout(() => uiManager.showNotification('Welcome to CryptoScape Enhanced!', 'info'), 500);
    setTimeout(() => uiManager.showNotification('System test completed!', 'success'), 1500);
}

// Run enhanced demo
setTimeout(demonstrateEnhancedSystems, 1000);

// Demonstrate navigation system
setTimeout(() => {
    console.log('=== Navigation System Demo ===');
    console.log('Waypoints created:', navigationSystem.waypoints.size);

    // Test pathfinding to market
    const marketWaypoint = navigationSystem.waypoints.get('market');
    if (marketWaypoint) {
        console.log('Testing navigation to market...');
        const success = navigationSystem.navigateTo(marketWaypoint.position);
        console.log('Navigation to market:', success ? 'SUCCESS' : 'FAILED');
    }

    // Show navigation info after a delay
    setTimeout(() => {
        const navInfo = navigationSystem.getNavigationInfo();
        console.log('Navigation Status:', navInfo);
    }, 2000);
}, 2000);

// Demonstrate Tycoon System
setTimeout(() => {
    console.log('=== Tycoon System Demo ===');

    // Show initial tycoon stats
    console.log('Initial tycoon stats:', tycoonSystem.getTycoonStats());
    console.log('Initial resources:', tycoonSystem.getResourceInfo());

    // Add some skills to chain
    tycoonSystem.skillChainAdd('mining');
    tycoonSystem.skillChainAdd('trading');
    tycoonSystem.skillChainAdd('automation');

    // Build some buildings
    tycoonSystem.buildBuilding('cryptoMiners');
    tycoonSystem.buildBuilding('tradingBots');

    // Enable automation
    tycoonSystem.toggleAutomation('autoTrading');

    // Show updated stats
    setTimeout(() => {
        console.log('After setup - tycoon stats:', tycoonSystem.getTycoonStats());
        console.log('After setup - resources:', tycoonSystem.getResourceInfo());
        console.log('After setup - buildings:', tycoonSystem.getBuildingInfo());
    }, 1000);

    // Demonstrate resource generation over time
    setTimeout(() => {
        console.log('Resource generation demo (after 5 seconds):');
        console.log('Current resources:', tycoonSystem.getResourceInfo());
        console.log('Production rates:', tycoonSystem.productionRates);
    }, 5000);

}, 3000);

// Demonstrate Tutorial System
setTimeout(() => {
    console.log('=== Tutorial System Demo ===');
    console.log('🎓 Available tutorial methods:');
    console.log('• tycoonSystem.startTutorial() - Begin the tutorial');
    console.log('• tycoonSystem.advanceTutorial() - Move to next step');
    console.log('• tycoonSystem.skipTutorial() - Skip the tutorial');
    console.log('• tycoonSystem.getTutorialProgress() - Check progress');
    console.log('• uiManager.showTutorialPanel() - Open tutorial UI');
    console.log('• uiManager.showHelpPanel() - Open help system');

    console.log('\n❓ Help topics available:');
    tycoonSystem.getAllHelpTopics().forEach(topic => {
        console.log(`• ${topic}: ${tycoonSystem.getHelpTopic(topic).title}`);
    });

    console.log('\n🎮 Controls:');
    console.log('• T - Open tycoon panel');
    console.log('• Y - Quick tycoon actions (Ctrl+Y for instant build)');
    console.log('• ESC - Close panels');
}, 3500);

// Add some CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Game progression system
class GameProgression {
    constructor() {
        this.levelUpRewards = {
            5: { statPoints: 2, skillPoints: 1 },
            10: { statPoints: 3, skillPoints: 2, unlockFeature: 'guilds' },
            15: { statPoints: 4, skillPoints: 2, unlockFeature: 'advanced_crafting' },
            20: { statPoints: 5, skillPoints: 3, unlockFeature: 'boss_raids' }
        };
    }

    gainExperience(amount) {
        const player = scene.player;
        player.experience += amount;

        while (player.experience >= player.experienceToNext) {
            this.levelUp();
        }

        uiManager.updateStatsBar();
        uiManager.showNotification(`Gained ${amount} experience!`, 'success');
    }

    levelUp() {
        const player = scene.player;
        player.experience -= player.experienceToNext;
        player.level += 1;

        // Calculate next level experience requirement
        player.experienceToNext = Math.floor(100 * Math.pow(1.2, player.level - 1));

        // Health and energy scaling
        player.maxHealth = 100 + (player.level - 1) * 10;
        player.maxEnergy = 100 + (player.level - 1) * 5;
        player.health = player.maxHealth; // Full heal on level up
        player.energy = player.maxEnergy; // Full energy restore

        // Apply level rewards
        const rewards = this.levelUpRewards[player.level];
        if (rewards) {
            if (rewards.statPoints) {
                // Would add stat points to allocate
                uiManager.showNotification(`Level up! You have ${rewards.statPoints} stat points to allocate!`, 'success', 5000);
            }
            if (rewards.skillPoints) {
                // Would add skill points to allocate
                uiManager.showNotification(`You have ${rewards.skillPoints} skill points to allocate!`, 'success', 5000);
            }
            if (rewards.unlockFeature) {
                this.unlockFeature(rewards.unlockFeature);
            }
        }

        uiManager.showNotification(`LEVEL UP! You are now level ${player.level}!`, 'success', 5000);
        console.log(`Player leveled up to ${player.level}!`);
    }

    unlockFeature(feature) {
        switch (feature) {
            case 'guilds':
                uiManager.showNotification('Guild system unlocked! Press G to access guilds.', 'success', 5000);
                break;
            case 'advanced_crafting':
                uiManager.showNotification('Advanced crafting unlocked! New recipes available.', 'success', 5000);
                break;
            case 'boss_raids':
                uiManager.showNotification('Boss raids unlocked! Face powerful enemies for great rewards.', 'success', 5000);
                break;
        }
    }

    checkAchievements() {
        const player = scene.player;

        // Simple achievement checks
        if (player.level >= 5 && !player.achievements.includes('level_5')) {
            player.achievements.push('level_5');
            uiManager.showNotification('Achievement Unlocked: Level 5!', 'success');
            this.gainExperience(500); // Bonus experience
        }

        if (player.currency >= 5000 && !player.achievements.includes('wealthy')) {
            player.achievements.push('wealthy');
            uiManager.showNotification('Achievement Unlocked: Wealthy Trader!', 'success');
            this.gainExperience(300);
        }
    }
}

// Initialize game progression
const gameProgression = new GameProgression();

// Tycoon Visual System - Creates 3D buildings and animations
class TycoonVisualSystem {
    constructor(scene, tycoonSystem) {
        this.scene = scene;
        this.tycoonSystem = tycoonSystem;
        this.buildingMeshes = new Map();
        this.animations = new Map();
        this.particleSystems = new Map();

        // Building positions in the world
        this.buildingPositions = {
            cryptoMiners: new BABYLON.Vector3(-20, 0, 20),
            dataCenters: new BABYLON.Vector3(-10, 0, 20),
            tradingBots: new BABYLON.Vector3(0, 0, 20),
            securityNodes: new BABYLON.Vector3(10, 0, 20),
            networkHubs: new BABYLON.Vector3(20, 0, 20)
        };

        this.initializeVisuals();
        console.log('🎨 Tycoon Visual System initialized');
    }

    initializeVisuals() {
        this.createGroundArea();
        this.createAllBuildings();
        this.setupParticleEffects();
        this.createAmbientAnimations();
    }

    createGroundArea() {
        // Create a glowing platform for the tycoon area
        const platform = BABYLON.MeshBuilder.CreateGround('tycoon-platform', { width: 50, height: 30 }, this.scene);
        platform.position = new BABYLON.Vector3(0, -0.5, 15);

        const platformMaterial = new BABYLON.StandardMaterial('platform-mat', this.scene);
        platformMaterial.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.3);
        platformMaterial.emissiveColor = new BABYLON.Color3(0.05, 0.05, 0.15);
        platform.material = platformMaterial;

        // Add a subtle glow effect
        const glow = new BABYLON.GlowLayer('tycoon-glow', this.scene);
        glow.addIncludedOnlyMesh(platform);
        glow.intensity = 0.3;
    }

    createAllBuildings() {
        Object.keys(this.tycoonSystem.buildings).forEach(buildingType => {
            this.createBuilding(buildingType);
        });
    }

    createBuilding(buildingType) {
        const building = this.tycoonSystem.buildings[buildingType];
        const position = this.buildingPositions[buildingType];

        if (!position) return;

        // Create building container
        const container = new BABYLON.TransformNode(`${buildingType}-container`, this.scene);
        container.position = position.clone();

        // Create main building mesh based on type
        const buildingMesh = this.createBuildingMesh(buildingType, container);
        buildingMesh.metadata = { buildingType, level: building.level, count: building.count };

        // Create building label
        this.createBuildingLabel(buildingType, container);

        // Store reference
        this.buildingMeshes.set(buildingType, {
            container: container,
            mesh: buildingMesh,
            position: position,
            lastCount: building.count,
            lastLevel: building.level
        });

        // Initially hide if no buildings
        if (building.count === 0) {
            container.setEnabled(false);
        }

        return container;
    }

    createBuildingMesh(buildingType, parent) {
        let mesh;

        switch (buildingType) {
            case 'cryptoMiners':
                mesh = this.createCryptoMinerMesh(parent);
                break;
            case 'dataCenters':
                mesh = this.createDataCenterMesh(parent);
                break;
            case 'tradingBots':
                mesh = this.createTradingBotMesh(parent);
                break;
            case 'securityNodes':
                mesh = this.createSecurityNodeMesh(parent);
                break;
            case 'networkHubs':
                mesh = this.createNetworkHubMesh(parent);
                break;
            default:
                mesh = BABYLON.MeshBuilder.CreateBox(`${buildingType}-mesh`, { size: 2 }, this.scene);
        }

        mesh.parent = parent;
        return mesh;
    }

    createCryptoMinerMesh(parent) {
        // Create a futuristic mining rig
        const rig = new BABYLON.TransformNode('crypto-rig', this.scene);
        rig.parent = parent;

        // Main frame
        const frame = BABYLON.MeshBuilder.CreateBox('miner-frame', { width: 3, height: 1, depth: 2 }, this.scene);
        frame.position.y = 0.5;
        frame.parent = rig;

        const frameMat = new BABYLON.StandardMaterial('miner-frame-mat', this.scene);
        frameMat.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.5);
        frameMat.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.2);
        frame.material = frameMat;

        // Mining fans (rotating)
        for (let i = 0; i < 3; i++) {
            const fan = BABYLON.MeshBuilder.CreateCylinder(`miner-fan-${i}`, { height: 0.1, diameter: 1 }, this.scene);
            fan.position.set(-0.8 + i * 0.8, 0.6, 0.8);
            fan.parent = rig;

            const fanMat = new BABYLON.StandardMaterial(`fan-mat-${i}`, this.scene);
            fanMat.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.9);
            fan.material = fanMat;

            // Add rotation animation
            this.createRotationAnimation(fan, `fan-rotation-${i}`, 2 + i * 0.5);
        }

        // Status lights
        const lights = ['red', 'yellow', 'green'];
        lights.forEach((color, i) => {
            const light = BABYLON.MeshBuilder.CreateSphere(`status-light-${color}`, { diameter: 0.2 }, this.scene);
            light.position.set(1.2, 0.3 + i * 0.3, 0.8);
            light.parent = rig;

            const lightMat = new BABYLON.StandardMaterial(`light-mat-${color}`, this.scene);
            const colorValue = color === 'red' ? new BABYLON.Color3(1, 0, 0) :
                             color === 'yellow' ? new BABYLON.Color3(1, 1, 0) :
                             new BABYLON.Color3(0, 1, 0);
            lightMat.emissiveColor = colorValue;
            light.material = lightMat;
        });

        return rig;
    }

    createDataCenterMesh(parent) {
        // Create a data center with servers
        const dataCenter = new BABYLON.TransformNode('data-center', this.scene);
        dataCenter.parent = parent;

        // Main server rack
        const rack = BABYLON.MeshBuilder.CreateBox('server-rack', { width: 2, height: 4, depth: 1 }, this.scene);
        rack.position.y = 2;
        rack.parent = dataCenter;

        const rackMat = new BABYLON.StandardMaterial('rack-mat', this.scene);
        rackMat.diffuseColor = new BABYLON.Color3(0.2, 0.2, 0.4);
        rackMat.emissiveColor = new BABYLON.Color3(0.05, 0.05, 0.15);
        rack.material = rackMat;

        // Server units
        for (let i = 0; i < 6; i++) {
            const server = BABYLON.MeshBuilder.CreateBox(`server-${i}`, { width: 1.8, height: 0.4, depth: 0.9 }, this.scene);
            server.position.set(0, -1.2 + i * 0.6, 0);
            server.parent = dataCenter;

            const serverMat = new BABYLON.StandardMaterial(`server-mat-${i}`, this.scene);
            serverMat.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.3);
            serverMat.emissiveColor = new BABYLON.Color3(0.02, 0.02, 0.1);
            server.material = serverMat;

            // Blinking lights
            const light = BABYLON.MeshBuilder.CreateSphere(`server-light-${i}`, { diameter: 0.1 }, this.scene);
            light.position.set(0.7, 0, 0.4);
            light.parent = server;

            const lightMat = new BABYLON.StandardMaterial(`server-light-mat-${i}`, this.scene);
            lightMat.emissiveColor = new BABYLON.Color3(0, 1, 0);
            light.material = lightMat;

            this.createBlinkingAnimation(light, `server-blink-${i}`, 1 + Math.random());
        }

        return dataCenter;
    }

    createTradingBotMesh(parent) {
        // Create trading bot with holographic displays
        const bot = new BABYLON.TransformNode('trading-bot', this.scene);
        bot.parent = parent;

        // Bot base
        const base = BABYLON.MeshBuilder.CreateCylinder('bot-base', { height: 0.5, diameter: 2 }, this.scene);
        base.position.y = 0.25;
        base.parent = bot;

        const baseMat = new BABYLON.StandardMaterial('bot-base-mat', this.scene);
        baseMat.diffuseColor = new BABYLON.Color3(0.3, 0.5, 0.3);
        baseMat.emissiveColor = new BABYLON.Color3(0.1, 0.2, 0.1);
        base.material = baseMat;

        // Holographic screens
        for (let i = 0; i < 3; i++) {
            const screen = BABYLON.MeshBuilder.CreatePlane(`holo-screen-${i}`, { width: 1, height: 1.5 }, this.scene);
            const angle = (i * 2 * Math.PI) / 3;
            screen.position.set(Math.cos(angle) * 1.5, 1.5, Math.sin(angle) * 1.5);
            screen.rotation.y = angle;
            screen.parent = bot;

            const screenMat = new BABYLON.StandardMaterial(`screen-mat-${i}`, this.scene);
            screenMat.diffuseColor = new BABYLON.Color3(0, 0.5, 0);
            screenMat.emissiveColor = new BABYLON.Color3(0, 0.2, 0);
            screenMat.alpha = 0.7;
            screen.material = screenMat;

            // Add scrolling data effect
            this.createScrollingAnimation(screen, `screen-scroll-${i}`);
        }

        // Antenna
        const antenna = BABYLON.MeshBuilder.CreateCylinder('antenna', { height: 3, diameter: 0.1 }, this.scene);
        antenna.position.y = 2.5;
        antenna.parent = bot;

        const antennaMat = new BABYLON.StandardMaterial('antenna-mat', this.scene);
        antennaMat.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.8);
        antennaMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);
        antenna.material = antennaMat;

        return bot;
    }

    createSecurityNodeMesh(parent) {
        // Create security node with scanning beams
        const node = new BABYLON.TransformNode('security-node', this.scene);
        node.parent = parent;

        // Central tower
        const tower = BABYLON.MeshBuilder.CreateCylinder('security-tower', { height: 5, diameter: 1 }, this.scene);
        tower.position.y = 2.5;
        tower.parent = node;

        const towerMat = new BABYLON.StandardMaterial('tower-mat', this.scene);
        towerMat.diffuseColor = new BABYLON.Color3(0.5, 0.2, 0.2);
        towerMat.emissiveColor = new BABYLON.Color3(0.2, 0.05, 0.05);
        tower.material = towerMat;

        // Scanning dish
        const dish = BABYLON.MeshBuilder.CreateCylinder('scanning-dish', { height: 0.2, diameter: 2 }, this.scene);
        dish.position.y = 5.2;
        dish.parent = node;

        const dishMat = new BABYLON.StandardMaterial('dish-mat', this.scene);
        dishMat.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.3);
        dishMat.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        dish.material = dishMat;

        // Add rotation animation to dish
        this.createRotationAnimation(dish, 'dish-rotation', 0.5);

        // Warning lights
        const colors = [new BABYLON.Color3(1, 0, 0), new BABYLON.Color3(1, 0.5, 0), new BABYLON.Color3(0, 1, 0)];
        for (let i = 0; i < 3; i++) {
            const light = BABYLON.MeshBuilder.CreateSphere(`warning-light-${i}`, { diameter: 0.3 }, this.scene);
            light.position.set(0, 1 + i * 1.5, 0.6);
            light.parent = node;

            const lightMat = new BABYLON.StandardMaterial(`warning-mat-${i}`, this.scene);
            lightMat.emissiveColor = colors[i % colors.length];
            light.material = lightMat;

            this.createBlinkingAnimation(light, `warning-blink-${i}`, 2 + i * 0.5);
        }

        return node;
    }

    createNetworkHubMesh(parent) {
        // Create network hub with data streams
        const hub = new BABYLON.TransformNode('network-hub', this.scene);
        hub.parent = parent;

        // Central hub
        const central = BABYLON.MeshBuilder.CreateSphere('central-hub', { diameter: 2 }, this.scene);
        central.position.y = 1;
        central.parent = hub;

        const centralMat = new BABYLON.StandardMaterial('central-mat', this.scene);
        centralMat.diffuseColor = new BABYLON.Color3(0.2, 0.4, 0.6);
        centralMat.emissiveColor = new BABYLON.Color3(0.05, 0.15, 0.3);
        central.material = centralMat;

        // Connection nodes
        for (let i = 0; i < 6; i++) {
            const node = BABYLON.MeshBuilder.CreateSphere(`connection-node-${i}`, { diameter: 0.5 }, this.scene);
            const angle = (i * Math.PI * 2) / 6;
            node.position.set(Math.cos(angle) * 4, 1, Math.sin(angle) * 4);
            node.parent = hub;

            const nodeMat = new BABYLON.StandardMaterial(`node-mat-${i}`, this.scene);
            nodeMat.diffuseColor = new BABYLON.Color3(0.3, 0.5, 0.7);
            nodeMat.emissiveColor = new BABYLON.Color3(0.1, 0.2, 0.3);
            node.material = nodeMat;

            // Connection lines (using cylinders)
            const connection = BABYLON.MeshBuilder.CreateCylinder(`connection-${i}`, {
                height: 3,
                diameter: 0.1
            }, this.scene);
            connection.position.set(Math.cos(angle) * 2, 1, Math.sin(angle) * 2);
            connection.rotation.z = Math.PI / 2;
            connection.rotation.y = angle;
            connection.parent = hub;

            const connMat = new BABYLON.StandardMaterial(`conn-mat-${i}`, this.scene);
            connMat.diffuseColor = new BABYLON.Color3(0.5, 0.5, 0.8);
            connMat.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.3);
            connection.material = connMat;

            // Pulsing effect on connections
            this.createPulsingAnimation(connection, `connection-pulse-${i}`, 1 + Math.random());
        }

        return hub;
    }

    createBuildingLabel(buildingType, parent) {
        // Create floating text label
        const labelPlane = BABYLON.MeshBuilder.CreatePlane(`${buildingType}-label`, { width: 4, height: 1 }, this.scene);
        labelPlane.position.y = 6;
        labelPlane.parent = parent;

        // Create dynamic texture for text
        const texture = new BABYLON.DynamicTexture(`${buildingType}-texture`, { width: 512, height: 128 }, this.scene);
        const ctx = texture.getContext();

        const labelMat = new BABYLON.StandardMaterial(`${buildingType}-label-mat`, this.scene);
        labelMat.diffuseTexture = texture;
        labelMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.2);
        labelMat.backFaceCulling = false;
        labelPlane.material = labelMat;

        // Initial text
        this.updateBuildingLabel(buildingType, texture);
    }

    updateBuildingLabel(buildingType, texture) {
        const building = this.tycoonSystem.buildings[buildingType];
        const ctx = texture.getContext();

        // Clear and redraw
        ctx.clearRect(0, 0, 512, 128);
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 24px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${buildingType.replace(/([A-Z])/g, ' $1').toUpperCase()}`, 256, 40);
        ctx.font = '18px monospace';
        ctx.fillText(`Count: ${building.count} | Level: ${building.level}`, 256, 70);
        ctx.fillText(`Efficiency: ${(building.efficiency * 100).toFixed(0)}%`, 256, 95);

        texture.update();
    }

    createRotationAnimation(mesh, animationName, speed = 1) {
        const animation = new BABYLON.Animation(animationName, 'rotation.y', 30,
            BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);

        const keys = [
            { frame: 0, value: 0 },
            { frame: 120, value: 2 * Math.PI }
        ];

        animation.setKeys(keys);
        mesh.animations = [animation];
        this.scene.beginAnimation(mesh, 0, 120, true, speed);
        this.animations.set(animationName, { mesh, animation });
    }

    createBlinkingAnimation(mesh, animationName, interval = 1) {
        const animation = new BABYLON.Animation(animationName, 'material.emissiveColor',
            30 / interval, BABYLON.Animation.ANIMATIONTYPE_COLOR3, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);

        const keys = [
            { frame: 0, value: mesh.material.emissiveColor },
            { frame: 15, value: BABYLON.Color3.Black() },
            { frame: 30, value: mesh.material.emissiveColor }
        ];

        animation.setKeys(keys);
        mesh.animations = [animation];
        this.scene.beginAnimation(mesh, 0, 30, true);
        this.animations.set(animationName, { mesh, animation });
    }

    createPulsingAnimation(mesh, animationName, speed = 1) {
        const animation = new BABYLON.Animation(animationName, 'scaling',
            30 * speed, BABYLON.Animation.ANIMATIONTYPE_VECTOR3, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);

        const keys = [
            { frame: 0, value: new BABYLON.Vector3(1, 1, 1) },
            { frame: 15, value: new BABYLON.Vector3(1.2, 1.2, 1.2) },
            { frame: 30, value: new BABYLON.Vector3(1, 1, 1) }
        ];

        animation.setKeys(keys);
        mesh.animations = [animation];
        this.scene.beginAnimation(mesh, 0, 30, true);
        this.animations.set(animationName, { mesh, animation });
    }

    createScrollingAnimation(mesh, animationName) {
        const animation = new BABYLON.Animation(animationName, 'material.diffuseTexture.vOffset',
            30, BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);

        const keys = [
            { frame: 0, value: 0 },
            { frame: 120, value: 1 }
        ];

        animation.setKeys(keys);
        mesh.animations = [animation];
        this.scene.beginAnimation(mesh, 0, 120, true, 0.5);
        this.animations.set(animationName, { mesh, animation });
    }

    setupParticleEffects() {
        // Create particle systems for different buildings
        Object.keys(this.buildingMeshes).forEach(buildingType => {
            this.createBuildingParticles(buildingType);
        });
    }

    createBuildingParticles(buildingType) {
        const buildingData = this.buildingMeshes.get(buildingType);
        if (!buildingData) return;

        const position = buildingData.position.clone();
        position.y += 3; // Above the building

        let particleSystem;

        switch (buildingType) {
            case 'cryptoMiners':
                // Digital particles for mining
                particleSystem = this.createDigitalParticles(position, new BABYLON.Color4(0, 1, 1, 0.6));
                break;
            case 'dataCenters':
                // Data stream particles
                particleSystem = this.createDataParticles(position, new BABYLON.Color4(0, 0.5, 1, 0.4));
                break;
            case 'tradingBots':
                // Money particles
                particleSystem = this.createMoneyParticles(position, new BABYLON.Color4(0, 1, 0, 0.5));
                break;
            case 'securityNodes':
                // Warning particles
                particleSystem = this.createWarningParticles(position, new BABYLON.Color4(1, 0.5, 0, 0.4));
                break;
            case 'networkHubs':
                // Network particles
                particleSystem = this.createNetworkParticles(position, new BABYLON.Color4(1, 0, 1, 0.3));
                break;
        }

        if (particleSystem) {
            this.particleSystems.set(buildingType, particleSystem);
            particleSystem.start();
        }
    }

    createDigitalParticles(position, color) {
        const particleSystem = new BABYLON.ParticleSystem('digital-particles', 200, this.scene);
        particleSystem.particleTexture = null; // Use default particle
        particleSystem.emitter = position;
        particleSystem.minEmitBox = new BABYLON.Vector3(-1, -1, -1);
        particleSystem.maxEmitBox = new BABYLON.Vector3(1, 1, 1);
        particleSystem.color1 = color;
        particleSystem.color2 = new BABYLON.Color4(color.r * 0.5, color.g * 0.5, color.b * 0.5, color.a);
        particleSystem.minSize = 0.1;
        particleSystem.maxSize = 0.3;
        particleSystem.minLifeTime = 1;
        particleSystem.maxLifeTime = 3;
        particleSystem.emitRate = 50;
        particleSystem.direction1 = new BABYLON.Vector3(-1, 1, -1);
        particleSystem.direction2 = new BABYLON.Vector3(1, 2, 1);
        particleSystem.gravity = new BABYLON.Vector3(0, -2, 0);
        return particleSystem;
    }

    createDataParticles(position, color) {
        const particleSystem = new BABYLON.ParticleSystem('data-particles', 100, this.scene);
        particleSystem.emitter = position;
        particleSystem.minEmitBox = new BABYLON.Vector3(-0.5, 0, -0.5);
        particleSystem.maxEmitBox = new BABYLON.Vector3(0.5, 1, 0.5);
        particleSystem.color1 = color;
        particleSystem.color2 = new BABYLON.Color4(0, 0, 0, 0);
        particleSystem.minSize = 0.05;
        particleSystem.maxSize = 0.15;
        particleSystem.minLifeTime = 2;
        particleSystem.maxLifeTime = 5;
        particleSystem.emitRate = 30;
        particleSystem.direction1 = new BABYLON.Vector3(-0.5, 0.5, -0.5);
        particleSystem.direction2 = new BABYLON.Vector3(0.5, 1.5, 0.5);
        return particleSystem;
    }

    createMoneyParticles(position, color) {
        const particleSystem = new BABYLON.ParticleSystem('money-particles', 80, this.scene);
        particleSystem.emitter = position;
        particleSystem.minEmitBox = new BABYLON.Vector3(-1, 0, -1);
        particleSystem.maxEmitBox = new BABYLON.Vector3(1, 2, 1);
        particleSystem.color1 = color;
        particleSystem.color2 = new BABYLON.Color4(color.r, color.g * 0.8, color.b * 0.5, 0);
        particleSystem.minSize = 0.1;
        particleSystem.maxSize = 0.4;
        particleSystem.minLifeTime = 1.5;
        particleSystem.maxLifeTime = 4;
        particleSystem.emitRate = 25;
        particleSystem.direction1 = new BABYLON.Vector3(-1, 0.5, -1);
        particleSystem.direction2 = new BABYLON.Vector3(1, 2, 1);
        particleSystem.gravity = new BABYLON.Vector3(0, -1, 0);
        return particleSystem;
    }

    createWarningParticles(position, color) {
        const particleSystem = new BABYLON.ParticleSystem('warning-particles', 60, this.scene);
        particleSystem.emitter = position;
        particleSystem.minEmitBox = new BABYLON.Vector3(-0.8, 0, -0.8);
        particleSystem.maxEmitBox = new BABYLON.Vector3(0.8, 1.5, 0.8);
        particleSystem.color1 = color;
        particleSystem.color2 = new BABYLON.Color4(color.r * 0.7, color.g * 0.3, color.b * 0.1, 0);
        particleSystem.minSize = 0.08;
        particleSystem.maxSize = 0.25;
        particleSystem.minLifeTime = 1;
        particleSystem.maxLifeTime = 2.5;
        particleSystem.emitRate = 20;
        particleSystem.direction1 = new BABYLON.Vector3(-0.5, 0.2, -0.5);
        particleSystem.direction2 = new BABYLON.Vector3(0.5, 1, 0.5);
        return particleSystem;
    }

    createNetworkParticles(position, color) {
        const particleSystem = new BABYLON.ParticleSystem('network-particles', 120, this.scene);
        particleSystem.emitter = position;
        particleSystem.minEmitBox = new BABYLON.Vector3(-2, 0, -2);
        particleSystem.maxEmitBox = new BABYLON.Vector3(2, 3, 2);
        particleSystem.color1 = color;
        particleSystem.color2 = new BABYLON.Color4(color.r * 0.8, color.g * 0.2, color.b * 0.8, 0);
        particleSystem.minSize = 0.03;
        particleSystem.maxSize = 0.12;
        particleSystem.minLifeTime = 3;
        particleSystem.maxLifeTime = 7;
        particleSystem.emitRate = 40;
        particleSystem.direction1 = new BABYLON.Vector3(-1, 0.5, -1);
        particleSystem.direction2 = new BABYLON.Vector3(1, 1.5, 1);
        return particleSystem;
    }

    createAmbientAnimations() {
        // Add subtle ambient animations to the entire tycoon area
        this.buildingMeshes.forEach((buildingData, buildingType) => {
            const container = buildingData.container;

            // Gentle floating animation
            const floatAnimation = new BABYLON.Animation(`${buildingType}-float`, 'position.y', 30,
                BABYLON.Animation.ANIMATIONTYPE_FLOAT, BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE);

            const baseY = buildingData.position.y;
            const keys = [
                { frame: 0, value: baseY },
                { frame: 60, value: baseY + 0.2 },
                { frame: 120, value: baseY }
            ];

            floatAnimation.setKeys(keys);
            container.animations = [floatAnimation];
            this.scene.beginAnimation(container, 0, 120, true, 0.3 + Math.random() * 0.2);
        });
    }

    update() {
        // Update building visibility and scaling based on tycoon system
        this.buildingMeshes.forEach((buildingData, buildingType) => {
            const tycoonBuilding = this.tycoonSystem.buildings[buildingType];
            const container = buildingData.container;

            // Show/hide based on building count
            const shouldBeVisible = tycoonBuilding.count > 0;
            if (container.isEnabled() !== shouldBeVisible) {
                container.setEnabled(shouldBeVisible);
            }

            // Update scale based on building count and level
            if (shouldBeVisible) {
                const scaleFactor = 1 + Math.log(tycoonBuilding.count + 1) * 0.2 + (tycoonBuilding.level - 1) * 0.1;
                container.scaling = new BABYLON.Vector3(scaleFactor, scaleFactor, scaleFactor);

                // Update building metadata
                buildingData.mesh.metadata = {
                    buildingType,
                    level: tycoonBuilding.level,
                    count: tycoonBuilding.count
                };

                // Update particle effects based on production
                const particleSystem = this.particleSystems.get(buildingType);
                if (particleSystem) {
                    const productionRate = this.tycoonSystem.productionRates[buildingType];
                    particleSystem.emitRate = Math.max(10, Math.min(100, productionRate * 20));
                }
            }

            // Update building labels
            if (buildingData.lastCount !== tycoonBuilding.count || buildingData.lastLevel !== tycoonBuilding.level) {
                const texture = this.scene.getTextureByName(`${buildingType}-texture`);
                if (texture) {
                    this.updateBuildingLabel(buildingType, texture);
                }
                buildingData.lastCount = tycoonBuilding.count;
                buildingData.lastLevel = tycoonBuilding.level;
            }
        });

        // Update particle system activity based on automation
        this.particleSystems.forEach((particleSystem, buildingType) => {
            const isAutomated = this.tycoonSystem.automation.autoMining ||
                              this.tycoonSystem.automation.autoTrading ||
                              this.tycoonSystem.automation.autoDefense ||
                              this.tycoonSystem.automation.autoExpansion;

            if (isAutomated && !particleSystem.isStarted()) {
                particleSystem.start();
            } else if (!isAutomated && particleSystem.isStarted()) {
                particleSystem.stop();
            }
        });
    }

    // Cleanup method
    dispose() {
        this.buildingMeshes.forEach(buildingData => {
            if (buildingData.container) {
                buildingData.container.dispose();
            }
        });

        this.particleSystems.forEach(particleSystem => {
            particleSystem.dispose();
        });

        this.animations.forEach(animationData => {
            this.scene.stopAnimation(animationData.mesh);
        });

        console.log('🗑️ Tycoon Visual System disposed');
    }
}

// Test game progression
setTimeout(() => {
    gameProgression.gainExperience(50);
    setTimeout(() => gameProgression.gainExperience(60), 1000);
}, 2000);

// Event system for game notifications
class EventManager {
    constructor() {
        this.events = new Map();
        this.timers = new Map();
        this.randomEvents = [
            {
                id: 'random_encounter',
                name: 'Random Encounter',
                description: 'You encounter a wandering cyber-enforcer!',
                probability: 0.1,
                action: () => {
                    uiManager.showNotification('A cyber-enforcer appears! Press F to fight or R to run!', 'warning', 5000);
                    // Would trigger combat system
                }
            },
            {
                id: 'lucky_find',
                name: 'Lucky Find',
                description: 'You found some valuable scrap metal!',
                probability: 0.05,
                action: () => {
                    inventorySystem.addItem({
                        id: 'scrap_metal',
                        name: 'Scrap Metal',
                        quantity: Math.floor(Math.random() * 5) + 1,
                        type: 'material',
                        rarity: 'common'
                    });
                    uiManager.showNotification('Lucky find! You discovered some scrap metal!', 'success');
                }
            },
            {
                id: 'energy_boost',
                name: 'Energy Boost',
                description: 'You feel energized!',
                probability: 0.08,
                action: () => {
                    const player = scene.player;
                    player.energy = Math.min(player.maxEnergy, player.energy + 20);
                    uiManager.showNotification('Energy boost! +20 energy!', 'success');
                }
            }
        ];
    }

    on(eventName, callback) {
        if (!this.events.has(eventName)) {
            this.events.set(eventName, []);
        }
        this.events.get(eventName).push(callback);
    }

    emit(eventName, data) {
        const callbacks = this.events.get(eventName);
        if (callbacks) {
            callbacks.forEach(callback => callback(data));
        }
    }

    setTimer(eventName, delay, data) {
        const timerId = setTimeout(() => {
            this.emit(eventName, data);
            this.timers.delete(timerId);
        }, delay);
        this.timers.set(timerId, eventName);
    }

    clearTimer(timerId) {
        clearTimeout(timerId);
        this.timers.delete(timerId);
    }

    triggerRandomEvent() {
        const random = Math.random();
        let cumulativeProbability = 0;

        for (const event of this.randomEvents) {
            cumulativeProbability += event.probability;
            if (random <= cumulativeProbability) {
                event.action();
                return event;
            }
        }

        return null;
    }

    startPeriodicEvents() {
        // Random events every 30-60 seconds
        setInterval(() => {
            this.triggerRandomEvent();
        }, Math.random() * 30000 + 30000);

        // Regular updates
        setInterval(() => {
            this.emit('game_tick', { timestamp: Date.now() });
        }, 1000);
    }
}

// Initialize event system
const eventManager = new EventManager();

// Set up event listeners
eventManager.on('player_damaged', (data) => {
    uiManager.showNotification(`You took ${data.damage} damage!`, 'error');
});

eventManager.on('player_healed', (data) => {
    uiManager.showNotification(`Healed for ${data.amount} HP!`, 'success');
});

eventManager.on('item_obtained', (data) => {
    uiManager.showNotification(`Obtained: ${data.item.name} x${data.item.quantity}`, 'success');
});

eventManager.on('experience_gained', (data) => {
    gameProgression.gainExperience(data.amount);
});

// Start periodic events
eventManager.startPeriodicEvents();

// Mark final TODO as completed
console.log('=== ALL ENHANCED SYSTEMS LOADED ===');
console.log('🎮 Enhanced CryptoScape Features:');
console.log('✅ Game State Management (Save/Load)');
console.log('✅ Combat, Inventory & Exploration Systems');
console.log('✅ Enhanced Quest System with Objectives & Rewards');
console.log('✅ Procedural World Generation with Biomes & Landmarks');
console.log('✅ NPC Interaction System with Dialogue & Relationships');
console.log('✅ Advanced Crafting with Stations & Specializations');
console.log('✅ Comprehensive Achievement System');
console.log('✅ User Input & Keyboard Controls');
console.log('✅ UI Overlay System');
console.log('✅ Game Progression & Leveling');
console.log('✅ Event System & Notifications');
console.log('');
console.log('🎯 Controls:');
console.log('I - Inventory | C - Character | M - Map | Q - Quests');
console.log('WASD/Arrow Keys - Movement | ESC - Close Panels');
console.log('Ctrl+S - Manual Save | Ctrl+N - Toggle Nav Debug');
console.log('Ctrl+P - Navigate to Random Position | Ctrl+X - Stop Navigation');
console.log('');
console.log('🚀 Game is ready to play!');