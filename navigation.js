class Navigation {
    constructor(scene) {
        this.scene = scene;
        this.navMesh = null;
        this.waypoints = new Map();
        this.currentPath = [];
        this.isNavigating = false;
        this.debugMode = false;
        this.movementSpeed = 0.1;
        this.terrainCosts = {
            'normal': 1,
            'rough': 2,
            'difficult': 3,
            'impassable': Infinity
        };

        // Pathfinding grid settings
        this.gridSize = 1;
        this.maxSearchDistance = 100;

        // Auto-navigation settings
        this.autoNavigationEnabled = false;
        this.destinationThreshold = 2;
        this.repathInterval = 5000;
        this.lastRepathTime = 0;

        this.initializeNavigationMesh();
        this.setupEventListeners();

        // Dynamic obstacle system
        this.dynamicObstacles = new Map();
        this.obstacleUpdateInterval = 1000; // Update obstacles every second
        this.lastObstacleUpdate = 0;
        this.obstacleDetectionRadius = 5;
        this.obstacleAvoidanceStrength = 2;

        // Path optimization
        this.pathSmoothingEnabled = true;
        this.smoothingIterations = 3;
        this.pathCache = new Map();
        this.cacheExpirationTime = 30000; // 30 seconds

        // Movement types with detailed capabilities
        this.movementType = 'ground'; // ground, flying, swimming, climbing, burrowing, teleporting
        this.movementCapabilities = {
            ground: {
                canFly: false,
                canSwim: false,
                canClimb: false,
                canBurrow: false,
                canTeleport: false,
                maxSlope: 45,
                movementSpeedModifier: 1.0,
                terrainCosts: { normal: 1, rough: 2, difficult: 3, impassable: Infinity },
                preferredTerrain: ['normal', 'rough']
            },
            flying: {
                canFly: true,
                canSwim: false,
                canClimb: false,
                canBurrow: false,
                canTeleport: false,
                maxSlope: 90,
                movementSpeedModifier: 1.5,
                terrainCosts: { normal: 1, rough: 1, difficult: 1, impassable: 1 }, // Ignores terrain
                preferredTerrain: ['normal', 'rough', 'difficult']
            },
            swimming: {
                canFly: false,
                canSwim: true,
                canClimb: false,
                canBurrow: false,
                canTeleport: false,
                maxSlope: 0,
                movementSpeedModifier: 0.8,
                terrainCosts: { normal: 2, rough: 1, difficult: 3, impassable: Infinity },
                preferredTerrain: ['rough'] // Water terrain
            },
            climbing: {
                canFly: false,
                canSwim: false,
                canClimb: true,
                canBurrow: false,
                canTeleport: false,
                maxSlope: 90,
                movementSpeedModifier: 0.6,
                terrainCosts: { normal: 1, rough: 1, difficult: 1, impassable: 2 },
                preferredTerrain: ['normal', 'rough', 'difficult']
            },
            burrowing: {
                canFly: false,
                canSwim: false,
                canClimb: false,
                canBurrow: true,
                canTeleport: false,
                maxSlope: 30,
                movementSpeedModifier: 0.7,
                terrainCosts: { normal: 3, rough: 2, difficult: 1, impassable: 2 },
                preferredTerrain: ['difficult', 'rough']
            },
            teleporting: {
                canFly: true,
                canSwim: true,
                canClimb: true,
                canBurrow: false,
                canTeleport: true,
                maxSlope: 90,
                movementSpeedModifier: 10.0,
                terrainCosts: { normal: 1, rough: 1, difficult: 1, impassable: 1 },
                preferredTerrain: ['normal', 'rough', 'difficult']
            }
        };

        // Terrain type mapping for advanced terrain analysis
        this.terrainTypes = {
            normal: { slope: 0, friction: 1.0, traversable: true },
            rough: { slope: 15, friction: 0.8, traversable: true },
            difficult: { slope: 30, friction: 0.6, traversable: true },
            impassable: { slope: 90, friction: 0.0, traversable: false },
            water: { slope: 0, friction: 0.9, traversable: true, requiresSwimming: true },
            ice: { slope: 5, friction: 1.2, traversable: true, slippery: true },
            sand: { slope: 10, friction: 0.7, traversable: true, slow: true },
            lava: { slope: 0, friction: 0.5, traversable: false, damaging: true }
        };

        // Advanced Spatial partitioning for performance
        this.spatialGrid = new Map();
        this.gridCellSize = 10;
        this.maxEntitiesPerCell = 50;

        // Hierarchical spatial partitioning
        this.spatialTree = null;
        this.treeMaxDepth = 4;
        this.treeMinEntities = 4;

        // Performance monitoring
        this.performanceMetrics = {
            lastQueryTime: 0,
            totalQueries: 0,
            averageQueryTime: 0,
            cacheHitRate: 0,
            spatialEfficiency: 0
        };
    }

    initializeNavigationMesh() {
        // Create a basic navigation grid for the ground plane
        const groundSize = 100;
        this.navMesh = {
            width: groundSize * 2,
            height: groundSize * 2,
            cells: new Array((groundSize * 2) * (groundSize * 2)).fill(0),
            getCell: function(x, z) {
                const gridX = Math.floor(x + groundSize);
                const gridZ = Math.floor(z + groundSize);
                if (gridX < 0 || gridX >= this.width || gridZ < 0 || gridZ >= this.height) {
                    return null;
                }
                return { x: gridX, z: gridZ, cost: this.cells[gridZ * this.width + gridX] };
            },
            setCell: function(x, z, cost) {
                const gridX = Math.floor(x + groundSize);
                const gridZ = Math.floor(z + groundSize);
                if (gridX >= 0 && gridX < this.width && gridZ >= 0 && gridZ < this.height) {
                    this.cells[gridZ * this.width + gridX] = cost;
                }
            }
        };

        // Initialize terrain costs based on distance from center
        this.generateTerrainCosts();
    }

    generateTerrainCosts() {
        const centerX = 0;
        const centerZ = 0;
        const groundSize = 100;

        for (let x = -groundSize; x < groundSize; x++) {
            for (let z = -groundSize; z < groundSize; z++) {
                const distance = Math.sqrt((x - centerX) ** 2 + (z - centerZ) ** 2);

                // Create some varied terrain
                let cost = this.terrainCosts.normal;

                // Create rough terrain in rings
                if (distance > 20 && distance < 40) {
                    cost = this.terrainCosts.rough;
                } else if (distance > 60 && distance < 80) {
                    cost = this.terrainCosts.difficult;
                }

                // Add some random impassable areas
                if (Math.random() < 0.05 && distance > 10) {
                    cost = this.terrainCosts.impassable;
                }

                this.navMesh.setCell(x, z, cost);
            }
        }
    }

    setupEventListeners() {
        // Listen for navigation-related events
        if (window.eventManager) {
            window.eventManager.on('navigate_to_position', (data) => {
                this.navigateTo(data.position);
            });

            window.eventManager.on('navigate_to_waypoint', (data) => {
                const waypoint = this.waypoints.get(data.waypointId);
                if (waypoint) {
                    this.navigateTo(waypoint.position);
                }
            });

            window.eventManager.on('stop_navigation', () => {
                this.stopNavigation();
            });

            window.eventManager.on('toggle_debug_navigation', () => {
                this.debugMode = !this.debugMode;
                this.updateDebugVisualization();
            });

            window.eventManager.on('set_movement_type', (data) => {
                this.setMovementType(data.type);
            });

            window.eventManager.on('register_obstacle', (data) => {
                this.registerDynamicObstacle(data.id, data.position, data.radius, data.velocity);
            });

            window.eventManager.on('unregister_obstacle', (data) => {
                this.unregisterDynamicObstacle(data.id);
            });

            window.eventManager.on('update_obstacle', (data) => {
                this.updateDynamicObstacle(data.id, data.position, data.velocity);
            });

            window.eventManager.on('toggle_path_smoothing', () => {
                this.pathSmoothingEnabled = !this.pathSmoothingEnabled;
                if (window.uiManager) {
                    window.uiManager.showNotification(`Path smoothing ${this.pathSmoothingEnabled ? 'enabled' : 'disabled'}`, 'info');
                }
            });
        }
    }

    // A* Pathfinding Implementation
    findPath(startPos, endPos) {
        const start = {
            x: Math.round(startPos.x),
            z: Math.round(startPos.z),
            g: 0,
            h: this.heuristic(startPos, endPos),
            f: 0,
            parent: null
        };
        start.f = start.g + start.h;

        const openSet = [start];
        const closedSet = new Set();
        const cameFrom = new Map();

        while (openSet.length > 0) {
            // Find node with lowest f score
            let current = openSet[0];
            let currentIndex = 0;

            for (let i = 1; i < openSet.length; i++) {
                if (openSet[i].f < current.f) {
                    current = openSet[i];
                    currentIndex = i;
                }
            }

            // Remove current from open set
            openSet.splice(currentIndex, 1);

            // Check if we reached the goal
            if (Math.abs(current.x - endPos.x) < this.gridSize &&
                Math.abs(current.z - endPos.z) < this.gridSize) {
                return this.reconstructPath(cameFrom, current);
            }

            closedSet.add(`${current.x},${current.z}`);

            // Check all neighbors
            const neighbors = this.getNeighbors(current);
            for (const neighbor of neighbors) {
                if (closedSet.has(`${neighbor.x},${neighbor.z}`)) continue;

                const cell = this.navMesh.getCell(neighbor.x, neighbor.z);
                if (!cell || cell.cost === this.terrainCosts.impassable) continue;

                const tentativeG = current.g + cell.cost;

                const existingNeighbor = openSet.find(n => n.x === neighbor.x && n.z === neighbor.z);
                if (!existingNeighbor) {
                    neighbor.g = tentativeG;
                    neighbor.h = this.heuristic({x: neighbor.x, z: neighbor.z}, endPos);
                    neighbor.f = neighbor.g + neighbor.h;
                    neighbor.parent = current;
                    openSet.push(neighbor);
                } else if (tentativeG < existingNeighbor.g) {
                    existingNeighbor.g = tentativeG;
                    existingNeighbor.f = existingNeighbor.g + existingNeighbor.h;
                    existingNeighbor.parent = current;
                }
            }
        }

        return null; // No path found
    }

    heuristic(pos1, pos2) {
        // Manhattan distance with terrain cost consideration
        const dx = Math.abs(pos1.x - pos2.x);
        const dz = Math.abs(pos1.z - pos2.z);
        return (dx + dz) * this.terrainCosts.normal;
    }

    getNeighbors(node) {
        const neighbors = [];
        const directions = [
            {x: 0, z: 1},   // North
            {x: 1, z: 0},   // East
            {x: 0, z: -1},  // South
            {x: -1, z: 0},  // West
            {x: 1, z: 1},   // Northeast
            {x: 1, z: -1},  // Southeast
            {x: -1, z: 1},  // Northwest
            {x: -1, z: -1}  // Southwest
        ];

        for (const dir of directions) {
            const neighbor = {
                x: node.x + dir.x,
                z: node.z + dir.z
            };
            neighbors.push(neighbor);
        }

        return neighbors;
    }

    reconstructPath(cameFrom, current) {
        const path = [current];
        while (current.parent) {
            current = current.parent;
            path.unshift(current);
        }
        return path;
    }

    // Navigation Methods
    navigateTo(targetPosition) {
        if (!this.scene.player) return false;

        const startPos = {
            x: this.scene.player.position.x,
            z: this.scene.player.position.z
        };

        const path = this.findPathWithObstacleAvoidance(startPos, {x: targetPosition.x, z: targetPosition.z});

        if (path && path.length > 0) {
            this.currentPath = path.map(node => new BABYLON.Vector3(node.x, node.y || 0, node.z));
            this.isNavigating = true;
            this.autoNavigationEnabled = true;
            this.updateDebugVisualization();

            if (window.uiManager) {
                window.uiManager.showNotification('Navigation path calculated with obstacle avoidance!', 'success');
            }
            return true;
        } else {
            if (window.uiManager) {
                window.uiManager.showNotification('No valid path found!', 'error');
            }
            return false;
        }
    }

    stopNavigation() {
        this.isNavigating = false;
        this.autoNavigationEnabled = false;
        this.currentPath = [];
        this.clearDebugVisualization();
    }

    // Waypoint System
    addWaypoint(id, position, name = '', type = 'generic') {
        this.waypoints.set(id, {
            id,
            position: new BABYLON.Vector3(position.x, position.y || 0, position.z),
            name,
            type,
            connections: new Set()
        });
    }

    removeWaypoint(id) {
        this.waypoints.delete(id);
    }

    connectWaypoints(id1, id2, bidirectional = true) {
        const wp1 = this.waypoints.get(id1);
        const wp2 = this.waypoints.get(id2);

        if (wp1 && wp2) {
            wp1.connections.add(id2);
            if (bidirectional) {
                wp2.connections.add(id1);
            }
        }
    }

    // Movement and Collision
    moveTowards(target, deltaTime = 1) {
        if (!this.scene.player || !target) return;

        const direction = target.subtract(this.scene.player.position);
        const distance = direction.length();

        if (distance < this.destinationThreshold) {
            this.reachDestination();
            return;
        }

        direction.normalize();
        const movement = direction.scale(this.movementSpeed * deltaTime);

        // Check for collisions before moving
        if (this.canMoveTo(this.scene.player.position.add(movement))) {
            this.scene.player.position.addInPlace(movement);

            // Update camera to follow player
            if (this.scene.activeCamera) {
                this.scene.activeCamera.target = this.scene.player.position.clone();
            }
        }
    }

    canMoveTo(position) {
        // Check terrain cost at position
        const cell = this.navMesh.getCell(position.x, position.z);
        return cell && cell.cost !== this.terrainCosts.impassable;
    }

    reachDestination() {
        this.stopNavigation();
        if (window.eventManager) {
            window.eventManager.emit('navigation_destination_reached', {
                position: this.scene.player.position
            });
        }
        if (window.uiManager) {
            window.uiManager.showNotification('Destination reached!', 'success');
        }
    }

    // Debug Visualization
    updateDebugVisualization() {
        this.clearDebugVisualization();

        if (!this.debugMode) return;

        // Visualize path
        if (this.currentPath.length > 0) {
            for (let i = 0; i < this.currentPath.length - 1; i++) {
                const start = this.currentPath[i];
                const end = this.currentPath[i + 1];

                const line = BABYLON.MeshBuilder.CreateLines(`path_line_${i}`, {
                    points: [start, end]
                }, this.scene);
                line.color = new BABYLON.Color3(0, 1, 0); // Green path
                this.debugMeshes = this.debugMeshes || [];
                this.debugMeshes.push(line);
            }
        }

        // Visualize waypoints
        for (const waypoint of this.waypoints.values()) {
            const sphere = BABYLON.MeshBuilder.CreateSphere(`waypoint_${waypoint.id}`, {
                diameter: 0.5
            }, this.scene);
            sphere.position = waypoint.position.clone();
            sphere.material = new BABYLON.StandardMaterial(`waypoint_mat_${waypoint.id}`, this.scene);
            sphere.material.diffuseColor = new BABYLON.Color3(1, 0, 0); // Red waypoints
            this.debugMeshes = this.debugMeshes || [];
            this.debugMeshes.push(sphere);
        }

        // Visualize dynamic obstacles
        for (const obstacle of this.dynamicObstacles.values()) {
            // Create obstacle cylinder
            const cylinder = BABYLON.MeshBuilder.CreateCylinder(`obstacle_${obstacle.id}`, {
                height: 2,
                diameter: obstacle.radius * 2
            }, this.scene);
            cylinder.position = obstacle.position.clone();
            cylinder.material = new BABYLON.StandardMaterial(`obstacle_mat_${obstacle.id}`, this.scene);
            cylinder.material.diffuseColor = new BABYLON.Color3(1, 0.5, 0); // Orange obstacles
            cylinder.material.alpha = 0.7; // Semi-transparent
            this.debugMeshes = this.debugMeshes || [];
            this.debugMeshes.push(cylinder);

            // Show velocity vector if present
            if (obstacle.velocity) {
                const velocityStart = obstacle.position.clone();
                const velocityEnd = obstacle.position.add(obstacle.velocity.scale(2));
                const velocityLine = BABYLON.MeshBuilder.CreateLines(`velocity_${obstacle.id}`, {
                    points: [velocityStart, velocityEnd]
                }, this.scene);
                velocityLine.color = new BABYLON.Color3(1, 1, 0); // Yellow velocity vector
                this.debugMeshes.push(velocityLine);
            }
        }

        // Visualize spatial grid cells (only show occupied cells)
        if (this.spatialGrid.size > 0) {
            for (const [cellKey, obstacles] of this.spatialGrid) {
                if (obstacles.length > 0) {
                    const [x, z] = cellKey.split(',').map(Number);
                    const cellCenter = new BABYLON.Vector3(
                        x * this.gridCellSize + this.gridCellSize / 2,
                        0.1,
                        z * this.gridCellSize + this.gridCellSize / 2
                    );

                    // Create small cube to show grid cell
                    const cellCube = BABYLON.MeshBuilder.CreateBox(`grid_cell_${cellKey}`, {
                        size: this.gridCellSize * 0.8,
                        height: 0.2
                    }, this.scene);
                    cellCube.position = cellCenter;
                    cellCube.material = new BABYLON.StandardMaterial(`grid_mat_${cellKey}`, this.scene);
                    cellCube.material.diffuseColor = new BABYLON.Color3(0.5, 0.5, 0.5);
                    cellCube.material.alpha = 0.3;
                    this.debugMeshes.push(cellCube);
                }
            }
        }

        // Show navigation info as text
        this.showDebugInfo();
    }

    showDebugInfo() {
        const info = [
            `Movement Type: ${this.movementType}`,
            `Path Length: ${this.currentPath.length}`,
            `Dynamic Obstacles: ${this.dynamicObstacles.size}`,
            `Waypoints: ${this.waypoints.size}`,
            `Path Smoothing: ${this.pathSmoothingEnabled ? 'ON' : 'OFF'}`,
            `Cache Size: ${this.pathCache.size}`
        ];

        // Create info text (if BABYLON GUI is available)
        if (BABYLON.GUI && this.scene) {
            const advancedTexture = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("DebugUI");

            let yPos = -300;
            for (const line of info) {
                const textBlock = new BABYLON.GUI.TextBlock();
                textBlock.text = line;
                textBlock.color = "white";
                textBlock.fontSize = 16;
                textBlock.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
                textBlock.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
                textBlock.left = "-400px";
                textBlock.top = `${yPos}px`;
                advancedTexture.addControl(textBlock);
                yPos += 20;
            }
        }
    }

    clearDebugVisualization() {
        if (this.debugMeshes) {
            this.debugMeshes.forEach(mesh => mesh.dispose());
            this.debugMeshes = [];
        }
    }

    // Update method called each frame
    update(deltaTime = 1) {
        // Update dynamic obstacles
        this.updateDynamicObstacles(deltaTime);

        if (this.autoNavigationEnabled && this.currentPath.length > 0) {
            // Check if we need to recalculate path
            const now = Date.now();
            if (now - this.lastRepathTime > this.repathInterval) {
                this.lastRepathTime = now;
                this.recalculatePathIfNeeded();
            }

            // Move towards next waypoint in path with obstacle avoidance
            const nextWaypoint = this.currentPath[0];
            this.moveTowardsWithObstacleAvoidance(nextWaypoint, deltaTime);

            // Remove reached waypoints
            if (BABYLON.Vector3.Distance(this.scene.player.position, nextWaypoint) < this.destinationThreshold) {
                this.currentPath.shift();
                if (this.currentPath.length === 0) {
                    this.reachDestination();
                }
            }
        }

        // Update debug visualization if enabled
        if (this.debugMode) {
            this.updateDebugVisualization();
        }
    }

    updateDynamicObstacles(deltaTime) {
        const now = Date.now();

        // Remove stale obstacles
        for (const [id, obstacle] of this.dynamicObstacles) {
            if (now - obstacle.lastUpdate > 5000) { // Remove obstacles not updated for 5 seconds
                this.dynamicObstacles.delete(id);
            }
        }

        // Update spatial grid periodically
        if (now - this.lastObstacleUpdate > this.obstacleUpdateInterval) {
            this.updateSpatialGrid();
            this.lastObstacleUpdate = now;
        }

        // Update obstacle positions based on velocity
        for (const obstacle of this.dynamicObstacles.values()) {
            if (obstacle.velocity) {
                obstacle.position.addInPlace(obstacle.velocity.scale(deltaTime));
            }
        }
    }

    recalculatePathIfNeeded() {
        if (this.currentPath.length < 2) return;

        const startPos = {
            x: this.scene.player.position.x,
            z: this.scene.player.position.z
        };
        const endPos = {
            x: this.currentPath[this.currentPath.length - 1].x,
            z: this.currentPath[this.currentPath.length - 1].z
        };

        // Check if current path is still valid
        const obstacles = this.getNearbyObstaclesOptimized(this.scene.player.position, 10);
        if (obstacles.length > 0) {
            const newPath = this.findPathWithObstacleAvoidance(startPos, endPos);
            if (newPath && newPath.length > 0) {
                this.currentPath = newPath.map(node => new BABYLON.Vector3(node.x, node.y || 0, node.z));
                if (window.uiManager) {
                    window.uiManager.showNotification('Path recalculated to avoid obstacles!', 'info');
                }
            }
        }
    }

    moveTowardsWithObstacleAvoidance(target, deltaTime = 1) {
        if (!this.scene.player || !target) return;

        let direction = target.subtract(this.scene.player.position);
        const distance = direction.length();

        if (distance < this.destinationThreshold) {
            this.reachDestination();
            return;
        }

        // Check for nearby obstacles and adjust direction
        const nearbyObstacles = this.getNearbyObstaclesOptimized(this.scene.player.position, this.obstacleDetectionRadius);
        if (nearbyObstacles.length > 0) {
            direction = this.adjustDirectionForObstacles(direction, nearbyObstacles);
        }

        direction.normalize();
        const movement = direction.scale(this.movementSpeed * deltaTime);

        // Check for collisions before moving
        if (this.canMoveTo(this.scene.player.position.add(movement))) {
            this.scene.player.position.addInPlace(movement);

            // Update camera to follow player
            if (this.scene.activeCamera) {
                this.scene.activeCamera.target = this.scene.player.position.clone();
            }
        }
    }

    adjustDirectionForObstacles(originalDirection, obstacles) {
        let adjustedDirection = originalDirection.clone();

        for (const obstacle of obstacles) {
            const toObstacle = obstacle.position.subtract(this.scene.player.position);
            const distance = toObstacle.length();

            if (distance < obstacle.radius + 1) { // Close to obstacle
                // Calculate avoidance force
                const avoidanceStrength = (obstacle.radius + 1 - distance) / (obstacle.radius + 1);
                const avoidanceDirection = this.scene.player.position.subtract(obstacle.position).normalize();
                adjustedDirection.addInPlace(avoidanceDirection.scale(avoidanceStrength * this.obstacleAvoidanceStrength));
            }
        }

        return adjustedDirection;
    }

    // Dynamic Obstacle System
    registerDynamicObstacle(id, position, radius = 1, velocity = null) {
        this.dynamicObstacles.set(id, {
            id,
            position: new BABYLON.Vector3(position.x, position.y || 0, position.z),
            radius,
            velocity: velocity ? new BABYLON.Vector3(velocity.x, velocity.y || 0, velocity.z) : null,
            lastUpdate: Date.now()
        });
        this.updateSpatialGrid();
    }

    unregisterDynamicObstacle(id) {
        this.dynamicObstacles.delete(id);
        this.updateSpatialGrid();
    }

    updateDynamicObstacle(id, position, velocity = null) {
        const obstacle = this.dynamicObstacles.get(id);
        if (obstacle) {
            obstacle.position.copyFrom(position);
            if (velocity) {
                obstacle.velocity = new BABYLON.Vector3(velocity.x, velocity.y || 0, velocity.z);
            }
            obstacle.lastUpdate = Date.now();
            this.updateSpatialGrid();
        }
    }

    getNearbyObstacles(position, radius = this.obstacleDetectionRadius) {
        const nearby = [];
        for (const obstacle of this.dynamicObstacles.values()) {
            const distance = BABYLON.Vector3.Distance(position, obstacle.position);
            if (distance <= radius + obstacle.radius) {
                nearby.push(obstacle);
            }
        }
        return nearby;
    }

    predictObstaclePosition(obstacle, timeAhead = 1) {
        if (!obstacle.velocity) return obstacle.position.clone();

        const predictedPos = obstacle.position.clone();
        predictedPos.addInPlace(obstacle.velocity.scale(timeAhead));
        return predictedPos;
    }

    // Advanced Spatial Partitioning System
    updateSpatialGrid() {
        const startTime = performance.now();

        this.spatialGrid.clear();

        // Use simple grid for small numbers of obstacles
        if (this.dynamicObstacles.size <= 100) {
            this.updateSimpleGrid();
        } else {
            // Use hierarchical tree for better performance with many obstacles
            this.updateHierarchicalTree();
        }

        this.performanceMetrics.lastQueryTime = performance.now() - startTime;
        this.performanceMetrics.totalQueries++;
        this.updatePerformanceMetrics();
    }

    updateSimpleGrid() {
        for (const obstacle of this.dynamicObstacles.values()) {
            const cellKey = this.getGridCellKey(obstacle.position);
            if (!this.spatialGrid.has(cellKey)) {
                this.spatialGrid.set(cellKey, []);
            }
            this.spatialGrid.get(cellKey).push(obstacle);
        }
    }

    updateHierarchicalTree() {
        // Build quadtree for efficient spatial queries
        const bounds = this.calculateWorldBounds();
        this.spatialTree = new QuadTree(bounds, this.treeMaxDepth, this.treeMinEntities);

        for (const obstacle of this.dynamicObstacles.values()) {
            this.spatialTree.insert(obstacle);
        }
    }

    calculateWorldBounds() {
        let minX = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxZ = -Infinity;

        for (const obstacle of this.dynamicObstacles.values()) {
            minX = Math.min(minX, obstacle.position.x - obstacle.radius);
            minZ = Math.min(minZ, obstacle.position.z - obstacle.radius);
            maxX = Math.max(maxX, obstacle.position.x + obstacle.radius);
            maxZ = Math.max(maxZ, obstacle.position.z + obstacle.radius);
        }

        // Fallback bounds if no obstacles
        if (this.dynamicObstacles.size === 0) {
            return { x: -100, z: -100, width: 200, height: 200 };
        }

        return {
            x: minX,
            z: minZ,
            width: maxX - minX,
            height: maxZ - minZ
        };
    }

    getGridCellKey(position) {
        const x = Math.floor(position.x / this.gridCellSize);
        const z = Math.floor(position.z / this.gridCellSize);
        return `${x},${z}`;
    }

    getNearbyObstaclesOptimized(position, radius = this.obstacleDetectionRadius) {
        const startTime = performance.now();

        let nearby = [];

        if (this.spatialTree) {
            // Use quadtree for queries
            nearby = this.spatialTree.query({
                x: position.x - radius,
                z: position.z - radius,
                width: radius * 2,
                height: radius * 2
            }).filter(obstacle => {
                const distance = BABYLON.Vector3.Distance(position, obstacle.position);
                return distance <= radius + obstacle.radius;
            });
        } else {
            // Fallback to simple grid
            nearby = this.querySimpleGrid(position, radius);
        }

        const queryTime = performance.now() - startTime;
        this.performanceMetrics.lastQueryTime = queryTime;
        this.performanceMetrics.totalQueries++;
        this.updatePerformanceMetrics();

        return nearby;
    }

    querySimpleGrid(position, radius) {
        const nearby = [];
        const centerCell = this.getGridCellKey(position);
        const cellRadius = Math.ceil(radius / this.gridCellSize);

        for (let dx = -cellRadius; dx <= cellRadius; dx++) {
            for (let dz = -cellRadius; dz <= cellRadius; dz++) {
                const cellKey = `${Math.floor(position.x / this.gridCellSize) + dx},${Math.floor(position.z / this.gridCellSize) + dz}`;
                const cellObstacles = this.spatialGrid.get(cellKey) || [];

                for (const obstacle of cellObstacles) {
                    const distance = BABYLON.Vector3.Distance(position, obstacle.position);
                    if (distance <= radius + obstacle.radius) {
                        nearby.push(obstacle);
                    }
                }
            }
        }

        return nearby;
    }

    updatePerformanceMetrics() {
        const totalTime = this.performanceMetrics.totalQueries * this.performanceMetrics.lastQueryTime;
        this.performanceMetrics.averageQueryTime = totalTime / this.performanceMetrics.totalQueries;

        // Calculate spatial efficiency (entities per cell)
        let totalCells = 0;
        let totalEntities = 0;

        for (const obstacles of this.spatialGrid.values()) {
            totalCells++;
            totalEntities += obstacles.length;
        }

        this.performanceMetrics.spatialEfficiency = totalCells > 0 ? totalEntities / totalCells : 0;
    }

    // QuadTree implementation for hierarchical spatial partitioning
    createQuadTree(bounds, maxDepth = 4, minEntities = 4) {
        return new QuadTree(bounds, maxDepth, minEntities);
    }

    // Adaptive grid sizing based on obstacle density
    optimizeGridSize() {
        const obstacleCount = this.dynamicObstacles.size;
        const worldSize = 200; // Assuming -100 to 100 world bounds

        // Adjust grid size based on obstacle density
        if (obstacleCount < 50) {
            this.gridCellSize = 20; // Larger cells for fewer obstacles
        } else if (obstacleCount < 200) {
            this.gridCellSize = 10; // Medium cells
        } else {
            this.gridCellSize = 5; // Smaller cells for dense obstacles
        }

        // Recalculate spatial partitioning
        this.updateSpatialGrid();
    }

    // Performance profiling methods
    getSpatialPerformanceReport() {
        return {
            gridCellSize: this.gridCellSize,
            totalObstacles: this.dynamicObstacles.size,
            gridCellsUsed: this.spatialGrid.size,
            averageQueryTime: this.performanceMetrics.averageQueryTime,
            spatialEfficiency: this.performanceMetrics.spatialEfficiency,
            cacheHitRate: this.performanceMetrics.cacheHitRate,
            usingQuadTree: this.spatialTree !== null
        };
    }

    // Dynamic performance optimization
    optimizePerformance() {
        // Clear old cache entries
        const now = Date.now();
        for (const [key, entry] of this.pathCache) {
            if (now - entry.timestamp > this.cacheExpirationTime) {
                this.pathCache.delete(key);
            }
        }

        // Optimize grid size based on current obstacle density
        this.optimizeGridSize();

        // Switch partitioning strategy if needed
        const obstacleCount = this.dynamicObstacles.size;
        if (obstacleCount > 100 && !this.spatialTree) {
            this.updateHierarchicalTree();
        } else if (obstacleCount <= 100 && this.spatialTree) {
            this.spatialTree = null;
            this.updateSimpleGrid();
        }

        if (window.uiManager) {
            window.uiManager.showNotification('Navigation performance optimized', 'info');
        }
    }

    // Advanced Path Optimization and Smoothing
    smoothPath(path) {
        if (!this.pathSmoothingEnabled || path.length < 3) return path;

        // Apply multiple optimization techniques
        let optimizedPath = this.applyChaikinSmoothing(path);
        optimizedPath = this.applyDouglasPeuckerSimplification(optimizedPath);
        optimizedPath = this.applyBezierSmoothing(optimizedPath);

        return optimizedPath;
    }

    // Chaikin's corner cutting algorithm for smooth curves
    applyChaikinSmoothing(path, iterations = 2) {
        if (path.length < 3) return path;

        let currentPath = [...path];

        for (let iter = 0; iter < iterations; iter++) {
            const newPath = [];

            for (let i = 0; i < currentPath.length - 1; i++) {
                const p0 = currentPath[i];
                const p1 = currentPath[i + 1];

                // Create two new points at 1/4 and 3/4 positions
                const q = new BABYLON.Vector3(
                    p0.x * 0.75 + p1.x * 0.25,
                    p0.y * 0.75 + p1.y * 0.25,
                    p0.z * 0.75 + p1.z * 0.25
                );

                const r = new BABYLON.Vector3(
                    p0.x * 0.25 + p1.x * 0.75,
                    p0.y * 0.25 + p1.y * 0.75,
                    p0.z * 0.25 + p1.z * 0.75
                );

                // Only add points if they're valid
                if (this.isPointValid(q)) {
                    newPath.push(q);
                }
                if (this.isPointValid(r)) {
                    newPath.push(r);
                }
            }

            // Add the last point
            newPath.push(currentPath[currentPath.length - 1]);
            currentPath = newPath;
        }

        return currentPath;
    }

    // Douglas-Peucker algorithm for path simplification
    applyDouglasPeuckerSimplification(path, epsilon = 0.5) {
        if (path.length < 3) return path;

        // Find the point with the maximum distance
        let maxDistance = 0;
        let index = 0;

        for (let i = 1; i < path.length - 1; i++) {
            const distance = this.perpendicularDistance(path[i], path[0], path[path.length - 1]);
            if (distance > maxDistance) {
                index = i;
                maxDistance = distance;
            }
        }

        // If max distance is greater than epsilon, recursively simplify
        if (maxDistance > epsilon) {
            const leftSimplified = this.applyDouglasPeuckerSimplification(path.slice(0, index + 1), epsilon);
            const rightSimplified = this.applyDouglasPeuckerSimplification(path.slice(index), epsilon);

            return [...leftSimplified.slice(0, -1), ...rightSimplified];
        } else {
            return [path[0], path[path.length - 1]];
        }
    }

    // Calculate perpendicular distance from point to line
    perpendicularDistance(point, lineStart, lineEnd) {
        const numerator = Math.abs(
            (lineEnd.z - lineStart.z) * point.x -
            (lineEnd.x - lineStart.x) * point.z +
            lineEnd.x * lineStart.z -
            lineEnd.z * lineStart.x
        );

        const denominator = Math.sqrt(
            Math.pow(lineEnd.z - lineStart.z, 2) +
            Math.pow(lineEnd.x - lineStart.x, 2)
        );

        return numerator / denominator;
    }

    // Bezier curve smoothing for very smooth paths
    applyBezierSmoothing(path, segments = 8) {
        if (path.length < 4) return path;

        const smoothedPath = [path[0]];

        for (let i = 0; i < path.length - 3; i += 2) {
            const p0 = path[i];
            const p1 = path[i + 1];
            const p2 = path[i + 2];
            const p3 = path[i + 3] || p2;

            // Generate Bezier curve points
            for (let t = 0; t <= 1; t += 1 / segments) {
                const point = this.bezierPoint(p0, p1, p2, p3, t);
                if (this.isPointValid(point)) {
                    smoothedPath.push(point);
                }
            }
        }

        // Ensure we include the final point
        if (smoothedPath[smoothedPath.length - 1] !== path[path.length - 1]) {
            smoothedPath.push(path[path.length - 1]);
        }

        return smoothedPath;
    }

    // Calculate a point on a cubic Bezier curve
    bezierPoint(p0, p1, p2, p3, t) {
        const u = 1 - t;
        const tt = t * t;
        const uu = u * u;
        const uuu = uu * u;
        const ttt = tt * t;

        const x = uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x;
        const y = uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y;
        const z = uuu * p0.z + 3 * uu * t * p1.z + 3 * u * tt * p2.z + ttt * p3.z;

        return new BABYLON.Vector3(x, y, z);
    }

    // Advanced path optimization with multiple criteria
    optimizePathAdvanced(path) {
        if (path.length < 3) return path;

        let optimizedPath = [...path];

        // Remove redundant waypoints (points that don't significantly change direction)
        optimizedPath = this.removeRedundantWaypoints(optimizedPath);

        // Optimize for terrain costs
        optimizedPath = this.optimizeForTerrainCosts(optimizedPath);

        // Ensure minimum turning radius
        optimizedPath = this.ensureMinimumTurningRadius(optimizedPath);

        return optimizedPath;
    }

    removeRedundantWaypoints(path, angleThreshold = 5) {
        if (path.length < 3) return path;

        const optimized = [path[0]];

        for (let i = 1; i < path.length - 1; i++) {
            const prev = optimized[optimized.length - 1];
            const current = path[i];
            const next = path[i + 1];

            // Calculate the angle between vectors
            const vector1 = current.subtract(prev);
            const vector2 = next.subtract(current);

            const angle = Math.abs(this.angleBetweenVectors(vector1, vector2));

            // Only keep points where direction changes significantly
            if (angle > angleThreshold * Math.PI / 180) {
                optimized.push(current);
            }
        }

        optimized.push(path[path.length - 1]);
        return optimized;
    }

    angleBetweenVectors(v1, v2) {
        const dot = BABYLON.Vector3.Dot(v1, v2);
        const mag1 = v1.length();
        const mag2 = v2.length();

        if (mag1 === 0 || mag2 === 0) return 0;

        const cosAngle = dot / (mag1 * mag2);
        return Math.acos(Math.max(-1, Math.min(1, cosAngle)));
    }

    optimizeForTerrainCosts(path) {
        const optimized = [path[0]];

        for (let i = 1; i < path.length - 1; i++) {
            const current = path[i];
            const next = path[i + 1];

            // Check if we can find a better intermediate point
            const betterPoint = this.findBetterIntermediatePoint(optimized[optimized.length - 1], next);
            if (betterPoint) {
                optimized.push(betterPoint);
            } else {
                optimized.push(current);
            }
        }

        optimized.push(path[path.length - 1]);
        return optimized;
    }

    findBetterIntermediatePoint(start, end) {
        // Sample points along the line and find the one with lowest terrain cost
        const samples = 5;
        let bestPoint = null;
        let lowestCost = Infinity;

        for (let i = 1; i < samples; i++) {
            const t = i / samples;
            const point = BABYLON.Vector3.Lerp(start, end, t);

            if (this.isPointValid(point)) {
                const cell = this.navMesh.getCell(point.x, point.z);
                const cost = cell ? cell.cost : this.terrainCosts.normal;

                if (cost < lowestCost) {
                    lowestCost = cost;
                    bestPoint = point;
                }
            }
        }

        return bestPoint;
    }

    ensureMinimumTurningRadius(path, minRadius = 2) {
        const optimized = [path[0]];

        for (let i = 1; i < path.length - 1; i++) {
            const prev = optimized[optimized.length - 1];
            const current = path[i];
            const next = path[i + 1];

            // Calculate turning radius needed
            const vector1 = current.subtract(prev).normalize();
            const vector2 = next.subtract(current).normalize();

            const angle = this.angleBetweenVectors(vector1, vector2);
            const radius = minRadius / Math.sin(angle / 2);

            if (radius < minRadius) {
                // Need to add intermediate points for smoother turn
                const turnCenter = this.calculateTurningCenter(prev, current, next);
                const intermediatePoints = this.generateTurningPoints(turnCenter, prev, next, minRadius);

                optimized.push(...intermediatePoints);
            } else {
                optimized.push(current);
            }
        }

        optimized.push(path[path.length - 1]);
        return optimized;
    }

    calculateTurningCenter(p1, p2, p3) {
        // Calculate the center of the circle that passes through these three points
        const a = p1.x - p2.x;
        const b = p1.y - p2.y;
        const c = p1.x - p3.x;
        const d = p1.y - p3.y;

        const e = (p1.x * p1.x - p2.x * p2.x + p1.y * p1.y - p2.y * p2.y) / 2;
        const f = (p1.x * p1.x - p3.x * p3.x + p1.y * p1.y - p3.y * p3.y) / 2;

        const det = a * d - b * c;

        if (Math.abs(det) < 1e-6) return p2; // Points are collinear

        const x = (e * d - b * f) / det;
        const y = (a * f - e * c) / det;

        return new BABYLON.Vector3(x, (p1.y + p2.y + p3.y) / 3, (p1.z + p2.z + p3.z) / 3);
    }

    generateTurningPoints(center, start, end, radius) {
        const points = [];
        const startVector = start.subtract(center);
        const endVector = end.subtract(center);

        const angle = this.angleBetweenVectors(startVector, endVector);
        const steps = Math.max(3, Math.ceil(angle / (Math.PI / 6))); // At least 30 degree steps

        for (let i = 1; i < steps; i++) {
            const t = i / steps;
            const point = BABYLON.Vector3.Lerp(startVector, endVector, t);
            point.normalize();
            point.scaleInPlace(radius);
            point.addInPlace(center);
            points.push(point);
        }

        return points;
    }

    isPointValid(position) {
        // Check terrain cost
        const cell = this.navMesh.getCell(position.x, position.z);
        if (!cell || cell.cost === this.terrainCosts.impassable) return false;

        // Check dynamic obstacles
        const nearbyObstacles = this.getNearbyObstaclesOptimized(position, 1);
        for (const obstacle of nearbyObstacles) {
            if (BABYLON.Vector3.Distance(position, obstacle.position) < obstacle.radius) {
                return false;
            }
        }

        return true;
    }

    // Advanced Movement Type System
    setMovementType(type) {
        if (this.movementCapabilities[type]) {
            this.movementType = type;
            this.movementSpeed = 0.1 * this.movementCapabilities[type].movementSpeedModifier;
            this.updateNavigationMeshForMovementType();
            if (window.uiManager) {
                window.uiManager.showNotification(`Movement type changed to ${type}`, 'info');
            }
        }
    }

    updateNavigationMeshForMovementType() {
        const capabilities = this.movementCapabilities[this.movementType];

        // Update terrain costs based on movement capabilities
        for (let x = -100; x < 100; x++) {
            for (let z = -100; z < 100; z++) {
                const cell = this.navMesh.getCell(x, z);
                if (cell) {
                    // Use movement-specific terrain costs
                    const terrainType = this.getTerrainTypeAt(x, z);
                    const movementCosts = capabilities.terrainCosts;

                    if (terrainType && movementCosts[terrainType]) {
                        cell.cost = movementCosts[terrainType];
                    } else {
                        cell.cost = movementCosts.normal || this.terrainCosts.normal;
                    }

                    // Apply special movement rules
                    if (this.movementType === 'flying') {
                        cell.cost = movementCosts.normal; // Flying ignores terrain
                    } else if (this.movementType === 'teleporting') {
                        cell.cost = 1; // Teleporting has minimal cost
                    }
                }
            }
        }
    }

    getTerrainTypeAt(x, z) {
        // Analyze terrain at specific location
        // This would integrate with your game's terrain system
        // For now, return based on distance-based terrain generation

        const distance = Math.sqrt(x * x + z * z);

        if (distance > 60 && distance < 80) {
            return 'difficult';
        } else if (distance > 20 && distance < 40) {
            return 'rough';
        } else if (Math.random() < 0.05 && distance > 10) {
            return 'impassable';
        }

        return 'normal';
    }

    // Advanced terrain analysis
    analyzeTerrainAlongPath(path) {
        const analysis = {
            totalDistance: 0,
            averageSlope: 0,
            terrainDistribution: {},
            difficultyScore: 0,
            recommendedMovementType: this.movementType
        };

        if (path.length < 2) return analysis;

        let totalSlope = 0;
        analysis.terrainDistribution = {
            normal: 0,
            rough: 0,
            difficult: 0,
            impassable: 0
        };

        for (let i = 1; i < path.length; i++) {
            const segmentDistance = BABYLON.Vector3.Distance(path[i - 1], path[i]);
            analysis.totalDistance += segmentDistance;

            // Calculate slope between points
            const heightDiff = path[i].y - path[i - 1].y;
            const horizontalDistance = Math.sqrt(
                Math.pow(path[i].x - path[i - 1].x, 2) +
                Math.pow(path[i].z - path[i - 1].z, 2)
            );
            const slope = Math.abs(heightDiff / horizontalDistance) * 100; // Percentage
            totalSlope += slope;

            // Analyze terrain at midpoint
            const midPoint = BABYLON.Vector3.Lerp(path[i - 1], path[i], 0.5);
            const terrainType = this.getTerrainTypeAt(midPoint.x, midPoint.z);
            analysis.terrainDistribution[terrainType] = (analysis.terrainDistribution[terrainType] || 0) + segmentDistance;
        }

        analysis.averageSlope = totalSlope / (path.length - 1);

        // Calculate difficulty score based on terrain and slope
        analysis.difficultyScore = this.calculatePathDifficulty(analysis);

        // Recommend optimal movement type
        analysis.recommendedMovementType = this.recommendMovementType(analysis);

        return analysis;
    }

    calculatePathDifficulty(analysis) {
        const capabilities = this.movementCapabilities[this.movementType];
        let difficulty = 0;

        // Slope difficulty
        if (analysis.averageSlope > capabilities.maxSlope) {
            difficulty += (analysis.averageSlope - capabilities.maxSlope) * 2;
        }

        // Terrain difficulty
        const totalDistance = analysis.totalDistance;
        for (const [terrainType, distance] of Object.entries(analysis.terrainDistribution)) {
            const terrainRatio = distance / totalDistance;
            const movementCost = capabilities.terrainCosts[terrainType] || 1;
            difficulty += terrainRatio * movementCost * 10;
        }

        return difficulty;
    }

    recommendMovementType(analysis) {
        const currentCapabilities = this.movementCapabilities[this.movementType];
        let bestType = this.movementType;
        let bestScore = this.calculatePathDifficulty(analysis);

        // Test other movement types
        for (const [type, capabilities] of Object.entries(this.movementCapabilities)) {
            if (type === this.movementType) continue;

            // Temporarily switch to test type
            const originalType = this.movementType;
            this.movementType = type;

            const testAnalysis = { ...analysis };
            const testDifficulty = this.calculatePathDifficulty(testAnalysis);

            if (testDifficulty < bestScore) {
                bestScore = testDifficulty;
                bestType = type;
            }

            // Restore original type
            this.movementType = originalType;
        }

        return bestType;
    }

    // Special movement abilities
    canUseSpecialMovement(ability) {
        const capabilities = this.movementCapabilities[this.movementType];
        return capabilities[ability] || false;
    }

    performSpecialMovement(targetPosition, ability) {
        if (!this.canUseSpecialMovement(ability)) return false;

        switch (ability) {
            case 'canFly':
                return this.performFlight(targetPosition);
            case 'canSwim':
                return this.performSwim(targetPosition);
            case 'canClimb':
                return this.performClimb(targetPosition);
            case 'canBurrow':
                return this.performBurrow(targetPosition);
            case 'canTeleport':
                return this.performTeleport(targetPosition);
            default:
                return false;
        }
    }

    performFlight(targetPosition) {
        // Direct flight path (ignoring terrain)
        if (this.scene.player) {
            this.scene.player.position.copyFrom(targetPosition);
            if (window.eventManager) {
                window.eventManager.emit('navigation_destination_reached', {
                    position: targetPosition,
                    method: 'flight'
                });
            }
            return true;
        }
        return false;
    }

    performTeleport(targetPosition) {
        // Instant teleportation
        if (this.scene.player) {
            // Add teleportation effects here
            this.scene.player.position.copyFrom(targetPosition);
            if (window.eventManager) {
                window.eventManager.emit('navigation_destination_reached', {
                    position: targetPosition,
                    method: 'teleport'
                });
            }
            return true;
        }
        return false;
    }

    performSwim(targetPosition) {
        // Water-based movement (slower but ignores some obstacles)
        const path = this.findPathWithObstacleAvoidance(
            { x: this.scene.player.position.x, z: this.scene.player.position.z },
            { x: targetPosition.x, z: targetPosition.z }
        );

        if (path) {
            this.currentPath = path;
            this.isNavigating = true;
            return true;
        }
        return false;
    }

    performClimb(targetPosition) {
        // Climbing movement (can handle steep terrain)
        // Similar to swimming but with different terrain handling
        const path = this.findPathWithObstacleAvoidance(
            { x: this.scene.player.position.x, z: this.scene.player.position.z },
            { x: targetPosition.x, z: targetPosition.z }
        );

        if (path) {
            this.currentPath = path;
            this.isNavigating = true;
            return true;
        }
        return false;
    }

    performBurrow(targetPosition) {
        // Underground movement
        // Create a path that prefers certain terrain types
        const path = this.findPathWithObstacleAvoidance(
            { x: this.scene.player.position.x, z: this.scene.player.position.z },
            { x: targetPosition.x, z: targetPosition.z }
        );

        if (path) {
            this.currentPath = path;
            this.isNavigating = true;
            return true;
        }
        return false;
    }

    // Enhanced Pathfinding with Obstacle Avoidance
    findPathWithObstacleAvoidance(startPos, endPos) {
        const cacheKey = `${startPos.x.toFixed(1)},${startPos.z.toFixed(1)}-${endPos.x.toFixed(1)},${endPos.z.toFixed(1)}-${this.movementType}`;
        const cached = this.pathCache.get(cacheKey);

        if (cached && Date.now() - cached.timestamp < this.cacheExpirationTime) {
            return cached.path;
        }

        const path = this.findPath(startPos, endPos);
        if (path) {
            const smoothedPath = this.smoothPath(path);
            const optimizedPath = this.optimizePathWithObstacleAvoidance(smoothedPath);
            const advancedOptimizedPath = this.optimizePathAdvanced(optimizedPath);

            this.pathCache.set(cacheKey, {
                path: advancedOptimizedPath,
                timestamp: Date.now()
            });

            return advancedOptimizedPath;
        }

        return path;
    }

    optimizePathWithObstacleAvoidance(path) {
        if (path.length < 2) return path;

        const optimizedPath = [path[0]];

        for (let i = 1; i < path.length; i++) {
            const currentPoint = path[i];
            const lastPoint = optimizedPath[optimizedPath.length - 1];

            // Check for obstacles along the line between points
            const obstacles = this.getNearbyObstaclesOptimized(lastPoint, BABYLON.Vector3.Distance(lastPoint, currentPoint));

            if (obstacles.length > 0) {
                // Find detour around obstacles
                const detour = this.findObstacleDetour(lastPoint, currentPoint, obstacles);
                if (detour) {
                    optimizedPath.push(...detour);
                } else {
                    optimizedPath.push(currentPoint);
                }
            } else {
                optimizedPath.push(currentPoint);
            }
        }

        return optimizedPath;
    }

    findObstacleDetour(from, to, obstacles) {
        // Simple detour: move around the largest obstacle
        let largestObstacle = null;
        let maxRadius = 0;

        for (const obstacle of obstacles) {
            if (obstacle.radius > maxRadius) {
                largestObstacle = obstacle;
                maxRadius = obstacle.radius;
            }
        }

        if (!largestObstacle) return null;

        // Calculate detour points
        const direction = to.subtract(from).normalize();
        const perpendicular = new BABYLON.Vector3(-direction.z, 0, direction.x);
        const detourDistance = largestObstacle.radius + this.obstacleAvoidanceStrength;

        const detourPoint1 = from.add(perpendicular.scale(detourDistance));
        const detourPoint2 = to.add(perpendicular.scale(detourDistance));

        return [detourPoint1, detourPoint2];
    }

    // Utility methods
    getDistanceTo(position) {
        if (!this.scene.player) return Infinity;
        return BABYLON.Vector3.Distance(this.scene.player.position, position);
    }

    getEstimatedPathTime(targetPosition) {
        const path = this.findPath(
            {x: this.scene.player.position.x, z: this.scene.player.position.z},
            {x: targetPosition.x, z: targetPosition.z}
        );

        if (!path) return Infinity;

        let totalCost = 0;
        for (let i = 1; i < path.length; i++) {
            const cell = this.navMesh.getCell(path[i].x, path[i].z);
            totalCost += cell ? cell.cost : this.terrainCosts.normal;
        }

        return totalCost / this.movementSpeed;
    }

    // Get navigation info for UI
    getNavigationInfo() {
        return {
            isNavigating: this.isNavigating,
            autoNavigationEnabled: this.autoNavigationEnabled,
            pathLength: this.currentPath.length,
            waypointsCount: this.waypoints.size,
            debugMode: this.debugMode,
            movementType: this.movementType,
            dynamicObstaclesCount: this.dynamicObstacles.size,
            pathSmoothingEnabled: this.pathSmoothingEnabled,
            cacheSize: this.pathCache.size,
            spatialGridCells: this.spatialGrid.size
        };
    }

    // Advanced utility methods
    getPathEfficiency() {
        if (!this.scene.player || this.currentPath.length === 0) return 0;

        const straightLineDistance = BABYLON.Vector3.Distance(
            this.scene.player.position,
            this.currentPath[this.currentPath.length - 1]
        );

        let pathDistance = 0;
        for (let i = 1; i < this.currentPath.length; i++) {
            pathDistance += BABYLON.Vector3.Distance(this.currentPath[i - 1], this.currentPath[i]);
        }

        return straightLineDistance / pathDistance; // Higher is better (closer to 1.0)
    }

    clearPathCache() {
        this.pathCache.clear();
        if (window.uiManager) {
            window.uiManager.showNotification('Path cache cleared', 'info');
        }
    }

    getObstacleDensity(position, radius = 10) {
        const obstacles = this.getNearbyObstaclesOptimized(position, radius);
        return obstacles.length / (Math.PI * radius * radius); // Obstacles per unit area
    }

    // Performance monitoring
    getPerformanceMetrics() {
        return {
            pathfindingCalls: this.pathfindingCallCount || 0,
            averagePathfindingTime: this.averagePathfindingTime || 0,
            cacheHitRate: this.cacheHits / (this.cacheHits + this.cacheMisses) || 0,
            spatialGridEfficiency: this.spatialGrid.size > 0 ? this.dynamicObstacles.size / this.spatialGrid.size : 0
        };
    }
}

// QuadTree implementation for efficient spatial partitioning
class QuadTree {
    constructor(bounds, maxDepth = 4, minEntities = 4) {
        this.bounds = bounds;
        this.maxDepth = maxDepth;
        this.minEntities = minEntities;
        this.entities = [];
        this.children = null;
        this.depth = 0;
    }

    insert(entity) {
        if (!this.contains(entity)) {
            return false;
        }

        if (this.children === null && (this.entities.length < this.minEntities || this.depth >= this.maxDepth)) {
            this.entities.push(entity);
            return true;
        }

        if (this.children === null) {
            this.subdivide();
        }

        for (const child of this.children) {
            if (child.insert(entity)) {
                return true;
            }
        }

        return false;
    }

    contains(entity) {
        return (
            entity.position.x >= this.bounds.x &&
            entity.position.x < this.bounds.x + this.bounds.width &&
            entity.position.z >= this.bounds.z &&
            entity.position.z < this.bounds.z + this.bounds.height
        );
    }

    subdivide() {
        const halfWidth = this.bounds.width / 2;
        const halfHeight = this.bounds.height / 2;

        this.children = [
            new QuadTree({
                x: this.bounds.x,
                z: this.bounds.z,
                width: halfWidth,
                height: halfHeight
            }, this.maxDepth, this.minEntities),
            new QuadTree({
                x: this.bounds.x + halfWidth,
                z: this.bounds.z,
                width: halfWidth,
                height: halfHeight
            }, this.maxDepth, this.minEntities),
            new QuadTree({
                x: this.bounds.x,
                z: this.bounds.z + halfHeight,
                width: halfWidth,
                height: halfHeight
            }, this.maxDepth, this.minEntities),
            new QuadTree({
                x: this.bounds.x + halfWidth,
                z: this.bounds.z + halfHeight,
                width: halfWidth,
                height: halfHeight
            }, this.maxDepth, this.minEntities)
        ];

        for (const child of this.children) {
            child.depth = this.depth + 1;
        }

        // Redistribute existing entities
        const entities = this.entities;
        this.entities = [];

        for (const entity of entities) {
            for (const child of this.children) {
                if (child.insert(entity)) {
                    break;
                }
            }
        }
    }

    query(range) {
        const found = [];

        if (!this.intersects(range)) {
            return found;
        }

        for (const entity of this.entities) {
            if (this.entityInRange(entity, range)) {
                found.push(entity);
            }
        }

        if (this.children !== null) {
            for (const child of this.children) {
                found.push(...child.query(range));
            }
        }

        return found;
    }

    intersects(range) {
        return !(
            range.x > this.bounds.x + this.bounds.width ||
            range.x + range.width < this.bounds.x ||
            range.z > this.bounds.z + this.bounds.height ||
            range.z + range.height < this.bounds.z
        );
    }

    entityInRange(entity, range) {
        return (
            entity.position.x >= range.x &&
            entity.position.x < range.x + range.width &&
            entity.position.z >= range.z &&
            entity.position.z < range.z + range.height
        );
    }

    clear() {
        this.entities = [];
        if (this.children !== null) {
            for (const child of this.children) {
                child.clear();
            }
            this.children = null;
        }
    }

    getStats() {
        let entityCount = this.entities.length;
        let nodeCount = 1;

        if (this.children !== null) {
            for (const child of this.children) {
                const childStats = child.getStats();
                entityCount += childStats.entityCount;
                nodeCount += childStats.nodeCount;
            }
        }

        return { entityCount, nodeCount };
    }
}

export default Navigation;