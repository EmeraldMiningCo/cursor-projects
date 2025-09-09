import Combat from './combat.js';
import Inventory from './inventory.js';

class Dungeons {
    constructor(scene) {
        this.scene = scene;
        this.combat = new Combat(scene);
        this.inventory = new Inventory(scene);

        // Dungeon state
        this.currentDungeon = null;
        this.dungeonLevel = 1;
        this.playerPosition = { x: 0, y: 0 };
        this.dungeonGrid = [];
        this.rooms = [];
        this.corridors = [];
        this.enemies = [];
        this.chests = [];
        this.traps = [];
        this.events = [];

        // Dungeon configuration
        this.dungeonConfig = {
            gridSize: { width: 50, height: 50 },
            minRoomSize: 3,
            maxRoomSize: 8,
            maxRooms: 15,
            minCorridorLength: 2,
            maxCorridorLength: 6,
            enemySpawnRate: 0.3,
            chestSpawnRate: 0.2,
            trapSpawnRate: 0.15,
            eventSpawnRate: 0.1
        };

        // Dungeon types with different themes
        this.dungeonTypes = {
            'corporate_tower': {
                name: 'Corporate Tower',
                description: 'High-tech corporate facility with security drones and data vaults',
                theme: 'cyberpunk',
                enemyTypes: ['security_drone', 'corporate_guard', 'executive_assassin'],
                lootTable: ['encryption_key', 'corporate_data_chip', 'security_pass', 'prototype_weapon'],
                hazards: ['laser_grid', 'security_camera', 'auto_turret']
            },
            'underground_bunker': {
                name: 'Underground Bunker',
                description: 'Abandoned military bunker with automated defenses',
                theme: 'military',
                enemyTypes: ['combat_drone', 'mutant_soldier', 'defense_turret'],
                lootTable: ['military_rations', 'experimental_weapon', 'power_armor', 'ancient_artifact'],
                hazards: ['radiation_zone', 'explosive_trap', 'gas_leak']
            }
        };

        this.initializeDungeon();
    }

    initializeDungeon() {
        this.dungeonGrid = Array(this.dungeonConfig.gridSize.height)
            .fill()
            .map(() => Array(this.dungeonConfig.gridSize.width).fill(0));
        this.rooms = [];
        this.corridors = [];
        this.enemies = [];
        this.chests = [];
        this.traps = [];
        this.events = [];
    }

    genProcedural(dungeonType = 'corporate_tower', level = 1) {
        this.currentDungeon = dungeonType;
        this.dungeonLevel = level;

        console.log(`Generating ${this.dungeonTypes[dungeonType].name} - Level ${level}`);

        // Generate dungeon layout
        this.generateRooms();
        this.generateCorridors();
        this.placeEntrancesAndExits();

        // Populate dungeon
        this.spawnEnemies();
        this.placeChests();
        this.placeTraps();
        this.generateEvents();

        // Apply difficulty scaling
        this.applyDifficultyScaling();

        console.log(`Dungeon generated with ${this.rooms.length} rooms, ${this.enemies.length} enemies, ${this.chests.length} chests`);
        return this.getDungeonSummary();
    }

    generateRooms() {
        const maxAttempts = 100;
        let attempts = 0;

        while (this.rooms.length < this.dungeonConfig.maxRooms && attempts < maxAttempts) {
            const room = this.generateRandomRoom();

            if (this.canPlaceRoom(room)) {
                this.placeRoom(room);
                this.rooms.push(room);
            }
            attempts++;
        }
    }

    generateRandomRoom() {
        const width = Math.floor(Math.random() * (this.dungeonConfig.maxRoomSize - this.dungeonConfig.minRoomSize + 1)) + this.dungeonConfig.minRoomSize;
        const height = Math.floor(Math.random() * (this.dungeonConfig.maxRoomSize - this.dungeonConfig.minRoomSize + 1)) + this.dungeonConfig.minRoomSize;
        const x = Math.floor(Math.random() * (this.dungeonConfig.gridSize.width - width - 2)) + 1;
        const y = Math.floor(Math.random() * (this.dungeonConfig.gridSize.height - height - 2)) + 1;

        return {
            x, y, width, height,
            centerX: x + Math.floor(width / 2),
            centerY: y + Math.floor(height / 2),
            type: this.getRandomRoomType(),
            enemies: [],
            chests: [],
            traps: [],
            visited: false
        };
    }

    getRandomRoomType() {
        const roomTypes = ['standard', 'treasure', 'enemy', 'hazard', 'special'];
        const weights = [0.5, 0.15, 0.2, 0.1, 0.05];

        const random = Math.random();
        let cumulativeWeight = 0;

        for (let i = 0; i < roomTypes.length; i++) {
            cumulativeWeight += weights[i];
            if (random <= cumulativeWeight) {
                return roomTypes[i];
            }
        }

        return 'standard';
    }

    canPlaceRoom(room) {
        // Check bounds
        if (room.x < 0 || room.y < 0 ||
            room.x + room.width >= this.dungeonConfig.gridSize.width ||
            room.y + room.height >= this.dungeonConfig.gridSize.height) {
            return false;
        }

        // Check for overlap with existing rooms
        for (let y = room.y - 1; y < room.y + room.height + 1; y++) {
            for (let x = room.x - 1; x < room.x + room.width + 1; x++) {
                if (this.dungeonGrid[y][x] !== 0) {
                    return false;
                }
            }
        }

        return true;
    }

    placeRoom(room) {
        for (let y = room.y; y < room.y + room.height; y++) {
            for (let x = room.x; x < room.x + room.width; x++) {
                this.dungeonGrid[y][x] = 1; // 1 = floor/walkable
            }
        }
    }

    generateCorridors() {
        // Connect rooms with corridors
        for (let i = 1; i < this.rooms.length; i++) {
            const roomA = this.rooms[i - 1];
            const roomB = this.rooms[i];

            this.connectRooms(roomA, roomB);
        }
    }

    connectRooms(roomA, roomB) {
        const pointA = { x: roomA.centerX, y: roomA.centerY };
        const pointB = { x: roomB.centerX, y: roomB.centerY };

        const corridor = {
            points: [],
            type: 'corridor'
        };

        // Horizontal then vertical
        if (Math.random() > 0.5) {
            this.addHorizontalCorridor(corridor, pointA.x, pointB.x, pointA.y);
            this.addVerticalCorridor(corridor, pointA.y, pointB.y, pointB.x);
        } else {
            // Vertical then horizontal
            this.addVerticalCorridor(corridor, pointA.y, pointB.y, pointA.x);
            this.addHorizontalCorridor(corridor, pointA.x, pointB.x, pointB.y);
        }

        this.corridors.push(corridor);
    }

    addHorizontalCorridor(corridor, x1, x2, y) {
        const startX = Math.min(x1, x2);
        const endX = Math.max(x1, x2);

        for (let x = startX; x <= endX; x++) {
            if (this.dungeonGrid[y][x] === 0) {
                this.dungeonGrid[y][x] = 1;
                corridor.points.push({ x, y });
            }
        }
    }

    addVerticalCorridor(corridor, y1, y2, x) {
        const startY = Math.min(y1, y2);
        const endY = Math.max(y1, y2);

        for (let y = startY; y <= endY; y++) {
            if (this.dungeonGrid[y][x] === 0) {
                this.dungeonGrid[y][x] = 1;
                corridor.points.push({ x, y });
            }
        }
    }

    placeEntrancesAndExits() {
        if (this.rooms.length === 0) return;

        // Entrance is always in the first room
        this.rooms[0].isEntrance = true;

        // Exit is always in the last room
        const lastRoom = this.rooms[this.rooms.length - 1];
        lastRoom.isExit = true;

        // Mark entrance and exit on grid
        this.dungeonGrid[this.rooms[0].centerY][this.rooms[0].centerX] = 2; // 2 = entrance
        this.dungeonGrid[lastRoom.centerY][lastRoom.centerX] = 3; // 3 = exit
    }

    spawnEnemies() {
        const dungeonType = this.dungeonTypes[this.currentDungeon];
        const baseSpawnRate = this.dungeonConfig.enemySpawnRate;

        this.rooms.forEach(room => {
            if (Math.random() < baseSpawnRate) {
                const enemyCount = Math.floor(Math.random() * 3) + 1; // 1-3 enemies per room

                for (let i = 0; i < enemyCount; i++) {
                    const enemyType = dungeonType.enemyTypes[Math.floor(Math.random() * dungeonType.enemyTypes.length)];
                    const enemy = this.createEnemy(enemyType, room);
                    this.enemies.push(enemy);
                    room.enemies.push(enemy);
                }
            }
        });
    }

    createEnemy(type, room) {
        const enemyTemplates = {
            'security_drone': {
                name: 'Security Drone',
                health: 50 + (this.dungeonLevel * 10),
                damage: 15 + (this.dungeonLevel * 3),
                armor: 5,
                type: 'cyber',
                loot: ['scrap_metal', 'basic_circuit']
            },
            'corporate_guard': {
                name: 'Corporate Guard',
                health: 80 + (this.dungeonLevel * 15),
                damage: 20 + (this.dungeonLevel * 4),
                armor: 10,
                type: 'physical',
                loot: ['corporate_data_chip', 'security_pass']
            },
            'executive_assassin': {
                name: 'Executive Assassin',
                health: 60 + (this.dungeonLevel * 12),
                damage: 25 + (this.dungeonLevel * 5),
                armor: 8,
                type: 'cyber',
                loot: ['encryption_key', 'prototype_weapon']
            }
        };

        const template = enemyTemplates[type] || enemyTemplates['security_drone'];
        const enemy = {
            ...template,
            id: `enemy_${Date.now()}_${Math.random()}`,
            position: {
                x: room.x + Math.floor(Math.random() * room.width),
                y: room.y + Math.floor(Math.random() * room.height)
            },
            room: room,
            status: 'idle',
            lastAttack: 0,
            defeated: false
        };

        return enemy;
    }

    placeChests() {
        const dungeonType = this.dungeonTypes[this.currentDungeon];

        this.rooms.forEach(room => {
            if (Math.random() < this.dungeonConfig.chestSpawnRate) {
                const chest = {
                    id: `chest_${Date.now()}_${Math.random()}`,
                    position: {
                        x: room.x + Math.floor(Math.random() * room.width),
                        y: room.y + Math.floor(Math.random() * room.height)
                    },
                    room: room,
                    isOpen: false,
                    lootTable: dungeonType.lootTable,
                    rarity: this.getChestRarity()
                };

                this.chests.push(chest);
                room.chests.push(chest);
            }
        });
    }

    getChestRarity() {
        const rand = Math.random();
        if (rand < 0.6) return 'common';
        if (rand < 0.85) return 'uncommon';
        if (rand < 0.95) return 'rare';
        return 'legendary';
    }

    placeTraps() {
        const dungeonType = this.dungeonTypes[this.currentDungeon];

        this.rooms.forEach(room => {
            if (Math.random() < this.dungeonConfig.trapSpawnRate) {
                const trap = {
                    id: `trap_${Date.now()}_${Math.random()}`,
                    position: {
                        x: room.x + Math.floor(Math.random() * room.width),
                        y: room.y + Math.floor(Math.random() * room.height)
                    },
                    room: room,
                    type: dungeonType.hazards[Math.floor(Math.random() * dungeonType.hazards.length)],
                    isTriggered: false,
                    damage: 20 + (this.dungeonLevel * 5),
                    effect: this.getTrapEffect()
                };

                this.traps.push(trap);
                room.traps.push(trap);
            }
        });
    }

    getTrapEffect() {
        const effects = ['damage', 'poison', 'stun', 'slow', 'teleport'];
        return effects[Math.floor(Math.random() * effects.length)];
    }

    generateEvents() {
        this.rooms.forEach(room => {
            if (Math.random() < this.dungeonConfig.eventSpawnRate) {
                const event = {
                    id: `event_${Date.now()}_${Math.random()}`,
                    position: {
                        x: room.x + Math.floor(Math.random() * room.width),
                        y: room.y + Math.floor(Math.random() * room.height)
                    },
                    room: room,
                    type: this.getRandomEventType(),
                    isTriggered: false,
                    data: {}
                };

                this.events.push(event);
                room.events = room.events || [];
                room.events.push(event);
            }
        });
    }

    getRandomEventType() {
        const eventTypes = [
            'merchant', 'puzzle', 'ambush', 'treasure_hunt',
            'mysterious_artifact', 'hidden_passage', 'time_challenge'
        ];
        return eventTypes[Math.floor(Math.random() * eventTypes.length)];
    }

    applyDifficultyScaling() {
        // Scale enemy stats based on dungeon level
        const scalingFactor = 1 + (this.dungeonLevel - 1) * 0.2; // 20% increase per level

        this.enemies.forEach(enemy => {
            enemy.health = Math.floor(enemy.health * scalingFactor);
            enemy.damage = Math.floor(enemy.damage * scalingFactor);
            enemy.armor = Math.floor(enemy.armor * scalingFactor);
        });

        // Increase trap damage
        this.traps.forEach(trap => {
            trap.damage = Math.floor(trap.damage * scalingFactor);
        });
    }

    // Player interaction methods
    movePlayer(direction) {
        const newPosition = { ...this.playerPosition };

        switch (direction) {
            case 'north': newPosition.y--; break;
            case 'south': newPosition.y++; break;
            case 'east': newPosition.x++; break;
            case 'west': newPosition.x--; break;
        }

        if (this.isValidMove(newPosition)) {
            this.playerPosition = newPosition;
            this.checkRoomEntry();
            this.checkForEncounters();
            return true;
        }

        return false;
    }

    isValidMove(position) {
        if (position.x < 0 || position.y < 0 ||
            position.x >= this.dungeonConfig.gridSize.width ||
            position.y >= this.dungeonConfig.gridSize.height) {
            return false;
        }

        return this.dungeonGrid[position.y][position.x] !== 0; // 0 = wall
    }

    checkRoomEntry() {
        const currentRoom = this.getCurrentRoom();
        if (currentRoom && !currentRoom.visited) {
            currentRoom.visited = true;
            this.onRoomDiscovered(currentRoom);
        }
    }

    checkForEncounters() {
        const currentRoom = this.getCurrentRoom();
        if (!currentRoom) return;

        // Check for enemies
        const enemiesInRoom = currentRoom.enemies.filter(enemy => !enemy.defeated);
        if (enemiesInRoom.length > 0) {
            this.triggerCombat(enemiesInRoom);
        }

        // Check for traps
        const trapsInRoom = currentRoom.traps.filter(trap => !trap.isTriggered);
        trapsInRoom.forEach(trap => {
            if (this.isPlayerOnTrap(trap)) {
                this.triggerTrap(trap);
            }
        });

        // Check for events
        const eventsInRoom = (currentRoom.events || []).filter(event => !event.isTriggered);
        eventsInRoom.forEach(event => {
            if (this.isPlayerOnEvent(event)) {
                this.triggerEvent(event);
            }
        });
    }

    getCurrentRoom() {
        return this.rooms.find(room =>
            this.playerPosition.x >= room.x &&
            this.playerPosition.x < room.x + room.width &&
            this.playerPosition.y >= room.y &&
            this.playerPosition.y < room.y + room.height
        );
    }

    triggerCombat(enemies) {
        console.log(`Combat triggered with ${enemies.length} enemies!`);
        // In a real implementation, this would integrate with the combat system
        enemies.forEach(enemy => enemy.defeated = true);
    }

    triggerTrap(trap) {
        trap.isTriggered = true;
        console.log(`Trap triggered: ${trap.type} - Effect: ${trap.effect}, Damage: ${trap.damage}`);
        // Apply trap effects to player
    }

    triggerEvent(event) {
        event.isTriggered = true;
        console.log(`Event triggered: ${event.type}`);

        switch (event.type) {
            case 'merchant':
                this.handleMerchantEvent(event);
                break;
            case 'puzzle':
                this.handlePuzzleEvent(event);
                break;
            case 'treasure_hunt':
                this.handleTreasureHuntEvent(event);
                break;
        }
    }

    handleMerchantEvent(event) {
        console.log('A mysterious merchant appears with rare goods...');
        event.data.inventory = this.generateMerchantInventory();
    }

    handlePuzzleEvent(event) {
        console.log('You encounter a complex puzzle...');
        event.data.puzzle = this.generatePuzzle();
    }

    handleTreasureHuntEvent(event) {
        console.log('You find clues for a hidden treasure...');
        event.data.clues = this.generateTreasureClues();
    }

    generateMerchantInventory() {
        return ['rare_circuit', 'power_cell', 'encryption_key', 'cyberware'];
    }

    generatePuzzle() {
        return {
            type: 'logic_puzzle',
            difficulty: this.dungeonLevel,
            solution: Math.floor(Math.random() * 100) + 1
        };
    }

    generateTreasureClues() {
        return ['Follow the glowing path', 'Look behind the statue', 'Check the northern wall'];
    }

    onRoomDiscovered(room) {
        console.log(`Discovered ${room.type} room at (${room.x}, ${room.y})`);

        room.chests.forEach(chest => {
            if (!chest.isOpen) {
                console.log('Found a chest!');
            }
        });
    }

    openChest(chest) {
        if (chest.isOpen) {
            console.log('Chest already opened');
            return null;
        }

        chest.isOpen = true;
        const loot = this.generateLoot(chest.lootTable, chest.rarity);
        console.log(`Opened chest and found: ${loot.map(item => item.name).join(', ')}`);

        loot.forEach(item => {
            this.inventory.addItem(item);
        });

        return loot;
    }

    generateLoot(lootTable, rarity) {
        const loot = [];
        const itemCount = Math.floor(Math.random() * 3) + 1;

        for (let i = 0; i < itemCount; i++) {
            const itemId = lootTable[Math.floor(Math.random() * lootTable.length)];
            const item = this.createLootItem(itemId, rarity);
            if (item) loot.push(item);
        }

        return loot;
    }

    createLootItem(itemId, rarity) {
        const itemTemplates = {
            'scrap_metal': { name: 'Scrap Metal', type: 'material', baseValue: 5 },
            'basic_circuit': { name: 'Basic Circuit', type: 'component', baseValue: 10 },
            'encryption_key': { name: 'Encryption Key', type: 'component', baseValue: 50 },
            'corporate_data_chip': { name: 'Corporate Data Chip', type: 'material', baseValue: 25 },
            'power_cell': { name: 'Power Cell', type: 'component', baseValue: 15 },
            'prototype_weapon': { name: 'Prototype Weapon', type: 'weapon', baseValue: 100 }
        };

        const template = itemTemplates[itemId];
        if (!template) return null;

        const rarityMultiplier = { common: 1, uncommon: 1.5, rare: 2.5, legendary: 4 }[rarity] || 1;

        return {
            id: `${itemId}_${Date.now()}_${Math.random()}`,
            name: template.name,
            type: template.type,
            quantity: 1,
            value: Math.floor(template.baseValue * rarityMultiplier),
            rarity: rarity
        };
    }

    // Utility methods
    getDungeonSummary() {
        return {
            type: this.currentDungeon,
            level: this.dungeonLevel,
            rooms: this.rooms.length,
            enemies: this.enemies.length,
            chests: this.chests.length,
            traps: this.traps.length,
            events: this.events.length,
            playerPosition: this.playerPosition
        };
    }

    getRoomAt(x, y) {
        return this.rooms.find(room =>
            x >= room.x && x < room.x + room.width &&
            y >= room.y && y < room.y + room.height
        );
    }

    isPlayerOnTrap(trap) {
        return this.playerPosition.x === trap.position.x && this.playerPosition.y === trap.position.y;
    }

    isPlayerOnEvent(event) {
        return this.playerPosition.x === event.position.x && this.playerPosition.y === event.position.y;
    }

    update(deltaTime) {
        this.updateEnemies(deltaTime);
        this.updateEvents(deltaTime);
        this.checkWinCondition();
    }

    updateEnemies(deltaTime) {
        this.enemies.forEach(enemy => {
            if (enemy.status === 'idle') {
                const currentRoom = this.getCurrentRoom();
                if (currentRoom && currentRoom.enemies.includes(enemy)) {
                    this.moveEnemyTowardsPlayer(enemy);
                }
            }
        });
    }

    moveEnemyTowardsPlayer(enemy) {
        const dx = this.playerPosition.x - enemy.position.x;
        const dy = this.playerPosition.y - enemy.position.y;

        if (Math.abs(dx) > Math.abs(dy)) {
            enemy.position.x += Math.sign(dx);
        } else {
            enemy.position.y += Math.sign(dy);
        }
    }

    updateEvents(deltaTime) {
        this.events.forEach(event => {
            if (event.isTriggered && event.type === 'time_challenge') {
                event.data.timeRemaining -= deltaTime;
                if (event.data.timeRemaining <= 0) {
                    this.failTimeChallenge(event);
                }
            }
        });
    }

    failTimeChallenge(event) {
        console.log('Time challenge failed!');
    }

    checkWinCondition() {
        const exitRoom = this.rooms.find(room => room.isExit);
        if (exitRoom && exitRoom.visited) {
            console.log('Dungeon completed!');
            this.onDungeonComplete();
        }
    }

    onDungeonComplete() {
        const rewards = this.calculateCompletionRewards();
        console.log('Dungeon completion rewards:', rewards);
    }

    calculateCompletionRewards() {
        const baseReward = 100 * this.dungeonLevel;
        const enemyBonus = this.enemies.filter(e => e.defeated).length * 25;
        const chestBonus = this.chests.filter(c => c.isOpen).length * 50;
        const timeBonus = 200;

        return {
            experience: baseReward + enemyBonus + chestBonus + timeBonus,
            credits: Math.floor((baseReward + enemyBonus) / 10),
            items: this.generateCompletionLoot()
        };
    }

    generateCompletionLoot() {
        return [
            {
                id: `dungeon_key_${this.dungeonLevel}`,
                name: `Dungeon Key Level ${this.dungeonLevel}`,
                type: 'key',
                quantity: 1,
                value: 100 * this.dungeonLevel,
                rarity: 'rare'
            }
        ];
    }

    // Debug methods
    printDungeonMap() {
        console.log('Dungeon Map:');
        for (let y = 0; y < this.dungeonConfig.gridSize.height; y++) {
            let row = '';
            for (let x = 0; x < this.dungeonConfig.gridSize.width; x++) {
                const cell = this.dungeonGrid[y][x];
                switch (cell) {
                    case 0: row += '█'; break; // Wall
                    case 1: row += ' '; break; // Floor
                    case 2: row += 'E'; break; // Entrance
                    case 3: row += 'X'; break; // Exit
                    default: row += '?';
                }
            }
            console.log(row);
        }
    }

    getDebugInfo() {
        return {
            dungeonType: this.currentDungeon,
            level: this.dungeonLevel,
            rooms: this.rooms.length,
            enemies: this.enemies.length,
            activeEnemies: this.enemies.filter(e => !e.defeated).length,
            chests: this.chests.length,
            unopenedChests: this.chests.filter(c => !c.isOpen).length,
            traps: this.traps.length,
            activeTraps: this.traps.filter(t => !t.isTriggered).length,
            events: this.events.length,
            activeEvents: this.events.filter(e => !e.isTriggered).length,
            playerPosition: this.playerPosition
        };
    }
}

export default Dungeons;