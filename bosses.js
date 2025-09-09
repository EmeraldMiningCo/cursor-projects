import Combat from './combat.js';

class Bosses {
    constructor(scene) {
        this.scene = scene;
        this.combat = new Combat(scene);
        this.activeBosses = new Map();
        this.bossMeshes = new Map();

        // Boss configuration
        this.bossTypes = {
            'corporate_enforcer': {
                name: 'Corporate Enforcer',
                health: 500,
                maxHealth: 500,
                level: 15,
                difficultyValue: 18,
                damageType: 'physical',
                weaknesses: ['cyber', 'electric'],
                resistances: { physical: 0.2, energy: 0.1 },
                abilities: ['melee_slam', 'security_drones', 'riot_shield'],
                phases: [
                    { healthPercent: 100, name: 'Aggressive', speed: 1.0, damage: 1.0 },
                    { healthPercent: 50, name: 'Enraged', speed: 1.3, damage: 1.5 },
                    { healthPercent: 25, name: 'Desperate', speed: 1.5, damage: 2.0 }
                ],
                lootTable: {
                    ebits: { min: 25, max: 40 },
                    items: ['corporate_armor', 'stun_baton', 'security_implant'],
                    rareDrops: ['executive_override', 'corporate_blueprint']
                }
            },
            'data_phantom': {
                name: 'Data Phantom',
                health: 350,
                maxHealth: 350,
                level: 12,
                difficultyValue: 16,
                damageType: 'cyber',
                weaknesses: ['energy', 'electric'],
                resistances: { cyber: 0.3, physical: 0.1 },
                abilities: ['data_spike', 'virus_burst', 'ghost_protocol'],
                phases: [
                    { healthPercent: 100, name: 'Digital', speed: 1.2, damage: 0.8 },
                    { healthPercent: 60, name: 'Corrupted', speed: 1.0, damage: 1.2 },
                    { healthPercent: 30, name: 'Fragmented', speed: 0.8, damage: 1.8 }
                ],
                lootTable: {
                    ebits: { min: 20, max: 35 },
                    items: ['data_spike', 'neural_implant', 'hacker_hoodie'],
                    rareDrops: ['quantum_virus', 'ghost_protocol_module']
                }
            },
            'cyber_beast': {
                name: 'Cyber Beast',
                health: 800,
                maxHealth: 800,
                level: 20,
                difficultyValue: 22,
                damageType: 'energy',
                weaknesses: ['physical', 'cyber'],
                resistances: { energy: 0.25, electric: 0.15 },
                abilities: ['plasma_breath', 'nano_swarm', 'adaptive_armor'],
                phases: [
                    { healthPercent: 100, name: 'Hunting', speed: 0.9, damage: 1.0 },
                    { healthPercent: 70, name: 'Feral', speed: 1.1, damage: 1.3 },
                    { healthPercent: 40, name: 'Berserk', speed: 1.4, damage: 1.8 },
                    { healthPercent: 20, name: 'Final_Form', speed: 1.6, damage: 2.2 }
                ],
                lootTable: {
                    ebits: { min: 40, max: 60 },
                    items: ['plasma_cutter', 'beast_hide', 'cybernetic_claws'],
                    rareDrops: ['beast_essence', 'adaptive_nanites']
                }
            },
            'megacorp_overlord': {
                name: 'Megacorp Overlord',
                health: 1200,
                maxHealth: 1200,
                level: 25,
                difficultyValue: 25,
                damageType: 'electric',
                weaknesses: ['cyber', 'physical'],
                resistances: { electric: 0.4, energy: 0.2, cyber: 0.1 },
                abilities: ['thunder_strike', 'drone_army', 'corporate_shield', 'executive_override'],
                phases: [
                    { healthPercent: 100, name: 'Command', speed: 0.8, damage: 1.0 },
                    { healthPercent: 75, name: 'Authority', speed: 1.0, damage: 1.2 },
                    { healthPercent: 50, name: 'Dominance', speed: 1.2, damage: 1.5 },
                    { healthPercent: 25, name: 'Tyranny', speed: 1.4, damage: 2.0 }
                ],
                lootTable: {
                    ebits: { min: 60, max: 100 },
                    items: ['executive_suit', 'thunder_rod', 'command_implant'],
                    rareDrops: ['corporate_seal', 'overlord_core']
                }
            }
        };

        // Boss abilities configuration
        this.abilities = {
            'melee_slam': {
                name: 'Melee Slam',
                damage: 25,
                range: 3.0,
                cooldown: 3000,
                effects: ['stunned']
            },
            'security_drones': {
                name: 'Security Drones',
                damage: 15,
                range: 8.0,
                cooldown: 8000,
                effects: ['cyber_boost'] // Drones provide tactical advantage
            },
            'data_spike': {
                name: 'Data Spike',
                damage: 20,
                range: 5.0,
                cooldown: 4000,
                effects: ['data_corruption']
            },
            'plasma_breath': {
                name: 'Plasma Breath',
                damage: 35,
                range: 6.0,
                cooldown: 6000,
                effects: ['burning']
            },
            'thunder_strike': {
                name: 'Thunder Strike',
                damage: 45,
                range: 10.0,
                cooldown: 10000,
                effects: ['stunned', 'cyber_boost'] // Stuns and weakens defenses
            },
            'virus_burst': {
                name: 'Virus Burst',
                damage: 30,
                range: 7.0,
                cooldown: 7000,
                effects: ['data_corruption', 'cyber_boost'] // Corrupts and weakens
            },
            'nano_swarm': {
                name: 'Nano Swarm',
                damage: 40,
                range: 6.0,
                cooldown: 9000,
                effects: ['burning', 'stunned']
            },
            'drone_army': {
                name: 'Drone Army',
                damage: 50,
                range: 12.0,
                cooldown: 12000,
                effects: ['cyber_boost', 'data_corruption']
            }
        };

        // Extended status effects for bosses
        this.bossStatusEffects = {
            'executive_authority': {
                duration: 5000,
                effects: { damage: 0.8, resistance: 0.9 },
                description: 'Executive authority reduces damage dealt'
            },
            'adaptive_shielding': {
                duration: 10000,
                effects: { resistance: 1.2, speed: 0.8 },
                description: 'Adaptive shielding increases resistance but slows movement'
            },
            'overcharge': {
                duration: 3000,
                effects: { damage: 1.5, damageOverTime: 5 },
                description: 'Overcharge increases damage but causes self-damage'
            }
        };

        this.lastUpdate = Date.now();
    }

    spawnBoss(bossType, position, difficulty = 1.0) {
        if (!this.bossTypes[bossType]) {
            console.error(`Unknown boss type: ${bossType}`);
            return null;
        }

        const bossTemplate = this.bossTypes[bossType];
        const boss = {
            id: `boss_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: bossType,
            ...bossTemplate,
            position: position,
            currentPhase: 0,
            lastAbilityUse: new Map(),
            target: null,
            isAlive: true,
            difficulty,
            health: Math.floor(bossTemplate.health * difficulty),
            maxHealth: Math.floor(bossTemplate.maxHealth * difficulty)
        };

        this.activeBosses.set(boss.id, boss);
        this.createBossMesh(boss);
        console.log(`Spawned boss: ${boss.name} at position (${position.x}, ${position.y}, ${position.z})`);

        return boss.id;
    }

    createBossMesh(boss) {
        // Create a simple boss mesh (this would be replaced with proper 3D models)
        const bossMesh = BABYLON.MeshBuilder.CreateBox(`${boss.type}_mesh`, { size: 2 }, this.scene);
        bossMesh.position = boss.position;

        // Add boss material with emissive color based on type
        const material = new BABYLON.StandardMaterial(`${boss.type}_mat`, this.scene);
        const colors = {
            'corporate_enforcer': new BABYLON.Color3(0.2, 0.3, 0.8),
            'data_phantom': new BABYLON.Color3(0.8, 0.2, 0.8),
            'cyber_beast': new BABYLON.Color3(0.8, 0.4, 0.2),
            'megacorp_overlord': new BABYLON.Color3(0.4, 0.8, 0.4)
        };
        material.diffuseColor = colors[boss.type] || new BABYLON.Color3(0.5, 0.5, 0.5);
        material.emissiveColor = material.diffuseColor.scale(0.3);
        bossMesh.material = material;

        this.bossMeshes.set(boss.id, bossMesh);
    }

    updateBossPhase(boss) {
        const healthPercent = (boss.health / boss.maxHealth) * 100;
        let newPhase = boss.currentPhase;

        for (let i = boss.phases.length - 1; i >= 0; i--) {
            if (healthPercent <= boss.phases[i].healthPercent) {
                newPhase = i;
                break;
            }
        }

        if (newPhase !== boss.currentPhase) {
            boss.currentPhase = newPhase;
            const phase = boss.phases[newPhase];
            console.log(`${boss.name} entered phase: ${phase.name}`);
            this.onPhaseChange(boss, phase);
        }
    }

    onPhaseChange(boss, phase) {
        // Update boss visual effects based on phase
        const mesh = this.bossMeshes.get(boss.id);
        if (mesh && mesh.material) {
            // Intensify emissive color in later phases
            const intensity = 0.3 + (boss.currentPhase * 0.2);
            mesh.material.emissiveColor = mesh.material.diffuseColor.scale(intensity);

            // Scale up boss size in final phases
            const scale = 1.0 + (boss.currentPhase * 0.1);
            mesh.scaling = new BABYLON.Vector3(scale, scale, scale);
        }

        // Trigger phase-specific events
        if (phase.name === 'Desperate' || phase.name === 'Final_Form' || phase.name === 'Tyranny') {
            this.triggerDesperateAbility(boss);
        }
    }

    triggerDesperateAbility(boss) {
        // Boss becomes more aggressive and uses abilities more frequently
        console.log(`${boss.name} enters desperate mode! Abilities cooldown reduced by 50%`);

        // Reduce cooldowns for all abilities
        for (const ability in boss.lastAbilityUse) {
            if (boss.lastAbilityUse.has(ability)) {
                const lastUse = boss.lastAbilityUse.get(ability);
                boss.lastAbilityUse.set(ability, lastUse - 1500); // Reduce cooldown by 1.5 seconds
            }
        }

        // Trigger special desperate abilities based on boss type
        this.activateDesperateMechanic(boss);
    }

    activateDesperateMechanic(boss) {
        switch (boss.type) {
            case 'corporate_enforcer':
                // Emergency drone deployment
                console.log(`${boss.name} deploys emergency security drones!`);
                this.spawnEmergencyDrones(boss);
                break;
            case 'data_phantom':
                // Code fragmentation - creates phantom clones
                console.log(`${boss.name} fragments into multiple data entities!`);
                this.createPhantomClones(boss);
                break;
            case 'cyber_beast':
                // Rage mode - increased damage and speed
                console.log(`${boss.name} enters rage mode! Damage increased by 100%`);
                boss.phases[boss.currentPhase].damage *= 2.0;
                break;
            case 'megacorp_overlord':
                // Executive override - summons elite guards
                console.log(`${boss.name} activates executive override protocol!`);
                this.summonEliteGuards(boss);
                break;
        }
    }

    spawnEmergencyDrones(boss) {
        // Spawn temporary drone entities around the boss
        const droneCount = Math.floor(boss.difficulty * 3);
        console.log(`Spawning ${droneCount} emergency drones`);

        for (let i = 0; i < droneCount; i++) {
            const angle = (i / droneCount) * Math.PI * 2;
            const distance = 4.0;
            const dronePosition = new BABYLON.Vector3(
                boss.position.x + Math.cos(angle) * distance,
                boss.position.y,
                boss.position.z + Math.sin(angle) * distance
            );

            // Create drone mesh
            const droneMesh = BABYLON.MeshBuilder.CreateBox(`drone_${i}`, { size: 0.5 }, this.scene);
            droneMesh.position = dronePosition;
            droneMesh.material = new BABYLON.StandardMaterial(`drone_mat_${i}`, this.scene);
            droneMesh.material.diffuseColor = new BABYLON.Color3(0.8, 0.2, 0.2);
            droneMesh.material.emissiveColor = new BABYLON.Color3(0.4, 0.1, 0.1);

            // Auto-destroy after 10 seconds
            setTimeout(() => {
                if (droneMesh && !droneMesh.isDisposed()) {
                    droneMesh.dispose();
                }
            }, 10000);
        }
    }

    createPhantomClones(boss) {
        // Create temporary phantom clones
        const cloneCount = Math.floor(boss.difficulty * 2);
        console.log(`Creating ${cloneCount} phantom clones`);

        for (let i = 0; i < cloneCount; i++) {
            const offset = new BABYLON.Vector3(
                (Math.random() - 0.5) * 6,
                0,
                (Math.random() - 0.5) * 6
            );
            const clonePosition = boss.position.add(offset);

            // Create clone mesh
            const cloneMesh = BABYLON.MeshBuilder.CreateBox(`phantom_clone_${i}`, { size: 1.5 }, this.scene);
            cloneMesh.position = clonePosition;
            cloneMesh.material = new BABYLON.StandardMaterial(`clone_mat_${i}`, this.scene);
            cloneMesh.material.diffuseColor = new BABYLON.Color3(0.8, 0.2, 0.8);
            cloneMesh.material.emissiveColor = new BABYLON.Color3(0.6, 0.1, 0.6);
            cloneMesh.material.alpha = 0.7; // Semi-transparent

            // Auto-destroy after 15 seconds
            setTimeout(() => {
                if (cloneMesh && !cloneMesh.isDisposed()) {
                    cloneMesh.dispose();
                }
            }, 15000);
        }
    }

    summonEliteGuards(boss) {
        // Summon elite guard entities
        const guardCount = Math.floor(boss.difficulty * 2);
        console.log(`Summoning ${guardCount} elite guards`);

        for (let i = 0; i < guardCount; i++) {
            const angle = (i / guardCount) * Math.PI * 2;
            const distance = 3.0;
            const guardPosition = new BABYLON.Vector3(
                boss.position.x + Math.cos(angle) * distance,
                boss.position.y,
                boss.position.z + Math.sin(angle) * distance
            );

            // Create guard mesh
            const guardMesh = BABYLON.MeshBuilder.CreateBox(`elite_guard_${i}`, { size: 1.8 }, this.scene);
            guardMesh.position = guardPosition;
            guardMesh.material = new BABYLON.StandardMaterial(`guard_mat_${i}`, this.scene);
            guardMesh.material.diffuseColor = new BABYLON.Color3(0.2, 0.3, 0.8);
            guardMesh.material.emissiveColor = new BABYLON.Color3(0.1, 0.2, 0.6);

            // Auto-destroy after 20 seconds
            setTimeout(() => {
                if (guardMesh && !guardMesh.isDisposed()) {
                    guardMesh.dispose();
                }
            }, 20000);
        }
    }

    useAbility(boss, abilityName) {
        const ability = this.abilities[abilityName];
        if (!ability) return false;

        const now = Date.now();
        const lastUse = boss.lastAbilityUse.get(abilityName) || 0;
        const cooldown = boss.currentPhase >= 2 ? ability.cooldown * 0.5 : ability.cooldown;

        if (now - lastUse < cooldown) return false;

        boss.lastAbilityUse.set(abilityName, now);

        // Calculate damage with phase multipliers
        const phase = boss.phases[boss.currentPhase];
        const damage = Math.floor(ability.damage * phase.damage * boss.difficulty);

        console.log(`${boss.name} uses ${ability.name} for ${damage} damage!`);

        // Apply ability effects
        ability.effects.forEach(effectType => {
            if (boss.target) {
                this.combat.applyStatusEffect(boss.target, effectType);
            }
        });

        return { damage, ability: abilityName };
    }

    findTarget(boss) {
        // Simple target finding logic - would be replaced with proper player detection
        // For now, return a mock target
        return {
            id: 'player_1',
            position: new BABYLON.Vector3(0, 0, 0),
            health: 100,
            maxHealth: 100,
            resistances: { physical: 0, cyber: 0, energy: 0, electric: 0 }
        };
    }

    bossAI() {
        const now = Date.now();

        this.activeBosses.forEach((boss, bossId) => {
            if (!boss.isAlive) return;

            // Update boss phase based on health
            this.updateBossPhase(boss);

            // Find or update target
            if (!boss.target) {
                boss.target = this.findTarget(boss);
            }

            // Move towards target if too far
            if (boss.target) {
                const distance = BABYLON.Vector3.Distance(boss.position, boss.target.position);
                const phase = boss.phases[boss.currentPhase];

                if (distance > 5.0) {
                    // Move towards target
                    const direction = boss.target.position.subtract(boss.position).normalize();
                    const moveSpeed = 0.02 * phase.speed;
                    boss.position = boss.position.add(direction.scale(moveSpeed));

                    // Update mesh position
                    const mesh = this.bossMeshes.get(bossId);
                    if (mesh) {
                        mesh.position = boss.position;
                    }
                }

                // Use random ability
                if (boss.abilities.length > 0 && Math.random() < 0.3) {
                    const randomAbility = boss.abilities[Math.floor(Math.random() * boss.abilities.length)];
                    this.useAbility(boss, randomAbility);
                }
            }
        });
    }

    takeDamage(bossId, damage, damageType = 'physical') {
        const boss = this.activeBosses.get(bossId);
        if (!boss || !boss.isAlive) return 0;

        // Calculate damage reduction based on resistances
        let damageMultiplier = 1.0;
        if (boss.resistances && boss.resistances[damageType]) {
            damageMultiplier -= boss.resistances[damageType];
        }

        // Calculate weakness bonus
        if (boss.weaknesses && boss.weaknesses.includes(damageType)) {
            damageMultiplier += 0.25; // 25% bonus damage for weaknesses
        }

        const actualDamage = Math.floor(damage * damageMultiplier);
        boss.health = Math.max(0, boss.health - actualDamage);

        console.log(`${boss.name} takes ${actualDamage} ${damageType} damage! Health: ${boss.health}/${boss.maxHealth}`);

        // Check if boss died
        if (boss.health <= 0) {
            this.killBoss(bossId);
        }

        return actualDamage;
    }

    killBoss(bossId) {
        const boss = this.activeBosses.get(bossId);
        if (!boss) return;

        boss.isAlive = false;
        console.log(`${boss.name} has been defeated!`);

        // Generate loot
        const loot = this.generateLoot(boss);

        // Remove boss mesh
        const mesh = this.bossMeshes.get(bossId);
        if (mesh) {
            mesh.dispose();
            this.bossMeshes.delete(bossId);
        }

        // Trigger boss defeat event
        this.onBossDefeated(boss, loot);

        // Remove from active bosses after a delay
        setTimeout(() => {
            this.activeBosses.delete(bossId);
        }, 5000);
    }

    generateLoot(boss) {
        const lootTable = boss.lootTable;
        const loot = {
            ebits: Math.floor(Math.random() * (lootTable.ebits.max - lootTable.ebits.min) + lootTable.ebits.min),
            items: [],
            rareItems: [],
            experience: Math.floor(boss.level * 10 * boss.difficulty)
        };

        // Generate normal items with weighted chances based on boss phase
        const itemDropRate = boss.currentPhase >= 2 ? 0.7 : 0.5; // Higher drop rate in later phases
        lootTable.items.forEach(item => {
            if (Math.random() < itemDropRate) {
                loot.items.push(item);
            }
        });

        // Generate rare drops with increased chance in desperate phases
        const rareDropRate = boss.currentPhase >= 2 ? 0.25 : 0.1; // Higher rare drop rate in desperate phases
        lootTable.rareDrops.forEach(item => {
            if (Math.random() < rareDropRate) {
                loot.rareItems.push(item);
            }
        });

        // Scale loot based on difficulty and phase
        loot.ebits = Math.floor(loot.ebits * boss.difficulty * (1 + boss.currentPhase * 0.2));
        loot.experience = Math.floor(loot.experience * (1 + boss.currentPhase * 0.1));

        // Boss type specific bonus loot
        this.addBossSpecificLoot(boss, loot);

        return loot;
    }

    addBossSpecificLoot(boss, loot) {
        switch (boss.type) {
            case 'corporate_enforcer':
                // Corporate bosses drop more tech items
                if (Math.random() < 0.3) {
                    loot.items.push('corporate_id_card');
                }
                break;
            case 'data_phantom':
                // Data bosses drop more digital items
                if (Math.random() < 0.4) {
                    loot.items.push('encrypted_data_chip');
                }
                break;
            case 'cyber_beast':
                // Beast bosses drop organic-tech hybrids
                if (Math.random() < 0.25) {
                    loot.items.push('bio_implant');
                }
                break;
            case 'megacorp_overlord':
                // Overlord bosses drop executive items
                if (Math.random() < 0.2) {
                    loot.items.push('executive_pass');
                }
                // Extra Ebits for defeating executive
                loot.ebits = Math.floor(loot.ebits * 1.5);
                break;
        }
    }

    onBossDefeated(boss, loot) {
        console.log(`=== ${boss.name} Defeated! ===`);
        console.log(`Ebits earned: ${loot.ebits}`);
        console.log(`Experience gained: ${loot.experience}`);
        if (loot.items.length > 0) {
            console.log(`Items found: ${loot.items.join(', ')}`);
        }
        if (loot.rareItems.length > 0) {
            console.log(`Rare drops: ${loot.rareItems.join(', ')}`);
        }

        // Trigger victory effects
        this.playVictoryEffects(boss);

        // Here you would trigger actual loot distribution to players
        // For now, just log the results
    }

    playVictoryEffects(boss) {
        // Create victory particle effect
        const victoryParticles = BABYLON.MeshBuilder.CreateBox('victory_effect', { size: 0.1 }, this.scene);
        victoryParticles.position = boss.position.clone();
        victoryParticles.position.y += 2;

        const material = new BABYLON.StandardMaterial('victory_mat', this.scene);
        material.diffuseColor = new BABYLON.Color3(1, 1, 0); // Gold color
        material.emissiveColor = new BABYLON.Color3(0.5, 0.5, 0);
        victoryParticles.material = material;

        // Animate victory effect
        let scale = 1.0;
        const animateVictory = () => {
            scale += 0.1;
            victoryParticles.scaling = new BABYLON.Vector3(scale, scale, scale);
            material.emissiveColor = material.emissiveColor.scale(0.95);

            if (scale < 3.0) {
                setTimeout(animateVictory, 50);
            } else {
                victoryParticles.dispose();
            }
        };
        animateVictory();
    }

    getActiveBosses() {
        return Array.from(this.activeBosses.values()).filter(boss => boss.isAlive);
    }

    getBossById(bossId) {
        return this.activeBosses.get(bossId);
    }

    getBossTypes() {
        return Object.keys(this.bossTypes);
    }

    getBossInfo(bossType) {
        return this.bossTypes[bossType] || null;
    }

    getNearbyBosses(position, radius = 50) {
        const nearbyBosses = [];
        this.activeBosses.forEach(boss => {
            if (boss.isAlive) {
                const distance = BABYLON.Vector3.Distance(boss.position, position);
                if (distance <= radius) {
                    nearbyBosses.push({
                        boss: boss,
                        distance: distance
                    });
                }
            }
        });
        return nearbyBosses.sort((a, b) => a.distance - b.distance);
    }

    clearAllBosses() {
        this.activeBosses.forEach((boss, bossId) => {
            const mesh = this.bossMeshes.get(bossId);
            if (mesh) {
                mesh.dispose();
            }
        });
        this.activeBosses.clear();
        this.bossMeshes.clear();
        console.log('All bosses cleared');
    }

    // Demo function to showcase boss system
    demoBossSystem() {
        console.log('=== CryptoScape Boss System Demo ===');

        // Spawn different boss types
        const bossesToSpawn = [
            { type: 'corporate_enforcer', position: new BABYLON.Vector3(10, 0, 0), difficulty: 1.0 },
            { type: 'data_phantom', position: new BABYLON.Vector3(-10, 0, 10), difficulty: 1.2 },
            { type: 'cyber_beast', position: new BABYLON.Vector3(0, 0, -15), difficulty: 1.5 },
            { type: 'megacorp_overlord', position: new BABYLON.Vector3(15, 0, 15), difficulty: 2.0 }
        ];

        bossesToSpawn.forEach((spawnData, index) => {
            setTimeout(() => {
                const bossId = this.spawnBoss(spawnData.type, spawnData.position, spawnData.difficulty);
                console.log(`Demo: Spawned ${spawnData.type} with ID: ${bossId}`);
            }, index * 2000); // Spawn each boss 2 seconds apart
        });

        // Simulate combat after 5 seconds
        setTimeout(() => {
            console.log('\n=== Starting Combat Simulation ===');
            this.activeBosses.forEach((boss, bossId) => {
                if (boss.isAlive) {
                    console.log(`Simulating damage to ${boss.name}...`);
                    // Simulate taking damage over time
                    let damageCount = 0;
                    const damageInterval = setInterval(() => {
                        if (boss.isAlive && damageCount < 20) {
                            const damage = Math.floor(Math.random() * 30) + 10;
                            this.takeDamage(bossId, damage, 'physical');
                            damageCount++;
                        } else {
                            clearInterval(damageInterval);
                        }
                    }, 1000);
                }
            });
        }, 5000);

        // Clean up after 45 seconds
        setTimeout(() => {
            console.log('\n=== Demo Complete - Cleaning up ===');
            this.clearAllBosses();
        }, 45000);
    }

    update() {
        const now = Date.now();
        const deltaTime = now - this.lastUpdate;

        if (deltaTime >= 100) { // Update every 100ms
            this.bossAI();
            this.lastUpdate = now;
        }
    }
}

export default Bosses;