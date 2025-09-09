class PlayerMesh {
    constructor(scene, playerData = {}) {
        this.scene = scene;
        this.playerData = playerData;

        // Player state
        this.isMoving = false;
        this.isInCombat = false;
        this.isDead = false;
        this.currentAnimation = 'idle';
        this.lastPosition = new BABYLON.Vector3(0, 1, 0);

        // Visual components
        this.mainMesh = null;
        this.equipmentMeshes = {};
        this.particleSystems = {};
        this.healthBar = null;
        this.manaBar = null;
        this.nameTag = null;

        // Animation components
        this.animationGroups = {};
        this.currentAnimationGroup = null;

        // Audio components
        this.audioEngine = null;
        this.soundEffects = {};
        this.isMuted = false;
        this.volume = 0.5;

        // AI/Navigation components
        this.aiState = 'idle';
        this.aiTarget = null;
        this.path = [];
        this.currentPathIndex = 0;
        this.waypoints = [];
        this.formation = null;
        this.formationPosition = new BABYLON.Vector3(0, 0, 0);
        this.patrolRoute = [];
        this.patrolIndex = 0;
        this.obstacles = [];
        this.avoidanceRadius = 2.0;
        this.pathfindingGrid = null;
        this.gridSize = 1.0;
        this.maxPathLength = 100;

        // AI behavior settings
        this.moveSpeed = 5.0;
        this.turnSpeed = 3.0;
        this.stoppingDistance = 0.5;
        this.pathUpdateInterval = 1000; // ms
        this.lastPathUpdate = 0;

        // Status effect components
        this.statusEffects = new Map();
        this.statusEffectVisuals = new Map();
        this.statusEffectParticles = new Map();
        this.nextEffectId = 0;
        this.effectUpdateInterval = 100; // ms
        this.lastEffectUpdate = 0;

        // Base stats (can be modified by effects)
        this.baseStats = {
            health: this.playerData.maxHealth || 100,
            mana: this.playerData.maxMana || 100,
            strength: 10,
            agility: 10,
            intelligence: 10,
            defense: 10,
            speed: this.moveSpeed,
            attackSpeed: 1.0,
            criticalChance: 0.05,
            criticalDamage: 1.5
        };

        // Current stats (modified by effects)
        this.currentStats = { ...this.baseStats };

        // Combat/Skill components
        this.skills = new Map();
        this.skillCooldowns = new Map();
        this.currentCombo = [];
        this.maxComboLength = 5;
        this.lastAttackTime = 0;
        this.comboTimeout = 3000; // ms
        this.skillExecutionQueue = [];
        this.isCasting = false;
        this.globalCooldown = 0;
        this.globalCooldownDuration = 1000; // ms

        // Combat settings
        this.autoAttackRange = 3.0;
        this.autoAttackDamage = 10;
        this.autoAttackSpeed = 1.0;

        this.initializeMesh();
        this.initializeUI();
        this.initializeParticles();
        this.initializeAnimations();
        this.initializeAudio();
        this.initializeAI();
        this.initializeStatusEffects();
        this.initializeCombatSkills();
    }

    initializeParticles() {
        if (!this.mainMesh) return;

        // Create movement trail particles
        this.particleSystems.movement = this.createMovementParticles();

        // Create combat effect particles
        this.particleSystems.combat = this.createCombatParticles();

        // Create magic spell particles
        this.particleSystems.magic = this.createMagicParticles();

        // Create healing particles
        this.particleSystems.healing = this.createHealingParticles();

        // Create level up particles
        this.particleSystems.levelUp = this.createLevelUpParticles();

        // Create death particles
        this.particleSystems.death = this.createDeathParticles();
    }

    createMovementParticles() {
        const particleSystem = new BABYLON.ParticleSystem('movementParticles', 200, this.scene);

        // Create simple particle texture
        const textureData = this.createSimpleTexture(32, [200, 200, 200, 150]);
        particleSystem.particleTexture = new BABYLON.RawTexture(
            textureData, 32, 32, BABYLON.Engine.TEXTUREFORMAT_RGBA, this.scene, false, false,
            BABYLON.Texture.TRILINEAR_SAMPLINGMODE, BABYLON.Engine.TEXTURETYPE_UNSIGNED_INT
        );

        particleSystem.emitter = this.mainMesh;
        particleSystem.minEmitBox = new BABYLON.Vector3(-0.5, -1, -0.5);
        particleSystem.maxEmitBox = new BABYLON.Vector3(0.5, -1, 0.5);

        particleSystem.color1 = new BABYLON.Color4(0.8, 0.8, 0.8, 0.8);
        particleSystem.color2 = new BABYLON.Color4(0.6, 0.6, 0.6, 0.4);
        particleSystem.colorDead = new BABYLON.Color4(0.4, 0.4, 0.4, 0);

        particleSystem.minSize = 0.05;
        particleSystem.maxSize = 0.15;
        particleSystem.minLifeTime = 0.5;
        particleSystem.maxLifeTime = 1.5;
        particleSystem.emitRate = 50;

        particleSystem.direction1 = new BABYLON.Vector3(-0.5, 0, -0.5);
        particleSystem.direction2 = new BABYLON.Vector3(0.5, 0.2, 0.5);
        particleSystem.minEmitPower = 0.5;
        particleSystem.maxEmitPower = 2;

        particleSystem.gravity = new BABYLON.Vector3(0, -3, 0);
        particleSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD;

        return particleSystem;
    }

    createCombatParticles() {
        const particleSystem = new BABYLON.ParticleSystem('combatParticles', 100, this.scene);

        const textureData = this.createSimpleTexture(16, [255, 100, 0, 200]);
        particleSystem.particleTexture = new BABYLON.RawTexture(
            textureData, 16, 16, BABYLON.Engine.TEXTUREFORMAT_RGBA, this.scene, false, false,
            BABYLON.Texture.TRILINEAR_SAMPLINGMODE, BABYLON.Engine.TEXTURETYPE_UNSIGNED_INT
        );

        particleSystem.emitter = this.mainMesh;
        particleSystem.minEmitBox = new BABYLON.Vector3(-0.8, 0, -0.8);
        particleSystem.maxEmitBox = new BABYLON.Vector3(0.8, 2, 0.8);

        particleSystem.color1 = new BABYLON.Color4(1, 0.5, 0, 1);
        particleSystem.color2 = new BABYLON.Color4(1, 0.2, 0, 0.8);
        particleSystem.colorDead = new BABYLON.Color4(0.5, 0.1, 0, 0);

        particleSystem.minSize = 0.02;
        particleSystem.maxSize = 0.08;
        particleSystem.minLifeTime = 0.3;
        particleSystem.maxLifeTime = 1.0;
        particleSystem.emitRate = 0;

        particleSystem.direction1 = new BABYLON.Vector3(-3, 1, -3);
        particleSystem.direction2 = new BABYLON.Vector3(3, 3, 3);
        particleSystem.minEmitPower = 2;
        particleSystem.maxEmitPower = 6;

        particleSystem.gravity = new BABYLON.Vector3(0, -8, 0);
        particleSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;

        return particleSystem;
    }

    createMagicParticles() {
        const particleSystem = new BABYLON.ParticleSystem('magicParticles', 150, this.scene);

        const magicColors = this.getMagicColors();
        const textureData = this.createSimpleTexture(32, [magicColors.r * 255, magicColors.g * 255, magicColors.b * 255, 200]);
        particleSystem.particleTexture = new BABYLON.RawTexture(
            textureData, 32, 32, BABYLON.Engine.TEXTUREFORMAT_RGBA, this.scene, false, false,
            BABYLON.Texture.TRILINEAR_SAMPLINGMODE, BABYLON.Engine.TEXTURETYPE_UNSIGNED_INT
        );

        particleSystem.emitter = this.mainMesh;
        particleSystem.minEmitBox = new BABYLON.Vector3(-1, 0, -1);
        particleSystem.maxEmitBox = new BABYLON.Vector3(1, 2, 1);

        const colors = this.getMagicColors();
        particleSystem.color1 = colors.primary;
        particleSystem.color2 = colors.secondary;
        particleSystem.colorDead = new BABYLON.Color4(0.2, 0.2, 0.5, 0);

        particleSystem.minSize = 0.03;
        particleSystem.maxSize = 0.12;
        particleSystem.minLifeTime = 0.8;
        particleSystem.maxLifeTime = 2.0;
        particleSystem.emitRate = 0;

        particleSystem.direction1 = new BABYLON.Vector3(-2, 2, -2);
        particleSystem.direction2 = new BABYLON.Vector3(2, 4, 2);
        particleSystem.minEmitPower = 1;
        particleSystem.maxEmitPower = 4;

        particleSystem.gravity = new BABYLON.Vector3(0, 0, 0);
        particleSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;

        return particleSystem;
    }

    createHealingParticles() {
        const particleSystem = new BABYLON.ParticleSystem('healingParticles', 100, this.scene);

        const textureData = this.createSimpleTexture(16, [100, 255, 100, 200]);
        particleSystem.particleTexture = new BABYLON.RawTexture(
            textureData, 16, 16, BABYLON.Engine.TEXTUREFORMAT_RGBA, this.scene, false, false,
            BABYLON.Texture.TRILINEAR_SAMPLINGMODE, BABYLON.Engine.TEXTURETYPE_UNSIGNED_INT
        );

        particleSystem.emitter = this.mainMesh;
        particleSystem.minEmitBox = new BABYLON.Vector3(-0.5, 0, -0.5);
        particleSystem.maxEmitBox = new BABYLON.Vector3(0.5, 2, 0.5);

        particleSystem.color1 = new BABYLON.Color4(0.2, 1, 0.2, 1);
        particleSystem.color2 = new BABYLON.Color4(0.8, 1, 0.8, 0.8);
        particleSystem.colorDead = new BABYLON.Color4(0.1, 0.5, 0.1, 0);

        particleSystem.minSize = 0.04;
        particleSystem.maxSize = 0.1;
        particleSystem.minLifeTime = 1.0;
        particleSystem.maxLifeTime = 2.5;
        particleSystem.emitRate = 0;

        particleSystem.direction1 = new BABYLON.Vector3(-1, 3, -1);
        particleSystem.direction2 = new BABYLON.Vector3(1, 5, 1);
        particleSystem.minEmitPower = 1.5;
        particleSystem.maxEmitPower = 3;

        particleSystem.gravity = new BABYLON.Vector3(0, 2, 0);
        particleSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;

        return particleSystem;
    }

    createLevelUpParticles() {
        const particleSystem = new BABYLON.ParticleSystem('levelUpParticles', 300, this.scene);

        const textureData = this.createSimpleTexture(32, [255, 255, 0, 200]);
        particleSystem.particleTexture = new BABYLON.RawTexture(
            textureData, 32, 32, BABYLON.Engine.TEXTUREFORMAT_RGBA, this.scene, false, false,
            BABYLON.Texture.TRILINEAR_SAMPLINGMODE, BABYLON.Engine.TEXTURETYPE_UNSIGNED_INT
        );

        particleSystem.emitter = this.mainMesh;
        particleSystem.minEmitBox = new BABYLON.Vector3(-1, 0, -1);
        particleSystem.maxEmitBox = new BABYLON.Vector3(1, 2, 1);

        particleSystem.color1 = new BABYLON.Color4(1, 1, 0, 1);
        particleSystem.color2 = new BABYLON.Color4(1, 0.8, 0, 0.9);
        particleSystem.colorDead = new BABYLON.Color4(0.5, 0.4, 0, 0);

        particleSystem.minSize = 0.05;
        particleSystem.maxSize = 0.2;
        particleSystem.minLifeTime = 1.5;
        particleSystem.maxLifeTime = 4.0;
        particleSystem.emitRate = 0;

        particleSystem.direction1 = new BABYLON.Vector3(-4, 2, -4);
        particleSystem.direction2 = new BABYLON.Vector3(4, 6, 4);
        particleSystem.minEmitPower = 3;
        particleSystem.maxEmitPower = 8;

        particleSystem.gravity = new BABYLON.Vector3(0, 0, 0);
        particleSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;

        return particleSystem;
    }

    createDeathParticles() {
        const particleSystem = new BABYLON.ParticleSystem('deathParticles', 150, this.scene);

        const textureData = this.createSimpleTexture(32, [100, 100, 100, 150]);
        particleSystem.particleTexture = new BABYLON.RawTexture(
            textureData, 32, 32, BABYLON.Engine.TEXTUREFORMAT_RGBA, this.scene, false, false,
            BABYLON.Texture.TRILINEAR_SAMPLINGMODE, BABYLON.Engine.TEXTURETYPE_UNSIGNED_INT
        );

        particleSystem.emitter = this.mainMesh;
        particleSystem.minEmitBox = new BABYLON.Vector3(-0.8, 0, -0.8);
        particleSystem.maxEmitBox = new BABYLON.Vector3(0.8, 1.5, 0.8);

        particleSystem.color1 = new BABYLON.Color4(0.3, 0.3, 0.3, 0.8);
        particleSystem.color2 = new BABYLON.Color4(0.1, 0.1, 0.1, 0.4);
        particleSystem.colorDead = new BABYLON.Color4(0, 0, 0, 0);

        particleSystem.minSize = 0.1;
        particleSystem.maxSize = 0.3;
        particleSystem.minLifeTime = 2.0;
        particleSystem.maxLifeTime = 4.0;
        particleSystem.emitRate = 0;

        particleSystem.direction1 = new BABYLON.Vector3(-2, 1, -2);
        particleSystem.direction2 = new BABYLON.Vector3(2, 3, 2);
        particleSystem.minEmitPower = 0.5;
        particleSystem.maxEmitPower = 2;

        particleSystem.gravity = new BABYLON.Vector3(0, -1, 0);
        particleSystem.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD;

        return particleSystem;
    }

    createSimpleTexture(size, color) {
        const data = new Uint8Array(size * size * 4);
        for (let i = 0; i < size * size * 4; i += 4) {
            data[i] = color[0];     // R
            data[i + 1] = color[1]; // G
            data[i + 2] = color[2]; // B
            data[i + 3] = color[3]; // A
        }
        return data;
    }

    getMagicColors() {
        const playerClass = this.playerData.class || 'default';
        const colorSchemes = {
            mage: {
                primary: new BABYLON.Color4(0.2, 0.4, 1, 1),
                secondary: new BABYLON.Color4(0.5, 0.7, 1, 0.7),
                r: 0.2, g: 0.4, b: 1
            },
            warrior: {
                primary: new BABYLON.Color4(1, 0.2, 0.2, 1),
                secondary: new BABYLON.Color4(1, 0.5, 0.5, 0.7),
                r: 1, g: 0.2, b: 0.2
            },
            archer: {
                primary: new BABYLON.Color4(0.2, 1, 0.2, 1),
                secondary: new BABYLON.Color4(0.5, 1, 0.5, 0.7),
                r: 0.2, g: 1, b: 0.2
            },
            default: {
                primary: new BABYLON.Color4(1, 1, 1, 1),
                secondary: new BABYLON.Color4(0.8, 0.8, 0.8, 0.7),
                r: 1, g: 1, b: 1
            }
        };

        return colorSchemes[playerClass.toLowerCase()] || colorSchemes.default;
    }

    initializeAnimations() {
        if (!this.mainMesh) return;

        // Create idle animation (gentle bobbing)
        this.animationGroups.idle = this.createIdleAnimation();

        // Create walking animation (side-to-side movement)
        this.animationGroups.walk = this.createWalkAnimation();

        // Create combat animation (more aggressive movement)
        this.animationGroups.combat = this.createCombatAnimation();

        // Create death animation (falling/slumping)
        this.animationGroups.death = this.createDeathAnimation();

        // Start with idle animation
        this.playAnimation('idle');
    }

    initializeAudio() {
        // Initialize audio engine if available
        if (BABYLON.Engine.audioEngine) {
            this.audioEngine = BABYLON.Engine.audioEngine;
        }

        // Preload common sound effects
        this.preloadSoundEffects();
    }

    preloadSoundEffects() {
        if (!this.audioEngine) return;

        const soundFiles = {
            walk: 'audio/walk.mp3',
            run: 'audio/run.mp3',
            jump: 'audio/jump.mp3',
            land: 'audio/land.mp3',
            attack: 'audio/attack.mp3',
            hit: 'audio/hit.mp3',
            heal: 'audio/heal.mp3',
            levelUp: 'audio/levelup.mp3',
            death: 'audio/death.mp3',
            magic: 'audio/magic.mp3',
            equip: 'audio/equip.mp3'
        };

        // Create sound objects (these would need actual audio files)
        Object.entries(soundFiles).forEach(([key, file]) => {
            try {
                this.soundEffects[key] = new BABYLON.Sound(
                    key,
                    file,
                    this.scene,
                    null, // onLoad callback
                    {
                        loop: false,
                        autoplay: false,
                        volume: this.volume,
                        spatialSound: true,
                        maxDistance: 20
                    }
                );

                // Attach sound to mesh for 3D spatial audio
                if (this.mainMesh) {
                    this.soundEffects[key].attachToMesh(this.mainMesh);
                }
            } catch (error) {
                console.warn(`Failed to load sound: ${key} - ${file}`);
                // Create a placeholder that does nothing
                this.soundEffects[key] = { play: () => {}, stop: () => {}, dispose: () => {} };
            }
        });

        // Create ambient sounds
        this.createAmbientSounds();
    }

    createAmbientSounds() {
        if (!this.audioEngine) return;

        // Breathing sound for idle state
        this.soundEffects.breathing = new BABYLON.Sound(
            'breathing',
            null, // No file, we'll generate procedurally
            this.scene,
            () => {
                // Create a simple breathing pattern
                const breathingPattern = () => {
                    if (this.soundEffects.breathing && !this.isDead && !this.isMuted) {
                        setTimeout(breathingPattern, 4000 + Math.random() * 2000);
                    }
                };
                breathingPattern();
            },
            {
                loop: false,
                volume: 0.1,
                spatialSound: true
            }
        );

        // Heartbeat sound for low health
        this.soundEffects.heartbeat = new BABYLON.Sound(
            'heartbeat',
            null,
            this.scene,
            null,
            {
                loop: false,
                volume: 0.2,
                spatialSound: true
            }
        );
    }

    // Audio control methods
    playSound(soundKey, options = {}) {
        if (this.isMuted || !this.soundEffects[soundKey]) return;

        const sound = this.soundEffects[soundKey];
        const volume = options.volume || this.volume;

        try {
            sound.setVolume(volume);

            if (options.loop !== undefined) {
                sound.loop = options.loop;
            }

            sound.play();
        } catch (error) {
            console.warn(`Failed to play sound: ${soundKey}`);
        }
    }

    stopSound(soundKey) {
        if (this.soundEffects[soundKey]) {
            try {
                this.soundEffects[soundKey].stop();
            } catch (error) {
                console.warn(`Failed to stop sound: ${soundKey}`);
            }
        }
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));

        // Update volume for all sounds
        Object.values(this.soundEffects).forEach(sound => {
            if (sound && typeof sound.setVolume === 'function') {
                sound.setVolume(this.volume);
            }
        });
    }

    mute() {
        this.isMuted = true;
        this.stopAllSounds();
    }

    unmute() {
        this.isMuted = false;
    }

    stopAllSounds() {
        Object.values(this.soundEffects).forEach(sound => {
            if (sound && typeof sound.stop === 'function') {
                sound.stop();
            }
        });
    }

    // Contextual audio methods
    playMovementSound() {
        if (this.isMoving) {
            // Alternate between left and right foot sounds
            const footSound = Math.random() > 0.5 ? 'walk' : 'run';
            this.playSound(footSound, { volume: 0.3 });
        }
    }

    playCombatSound() {
        if (this.isInCombat && Math.random() < 0.1) {
            this.playSound('attack', { volume: 0.4 });
        }
    }

    playDamageSound() {
        this.playSound('hit', { volume: 0.6 });
    }

    playDeathSound() {
        this.playSound('death', { volume: 0.8 });
    }

    playHealSound() {
        this.playSound('heal', { volume: 0.5 });
    }

    playLevelUpSound() {
        this.playSound('levelUp', { volume: 0.7 });
    }

    playJumpSound() {
        this.playSound('jump', { volume: 0.4 });
    }

    playLandSound() {
        this.playSound('land', { volume: 0.3 });
    }

    playMagicSound(spellType = 'generic') {
        let soundKey = 'magic';

        // Different sounds for different spell types
        switch(spellType.toLowerCase()) {
            case 'fire':
                soundKey = 'magic'; // Could have specific fire sound
                break;
            case 'ice':
                soundKey = 'magic'; // Could have specific ice sound
                break;
            case 'lightning':
                soundKey = 'magic'; // Could have specific lightning sound
                break;
        }

        this.playSound(soundKey, { volume: 0.6 });
    }

    playEquipmentSound() {
        this.playSound('equip', { volume: 0.4 });
    }

    updateAudio() {
        if (this.isMuted) return;

        // Play contextual sounds based on state
        if (!this.isDead) {
            // Breathing sounds when idle
            if (!this.isMoving && !this.isInCombat && Math.random() < 0.005) {
                this.playSound('breathing', { volume: 0.1 });
            }

            // Heartbeat when health is low
            const healthPercent = (this.playerData.health || 100) / (this.playerData.maxHealth || 100);
            if (healthPercent < 0.3 && Math.random() < 0.01) {
                this.playSound('heartbeat', { volume: 0.2 });
            }
        }
    }

    initializeAI() {
        // Set up pathfinding grid
        this.initializePathfindingGrid();

        // Start AI update loop
        this.startAIUpdateLoop();
    }

    initializePathfindingGrid() {
        // Create a simple grid-based navigation system
        // In a real implementation, this would use terrain data
        this.pathfindingGrid = {
            width: 100,
            height: 100,
            cells: new Array(100 * 100).fill(0), // 0 = walkable, 1 = obstacle
            getIndex: function(x, y) {
                return Math.floor(y) * this.width + Math.floor(x);
            },
            isWalkable: function(x, y) {
                const index = this.getIndex(x, y);
                return index >= 0 && index < this.cells.length && this.cells[index] === 0;
            },
            setObstacle: function(x, y, blocked = true) {
                const index = this.getIndex(x, y);
                if (index >= 0 && index < this.cells.length) {
                    this.cells[index] = blocked ? 1 : 0;
                }
            }
        };
    }

    startAIUpdateLoop() {
        // AI update loop runs at 10Hz
        setInterval(() => {
            if (!this.isDead) {
                this.updateAI();
            }
        }, 100);
    }

    // Core AI methods
    updateAI() {
        switch (this.aiState) {
            case 'idle':
                this.updateIdleAI();
                break;
            case 'moving':
                this.updateMovingAI();
                break;
            case 'patrolling':
                this.updatePatrolAI();
                break;
            case 'following':
                this.updateFollowAI();
                break;
            case 'combat':
                this.updateCombatAI();
                break;
            case 'formation':
                this.updateFormationAI();
                break;
        }

        // Update path following
        this.updatePathFollowing();

        // Handle obstacle avoidance
        this.handleObstacleAvoidance();
    }

    // Pathfinding implementation (A* algorithm)
    findPath(start, end) {
        if (!this.pathfindingGrid) return [];

        const startGrid = this.worldToGrid(start);
        const endGrid = this.worldToGrid(end);

        if (!this.pathfindingGrid.isWalkable(startGrid.x, startGrid.y) ||
            !this.pathfindingGrid.isWalkable(endGrid.x, endGrid.y)) {
            return [];
        }

        const openSet = [];
        const closedSet = new Set();
        const cameFrom = new Map();
        const gScore = new Map();
        const fScore = new Map();

        const startKey = `${startGrid.x},${startGrid.y}`;
        const endKey = `${endGrid.x},${endGrid.y}`;

        openSet.push(startKey);
        gScore.set(startKey, 0);
        fScore.set(startKey, this.heuristic(startGrid, endGrid));

        while (openSet.length > 0) {
            // Find node with lowest fScore
            let current = openSet[0];
            let lowestF = fScore.get(current);

            for (const node of openSet) {
                const f = fScore.get(node);
                if (f < lowestF) {
                    lowestF = f;
                    current = node;
                }
            }

            if (current === endKey) {
                return this.reconstructPath(cameFrom, current);
            }

            const currentIndex = openSet.indexOf(current);
            openSet.splice(currentIndex, 1);
            closedSet.add(current);

            const [x, y] = current.split(',').map(Number);
            const neighbors = this.getNeighbors(x, y);

            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.x},${neighbor.y}`;

                if (closedSet.has(neighborKey) ||
                    !this.pathfindingGrid.isWalkable(neighbor.x, neighbor.y)) {
                    continue;
                }

                const tentativeG = gScore.get(current) + 1;

                if (!openSet.includes(neighborKey)) {
                    openSet.push(neighborKey);
                } else if (tentativeG >= (gScore.get(neighborKey) || Infinity)) {
                    continue;
                }

                cameFrom.set(neighborKey, current);
                gScore.set(neighborKey, tentativeG);
                fScore.set(neighborKey, tentativeG + this.heuristic(neighbor, endGrid));
            }
        }

        return []; // No path found
    }

    heuristic(a, b) {
        // Manhattan distance
        return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    }

    getNeighbors(x, y) {
        const neighbors = [];
        const directions = [
            { x: 0, y: 1 },   // North
            { x: 1, y: 0 },   // East
            { x: 0, y: -1 },  // South
            { x: -1, y: 0 },  // West
            { x: 1, y: 1 },   // Northeast
            { x: 1, y: -1 },  // Southeast
            { x: -1, y: 1 },  // Northwest
            { x: -1, y: -1 }  // Southwest
        ];

        for (const dir of directions) {
            const nx = x + dir.x;
            const ny = y + dir.y;
            if (nx >= 0 && nx < this.pathfindingGrid.width &&
                ny >= 0 && ny < this.pathfindingGrid.height) {
                neighbors.push({ x: nx, y: ny });
            }
        }

        return neighbors;
    }

    reconstructPath(cameFrom, current) {
        const path = [];
        let currentKey = current;

        while (cameFrom.has(currentKey)) {
            const [x, y] = currentKey.split(',').map(Number);
            path.unshift(this.gridToWorld({ x, y }));
            currentKey = cameFrom.get(currentKey);
        }

        return path;
    }

    worldToGrid(worldPos) {
        return {
            x: Math.floor(worldPos.x / this.gridSize),
            y: Math.floor(worldPos.z / this.gridSize)
        };
    }

    gridToWorld(gridPos) {
        return new BABYLON.Vector3(
            (gridPos.x + 0.5) * this.gridSize,
            0,
            (gridPos.y + 0.5) * this.gridSize
        );
    }

    // AI State methods
    updateIdleAI() {
        // Random idle behaviors
        if (Math.random() < 0.01) { // 1% chance per update
            const behaviors = ['lookAround', 'stretch', 'scratch'];
            const behavior = behaviors[Math.floor(Math.random() * behaviors.length)];

            switch (behavior) {
                case 'lookAround':
                    this.lookAround();
                    break;
                case 'stretch':
                    this.playAnimation('idle'); // More pronounced idle
                    break;
                case 'scratch':
                    // Small random movement
                    const randomAngle = Math.random() * Math.PI * 2;
                    const randomDistance = Math.random() * 2;
                    const randomPos = new BABYLON.Vector3(
                        Math.cos(randomAngle) * randomDistance,
                        0,
                        Math.sin(randomAngle) * randomDistance
                    );
                    this.moveToTarget(this.mainMesh.position.add(randomPos), false);
                    break;
            }
        }
    }

    updateMovingAI() {
        if (!this.aiTarget) {
            this.aiState = 'idle';
            return;
        }

        const distance = BABYLON.Vector3.Distance(this.mainMesh.position, this.aiTarget);
        if (distance < this.stoppingDistance) {
            this.aiState = 'idle';
            this.aiTarget = null;
        }
    }

    updatePatrolAI() {
        if (this.patrolRoute.length === 0) {
            this.aiState = 'idle';
            return;
        }

        const currentWaypoint = this.patrolRoute[this.patrolIndex];
        const distance = BABYLON.Vector3.Distance(this.mainMesh.position, currentWaypoint);

        if (distance < this.stoppingDistance) {
            // Move to next waypoint
            this.patrolIndex = (this.patrolIndex + 1) % this.patrolRoute.length;
            this.moveToTarget(this.patrolRoute[this.patrolIndex], false);
        }
    }

    updateFollowAI() {
        if (!this.aiTarget) {
            this.aiState = 'idle';
            return;
        }

        // Update path periodically
        const now = Date.now();
        if (now - this.lastPathUpdate > this.pathUpdateInterval) {
            this.moveToTarget(this.aiTarget, true);
            this.lastPathUpdate = now;
        }
    }

    updateCombatAI() {
        if (!this.aiTarget) {
            this.aiState = 'idle';
            return;
        }

        const distance = BABYLON.Vector3.Distance(this.mainMesh.position, this.aiTarget);

        if (distance > 10) { // Too far, switch to following
            this.aiState = 'following';
        } else if (distance < 2) { // Close enough to attack
            this.performCombatAction();
        } else {
            // Maintain optimal combat distance
            const direction = this.aiTarget.subtract(this.mainMesh.position).normalize();
            const optimalPos = this.aiTarget.subtract(direction.scale(3));
            this.moveToTarget(optimalPos, false);
        }
    }

    updateFormationAI() {
        if (!this.formation) {
            this.aiState = 'idle';
            return;
        }

        const targetPos = this.formationPosition.clone();
        const distance = BABYLON.Vector3.Distance(this.mainMesh.position, targetPos);

        if (distance > this.stoppingDistance) {
            this.moveToTarget(targetPos, false);
        }
    }

    // Navigation methods
    moveToTarget(target, usePathfinding = true) {
        if (usePathfinding) {
            this.path = this.findPath(this.mainMesh.position, target);
            this.currentPathIndex = 0;
            this.aiTarget = target;

            if (this.path.length > 0) {
                this.aiState = 'moving';
            }
        } else {
            this.aiTarget = target;
            this.path = [target];
            this.currentPathIndex = 0;
            this.aiState = 'moving';
        }
    }

    updatePathFollowing() {
        if (this.path.length === 0 || this.currentPathIndex >= this.path.length) {
            return;
        }

        const currentTarget = this.path[this.currentPathIndex];
        const distance = BABYLON.Vector3.Distance(this.mainMesh.position, currentTarget);

        if (distance < this.stoppingDistance) {
            this.currentPathIndex++;

            if (this.currentPathIndex >= this.path.length) {
                this.path = [];
                this.currentPathIndex = 0;
                if (this.aiState === 'moving') {
                    this.aiState = 'idle';
                    this.aiTarget = null;
                }
                return;
            }
        }

        // Move towards current path point
        this.steerTowards(currentTarget);
    }

    steerTowards(target) {
        if (!this.mainMesh) return;

        const currentPos = this.mainMesh.position;
        const direction = target.subtract(currentPos).normalize();
        const desiredVelocity = direction.scale(this.moveSpeed);

        // Apply steering force
        if (this.mainMesh.physicsImpostor) {
            this.setVelocity(desiredVelocity);
        } else {
            // Fallback for non-physics movement
            const newPos = currentPos.add(direction.scale(this.moveSpeed * 0.016)); // Assuming 60fps
            this.mainMesh.position = newPos;
        }

        // Rotate to face movement direction
        this.rotateTowards(direction);
    }

    rotateTowards(direction) {
        if (!this.mainMesh) return;

        const currentRotation = this.mainMesh.rotation.y;
        const targetAngle = Math.atan2(direction.x, direction.z);
        let angleDiff = targetAngle - currentRotation;

        // Normalize angle difference
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        // Apply rotation
        const rotationAmount = Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), this.turnSpeed * 0.016);
        this.mainMesh.rotation.y += rotationAmount;
    }

    handleObstacleAvoidance() {
        if (this.obstacles.length === 0) return;

        const currentPos = this.mainMesh.position;

        for (const obstacle of this.obstacles) {
            const distance = BABYLON.Vector3.Distance(currentPos, obstacle.position);

            if (distance < this.avoidanceRadius) {
                // Calculate avoidance force
                const avoidanceDir = currentPos.subtract(obstacle.position).normalize();
                const avoidanceForce = avoidanceDir.scale((this.avoidanceRadius - distance) / this.avoidanceRadius);

                // Apply avoidance
                if (this.mainMesh.physicsImpostor) {
                    this.applyForce(avoidanceForce.scale(10));
                } else {
                    this.mainMesh.position = this.mainMesh.position.add(avoidanceDir.scale(0.1));
                }
            }
        }
    }

    // Public AI control methods
    setAIState(state, target = null) {
        this.aiState = state;
        this.aiTarget = target;

        switch (state) {
            case 'patrolling':
                if (this.patrolRoute.length > 0) {
                    this.patrolIndex = 0;
                    this.moveToTarget(this.patrolRoute[0], false);
                }
                break;
            case 'following':
                if (target) {
                    this.moveToTarget(target, true);
                }
                break;
        }
    }

    setPatrolRoute(route) {
        this.patrolRoute = route.map(point => point.clone ? point.clone() : new BABYLON.Vector3(point.x, point.y, point.z));
        this.patrolIndex = 0;
    }

    addObstacle(position, radius = 1.0) {
        this.obstacles.push({ position: position.clone(), radius });

        // Update pathfinding grid
        if (this.pathfindingGrid) {
            const gridPos = this.worldToGrid(position);
            const gridRadius = Math.ceil(radius / this.gridSize);

            for (let x = gridPos.x - gridRadius; x <= gridPos.x + gridRadius; x++) {
                for (let y = gridPos.y - gridRadius; y <= gridPos.y + gridRadius; y++) {
                    const distance = Math.sqrt((x - gridPos.x) ** 2 + (y - gridPos.y) ** 2);
                    if (distance <= gridRadius) {
                        this.pathfindingGrid.setObstacle(x, y, true);
                    }
                }
            }
        }
    }

    removeObstacle(position) {
        this.obstacles = this.obstacles.filter(obstacle =>
            BABYLON.Vector3.Distance(obstacle.position, position) > 0.1
        );
    }

    setFormation(formation, position) {
        this.formation = formation;
        this.formationPosition = position.clone();
        this.aiState = 'formation';
    }

    performCombatAction() {
        // Random combat actions
        const actions = ['attack', 'block', 'dodge'];
        const action = actions[Math.floor(Math.random() * actions.length)];

        switch (action) {
            case 'attack':
                this.enterCombat();
                this.playSound('attack', { volume: 0.6 });
                break;
            case 'block':
                // Defensive stance
                this.mainMesh.scaling.z = 0.8;
                setTimeout(() => {
                    if (this.mainMesh) this.mainMesh.scaling.z = 1;
                }, 500);
                break;
            case 'dodge':
                // Quick dodge movement
                const dodgeDir = new BABYLON.Vector3(
                    (Math.random() - 0.5) * 2,
                    0,
                    (Math.random() - 0.5) * 2
                ).normalize();
                this.applyForce(dodgeDir.scale(20));
                break;
        }
    }

    lookAround() {
        // Random looking behavior
        const lookAngle = (Math.random() - 0.5) * Math.PI;
        this.mainMesh.rotation.y += lookAngle * 0.5;
    }

    initializeStatusEffects() {
        // Start status effect update loop
        setInterval(() => {
            if (!this.isDead) {
                this.updateStatusEffects();
            }
        }, this.effectUpdateInterval);
    }

    // Status Effect Management
    addStatusEffect(effectConfig) {
        const effectId = this.nextEffectId++;

        const effect = {
            id: effectId,
            name: effectConfig.name || 'Unknown Effect',
            type: effectConfig.type || 'neutral', // 'buff', 'debuff', 'neutral'
            duration: effectConfig.duration || 0, // 0 = permanent
            maxDuration: effectConfig.duration || 0,
            maxStacks: effectConfig.maxStacks || 1,
            currentStacks: 1,
            source: effectConfig.source || null,
            stats: effectConfig.stats || {},
            periodicEffect: effectConfig.periodicEffect || null, // { interval, damage/heal, type }
            visualEffect: effectConfig.visualEffect || null,
            particleEffect: effectConfig.particleEffect || null,
            onApply: effectConfig.onApply || null,
            onRemove: effectConfig.onRemove || null,
            onTick: effectConfig.onTick || null,
            appliedAt: Date.now(),
            lastTick: Date.now()
        };

        // Check for existing effect of same name
        const existingEffect = Array.from(this.statusEffects.values())
            .find(e => e.name === effect.name);

        if (existingEffect) {
            if (existingEffect.currentStacks < existingEffect.maxStacks) {
                existingEffect.currentStacks++;
                existingEffect.appliedAt = Date.now(); // Refresh duration
                if (existingEffect.duration > 0) {
                    existingEffect.duration = existingEffect.maxDuration;
                }
                this.refreshEffectVisual(existingEffect);
                return existingEffect.id;
            } else {
                // Max stacks reached, refresh duration
                existingEffect.appliedAt = Date.now();
                if (existingEffect.duration > 0) {
                    existingEffect.duration = existingEffect.maxDuration;
                }
                return existingEffect.id;
            }
        }

        // Apply effect
        this.statusEffects.set(effectId, effect);
        this.applyEffectStats(effect);
        this.createEffectVisual(effect);
        this.createEffectParticles(effect);

        if (effect.onApply) {
            effect.onApply(effect, this);
        }

        return effectId;
    }

    removeStatusEffect(effectId) {
        const effect = this.statusEffects.get(effectId);
        if (!effect) return false;

        // Remove effect stats
        this.removeEffectStats(effect);

        // Remove visuals
        this.removeEffectVisual(effect);
        this.removeEffectParticles(effect);

        if (effect.onRemove) {
            effect.onRemove(effect, this);
        }

        this.statusEffects.delete(effectId);
        return true;
    }

    removeStatusEffectByName(effectName) {
        const effect = Array.from(this.statusEffects.values())
            .find(e => e.name === effectName);

        if (effect) {
            return this.removeStatusEffect(effect.id);
        }
        return false;
    }

    updateStatusEffects() {
        const now = Date.now();
        const deltaTime = now - this.lastEffectUpdate;
        this.lastEffectUpdate = now;

        // Update effect durations and periodic effects
        for (const [effectId, effect] of this.statusEffects) {
            // Update duration
            if (effect.duration > 0) {
                effect.duration -= deltaTime;

                if (effect.duration <= 0) {
                    this.removeStatusEffect(effectId);
                    continue;
                }
            }

            // Handle periodic effects
            if (effect.periodicEffect) {
                const timeSinceLastTick = now - effect.lastTick;
                if (timeSinceLastTick >= effect.periodicEffect.interval) {
                    this.applyPeriodicEffect(effect);
                    effect.lastTick = now;
                }
            }

            // Call onTick callback
            if (effect.onTick) {
                effect.onTick(effect, this, deltaTime);
            }
        }

        // Update current stats based on active effects
        this.updateCurrentStats();
    }

    applyEffectStats(effect) {
        // Apply stat modifications
        for (const [stat, value] of Object.entries(effect.stats)) {
            if (typeof value === 'number') {
                // Flat modifier
                this.currentStats[stat] = (this.currentStats[stat] || 0) + (value * effect.currentStacks);
            } else if (typeof value === 'string' && value.includes('%')) {
                // Percentage modifier
                const percent = parseFloat(value) / 100;
                this.currentStats[stat] = (this.currentStats[stat] || 0) * (1 + percent * effect.currentStacks);
            }
        }
    }

    removeEffectStats(effect) {
        // Remove stat modifications
        for (const [stat, value] of Object.entries(effect.stats)) {
            if (typeof value === 'number') {
                // Flat modifier
                this.currentStats[stat] = (this.currentStats[stat] || 0) - (value * effect.currentStacks);
            } else if (typeof value === 'string' && value.includes('%')) {
                // Percentage modifier
                const percent = parseFloat(value) / 100;
                this.currentStats[stat] = (this.currentStats[stat] || 0) / (1 + percent * effect.currentStacks);
            }
        }
    }

    updateCurrentStats() {
        // Reset to base stats
        this.currentStats = { ...this.baseStats };

        // Reapply all effect modifications
        for (const effect of this.statusEffects.values()) {
            this.applyEffectStats(effect);
        }

        // Update dependent properties
        this.moveSpeed = this.currentStats.speed;
        if (this.mainMesh && this.mainMesh.physicsImpostor) {
            // Could update physics properties based on current stats
        }
    }

    applyPeriodicEffect(effect) {
        const periodic = effect.periodicEffect;

        if (periodic.damage) {
            this.takeDamage(periodic.damage * effect.currentStacks);
        }

        if (periodic.heal) {
            this.heal(periodic.heal * effect.currentStacks);
        }

        if (periodic.manaRestore) {
            this.restoreMana(periodic.manaRestore * effect.currentStacks);
        }
    }

    createEffectVisual(effect) {
        if (!effect.visualEffect || !this.mainMesh) return;

        const visualType = effect.visualEffect.type;
        let visualMesh = null;

        switch (visualType) {
            case 'glow':
                // Create emissive glow effect
                const originalEmissive = this.mainMesh.material.emissiveColor.clone();
                this.mainMesh.material.emissiveColor = new BABYLON.Color3(
                    effect.visualEffect.color.r || 1,
                    effect.visualEffect.color.g || 1,
                    effect.visualEffect.color.b || 1
                ).scale(effect.visualEffect.intensity || 0.5);
                visualMesh = { type: 'glow', originalEmissive };
                break;

            case 'aura':
                // Create aura effect around the player
                const auraMesh = BABYLON.MeshBuilder.CreateCylinder(
                    `aura_${effect.id}`,
                    { height: 3, diameterTop: 2, diameterBottom: 2 },
                    this.scene
                );
                auraMesh.position = this.mainMesh.position.clone();
                auraMesh.setParent(this.mainMesh);

                const auraMaterial = new BABYLON.StandardMaterial(`auraMat_${effect.id}`, this.scene);
                auraMaterial.diffuseColor = new BABYLON.Color3(
                    effect.visualEffect.color.r || 0.5,
                    effect.visualEffect.color.g || 0.5,
                    effect.visualEffect.color.b || 1
                );
                auraMaterial.emissiveColor = auraMaterial.diffuseColor.clone().scale(0.3);
                auraMaterial.alpha = 0.3;
                auraMesh.material = auraMaterial;

                visualMesh = auraMesh;
                break;

            case 'particles':
                // Particle effects are handled separately
                break;
        }

        if (visualMesh) {
            this.statusEffectVisuals.set(effect.id, visualMesh);
        }
    }

    removeEffectVisual(effect) {
        const visual = this.statusEffectVisuals.get(effect.id);
        if (!visual) return;

        if (visual.type === 'glow' && this.mainMesh) {
            // Restore original emissive color
            this.mainMesh.material.emissiveColor = visual.originalEmissive;
        } else if (visual.dispose) {
            // Dispose mesh-based visual
            visual.dispose();
        }

        this.statusEffectVisuals.delete(effect.id);
    }

    refreshEffectVisual(effect) {
        // Update visual intensity based on stacks
        const visual = this.statusEffectVisuals.get(effect.id);
        if (!visual) return;

        if (visual.type === 'glow' && this.mainMesh) {
            const intensity = (effect.visualEffect.intensity || 0.5) * (effect.currentStacks / effect.maxStacks);
            this.mainMesh.material.emissiveColor = new BABYLON.Color3(
                effect.visualEffect.color.r || 1,
                effect.visualEffect.color.g || 1,
                effect.visualEffect.color.b || 1
            ).scale(intensity);
        }
    }

    createEffectParticles(effect) {
        if (!effect.particleEffect) return;

        // This would integrate with the existing particle system
        // For now, we'll create a simple particle effect
        const particleKey = `status_${effect.id}`;
        this.statusEffectParticles.set(effect.id, particleKey);

        // Could trigger existing particle systems based on effect type
        if (effect.particleEffect.type === 'healing') {
            this.playHealingEffect();
        }
    }

    removeEffectParticles(effect) {
        const particleKey = this.statusEffectParticles.get(effect.id);
        if (particleKey) {
            // Clean up particle effects
            this.statusEffectParticles.delete(effect.id);
        }
    }

    // Public Status Effect Methods
    hasStatusEffect(effectName) {
        return Array.from(this.statusEffects.values()).some(e => e.name === effectName);
    }

    getStatusEffect(effectName) {
        return Array.from(this.statusEffects.values()).find(e => e.name === effectName);
    }

    getActiveEffects() {
        return Array.from(this.statusEffects.values());
    }

    clearAllEffects() {
        const effectIds = Array.from(this.statusEffects.keys());
        effectIds.forEach(id => this.removeStatusEffect(id));
    }

    // Predefined Effect Templates
    applyBuff(name, stats, duration = 30000) {
        return this.addStatusEffect({
            name,
            type: 'buff',
            duration,
            stats,
            visualEffect: {
                type: 'glow',
                color: { r: 0, g: 1, b: 0 },
                intensity: 0.3
            }
        });
    }

    applyDebuff(name, stats, duration = 15000) {
        return this.addStatusEffect({
            name,
            type: 'debuff',
            duration,
            stats,
            visualEffect: {
                type: 'glow',
                color: { r: 1, g: 0, b: 0 },
                intensity: 0.3
            }
        });
    }

    applyDamageOverTime(name, damage, interval = 2000, duration = 10000) {
        return this.addStatusEffect({
            name,
            type: 'debuff',
            duration,
            periodicEffect: {
                interval,
                damage
            },
            visualEffect: {
                type: 'aura',
                color: { r: 1, g: 0.2, b: 0 },
                intensity: 0.2
            }
        });
    }

    applyHealOverTime(name, heal, interval = 2000, duration = 10000) {
        return this.addStatusEffect({
            name,
            type: 'buff',
            duration,
            periodicEffect: {
                interval,
                heal
            },
            visualEffect: {
                type: 'aura',
                color: { r: 0.2, g: 1, b: 0.2 },
                intensity: 0.2
            }
        });
    }

    // Stat Modification Helpers
    restoreMana(amount) {
        if (this.playerData.mana < this.currentStats.mana) {
            this.playerData.mana = Math.min(this.currentStats.mana, this.playerData.mana + amount);
        }
    }

    consumeMana(amount) {
        if (this.playerData.mana >= amount) {
            this.playerData.mana -= amount;
            return true;
        }
        return false;
    }

    // Effect Interaction Methods
    canApplyEffect(effectName, source = null) {
        // Check for immunity or resistance
        const immunity = this.getStatusEffect('Immunity');
        if (immunity) return false;

        // Check for effect conflicts
        const existing = this.getStatusEffect(effectName);
        if (existing && existing.source === source) {
            // Same source, can refresh
            return true;
        }

        return true;
    }

    // Status Effect Serialization
    serializeStatusEffects() {
        const serialized = [];
        for (const effect of this.statusEffects.values()) {
            serialized.push({
                id: effect.id,
                name: effect.name,
                type: effect.type,
                duration: effect.duration,
                maxDuration: effect.maxDuration,
                currentStacks: effect.currentStacks,
                source: effect.source,
                appliedAt: effect.appliedAt
            });
        }
        return serialized;
    }

    deserializeStatusEffects(serializedEffects) {
        this.clearAllEffects();

        for (const effectData of serializedEffects) {
            // Recreate effect with remaining duration
            const remainingDuration = effectData.duration - (Date.now() - effectData.appliedAt);

            if (remainingDuration > 0) {
                // This would need the original effect template
                // For now, create a basic effect
                this.addStatusEffect({
                    name: effectData.name,
                    type: effectData.type,
                    duration: remainingDuration
                });
            }
        }
    }

    initializeCombatSkills() {
        // Set up default skills
        this.setupDefaultSkills();

        // Start skill update loop
        setInterval(() => {
            if (!this.isDead) {
                this.updateSkills();
            }
        }, 100);
    }

    setupDefaultSkills() {
        // Basic attack skill
        this.addSkill({
            id: 'basic_attack',
            name: 'Basic Attack',
            type: 'attack',
            damage: 15,
            range: 2.5,
            cooldown: 1000,
            manaCost: 0,
            animation: 'attack',
            sound: 'attack',
            comboPosition: 0,
            description: 'A basic melee attack'
        });

        // Heavy attack skill
        this.addSkill({
            id: 'heavy_attack',
            name: 'Heavy Attack',
            type: 'attack',
            damage: 25,
            range: 2.0,
            cooldown: 3000,
            manaCost: 0,
            animation: 'attack',
            sound: 'attack',
            comboPosition: 1,
            description: 'A powerful heavy attack that stuns'
        });

        // Fireball skill
        this.addSkill({
            id: 'fireball',
            name: 'Fireball',
            type: 'spell',
            damage: 30,
            range: 10,
            cooldown: 2000,
            manaCost: 20,
            animation: 'cast',
            sound: 'magic',
            particleEffect: 'magic',
            projectile: true,
            description: 'Launch a fireball at your target'
        });

        // Heal skill
        this.addSkill({
            id: 'heal',
            name: 'Heal',
            type: 'spell',
            healing: 40,
            range: 0, // Self-cast
            cooldown: 5000,
            manaCost: 30,
            animation: 'cast',
            sound: 'heal',
            particleEffect: 'healing',
            description: 'Heal yourself for moderate health'
        });

        // Dash skill
        this.addSkill({
            id: 'dash',
            name: 'Dash',
            type: 'movement',
            range: 5,
            cooldown: 3000,
            manaCost: 15,
            animation: 'dash',
            sound: 'jump',
            description: 'Quickly dash forward'
        });

        // Shield Bash skill
        this.addSkill({
            id: 'shield_bash',
            name: 'Shield Bash',
            type: 'attack',
            damage: 20,
            range: 1.5,
            cooldown: 4000,
            manaCost: 0,
            animation: 'attack',
            sound: 'attack',
            stunDuration: 2000,
            description: 'Bash your target with a shield, stunning them'
        });
    }

    // Skill Management
    addSkill(skillConfig) {
        const skill = {
            id: skillConfig.id,
            name: skillConfig.name || 'Unknown Skill',
            type: skillConfig.type || 'attack',
            damage: skillConfig.damage || 0,
            healing: skillConfig.healing || 0,
            range: skillConfig.range || 2.0,
            cooldown: skillConfig.cooldown || 1000,
            manaCost: skillConfig.manaCost || 0,
            animation: skillConfig.animation || 'attack',
            sound: skillConfig.sound || 'attack',
            particleEffect: skillConfig.particleEffect,
            projectile: skillConfig.projectile || false,
            stunDuration: skillConfig.stunDuration || 0,
            comboPosition: skillConfig.comboPosition,
            description: skillConfig.description || '',
            onCast: skillConfig.onCast || null,
            onHit: skillConfig.onHit || null,
            onComplete: skillConfig.onComplete || null,
            requirements: skillConfig.requirements || {}
        };

        this.skills.set(skill.id, skill);
        return skill.id;
    }

    removeSkill(skillId) {
        if (this.skillCooldowns.has(skillId)) {
            this.skillCooldowns.delete(skillId);
        }
        return this.skills.delete(skillId);
    }

    getSkill(skillId) {
        return this.skills.get(skillId);
    }

    getAllSkills() {
        return Array.from(this.skills.values());
    }

    getSkillsByType(skillType) {
        return Array.from(this.skills.values()).filter(skill => skill.type === skillType);
    }

    // Skill Usage
    useSkill(skillId, target = null) {
        const skill = this.getSkill(skillId);
        if (!skill) {
            console.warn(`Skill ${skillId} not found`);
            return false;
        }

        // Check if skill can be used
        if (!this.canUseSkill(skillId)) {
            return false;
        }

        // Validate target
        if (!this.validateSkillTarget(skill, target)) {
            return false;
        }

        // Consume resources
        if (!this.consumeSkillResources(skill)) {
            return false;
        }

        // Execute skill
        this.executeSkill(skill, target);

        // Start cooldown
        this.startSkillCooldown(skillId, skill.cooldown);

        // Start global cooldown
        this.globalCooldown = this.globalCooldownDuration;

        return true;
    }

    canUseSkill(skillId) {
        const skill = this.getSkill(skillId);
        if (!skill) return false;

        // Check cooldown
        if (this.skillCooldowns.has(skillId)) {
            return false;
        }

        // Check global cooldown
        if (this.globalCooldown > 0) {
            return false;
        }

        // Check mana
        if (skill.manaCost > this.playerData.mana) {
            return false;
        }

        // Check casting state
        if (this.isCasting) {
            return false;
        }

        // Check requirements
        if (!this.checkSkillRequirements(skill)) {
            return false;
        }

        return true;
    }

    checkSkillRequirements(skill) {
        // Check stat requirements
        if (skill.requirements.level && this.playerData.level < skill.requirements.level) {
            return false;
        }

        if (skill.requirements.strength && this.currentStats.strength < skill.requirements.strength) {
            return false;
        }

        if (skill.requirements.intelligence && this.currentStats.intelligence < skill.requirements.intelligence) {
            return false;
        }

        // Check required skills
        if (skill.requirements.requiredSkills) {
            for (const requiredSkill of skill.requirements.requiredSkills) {
                if (!this.skills.has(requiredSkill)) {
                    return false;
                }
            }
        }

        return true;
    }

    validateSkillTarget(skill, target) {
        if (skill.range === 0) {
            // Self-cast skill
            return true;
        }

        if (!target) {
            // Find target in range
            target = this.findTargetInRange(skill.range);
        }

        if (!target) {
            return false;
        }

        // Check distance
        const distance = BABYLON.Vector3.Distance(this.mainMesh.position, target.position);
        return distance <= skill.range;
    }

    findTargetInRange(range) {
        // This would integrate with your game's enemy/targeting system
        // For now, return null (would need actual enemy objects)
        return null;
    }

    consumeSkillResources(skill) {
        if (skill.manaCost > this.playerData.mana) {
            return false;
        }

        this.playerData.mana -= skill.manaCost;
        return true;
    }

    executeSkill(skill, target) {
        this.isCasting = true;

        // Play animation
        if (skill.animation) {
            this.playAnimation(skill.animation);
        }

        // Play sound
        if (skill.sound) {
            this.playSound(skill.sound, { volume: 0.6 });
        }

        // Trigger particle effects
        if (skill.particleEffect) {
            this.castSpell(skill.particleEffect);
        }

        // Handle different skill types
        switch (skill.type) {
            case 'attack':
                this.executeAttackSkill(skill, target);
                break;
            case 'spell':
                this.executeSpellSkill(skill, target);
                break;
            case 'movement':
                this.executeMovementSkill(skill, target);
                break;
        }

        // Call onCast callback
        if (skill.onCast) {
            skill.onCast(skill, this, target);
        }

        // Add to combo
        this.addToCombo(skill);

        // Complete skill execution
        setTimeout(() => {
            this.isCasting = false;
            if (skill.onComplete) {
                skill.onComplete(skill, this, target);
            }
        }, skill.cooldown * 0.5); // Assume half cooldown is execution time
    }

    executeAttackSkill(skill, target) {
        if (!target) return;

        // Calculate damage
        let damage = skill.damage * (this.currentStats.strength / 10);

        // Apply critical hit
        if (Math.random() < this.currentStats.criticalChance) {
            damage *= this.currentStats.criticalDamage;
        }

        // Apply damage to target
        this.dealDamageToTarget(target, damage, skill);

        // Apply stun if applicable
        if (skill.stunDuration > 0) {
            this.applyStunToTarget(target, skill.stunDuration);
        }
    }

    executeSpellSkill(skill, target) {
        if (skill.damage > 0 && target) {
            let damage = skill.damage * (this.currentStats.intelligence / 10);

            if (skill.projectile) {
                // Create projectile
                this.createProjectile(skill, target, damage);
            } else {
                // Direct damage
                this.dealDamageToTarget(target, damage, skill);
            }
        }

        if (skill.healing > 0) {
            this.heal(skill.healing);
        }
    }

    executeMovementSkill(skill, target) {
        if (skill.id === 'dash') {
            const dashDirection = this.mainMesh.getDirection(BABYLON.Vector3.Forward());
            const dashDistance = skill.range;

            const dashTarget = this.mainMesh.position.add(dashDirection.scale(dashDistance));

            if (this.mainMesh.physicsImpostor) {
                this.setVelocity(dashDirection.scale(15)); // High velocity for dash
            } else {
                this.mainMesh.position = dashTarget;
            }
        }
    }

    createProjectile(skill, target, damage) {
        // Create a simple projectile mesh
        const projectile = BABYLON.MeshBuilder.CreateSphere(`projectile_${skill.id}`, { diameter: 0.3 }, this.scene);
        projectile.position = this.mainMesh.position.clone().add(new BABYLON.Vector3(0, 1, 0));

        const projectileMaterial = new BABYLON.StandardMaterial(`projMat_${skill.id}`, this.scene);
        projectileMaterial.emissiveColor = new BABYLON.Color3(1, 0.5, 0);
        projectile.material = projectileMaterial;

        // Calculate direction to target
        const direction = target.position.subtract(projectile.position).normalize();
        const speed = 10;

        // Animation for projectile movement
        const projectileAnimation = () => {
            projectile.position = projectile.position.add(direction.scale(speed * 0.016));

            // Check collision with target
            const distance = BABYLON.Vector3.Distance(projectile.position, target.position);
            if (distance < 0.5) {
                // Hit target
                this.dealDamageToTarget(target, damage, skill);
                projectile.dispose();
                return;
            }

            // Continue animation if not disposed
            if (!projectile.isDisposed()) {
                requestAnimationFrame(projectileAnimation);
            }
        };

        requestAnimationFrame(projectileAnimation);

        // Auto-destroy after 5 seconds
        setTimeout(() => {
            if (!projectile.isDisposed()) {
                projectile.dispose();
            }
        }, 5000);
    }

    dealDamageToTarget(target, damage, skill) {
        // This would integrate with your game's damage system
        console.log(`Dealing ${damage} damage to target with ${skill.name}`);

        // Play hit sound
        this.playSound('hit', { volume: 0.5 });

        // Apply damage over time if applicable
        if (skill.type === 'spell' && Math.random() < 0.3) {
            this.applyDamageOverTime(`${skill.name} DoT`, damage * 0.2, 1000, 5000);
        }
    }

    applyStunToTarget(target, duration) {
        // This would integrate with your game's stun system
        console.log(`Stunning target for ${duration}ms`);
    }

    // Combo System
    addToCombo(skill) {
        const now = Date.now();

        // Clear old combo if timeout exceeded
        if (now - this.lastAttackTime > this.comboTimeout) {
            this.currentCombo = [];
        }

        this.currentCombo.push(skill.id);
        this.lastAttackTime = now;

        // Limit combo length
        if (this.currentCombo.length > this.maxComboLength) {
            this.currentCombo.shift();
        }

        // Check for combo skills
        this.checkComboSkills();
    }

    checkComboSkills() {
        // Define combo patterns
        const comboPatterns = {
            'basic_attack,heavy_attack': 'power_strike',
            'fireball,fireball,fireball': 'fire_storm',
            'basic_attack,basic_attack,basic_attack': 'triple_strike'
        };

        const comboKey = this.currentCombo.join(',');
        const comboSkill = comboPatterns[comboKey];

        if (comboSkill) {
            // Execute combo skill
            this.executeComboSkill(comboSkill);
            this.currentCombo = []; // Clear combo after successful execution
        }
    }

    executeComboSkill(comboSkillId) {
        console.log(`Executing combo skill: ${comboSkillId}`);

        switch (comboSkillId) {
            case 'power_strike':
                // Execute enhanced attack
                this.useSkill('heavy_attack');
                break;
            case 'fire_storm':
                // Execute enhanced fireball
                this.addSkill({
                    id: 'fire_storm_temp',
                    name: 'Fire Storm',
                    type: 'spell',
                    damage: 60,
                    range: 8,
                    cooldown: 10000,
                    manaCost: 50,
                    animation: 'cast',
                    sound: 'magic'
                });
                this.useSkill('fire_storm_temp');
                setTimeout(() => this.removeSkill('fire_storm_temp'), 100);
                break;
            case 'triple_strike':
                // Execute rapid triple attack
                this.useSkill('basic_attack');
                break;
        }
    }

    getCurrentCombo() {
        return [...this.currentCombo];
    }

    clearCombo() {
        this.currentCombo = [];
    }

    // Cooldown Management
    startSkillCooldown(skillId, duration) {
        this.skillCooldowns.set(skillId, {
            startTime: Date.now(),
            duration: duration,
            endTime: Date.now() + duration
        });
    }

    getSkillCooldown(skillId) {
        const cooldown = this.skillCooldowns.get(skillId);
        if (!cooldown) return 0;

        const remaining = cooldown.endTime - Date.now();
        return Math.max(0, remaining);
    }

    isSkillOnCooldown(skillId) {
        return this.getSkillCooldown(skillId) > 0;
    }

    // Skill Updates
    updateSkills() {
        const now = Date.now();

        // Update cooldowns
        for (const [skillId, cooldown] of this.skillCooldowns) {
            if (now >= cooldown.endTime) {
                this.skillCooldowns.delete(skillId);
            }
        }

        // Update global cooldown
        if (this.globalCooldown > 0) {
            this.globalCooldown = Math.max(0, this.globalCooldown - 100);
        }

        // Auto-attack logic
        if (!this.isDead && !this.isCasting && this.globalCooldown <= 0) {
            this.updateAutoAttack();
        }
    }

    updateAutoAttack() {
        const now = Date.now();
        const timeSinceLastAttack = now - this.lastAttackTime;

        if (timeSinceLastAttack >= (1000 / this.autoAttackSpeed)) {
            const target = this.findTargetInRange(this.autoAttackRange);
            if (target) {
                this.useSkill('basic_attack', target);
            }
        }
    }

    // Public Skill Methods
    learnSkill(skillConfig) {
        return this.addSkill(skillConfig);
    }

    forgetSkill(skillId) {
        return this.removeSkill(skillId);
    }

    getAvailableSkills() {
        return this.getAllSkills().filter(skill => this.canUseSkill(skill.id));
    }

    getSkillCooldowns() {
        const cooldowns = {};
        for (const [skillId, cooldown] of this.skillCooldowns) {
            cooldowns[skillId] = {
                remaining: this.getSkillCooldown(skillId),
                total: cooldown.duration
            };
        }
        return cooldowns;
    }

    interruptCasting() {
        this.isCasting = false;
        // Could add additional interruption logic here
    }

    createIdleAnimation() {
        const animationGroup = new BABYLON.AnimationGroup('idleAnimation', this.scene);

        // Gentle vertical bobbing
        const bobAnimation = BABYLON.Animation.CreateAndStartAnimation(
            'idleBob',
            this.mainMesh,
            'position.y',
            30,
            120,
            this.mainMesh.position.y,
            this.mainMesh.position.y + 0.1,
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        // Subtle rotation
        const rotationAnimation = BABYLON.Animation.CreateAndStartAnimation(
            'idleRotate',
            this.mainMesh,
            'rotation.y',
            30,
            240,
            0,
            Math.PI * 0.1,
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        animationGroup.addTargetedAnimation(bobAnimation, this.mainMesh);
        animationGroup.addTargetedAnimation(rotationAnimation, this.mainMesh);

        return animationGroup;
    }

    createWalkAnimation() {
        const animationGroup = new BABYLON.AnimationGroup('walkAnimation', this.scene);

        // Side-to-side movement
        const sideAnimation = BABYLON.Animation.CreateAndStartAnimation(
            'walkSide',
            this.mainMesh,
            'position.x',
            60,
            60,
            0,
            0.2,
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        // Forward-backward tilt
        const tiltAnimation = BABYLON.Animation.CreateAndStartAnimation(
            'walkTilt',
            this.mainMesh,
            'rotation.z',
            60,
            60,
            0,
            Math.PI * 0.05,
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        // Vertical bounce
        const bounceAnimation = BABYLON.Animation.CreateAndStartAnimation(
            'walkBounce',
            this.mainMesh,
            'position.y',
            60,
            30,
            this.mainMesh.position.y,
            this.mainMesh.position.y + 0.15,
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        animationGroup.addTargetedAnimation(sideAnimation, this.mainMesh);
        animationGroup.addTargetedAnimation(tiltAnimation, this.mainMesh);
        animationGroup.addTargetedAnimation(bounceAnimation, this.mainMesh);

        return animationGroup;
    }

    createCombatAnimation() {
        const animationGroup = new BABYLON.AnimationGroup('combatAnimation', this.scene);

        // Aggressive side-to-side movement
        const combatSide = BABYLON.Animation.CreateAndStartAnimation(
            'combatSide',
            this.mainMesh,
            'position.x',
            120,
            30,
            0,
            0.3,
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        // Combat stance rotation
        const combatRotate = BABYLON.Animation.CreateAndStartAnimation(
            'combatRotate',
            this.mainMesh,
            'rotation.y',
            120,
            60,
            0,
            Math.PI * 0.3,
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        // Combat scale pulse
        const combatScale = BABYLON.Animation.CreateAndStartAnimation(
            'combatScale',
            this.mainMesh,
            'scaling',
            120,
            30,
            this.mainMesh.scaling.clone(),
            this.mainMesh.scaling.clone().scaleInPlace(1.1),
            BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE
        );

        animationGroup.addTargetedAnimation(combatSide, this.mainMesh);
        animationGroup.addTargetedAnimation(combatRotate, this.mainMesh);
        animationGroup.addTargetedAnimation(combatScale, this.mainMesh);

        return animationGroup;
    }

    createDeathAnimation() {
        const animationGroup = new BABYLON.AnimationGroup('deathAnimation', this.scene);

        // Fall down animation
        const fallAnimation = BABYLON.Animation.CreateAndStartAnimation(
            'deathFall',
            this.mainMesh,
            'rotation.z',
            60,
            120,
            0,
            Math.PI * 0.5,
            BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
        );

        // Sink into ground
        const sinkAnimation = BABYLON.Animation.CreateAndStartAnimation(
            'deathSink',
            this.mainMesh,
            'position.y',
            60,
            120,
            this.mainMesh.position.y,
            this.mainMesh.position.y - 1,
            BABYLON.Animation.ANIMATIONLOOPMODE_CONSTANT
        );

        animationGroup.addTargetedAnimation(fallAnimation, this.mainMesh);
        animationGroup.addTargetedAnimation(sinkAnimation, this.mainMesh);

        return animationGroup;
    }

    initializeMesh() {
        // Create main player mesh based on class/profession
        const playerClass = this.playerData.class || 'warrior';

        switch(playerClass.toLowerCase()) {
            case 'mage':
            case 'wizard':
                this.mainMesh = BABYLON.MeshBuilder.CreateCylinder('player', {
                    height: 2,
                    diameterTop: 0.8,
                    diameterBottom: 1.2
                }, this.scene);
                break;
            case 'archer':
            case 'ranger':
                this.mainMesh = BABYLON.MeshBuilder.CreateBox('player', {
                    width: 1,
                    height: 2,
                    depth: 0.8
                }, this.scene);
                break;
            default: // warrior, default
                this.mainMesh = BABYLON.MeshBuilder.CreateBox('player', {
                    width: 1.2,
                    height: 2,
                    depth: 1
                }, this.scene);
        }

        this.mainMesh.position = new BABYLON.Vector3(0, 1, 0);

        // Create material with player-specific colors
        this.mainMesh.material = new BABYLON.StandardMaterial('playerMat', this.scene);
        this.setPlayerAppearance();

        // Enable shadows
        this.mainMesh.receiveShadows = true;
        this.mainMesh.castShadow = true;

        // Add physics impostor
        this.setupPhysics();
    }

    setPlayerAppearance() {
        const colors = {
            warrior: new BABYLON.Color3(0.8, 0.2, 0.2),    // Red
            mage: new BABYLON.Color3(0.2, 0.4, 0.8),       // Blue
            archer: new BABYLON.Color3(0.2, 0.6, 0.2),     // Green
            default: new BABYLON.Color3(0.6, 0.4, 0.2)     // Brown
        };

        const playerClass = this.playerData.class || 'default';
        this.mainMesh.material.diffuseColor = colors[playerClass.toLowerCase()] || colors.default;

        // Add emissive glow for special effects
        if (this.playerData.glow) {
            this.mainMesh.material.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.3);
        }
    }

    setupPhysics() {
        if (!this.mainMesh) return;

        // Create physics impostor based on player class
        const impostorType = this.getPhysicsImpostorType();
        const impostorOptions = this.getPhysicsImpostorOptions();

        this.mainMesh.physicsImpostor = new BABYLON.PhysicsImpostor(
            this.mainMesh,
            impostorType,
            impostorOptions,
            this.scene
        );

        // Set up collision detection
        this.mainMesh.checkCollisions = true;

        // Add physics properties for equipment
        this.setupEquipmentPhysics();
    }

    getPhysicsImpostorType() {
        const playerClass = this.playerData.class || 'warrior';

        switch(playerClass.toLowerCase()) {
            case 'mage':
            case 'wizard':
                return BABYLON.PhysicsImpostor.CylinderImpostor;
            case 'archer':
            case 'ranger':
                return BABYLON.PhysicsImpostor.BoxImpostor;
            default: // warrior
                return BABYLON.PhysicsImpostor.BoxImpostor;
        }
    }

    getPhysicsImpostorOptions() {
        const baseOptions = {
            mass: 1,
            restitution: 0.1,
            friction: 0.5
        };

        // Adjust physics based on player class
        const playerClass = this.playerData.class || 'warrior';
        switch(playerClass.toLowerCase()) {
            case 'mage':
            case 'wizard':
                return { ...baseOptions, mass: 0.8 }; // Lighter, more bouncy
            case 'archer':
            case 'ranger':
                return { ...baseOptions, mass: 0.9 }; // Slightly lighter
            default: // warrior
                return { ...baseOptions, mass: 1.2 }; // Heavier, more stable
        }
    }

    setupEquipmentPhysics() {
        // Equipment meshes will inherit physics from parent
        // This can be expanded for individual equipment physics
        Object.values(this.equipmentMeshes).forEach(equipment => {
            if (equipment) {
                equipment.checkCollisions = true;
            }
        });
    }

    // Physics-based movement methods
    applyForce(force) {
        if (this.mainMesh && this.mainMesh.physicsImpostor) {
            this.mainMesh.physicsImpostor.applyImpulse(force, this.mainMesh.position);
        }
    }

    setVelocity(velocity) {
        if (this.mainMesh && this.mainMesh.physicsImpostor) {
            this.mainMesh.physicsImpostor.setLinearVelocity(velocity);
        }
    }

    getVelocity() {
        if (this.mainMesh && this.mainMesh.physicsImpostor) {
            return this.mainMesh.physicsImpostor.getLinearVelocity();
        }
        return new BABYLON.Vector3(0, 0, 0);
    }

    // Collision detection methods
    onCollision(callback) {
        if (this.mainMesh && this.mainMesh.physicsImpostor) {
            this.mainMesh.physicsImpostor.onCollide = callback;
        }
    }

    checkIntersection(mesh) {
        if (!this.mainMesh) return false;
        return this.mainMesh.intersectsMesh(mesh, false);
    }

    getCollisionRadius() {
        if (!this.mainMesh) return 1;
        const boundingInfo = this.mainMesh.getBoundingInfo();
        const size = boundingInfo.boundingBox.extendSizeWorld;
        return Math.max(size.x, size.z);
    }

    // Physics state management
    enablePhysics() {
        if (this.mainMesh && this.mainMesh.physicsImpostor) {
            this.mainMesh.physicsImpostor.setMass(1);
        }
    }

    disablePhysics() {
        if (this.mainMesh && this.mainMesh.physicsImpostor) {
            this.mainMesh.physicsImpostor.setMass(0);
        }
    }

    isGrounded() {
        // Simple ground detection - can be enhanced with raycasting
        if (!this.mainMesh) return true;
        return this.mainMesh.position.y <= 1.1; // Assuming ground is at y=0
    }

    jump(force = 10) {
        if (this.isGrounded()) {
            this.playJumpSound();
            this.applyForce(new BABYLON.Vector3(0, force, 0));

            // Play landing sound after jump
            setTimeout(() => {
                if (!this.isGrounded()) {
                    this.playLandSound();
                }
            }, 500);
        }
    }

    update() {
        if (!this.mainMesh || this.isDead) return;

        // Update movement state
        this.updateMovement();

        // Update combat state
        this.updateCombat();

        // Update visual effects
        this.updateVisualEffects();

        // Update UI elements
        this.updateUI();

        // Update animations
        this.updateAnimations();

        // Update audio
        this.updateAudio();

        // Store last position for movement detection
        this.lastPosition.copyFrom(this.mainMesh.position);
    }

    updateMovement() {
        const currentPos = this.mainMesh.position;
        const distance = BABYLON.Vector3.Distance(currentPos, this.lastPosition);

        this.isMoving = distance > 0.01;

        // Control movement particles
        if (this.isMoving) {
            if (this.particleSystems.movement && !this.particleSystems.movement.isStarted()) {
                this.particleSystems.movement.start();
            }
        } else {
            if (this.particleSystems.movement && this.particleSystems.movement.isStarted()) {
                this.particleSystems.movement.stop();
            }
        }
    }

    updateCombat() {
        // Combat state logic can be expanded here
        if (this.isInCombat && !this.playerData.inCombat) {
            this.isInCombat = false;
            if (this.particleSystems.combat && this.particleSystems.combat.isStarted()) {
                this.particleSystems.combat.stop();
            }
        }

        // Trigger combat particles occasionally when in combat
        if (this.isInCombat && Math.random() < 0.1) {
            if (this.particleSystems.combat && !this.particleSystems.combat.isStarted()) {
                this.particleSystems.combat.start();
                setTimeout(() => {
                    if (this.particleSystems.combat) {
                        this.particleSystems.combat.stop();
                    }
                }, 200);
            }
        }
    }

    updateVisualEffects() {
        // Breathing animation
        const time = Date.now() * 0.001;
        const breathScale = 1 + Math.sin(time * 2) * 0.02;
        this.mainMesh.scaling.y = breathScale;

        // Combat glow effect
        if (this.isInCombat) {
            const glowIntensity = 0.3 + Math.sin(time * 10) * 0.1;
            this.mainMesh.material.emissiveColor = new BABYLON.Color3(glowIntensity, 0, 0);
        } else {
            this.mainMesh.material.emissiveColor = new BABYLON.Color3(0, 0, 0);
        }
    }

    updateUI() {
        if (this.healthBar) {
            const healthPercent = (this.playerData.health || 100) / (this.playerData.maxHealth || 100);
            this.healthBar.fill.scaling.x = Math.max(0, healthPercent);
            this.healthBar.fill.position.x = -0.1 * (1 - healthPercent);
        }

        if (this.manaBar) {
            const manaPercent = (this.playerData.mana || 100) / (this.playerData.maxMana || 100);
            this.manaBar.fill.scaling.x = Math.max(0, manaPercent);
            this.manaBar.fill.position.x = -0.1 * (1 - manaPercent);
        }
    }

    updateAnimations() {
        let targetAnimation = 'idle';

        if (this.isDead) {
            targetAnimation = 'death';
        } else if (this.isInCombat) {
            targetAnimation = 'combat';
        } else if (this.isMoving) {
            targetAnimation = 'walk';
        }

        if (targetAnimation !== this.currentAnimation) {
            this.playAnimation(targetAnimation);
            this.currentAnimation = targetAnimation;
        }
    }

    playAnimation(animationType) {
        // Stop current animation
        if (this.currentAnimationGroup) {
            this.currentAnimationGroup.stop();
        }

        // Start new animation
        const newAnimationGroup = this.animationGroups[animationType];
        if (newAnimationGroup) {
            newAnimationGroup.start(true);
            this.currentAnimationGroup = newAnimationGroup;
            console.log(`Playing ${animationType} animation`);
        } else {
            console.warn(`Animation type '${animationType}' not found`);
        }
    }

    initializeUI() {
        // Create health bar
        this.healthBar = this.createStatusBar('health', new BABYLON.Color3(1, 0, 0));
        this.manaBar = this.createStatusBar('mana', new BABYLON.Color3(0, 0, 1));

        // Create name tag
        this.nameTag = BABYLON.MeshBuilder.CreatePlane('nameTag', { width: 2, height: 0.5 }, this.scene);
        this.nameTag.position = new BABYLON.Vector3(0, 3, 0);
        this.nameTag.material = new BABYLON.StandardMaterial('nameTagMat', this.scene);
        this.nameTag.material.diffuseTexture = this.createNameTexture();
        this.nameTag.material.diffuseTexture.hasAlpha = true;
        this.nameTag.material.useAlphaFromDiffuseTexture = true;
        this.nameTag.setParent(this.mainMesh);
    }

    createStatusBar(type, color) {
        const barContainer = BABYLON.MeshBuilder.CreatePlane(`${type}Bar`, { width: 2, height: 0.2 }, this.scene);
        barContainer.position = new BABYLON.Vector3(0, type === 'health' ? 2.5 : 2.2, 0);
        barContainer.material = new BABYLON.StandardMaterial(`${type}BarMat`, this.scene);
        barContainer.material.diffuseColor = new BABYLON.Color3(0.2, 0.2, 0.2); // Background
        barContainer.setParent(this.mainMesh);

        const barFill = BABYLON.MeshBuilder.CreatePlane(`${type}BarFill`, { width: 1.8, height: 0.15 }, this.scene);
        barFill.position = new BABYLON.Vector3(-0.1, 0, 0.01);
        barFill.material = new BABYLON.StandardMaterial(`${type}BarFillMat`, this.scene);
        barFill.material.diffuseColor = color;
        barFill.setParent(barContainer);

        return { container: barContainer, fill: barFill, type };
    }

    createNameTexture() {
        const texture = new BABYLON.DynamicTexture('nameTexture', { width: 256, height: 64 }, this.scene);
        const context = texture.getContext();
        context.font = 'bold 24px Arial';
        context.fillStyle = 'white';
        context.textAlign = 'center';
        context.fillText(this.playerData.name || 'Player', 128, 32);
        texture.update();

        return texture;
    }

    // Basic functionality methods
    moveTo(position) {
        if (this.mainMesh && !this.isDead) {
            // Use physics-based movement if available
            if (this.mainMesh.physicsImpostor) {
                const currentPos = this.mainMesh.position;
                const direction = position.subtract(currentPos).normalize();
                const distance = BABYLON.Vector3.Distance(currentPos, position);
                const force = direction.scale(Math.min(distance * 2, 5)); // Cap the force
                this.applyForce(force);
            } else {
                // Fallback to direct position setting
                this.mainMesh.position.copyFrom(position);
            }
        }
    }

    takeDamage(amount) {
        if (this.playerData.health > 0) {
            this.playerData.health = Math.max(0, this.playerData.health - amount);
            this.isInCombat = true;

            // Play damage sound
            this.playDamageSound();

            // Damage flash effect
            this.mainMesh.material.diffuseColor = new BABYLON.Color3(1, 1, 1);
            setTimeout(() => {
                this.setPlayerAppearance();
            }, 100);

            if (this.playerData.health <= 0) {
                this.die();
            }
        }
    }

    heal(amount) {
        if (this.playerData.health < this.playerData.maxHealth) {
            this.playerData.health = Math.min(this.playerData.maxHealth, this.playerData.health + amount);
            this.playHealingEffect();
            this.playHealSound();
        }
    }

    die() {
        this.isDead = true;
        this.mainMesh.material.diffuseColor = new BABYLON.Color3(0.3, 0.3, 0.3);
        this.mainMesh.material.emissiveColor = new BABYLON.Color3(0, 0, 0);

        // Play death sound
        this.playDeathSound();

        // Trigger death particles
        if (this.particleSystems.death && !this.particleSystems.death.isStarted()) {
            this.particleSystems.death.start();
            setTimeout(() => {
                if (this.particleSystems.death) {
                    this.particleSystems.death.stop();
                }
            }, 3000);
        }

        // Stop all other particle systems
        Object.values(this.particleSystems).forEach(system => {
            if (system !== this.particleSystems.death && system.isStarted()) {
                system.stop();
            }
        });
    }

    revive() {
        this.isDead = false;
        this.playerData.health = this.playerData.maxHealth || 100;
        this.setPlayerAppearance();
    }

    getPosition() {
        return this.mainMesh ? this.mainMesh.position.clone() : new BABYLON.Vector3(0, 0, 0);
    }

    // Equipment management
    equipItem(itemType, itemMesh) {
        // Play equipment sound
        this.playEquipmentSound();

        // Remove existing equipment of this type
        if (this.equipmentMeshes[itemType]) {
            this.equipmentMeshes[itemType].dispose();
        }

        // Add new equipment
        this.equipmentMeshes[itemType] = itemMesh;
        itemMesh.setParent(this.mainMesh);

        // Position based on item type
        this.positionEquipment(itemType, itemMesh);
    }

    positionEquipment(itemType, itemMesh) {
        switch(itemType) {
            case 'helmet':
                itemMesh.position = new BABYLON.Vector3(0, 1.2, 0);
                break;
            case 'weapon':
                itemMesh.position = new BABYLON.Vector3(0.8, 0.5, 0.5);
                break;
            case 'shield':
                itemMesh.position = new BABYLON.Vector3(-0.8, 0.5, 0.5);
                break;
            case 'armor':
                itemMesh.position = new BABYLON.Vector3(0, 0.5, 0);
                break;
        }
    }

    unequipItem(itemType) {
        if (this.equipmentMeshes[itemType]) {
            this.equipmentMeshes[itemType].dispose();
            delete this.equipmentMeshes[itemType];
        }
    }

    // Combat state management
    enterCombat() {
        this.isInCombat = true;
        this.playerData.inCombat = true;
    }

    exitCombat() {
        this.isInCombat = false;
        this.playerData.inCombat = false;
    }

    // Level up effect
    levelUp() {
        // Play level up sound
        this.playLevelUpSound();

        // Scale effect
        const originalScale = this.mainMesh.scaling.clone();
        this.mainMesh.scaling.scaleInPlace(1.2);

        // Glow effect
        this.mainMesh.material.emissiveColor = new BABYLON.Color3(1, 1, 0);

        // Level up particles
        if (this.particleSystems.levelUp && !this.particleSystems.levelUp.isStarted()) {
            this.particleSystems.levelUp.start();
            setTimeout(() => {
                if (this.particleSystems.levelUp) {
                    this.particleSystems.levelUp.stop();
                }
            }, 3000);
        }

        setTimeout(() => {
            this.mainMesh.scaling.copyFrom(originalScale);
            this.mainMesh.material.emissiveColor = new BABYLON.Color3(0, 0, 0);
        }, 500);
    }

    // Magic casting effect
    castSpell(spellType = 'generic') {
        // Play magic sound
        this.playMagicSound(spellType);

        if (this.particleSystems.magic && !this.particleSystems.magic.isStarted()) {
            // Update magic particle colors based on spell type
            this.updateMagicParticleColors(spellType);

            this.particleSystems.magic.start();
            setTimeout(() => {
                if (this.particleSystems.magic) {
                    this.particleSystems.magic.stop();
                }
            }, 2000);
        }
    }

    // Healing effect
    playHealingEffect() {
        if (this.particleSystems.healing && !this.particleSystems.healing.isStarted()) {
            this.particleSystems.healing.start();
            setTimeout(() => {
                if (this.particleSystems.healing) {
                    this.particleSystems.healing.stop();
                }
            }, 1500);
        }
    }

    updateMagicParticleColors(spellType) {
        let colors;
        switch(spellType.toLowerCase()) {
            case 'fire':
                colors = { primary: new BABYLON.Color4(1, 0.3, 0, 1), secondary: new BABYLON.Color4(1, 0.6, 0, 0.7) };
                break;
            case 'ice':
                colors = { primary: new BABYLON.Color4(0.3, 0.8, 1, 1), secondary: new BABYLON.Color4(0.6, 0.9, 1, 0.7) };
                break;
            case 'lightning':
                colors = { primary: new BABYLON.Color4(1, 1, 0.3, 1), secondary: new BABYLON.Color4(1, 1, 0.6, 0.7) };
                break;
            default:
                colors = this.getMagicColors();
        }

        if (this.particleSystems.magic) {
            this.particleSystems.magic.color1 = colors.primary;
            this.particleSystems.magic.color2 = colors.secondary;
        }
    }

    // Utility methods
    getBoundingBox() {
        return this.mainMesh ? this.mainMesh.getBoundingInfo().boundingBox : null;
    }

    setPlayerData(newData) {
        this.playerData = { ...this.playerData, ...newData };
        this.setPlayerAppearance();
    }

    dispose() {
        if (this.mainMesh) {
            this.mainMesh.dispose();
        }

        Object.values(this.equipmentMeshes).forEach(mesh => mesh.dispose());
        Object.values(this.particleSystems).forEach(system => {
            if (system && system.dispose) system.dispose();
        });

        // Dispose animation groups
        Object.values(this.animationGroups).forEach(group => {
            if (group.dispose) group.dispose();
        });

        // Dispose sound effects
        Object.values(this.soundEffects).forEach(sound => {
            if (sound && typeof sound.dispose === 'function') {
                sound.dispose();
            }
        });

        if (this.healthBar) {
            this.healthBar.container.dispose();
            this.healthBar.fill.dispose();
        }

        if (this.manaBar) {
            this.manaBar.container.dispose();
            this.manaBar.fill.dispose();
        }

        if (this.nameTag) {
            this.nameTag.dispose();
        }
    }
}

export default PlayerMesh;