class WorldMesh {
    constructor(scene) {
        this.scene = scene;
        this.chunkSize = 50;
        this.renderDistance = 3; // chunks in each direction
        this.chunks = new Map();
        this.worldObjects = [];
        this.biomes = {
            'cyberpunk_city': { color: new BABYLON.Color3(0.2, 0.4, 0.6), texture: 'city' },
            'industrial_zone': { color: new BABYLON.Color3(0.3, 0.3, 0.3), texture: 'industrial' },
            'data_forest': { color: new BABYLON.Color3(0.1, 0.6, 0.2), texture: 'forest' },
            'neon_desert': { color: new BABYLON.Color3(0.6, 0.4, 0.1), texture: 'desert' },
            'quantum_void': { color: new BABYLON.Color3(0.4, 0.1, 0.6), texture: 'void' }
        };
        
        this.initializeWorld();
        this.setupLighting();
        this.generateInitialChunks();
    }

    initializeWorld() {
        // Create main world container
        this.worldContainer = new BABYLON.TransformNode('worldContainer', this.scene);
        
        // Initialize materials for different biomes
        this.materials = {};
        for (const [biomeName, biomeData] of Object.entries(this.biomes)) {
            const material = new BABYLON.StandardMaterial(`${biomeName}Mat`, this.scene);
            material.diffuseColor = biomeData.color;
            material.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
            material.roughness = 0.8;
            this.materials[biomeName] = material;
        }
    }

    setupLighting() {
        // Create atmospheric lighting
        this.ambientLight = new BABYLON.HemisphericLight('ambientLight', 
            new BABYLON.Vector3(0, 1, 0), this.scene);
        this.ambientLight.intensity = 0.4;
        
        // Create directional light for sun effect
        this.sunLight = new BABYLON.DirectionalLight('sunLight', 
            new BABYLON.Vector3(-1, -1, -1), this.scene);
        this.sunLight.intensity = 0.6;
        this.sunLight.position = new BABYLON.Vector3(20, 20, 20);
        
        // Create neon lighting for cyberpunk atmosphere
        this.neonLight = new BABYLON.PointLight('neonLight', 
            new BABYLON.Vector3(0, 5, 0), this.scene);
        this.neonLight.intensity = 0.3;
        this.neonLight.diffuse = new BABYLON.Color3(0, 1, 1);
    }

    generateInitialChunks() {
        // Generate chunks around origin
        for (let x = -this.renderDistance; x <= this.renderDistance; x++) {
            for (let z = -this.renderDistance; z <= this.renderDistance; z++) {
                this.generateChunk(x, z);
            }
        }
    }

    generateChunk(chunkX, chunkZ) {
        const chunkKey = `${chunkX},${chunkZ}`;
        if (this.chunks.has(chunkKey)) return;

        const chunk = {
            x: chunkX,
            z: chunkZ,
            meshes: [],
            objects: [],
            biome: this.getBiomeForChunk(chunkX, chunkZ)
        };

        // Create terrain mesh
        const terrain = this.createTerrainMesh(chunkX, chunkZ, chunk.biome);
        terrain.parent = this.worldContainer;
        chunk.meshes.push(terrain);

        // Add world objects
        this.populateChunkWithObjects(chunk);

        this.chunks.set(chunkKey, chunk);
    }

    createTerrainMesh(chunkX, chunkZ, biome) {
        const width = this.chunkSize;
        const height = this.chunkSize;
        const subdivisions = 32;

        // Create height map for terrain variation
        const heightMap = this.generateHeightMap(chunkX, chunkZ, subdivisions + 1);
        
        const ground = BABYLON.MeshBuilder.CreateGround(`${biome}_${chunkX}_${chunkZ}`, {
            width: width,
            height: height,
            subdivisions: subdivisions,
            updatable: true
        }, this.scene);

        // Apply height map
        this.applyHeightMap(ground, heightMap, width, height);

        // Position chunk
        ground.position.x = chunkX * this.chunkSize;
        ground.position.z = chunkZ * this.chunkSize;

        // Apply biome material
        ground.material = this.materials[biome];

        return ground;
    }

    generateHeightMap(chunkX, chunkZ, size) {
        const heightMap = [];
        const scale = 0.1;
        const amplitude = 2;

        for (let x = 0; x < size; x++) {
            heightMap[x] = [];
            for (let z = 0; z < size; z++) {
                const worldX = (chunkX * this.chunkSize + x) * scale;
                const worldZ = (chunkZ * this.chunkSize + z) * scale;
                
                // Use multiple noise layers for realistic terrain
                let height = 0;
                height += Math.sin(worldX) * Math.cos(worldZ) * amplitude;
                height += Math.sin(worldX * 2) * Math.cos(worldZ * 2) * amplitude * 0.5;
                height += Math.sin(worldX * 4) * Math.cos(worldZ * 4) * amplitude * 0.25;
                
                heightMap[x][z] = height;
            }
        }

        return heightMap;
    }

    applyHeightMap(mesh, heightMap, width, height) {
        const positions = mesh.getVerticesData(BABYLON.VertexBuffer.PositionKind);
        const subdivisions = Math.sqrt(positions.length / 3) - 1;

        for (let i = 0; i < positions.length; i += 3) {
            const x = positions[i];
            const z = positions[i + 2];
            
            const mapX = Math.floor((x + width / 2) / width * subdivisions);
            const mapZ = Math.floor((z + height / 2) / height * subdivisions);
            
            if (mapX >= 0 && mapX < heightMap.length && mapZ >= 0 && mapZ < heightMap[mapX].length) {
                positions[i + 1] = heightMap[mapX][mapZ];
            }
        }

        mesh.updateVerticesData(BABYLON.VertexBuffer.PositionKind, positions);
    }

    getBiomeForChunk(chunkX, chunkZ) {
        // Simple biome generation based on distance from center
        const distance = Math.sqrt(chunkX * chunkX + chunkZ * chunkZ);
        const biomeNames = Object.keys(this.biomes);
        
        if (distance < 2) return 'cyberpunk_city';
        if (distance < 4) return 'industrial_zone';
        if (distance < 6) return 'data_forest';
        if (distance < 8) return 'neon_desert';
        return 'quantum_void';
    }

    populateChunkWithObjects(chunk) {
        const objectCount = Math.floor(Math.random() * 5) + 2;
        
        for (let i = 0; i < objectCount; i++) {
            const object = this.createWorldObject(chunk);
            if (object) {
                chunk.objects.push(object);
                this.worldObjects.push(object);
            }
        }
    }

    createWorldObject(chunk) {
        const objectTypes = ['building', 'tree', 'rock', 'neon_sign', 'data_node'];
        const type = objectTypes[Math.floor(Math.random() * objectTypes.length)];
        
        const x = (Math.random() - 0.5) * this.chunkSize;
        const z = (Math.random() - 0.5) * this.chunkSize;
        const worldX = chunk.x * this.chunkSize + x;
        const worldZ = chunk.z * this.chunkSize + z;

        let mesh;
        switch (type) {
            case 'building':
                mesh = this.createBuilding(worldX, worldZ);
                break;
            case 'tree':
                mesh = this.createDataTree(worldX, worldZ);
                break;
            case 'rock':
                mesh = this.createRock(worldX, worldZ);
                break;
            case 'neon_sign':
                mesh = this.createNeonSign(worldX, worldZ);
                break;
            case 'data_node':
                mesh = this.createDataNode(worldX, worldZ);
                break;
        }

        if (mesh) {
            mesh.parent = this.worldContainer;
            return {
                mesh: mesh,
                type: type,
                x: worldX,
                z: worldZ,
                interactive: type === 'data_node' || type === 'neon_sign'
            };
        }

        return null;
    }

    createBuilding(x, z) {
        const height = Math.random() * 10 + 5;
        const building = BABYLON.MeshBuilder.CreateBox('building', {
            width: 3,
            height: height,
            depth: 3
        }, this.scene);
        
        building.position = new BABYLON.Vector3(x, height / 2, z);
        
        const material = new BABYLON.StandardMaterial('buildingMat', this.scene);
        material.diffuseColor = new BABYLON.Color3(0.2, 0.2, 0.2);
        material.emissiveColor = new BABYLON.Color3(0.1, 0.1, 0.3);
        building.material = material;
        
        return building;
    }

    createDataTree(x, z) {
        const tree = BABYLON.MeshBuilder.CreateCylinder('dataTree', {
            height: 4,
            diameter: 1
        }, this.scene);
        
        tree.position = new BABYLON.Vector3(x, 2, z);
        
        const material = new BABYLON.StandardMaterial('treeMat', this.scene);
        material.diffuseColor = new BABYLON.Color3(0.1, 0.8, 0.1);
        material.emissiveColor = new BABYLON.Color3(0, 0.2, 0);
        tree.material = material;
        
        return tree;
    }

    createRock(x, z) {
        const rock = BABYLON.MeshBuilder.CreateSphere('rock', {
            diameter: 1 + Math.random() * 2
        }, this.scene);
        
        rock.position = new BABYLON.Vector3(x, 0.5, z);
        
        const material = new BABYLON.StandardMaterial('rockMat', this.scene);
        material.diffuseColor = new BABYLON.Color3(0.4, 0.4, 0.4);
        rock.material = material;
        
        return rock;
    }

    createNeonSign(x, z) {
        const sign = BABYLON.MeshBuilder.CreatePlane('neonSign', {
            width: 2,
            height: 1
        }, this.scene);
        
        sign.position = new BABYLON.Vector3(x, 3, z);
        sign.lookAt(new BABYLON.Vector3(0, 3, 0));
        
        const material = new BABYLON.StandardMaterial('neonMat', this.scene);
        material.diffuseColor = new BABYLON.Color3(1, 0, 1);
        material.emissiveColor = new BABYLON.Color3(0.5, 0, 0.5);
        sign.material = material;
        
        return sign;
    }

    createDataNode(x, z) {
        const node = BABYLON.MeshBuilder.CreateBox('dataNode', {
            width: 1,
            height: 1,
            depth: 1
        }, this.scene);
        
        node.position = new BABYLON.Vector3(x, 0.5, z);
        
        const material = new BABYLON.StandardMaterial('nodeMat', this.scene);
        material.diffuseColor = new BABYLON.Color3(0, 1, 1);
        material.emissiveColor = new BABYLON.Color3(0, 0.3, 0.3);
        node.material = material;
        
        return node;
    }

    updateChunks(playerPosition) {
        const playerChunkX = Math.floor(playerPosition.x / this.chunkSize);
        const playerChunkZ = Math.floor(playerPosition.z / this.chunkSize);
        
        // Remove distant chunks
        const chunksToRemove = [];
        for (const [key, chunk] of this.chunks) {
            const distance = Math.max(
                Math.abs(chunk.x - playerChunkX),
                Math.abs(chunk.z - playerChunkZ)
            );
            
            if (distance > this.renderDistance) {
                chunksToRemove.push(key);
            }
        }
        
        for (const key of chunksToRemove) {
            const chunk = this.chunks.get(key);
            chunk.meshes.forEach(mesh => mesh.dispose());
            chunk.objects.forEach(obj => obj.mesh.dispose());
            this.chunks.delete(key);
        }
        
        // Generate new chunks
        for (let x = playerChunkX - this.renderDistance; x <= playerChunkX + this.renderDistance; x++) {
            for (let z = playerChunkZ - this.renderDistance; z <= playerChunkZ + this.renderDistance; z++) {
                const chunkKey = `${x},${z}`;
                if (!this.chunks.has(chunkKey)) {
                    this.generateChunk(x, z);
                }
            }
        }
    }

    getWorldObjectAt(position, radius = 2) {
        return this.worldObjects.filter(obj => {
            if (!obj.interactive) return false;
            const distance = Math.sqrt(
                Math.pow(obj.x - position.x, 2) + 
                Math.pow(obj.z - position.z, 2)
            );
            return distance <= radius;
        });
    }

    update() {
        // Update world objects (animations, effects, etc.)
        this.worldObjects.forEach(obj => {
            if (obj.type === 'data_node') {
                // Animate data nodes
                obj.mesh.rotation.y += 0.02;
                const time = Date.now() * 0.001;
                obj.mesh.position.y = 0.5 + Math.sin(time + obj.x) * 0.1;
            } else if (obj.type === 'neon_sign') {
                // Flicker neon signs
                const time = Date.now() * 0.01;
                const flicker = Math.sin(time + obj.x) > 0.8 ? 1 : 0.3;
                obj.mesh.material.emissiveIntensity = flicker;
            }
        });

        // Update atmospheric effects
        const time = Date.now() * 0.0005;
        this.neonLight.position.x = Math.sin(time) * 10;
        this.neonLight.position.z = Math.cos(time) * 10;
    }

    dispose() {
        // Clean up all meshes and materials
        this.chunks.forEach(chunk => {
            chunk.meshes.forEach(mesh => mesh.dispose());
            chunk.objects.forEach(obj => obj.mesh.dispose());
        });
        
        Object.values(this.materials).forEach(material => material.dispose());
        this.worldContainer.dispose();
    }
}

export default WorldMesh;