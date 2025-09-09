import Combat from './combat.js';

class CTF {
    constructor(scene) {
        this.scene = scene;
        this.combat = new Combat(scene);

        // CTF Game State
        this.isActive = false;
        this.matchStartTime = null;
        this.matchDuration = 15 * 60 * 1000; // 15 minutes
        this.respawnDelay = 30 * 1000; // 30 seconds

        // Teams
        this.teams = {
            red: {
                name: 'Red Team',
                color: '#ff0000',
                players: new Set(),
                score: 0,
                flag: null,
                basePosition: new BABYLON.Vector3(-20, 0, 0)
            },
            blue: {
                name: 'Blue Team',
                color: '#0000ff',
                players: new Set(),
                score: 0,
                flag: null,
                basePosition: new BABYLON.Vector3(20, 0, 0)
            }
        };

        // Flags
        this.flags = new Map();
        this.flagCarriers = new Map();

        // Match statistics
        this.stats = {
            captures: 0,
            returns: 0,
            kills: 0,
            deaths: 0
        };

        this.initializeFlags();
    }

    initializeFlags() {
        // Create red team's flag
        const redFlag = this.createFlag('red', this.teams.red.basePosition);
        this.teams.red.flag = redFlag;
        this.flags.set('red', redFlag);

        // Create blue team's flag
        const blueFlag = this.createFlag('blue', this.teams.blue.basePosition);
        this.teams.blue.flag = blueFlag;
        this.flags.set('blue', blueFlag);
    }

    createFlag(team, position) {
        // Create flag mesh
        const flagPole = BABYLON.MeshBuilder.CreateCylinder('flagPole_' + team, {
            height: 3,
            diameter: 0.1
        }, this.scene);
        flagPole.position = position.clone();

        const flagCloth = BABYLON.MeshBuilder.CreatePlane('flagCloth_' + team, {
            width: 1.5,
            height: 1
        }, this.scene);
        flagCloth.position = position.add(new BABYLON.Vector3(0.75, 1.5, 0));

        // Color the flag
        const flagMaterial = new BABYLON.StandardMaterial('flagMat_' + team, this.scene);
        flagMaterial.diffuseColor = team === 'red' ? BABYLON.Color3.Red() : BABYLON.Color3.Blue();
        flagCloth.material = flagMaterial;

        const poleMaterial = new BABYLON.StandardMaterial('poleMat_' + team, this.scene);
        poleMaterial.diffuseColor = BABYLON.Color3.Black();
        flagPole.material = poleMaterial;

        return {
            id: team,
            pole: flagPole,
            cloth: flagCloth,
            originalPosition: position.clone(),
            isCaptured: false,
            isAtBase: true,
            capturedBy: null,
            lastCaptured: null,
            team: team
        };
    }

    startMatch() {
        if (this.isActive) return;

        console.log('Starting CTF match...');
        this.isActive = true;
        this.matchStartTime = Date.now();

        // Reset scores and flags
        this.teams.red.score = 0;
        this.teams.blue.score = 0;
        this.resetFlags();

        // Assign players to teams
        this.assignPlayersToTeams();

        this.broadcastMessage('CTF match has begun! Capture the enemy flag and return it to your base!');
    }

    endMatch() {
        if (!this.isActive) return;

        this.isActive = false;
        const winner = this.teams.red.score > this.teams.blue.score ? 'red' :
                      this.teams.blue.score > this.teams.red.score ? 'blue' : null;

        if (winner) {
            this.broadcastMessage(`${this.teams[winner].name} wins with ${this.teams[winner].score} points!`);
        } else {
            this.broadcastMessage('Match ended in a tie!');
        }

        this.cleanup();
    }

    assignPlayersToTeams() {
        // This would typically get players from the game scene
        // For now, we'll simulate with some example players
        const players = this.getActivePlayers();

        players.forEach((player, index) => {
            const team = index % 2 === 0 ? 'red' : 'blue';
            this.teams[team].players.add(player.id);
            player.team = team;
        });
    }

    getActivePlayers() {
        // This would integrate with the actual player management system
        // For now, return empty array - this should be implemented based on your player system
        return [];
    }

    flagCapture(flagId, playerId) {
        if (!this.isActive) return false;

        const flag = this.flags.get(flagId);
        if (!flag || flag.isCaptured) return false;

        const player = this.getPlayer(playerId);
        if (!player) return false;

        // Check if player is on enemy team
        const enemyTeam = flagId === 'red' ? 'blue' : 'red';
        if (player.team !== enemyTeam) return false;

        // Capture the flag
        flag.isCaptured = true;
        flag.capturedBy = playerId;
        flag.lastCaptured = Date.now();

        // Hide flag from world
        flag.pole.setEnabled(false);
        flag.cloth.setEnabled(false);

        // Attach flag to player (visual effect)
        this.attachFlagToPlayer(flag, player);

        this.flagCarriers.set(playerId, flagId);

        this.broadcastMessage(`${player.name} has captured the ${flagId} flag!`);
        return true;
    }

    flagReturn(flagId, playerId) {
        if (!this.isActive) return false;

        const flag = this.flags.get(flagId);
        if (!flag || !flag.isCaptured) return false;

        const player = this.getPlayer(playerId);
        if (!player) return false;

        // Check if player is returning their own team's flag
        if (player.team !== flagId) return false;

        // Return the flag
        flag.isCaptured = false;
        flag.capturedBy = null;
        flag.isAtBase = true;

        // Show flag at base
        flag.pole.setEnabled(true);
        flag.cloth.setEnabled(true);
        flag.pole.position = flag.originalPosition.clone();
        flag.cloth.position = flag.originalPosition.add(new BABYLON.Vector3(0.75, 1.5, 0));

        // Remove from carrier
        this.flagCarriers.delete(playerId);

        this.teams[flagId].score += 1;
        this.stats.returns += 1;

        this.broadcastMessage(`${player.name} returned the ${flagId} flag! ${this.teams[flagId].name} scores!`);
        return true;
    }

    flagScore(flagId, playerId) {
        if (!this.isActive) return false;

        const flag = this.flags.get(flagId);
        if (!flag || !flag.isCaptured) return false;

        const player = this.getPlayer(playerId);
        if (!player || player.team !== flagId) return false;

        // Score the flag
        const enemyTeam = flagId === 'red' ? 'blue' : 'red';
        this.teams[flagId].score += 1;
        this.stats.captures += 1;

        this.broadcastMessage(`${player.name} captured the enemy flag! ${this.teams[flagId].name} scores!`);

        // Reset flag
        this.resetFlag(flagId);

        // Check win condition
        if (this.teams[flagId].score >= 3) { // First to 3 captures wins
            this.endMatch();
        }

        return true;
    }

    resetFlag(flagId) {
        const flag = this.flags.get(flagId);
        if (!flag) return;

        flag.isCaptured = false;
        flag.capturedBy = null;
        flag.isAtBase = true;

        // Show flag at base
        flag.pole.setEnabled(true);
        flag.cloth.setEnabled(true);
        flag.pole.position = flag.originalPosition.clone();
        flag.cloth.position = flag.originalPosition.add(new BABYLON.Vector3(0.75, 1.5, 0));

        // Remove from any carrier
        this.flagCarriers.forEach((carriedFlagId, carrierId) => {
            if (carriedFlagId === flagId) {
                this.flagCarriers.delete(carrierId);
            }
        });
    }

    resetFlags() {
        this.resetFlag('red');
        this.resetFlag('blue');
    }

    attachFlagToPlayer(flag, player) {
        // This would attach the flag visually to the player
        // Implementation depends on your player mesh system
        console.log(`Flag ${flag.id} attached to player ${player.id}`);
    }

    getPlayer(playerId) {
        // This should integrate with your actual player management system
        // For now, return a mock player object
        return {
            id: playerId,
            name: `Player_${playerId}`,
            team: null,
            position: new BABYLON.Vector3(0, 0, 0)
        };
    }

    broadcastMessage(message) {
        // This should integrate with your chat/messaging system
        console.log('CTF:', message);
    }

    update() {
        if (!this.isActive) return;

        const currentTime = Date.now();

        // Check match timer
        if (currentTime - this.matchStartTime >= this.matchDuration) {
            this.endMatch();
            return;
        }

        // Update flag positions for carried flags
        this.flagCarriers.forEach((flagId, playerId) => {
            const player = this.getPlayer(playerId);
            const flag = this.flags.get(flagId);

            if (player && flag) {
                // Update flag position to follow player
                flag.cloth.position = player.position.add(new BABYLON.Vector3(0, 2, 0));
            }
        });

        // Check for players near their base with enemy flag
        this.checkBaseCaptures();
    }

    checkBaseCaptures() {
        this.flagCarriers.forEach((flagId, playerId) => {
            const player = this.getPlayer(playerId);
            const flag = this.flags.get(flagId);

            if (!player || !flag) return;

            // Check if player is near their base with enemy flag
            const basePosition = this.teams[player.team].basePosition;
            const distance = BABYLON.Vector3.Distance(player.position, basePosition);

            if (distance < 3.0) { // Within 3 units of base
                this.flagScore(flagId, playerId);
            }
        });
    }

    cleanup() {
        // Reset all flags
        this.resetFlags();

        // Clear carriers
        this.flagCarriers.clear();

        // Reset team players
        this.teams.red.players.clear();
        this.teams.blue.players.clear();
    }

    getMatchStatus() {
        if (!this.isActive) return { active: false };

        const timeRemaining = Math.max(0, this.matchDuration - (Date.now() - this.matchStartTime));

        return {
            active: true,
            timeRemaining: timeRemaining,
            scores: {
                red: this.teams.red.score,
                blue: this.teams.blue.score
            },
            flagStatus: {
                red: {
                    captured: this.flags.get('red').isCaptured,
                    atBase: this.flags.get('red').isAtBase
                },
                blue: {
                    captured: this.flags.get('blue').isCaptured,
                    atBase: this.flags.get('blue').isAtBase
                }
            }
        };
    }
}

export default CTF;