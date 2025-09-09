class NetMinigameScene {
    constructor(scene) {
        this.scene = scene;
        this.netMinigameScene = null;
        this.camera = null;
        this.nodes = [];
        this.connections = [];
        this.nodeMeshes = [];
        this.connectionMeshes = [];
        this.selectedNode = null;
        this.hackingProgress = 0;
        this.isActive = false;

        // Visual settings
        this.colors = {
            firewall: new BABYLON.Color3(1, 0.2, 0.2),      // Red
            encryption: new BABYLON.Color3(0.2, 0.8, 1),     // Blue
            data_vault: new BABYLON.Color3(1, 0.8, 0.2),     // Orange
            hacked: new BABYLON.Color3(0.2, 1, 0.2),         // Green
            matrix: new BABYLON.Color3(0, 1, 0)              // Matrix green
        };

        this.initialize();
    }

    initialize() {
        // Create the net minigame scene
        this.netMinigameScene = new BABYLON.Scene(this.scene.getEngine());
        this.setupCamera();
        this.setupLighting();
        this.setupEnvironment();
    }

    setupCamera() {
        // Create a camera focused on the network
        this.camera = new BABYLON.ArcRotateCamera(
            'netCamera',
            Math.PI / 2,
            Math.PI / 3,
            15,
            BABYLON.Vector3.Zero(),
            this.netMinigameScene
        );
        this.camera.lowerRadiusLimit = 8;
        this.camera.upperRadiusLimit = 25;
        this.camera.wheelPrecision = 50;
    }

    setupLighting() {
        // Ambient cyberpunk lighting
        const ambientLight = new BABYLON.HemisphericLight(
            'ambientLight',
            new BABYLON.Vector3(0, 1, 0),
            this.netMinigameScene
        );
        ambientLight.intensity = 0.3;
        ambientLight.diffuse = new BABYLON.Color3(0.4, 0.1, 0.8);
        ambientLight.specular = new BABYLON.Color3(0.1, 0.1, 0.1);

        // Point light for dramatic effect
        const pointLight = new BABYLON.PointLight(
            'pointLight',
            new BABYLON.Vector3(0, 5, 0),
            this.netMinigameScene
        );
        pointLight.intensity = 0.8;
        pointLight.diffuse = new BABYLON.Color3(0.8, 0.4, 1);

        // Spotlight for focused illumination
        const spotLight = new BABYLON.SpotLight(
            'spotLight',
            new BABYLON.Vector3(0, 10, 0),
            new BABYLON.Vector3(0, -1, 0),
            Math.PI / 3,
            2,
            this.netMinigameScene
        );
        spotLight.intensity = 0.6;
        spotLight.diffuse = new BABYLON.Color3(0, 1, 0.5);
    }

    setupEnvironment() {
        // Cyberpunk fog
        this.netMinigameScene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
        this.netMinigameScene.fogColor = new BABYLON.Color3(0.05, 0.05, 0.15);
        this.netMinigameScene.fogDensity = 0.02;

        // Dark background
        this.netMinigameScene.clearColor = new BABYLON.Color4(0.02, 0.02, 0.08, 1);
    }

    createNetwork(networkData) {
        this.nodes = networkData.nodes || this.generateNetworkNodes(12);
        this.connections = networkData.connections || this.generateConnections();

        // Clear existing meshes
        this.clearNetworkMeshes();

        // Create node meshes
        this.nodes.forEach((node, index) => {
            this.createNodeMesh(node, index);
        });

        // Create connection meshes
        this.connections.forEach(connection => {
            this.createConnectionMesh(connection);
        });
    }

    generateNetworkNodes(count) {
        const nodes = [];
        const radius = 8;

        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const height = (Math.random() - 0.5) * 4;

            nodes.push({
                id: i,
                type: ['firewall', 'encryption', 'data_vault'][Math.floor(Math.random() * 3)],
                difficulty: Math.floor(Math.random() * 3) + 1,
                position: new BABYLON.Vector3(
                    Math.cos(angle) * radius,
                    height,
                    Math.sin(angle) * radius
                ),
                hacked: false,
                securityLevel: Math.floor(Math.random() * 3) + 1,
                dataValue: Math.floor(Math.random() * 100) + 20
            });
        }
        return nodes;
    }

    generateConnections() {
        const connections = [];

        for (let i = 0; i < this.nodes.length; i++) {
            for (let j = i + 1; j < this.nodes.length; j++) {
                if (Math.random() < 0.3) { // 30% chance of connection
                    connections.push({
                        from: i,
                        to: j,
                        strength: Math.random() * 0.8 + 0.2,
                        active: true
                    });
                }
            }
        }
        return connections;
    }

    createNodeMesh(node, index) {
        // Create node geometry based on type
        let geometry;
        switch (node.type) {
            case 'firewall':
                geometry = BABYLON.MeshBuilder.CreateBox(`node_${index}`, { size: 0.8 }, this.netMinigameScene);
                break;
            case 'encryption':
                geometry = BABYLON.MeshBuilder.CreateCylinder(`node_${index}`, { height: 1.2, diameter: 0.6 }, this.netMinigameScene);
                break;
            case 'data_vault':
                geometry = BABYLON.MeshBuilder.CreateSphere(`node_${index}`, { diameter: 0.8 }, this.netMinigameScene);
                break;
        }

        geometry.position = node.position;

        // Create material
        const material = new BABYLON.StandardMaterial(`nodeMat_${index}`, this.netMinigameScene);
        material.diffuseColor = node.hacked ? this.colors.hacked : this.colors[node.type];
        material.emissiveColor = node.hacked ? this.colors.hacked.scale(0.3) : this.colors[node.type].scale(0.2);
        material.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        material.emissiveIntensity = node.hacked ? 0.5 : 0.3;

        geometry.material = material;
        geometry.nodeData = node;
        geometry.nodeIndex = index;

        // Add click interaction
        geometry.actionManager = new BABYLON.ActionManager(this.netMinigameScene);
        geometry.actionManager.registerAction(
            new BABYLON.ExecuteCodeAction(
                BABYLON.ActionManager.OnPickTrigger,
                () => this.onNodeClicked(index)
            )
        );

        this.nodeMeshes.push(geometry);
    }

    onNodeClicked(nodeIndex) {
        const node = this.nodes[nodeIndex];
        if (!node || node.hacked) return;

        this.selectedNode = nodeIndex;
        this.highlightNode(nodeIndex);
        this.attemptNodeHack(nodeIndex);

        console.log(`Attempting to hack ${node.type} node ${nodeIndex}`);
    }

    highlightNode(nodeIndex) {
        // Reset all nodes
        this.nodeMeshes.forEach((mesh, index) => {
            const node = this.nodes[index];
            if (mesh.material) {
                mesh.material.emissiveIntensity = node.hacked ? 0.5 : 0.3;
                mesh.scaling = new BABYLON.Vector3(1, 1, 1);
            }
        });

        // Highlight selected node
        const selectedMesh = this.nodeMeshes[nodeIndex];
        if (selectedMesh && selectedMesh.material) {
            selectedMesh.material.emissiveIntensity = 0.8;
            selectedMesh.scaling = new BABYLON.Vector3(1.2, 1.2, 1.2);
        }
    }

    attemptNodeHack(nodeIndex) {
        const node = this.nodes[nodeIndex];

        // Visual hacking effect
        this.createHackingEffect(nodeIndex);

        // Simulate hacking process
        setTimeout(() => {
            const success = Math.random() > (node.difficulty * 0.2 + node.securityLevel * 0.1);

            if (success) {
                this.hackNodeSuccess(nodeIndex);
            } else {
                this.hackNodeFailure(nodeIndex);
            }
        }, 2000);
    }

    createHackingEffect(nodeIndex) {
        const node = this.nodes[nodeIndex];
        const mesh = this.nodeMeshes[nodeIndex];

        // Simple pulsing effect
        const originalScale = mesh.scaling.clone();
        mesh.scaling = new BABYLON.Vector3(1.5, 1.5, 1.5);

        setTimeout(() => {
            mesh.scaling = originalScale;
        }, 2000);
    }

    hackNodeSuccess(nodeIndex) {
        const node = this.nodes[nodeIndex];
        const mesh = this.nodeMeshes[nodeIndex];

        node.hacked = true;
        this.hackingProgress += node.dataValue;

        // Update visual appearance
        if (mesh.material) {
            mesh.material.diffuseColor = this.colors.hacked;
            mesh.material.emissiveColor = this.colors.hacked.scale(0.3);
            mesh.material.emissiveIntensity = 0.5;
        }

        // Update connections
        this.updateConnectionsForNode(nodeIndex);

        console.log(`Node ${nodeIndex} successfully hacked!`);
    }

    hackNodeFailure(nodeIndex) {
        const mesh = this.nodeMeshes[nodeIndex];

        // Failure animation - red flash
        if (mesh.material) {
            const originalColor = mesh.material.diffuseColor.clone();
            mesh.material.diffuseColor = this.colors.firewall;

            setTimeout(() => {
                mesh.material.diffuseColor = originalColor;
            }, 500);
        }

        console.log(`Failed to hack node ${nodeIndex}`);
    }

    updateConnectionsForNode(nodeIndex) {
        this.connections.forEach((connection, index) => {
            if (connection.from === nodeIndex || connection.to === nodeIndex) {
                const line = this.connectionMeshes[index];
                if (line) {
                    line.color = this.colors.hacked.scale(0.8);
                    line.alpha = 1.0;
                }
            }
        });
    }

    createConnectionMesh(connection) {
        const fromNode = this.nodes[connection.from];
        const toNode = this.nodes[connection.to];

        if (!fromNode || !toNode) return;

        const points = [fromNode.position, toNode.position];
        const line = BABYLON.MeshBuilder.CreateLines(
            `connection_${connection.from}_${connection.to}`,
            { points: points },
            this.netMinigameScene
        );

        const color = connection.active ? this.colors.matrix.scale(connection.strength) : new BABYLON.Color3(0.3, 0.3, 0.3);
        line.color = color;
        line.alpha = connection.active ? 0.8 : 0.3;

        this.connectionMeshes.push(line);
    }

    clearNetworkMeshes() {
        this.nodeMeshes.forEach(mesh => mesh.dispose());
        this.connectionMeshes.forEach(mesh => mesh.dispose());
        this.nodeMeshes = [];
        this.connectionMeshes = [];
    }

    update(deltaTime) {
        // Update net minigame scene logic here
        if (!this.isActive) return;

        // Update node pulsing for hacked nodes
        this.nodeMeshes.forEach((mesh, index) => {
            const node = this.nodes[index];
            if (node.hacked && mesh.material) {
                mesh.material.emissiveIntensity = 0.3 + Math.sin(Date.now() * 0.005) * 0.2;
            }
        });
    }

    startMinigame(networkConfig = null) {
        this.isActive = true;
        this.hackingProgress = 0;

        const networkData = networkConfig || {
            nodes: this.generateNetworkNodes(12),
            connections: null
        };

        this.createNetwork(networkData);
        console.log('Net minigame started!');
    }

    endMinigame() {
        this.isActive = false;
        this.clearNetworkMeshes();
        console.log('Net minigame ended!');
    }

    // Utility methods
    getScene() {
        return this.netMinigameScene;
    }

    getCamera() {
        return this.camera;
    }

    getHackingProgress() {
        return this.hackingProgress;
    }

    isNodeHacked(nodeIndex) {
        return this.nodes[nodeIndex] ? this.nodes[nodeIndex].hacked : false;
    }

    getSelectedNode() {
        return this.selectedNode;
    }

    getNodeCount() {
        return this.nodes.length;
    }

    getHackedNodeCount() {
        return this.nodes.filter(node => node.hacked).length;
    }
}

export default NetMinigameScene;