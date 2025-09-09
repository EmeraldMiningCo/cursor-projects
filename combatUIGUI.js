class CombatUIGUI {
    constructor(scene, combatSystem) {
        this.scene = scene;
        this.combat = combatSystem;
        this.gui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('combatUIGUI', true, scene);
        
        // UI Elements
        this.elements = {
            healthBars: {},
            statusEffects: {},
            combatLog: null,
            abilityButtons: {},
            weaponSelector: null,
            combatStats: null,
            enemyInfo: null
        };
        
        // UI State
        this.isVisible = false;
        this.selectedWeapon = 'improvised_knife';
        this.selectedAbility = null;
        
        this.createGUI();
    }

    createGUI() {
        // Create main combat panel
        this.createCombatPanel();
        
        // Create health bars
        this.createHealthBars();
        
        // Create status effects display
        this.createStatusEffectsDisplay();
        
        // Create combat log
        this.createCombatLog();
        
        // Create ability buttons
        this.createAbilityButtons();
        
        // Create weapon selector
        this.createWeaponSelector();
        
        // Create combat statistics
        this.createCombatStats();
        
        // Create enemy information panel
        this.createEnemyInfoPanel();
        
        // Initially hide the UI
        this.setVisible(false);
    }

    createCombatPanel() {
        // Main combat panel background
        const panel = new BABYLON.GUI.Rectangle('combatPanel');
        panel.width = '100%';
        panel.height = '100%';
        panel.color = 'rgba(0, 0, 0, 0.8)';
        panel.thickness = 0;
        this.gui.addControl(panel);
        this.elements.mainPanel = panel;
    }

    createHealthBars() {
        // Player health bar
        const playerHealthContainer = new BABYLON.GUI.Rectangle('playerHealthContainer');
        playerHealthContainer.width = '300px';
        playerHealthContainer.height = '40px';
        playerHealthContainer.left = '20px';
        playerHealthContainer.top = '20px';
        playerHealthContainer.color = 'rgba(0, 0, 0, 0.7)';
        playerHealthContainer.thickness = 2;
        playerHealthContainer.color = '#333333';
        this.gui.addControl(playerHealthContainer);

        const playerHealthBar = new BABYLON.GUI.Rectangle('playerHealthBar');
        playerHealthBar.width = '100%';
        playerHealthBar.height = '100%';
        playerHealthBar.color = '#00ff00';
        playerHealthBar.thickness = 0;
        playerHealthContainer.addControl(playerHealthBar);

        const playerHealthText = new BABYLON.GUI.TextBlock('playerHealthText', 'Player: 100/100');
        playerHealthText.color = 'white';
        playerHealthText.fontSize = '16px';
        playerHealthText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
        playerHealthText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
        playerHealthContainer.addControl(playerHealthText);

        this.elements.healthBars.player = {
            container: playerHealthContainer,
            bar: playerHealthBar,
            text: playerHealthText
        };

        // Enemy health bar
        const enemyHealthContainer = new BABYLON.GUI.Rectangle('enemyHealthContainer');
        enemyHealthContainer.width = '300px';
        enemyHealthContainer.height = '40px';
        enemyHealthContainer.left = '20px';
        enemyHealthContainer.top = '80px';
        enemyHealthContainer.color = 'rgba(0, 0, 0, 0.7)';
        enemyHealthContainer.thickness = 2;
        enemyHealthContainer.color = '#333333';
        this.gui.addControl(enemyHealthContainer);

        const enemyHealthBar = new BABYLON.GUI.Rectangle('enemyHealthBar');
        enemyHealthBar.width = '100%';
        enemyHealthBar.height = '100%';
        enemyHealthBar.color = '#ff0000';
        enemyHealthBar.thickness = 0;
        enemyHealthContainer.addControl(enemyHealthBar);

        const enemyHealthText = new BABYLON.GUI.TextBlock('enemyHealthText', 'Enemy: 100/100');
        enemyHealthText.color = 'white';
        enemyHealthText.fontSize = '16px';
        enemyHealthText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
        enemyHealthText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
        enemyHealthContainer.addControl(enemyHealthText);

        this.elements.healthBars.enemy = {
            container: enemyHealthContainer,
            bar: enemyHealthBar,
            text: enemyHealthText
        };
    }

    createStatusEffectsDisplay() {
        // Player status effects
        const playerStatusContainer = new BABYLON.GUI.StackPanel('playerStatusContainer');
        playerStatusContainer.width = '300px';
        playerStatusContainer.height = '100px';
        playerStatusContainer.left = '20px';
        playerStatusContainer.top = '140px';
        playerStatusContainer.isVertical = true;
        this.gui.addControl(playerStatusContainer);

        const playerStatusTitle = new BABYLON.GUI.TextBlock('playerStatusTitle', 'Status Effects:');
        playerStatusTitle.color = 'white';
        playerStatusTitle.fontSize = '14px';
        playerStatusContainer.addControl(playerStatusTitle);

        this.elements.statusEffects.player = playerStatusContainer;

        // Enemy status effects
        const enemyStatusContainer = new BABYLON.GUI.StackPanel('enemyStatusContainer');
        enemyStatusContainer.width = '300px';
        enemyStatusContainer.height = '100px';
        enemyStatusContainer.left = '20px';
        enemyStatusContainer.top = '260px';
        enemyStatusContainer.isVertical = true;
        this.gui.addControl(enemyStatusContainer);

        const enemyStatusTitle = new BABYLON.GUI.TextBlock('enemyStatusTitle', 'Enemy Status:');
        enemyStatusTitle.color = 'white';
        enemyStatusTitle.fontSize = '14px';
        enemyStatusContainer.addControl(enemyStatusTitle);

        this.elements.statusEffects.enemy = enemyStatusContainer;
    }

    createCombatLog() {
        const logContainer = new BABYLON.GUI.Rectangle('combatLogContainer');
        logContainer.width = '400px';
        logContainer.height = '200px';
        logContainer.left = '350px';
        logContainer.top = '20px';
        logContainer.color = 'rgba(0, 0, 0, 0.8)';
        logContainer.thickness = 2;
        logContainer.color = '#333333';
        this.gui.addControl(logContainer);

        const logTitle = new BABYLON.GUI.TextBlock('combatLogTitle', 'Combat Log:');
        logTitle.color = 'white';
        logTitle.fontSize = '16px';
        logTitle.left = '10px';
        logTitle.top = '10px';
        logContainer.addControl(logTitle);

        const logText = new BABYLON.GUI.TextBlock('combatLogText', '');
        logText.color = '#cccccc';
        logText.fontSize = '12px';
        logText.left = '10px';
        logText.top = '40px';
        logText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        logText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        logText.textWrapping = BABYLON.GUI.TextWrapping.WordWrap;
        logContainer.addControl(logText);

        this.elements.combatLog = logText;
    }

    createAbilityButtons() {
        const abilityContainer = new BABYLON.GUI.StackPanel('abilityContainer');
        abilityContainer.width = '600px';
        abilityContainer.height = '80px';
        abilityContainer.left = '20px';
        abilityContainer.top = '400px';
        abilityContainer.isVertical = false;
        this.gui.addControl(abilityContainer);

        // Create ability buttons dynamically based on player skills
        this.elements.abilityButtons.container = abilityContainer;
    }

    createWeaponSelector() {
        const weaponContainer = new BABYLON.GUI.Rectangle('weaponContainer');
        weaponContainer.width = '200px';
        weaponContainer.height = '120px';
        weaponContainer.left = '350px';
        weaponContainer.top = '240px';
        weaponContainer.color = 'rgba(0, 0, 0, 0.7)';
        weaponContainer.thickness = 2;
        weaponContainer.color = '#333333';
        this.gui.addControl(weaponContainer);

        const weaponTitle = new BABYLON.GUI.TextBlock('weaponTitle', 'Weapon:');
        weaponTitle.color = 'white';
        weaponTitle.fontSize = '14px';
        weaponTitle.left = '10px';
        weaponTitle.top = '10px';
        weaponContainer.addControl(weaponTitle);

        const weaponText = new BABYLON.GUI.TextBlock('weaponText', 'Improvised Knife');
        weaponText.color = '#cccccc';
        weaponText.fontSize = '12px';
        weaponText.left = '10px';
        weaponText.top = '35px';
        weaponContainer.addControl(weaponText);

        const weaponDamage = new BABYLON.GUI.TextBlock('weaponDamage', 'Damage: 8');
        weaponDamage.color = '#ff6666';
        weaponDamage.fontSize = '12px';
        weaponDamage.left = '10px';
        weaponDamage.top = '55px';
        weaponContainer.addControl(weaponDamage);

        const weaponRange = new BABYLON.GUI.TextBlock('weaponRange', 'Range: 1.5m');
        weaponRange.color = '#66ff66';
        weaponRange.fontSize = '12px';
        weaponRange.left = '10px';
        weaponRange.top = '75px';
        weaponContainer.addControl(weaponRange);

        this.elements.weaponSelector = {
            container: weaponContainer,
            text: weaponText,
            damage: weaponDamage,
            range: weaponRange
        };
    }

    createCombatStats() {
        const statsContainer = new BABYLON.GUI.Rectangle('combatStatsContainer');
        statsContainer.width = '200px';
        statsContainer.height = '150px';
        statsContainer.left = '570px';
        statsContainer.top = '20px';
        statsContainer.color = 'rgba(0, 0, 0, 0.7)';
        statsContainer.thickness = 2;
        statsContainer.color = '#333333';
        this.gui.addControl(statsContainer);

        const statsTitle = new BABYLON.GUI.TextBlock('statsTitle', 'Combat Stats:');
        statsTitle.color = 'white';
        statsTitle.fontSize = '14px';
        statsTitle.left = '10px';
        statsTitle.top = '10px';
        statsContainer.addControl(statsTitle);

        const attacksText = new BABYLON.GUI.TextBlock('attacksText', 'Attacks: 0');
        attacksText.color = '#cccccc';
        attacksText.fontSize = '12px';
        attacksText.left = '10px';
        attacksText.top = '35px';
        statsContainer.addControl(attacksText);

        const damageText = new BABYLON.GUI.TextBlock('damageText', 'Damage: 0');
        damageText.color = '#ff6666';
        damageText.fontSize = '12px';
        damageText.left = '10px';
        damageText.top = '55px';
        statsContainer.addControl(damageText);

        const criticalsText = new BABYLON.GUI.TextBlock('criticalsText', 'Criticals: 0');
        criticalsText.color = '#ffaa00';
        criticalsText.fontSize = '12px';
        criticalsText.left = '10px';
        criticalsText.top = '75px';
        statsContainer.addControl(criticalsText);

        const durationText = new BABYLON.GUI.TextBlock('durationText', 'Duration: 0s');
        durationText.color = '#66ff66';
        durationText.fontSize = '12px';
        durationText.left = '10px';
        durationText.top = '95px';
        statsContainer.addControl(durationText);

        this.elements.combatStats = {
            container: statsContainer,
            attacks: attacksText,
            damage: damageText,
            criticals: criticalsText,
            duration: durationText
        };
    }

    createEnemyInfoPanel() {
        const enemyInfoContainer = new BABYLON.GUI.Rectangle('enemyInfoContainer');
        enemyInfoContainer.width = '200px';
        enemyInfoContainer.height = '100px';
        enemyInfoContainer.left = '570px';
        enemyInfoContainer.top = '190px';
        enemyInfoContainer.color = 'rgba(0, 0, 0, 0.7)';
        enemyInfoContainer.thickness = 2;
        enemyInfoContainer.color = '#333333';
        this.gui.addControl(enemyInfoContainer);

        const enemyName = new BABYLON.GUI.TextBlock('enemyName', 'Enemy: Unknown');
        enemyName.color = 'white';
        enemyName.fontSize = '14px';
        enemyName.left = '10px';
        enemyName.top = '10px';
        enemyInfoContainer.addControl(enemyName);

        const enemyType = new BABYLON.GUI.TextBlock('enemyType', 'Type: Unknown');
        enemyType.color = '#cccccc';
        enemyType.fontSize = '12px';
        enemyType.left = '10px';
        enemyType.top = '35px';
        enemyInfoContainer.addControl(enemyType);

        const enemyThreat = new BABYLON.GUI.TextBlock('enemyThreat', 'Threat: Low');
        enemyThreat.color = '#66ff66';
        enemyThreat.fontSize = '12px';
        enemyThreat.left = '10px';
        enemyThreat.top = '55px';
        enemyInfoContainer.addControl(enemyThreat);

        this.elements.enemyInfo = {
            container: enemyInfoContainer,
            name: enemyName,
            type: enemyType,
            threat: enemyThreat
        };
    }

    updateHealthBars(player, enemy) {
        // Update player health bar
        if (player && this.elements.healthBars.player) {
            const healthPercent = (player.health / 100) * 100;
            this.elements.healthBars.player.bar.width = `${healthPercent}%`;
            this.elements.healthBars.player.text.text = `Player: ${player.health}/100`;
            
            // Change color based on health level
            if (healthPercent > 60) {
                this.elements.healthBars.player.bar.color = '#00ff00';
            } else if (healthPercent > 30) {
                this.elements.healthBars.player.bar.color = '#ffff00';
            } else {
                this.elements.healthBars.player.bar.color = '#ff0000';
            }
        }

        // Update enemy health bar
        if (enemy && this.elements.healthBars.enemy) {
            const healthPercent = (enemy.health / 100) * 100;
            this.elements.healthBars.enemy.bar.width = `${healthPercent}%`;
            this.elements.healthBars.enemy.text.text = `${enemy.name}: ${enemy.health}/100`;
        }
    }

    updateStatusEffects(player, enemy) {
        // Clear existing status effects
        if (this.elements.statusEffects.player) {
            this.elements.statusEffects.player.children.forEach(child => {
                if (child.name !== 'playerStatusTitle') {
                    child.dispose();
                }
            });
        }

        if (this.elements.statusEffects.enemy) {
            this.elements.statusEffects.enemy.children.forEach(child => {
                if (child.name !== 'enemyStatusTitle') {
                    child.dispose();
                }
            });
        }

        // Update player status effects
        if (player && this.combat.statusEffects) {
            for (const [effectId, statusEffect] of this.combat.statusEffects) {
                if (statusEffect.target === player) {
                    const effectText = new BABYLON.GUI.TextBlock(`playerEffect_${effectId}`, 
                        `• ${statusEffect.effect.description}`);
                    effectText.color = '#ffaa00';
                    effectText.fontSize = '12px';
                    this.elements.statusEffects.player.addControl(effectText);
                }
            }
        }

        // Update enemy status effects
        if (enemy && this.combat.statusEffects) {
            for (const [effectId, statusEffect] of this.combat.statusEffects) {
                if (statusEffect.target === enemy) {
                    const effectText = new BABYLON.GUI.TextBlock(`enemyEffect_${effectId}`, 
                        `• ${statusEffect.effect.description}`);
                    effectText.color = '#ff6666';
                    effectText.fontSize = '12px';
                    this.elements.statusEffects.enemy.addControl(effectText);
                }
            }
        }
    }

    updateCombatLog() {
        if (this.elements.combatLog && this.combat.combatLog) {
            const recentLogs = this.combat.combatLog.slice(-10);
            this.elements.combatLog.text = recentLogs.join('\n');
        }
    }

    updateAbilityButtons(playerSkills) {
        if (!this.elements.abilityButtons.container) return;

        // Clear existing buttons
        this.elements.abilityButtons.container.children.forEach(child => {
            child.dispose();
        });

        // Get abilities from combat system
        const abilities = this.combat.getSkillAbilities(playerSkills);

        // Create ability buttons
        abilities.forEach((ability, index) => {
            const button = new BABYLON.GUI.Button('abilityButton_' + index);
            button.width = '120px';
            button.height = '60px';
            button.color = '#444444';
            button.thickness = 2;
            button.cornerRadius = 5;
            this.elements.abilityButtons.container.addControl(button);

            const buttonText = new BABYLON.GUI.TextBlock('abilityText_' + index, ability.name);
            buttonText.color = 'white';
            buttonText.fontSize = '12px';
            buttonText.textWrapping = BABYLON.GUI.TextWrapping.WordWrap;
            button.addControl(buttonText);

            // Add click handler
            button.onPointerClickObservable.add(() => {
                this.useAbility(ability);
            });

            this.elements.abilityButtons[ability.name] = button;
        });
    }

    updateWeaponInfo(weaponType) {
        if (!this.elements.weaponSelector) return;

        const weapon = this.combat.weaponTypes[weaponType];
        if (weapon) {
            this.elements.weaponSelector.text.text = weapon.name || weaponType;
            this.elements.weaponSelector.damage.text = `Damage: ${weapon.baseDamage}`;
            this.elements.weaponSelector.range.text = `Range: ${weapon.range}m`;
        }
    }

    updateCombatStats() {
        if (!this.elements.combatStats) return;

        const stats = this.combat.getCombatStats();
        this.elements.combatStats.attacks.text = `Attacks: ${stats.totalAttacks}`;
        this.elements.combatStats.damage.text = `Damage: ${stats.totalDamage}`;
        this.elements.combatStats.criticals.text = `Criticals: ${stats.criticalHits}`;
        this.elements.combatStats.duration.text = `Duration: ${Math.floor(stats.combatDuration / 1000)}s`;
    }

    updateEnemyInfo(enemy) {
        if (!this.elements.enemyInfo || !enemy) return;

        this.elements.enemyInfo.name.text = `Enemy: ${enemy.name}`;
        this.elements.enemyInfo.type.text = `Type: ${enemy.type || 'Unknown'}`;
        
        // Determine threat level based on health
        const healthPercent = (enemy.health / 100) * 100;
        let threatLevel = 'Low';
        let threatColor = '#66ff66';
        
        if (healthPercent > 70) {
            threatLevel = 'High';
            threatColor = '#ff6666';
        } else if (healthPercent > 40) {
            threatLevel = 'Medium';
            threatColor = '#ffaa00';
        }
        
        this.elements.enemyInfo.threat.text = `Threat: ${threatLevel}`;
        this.elements.enemyInfo.threat.color = threatColor;
    }

    useAbility(ability) {
        if (ability.effect) {
            ability.effect();
            this.addCombatLog(`Used ability: ${ability.name}`);
        }
    }

    addCombatLog(message) {
        if (this.combat) {
            this.combat.addCombatLog(message);
        }
    }

    setVisible(visible) {
        this.isVisible = visible;
        if (this.elements.mainPanel) {
            this.elements.mainPanel.isVisible = visible;
        }
    }

    showCombatUI(player, enemy) {
        this.setVisible(true);
        this.updateHealthBars(player, enemy);
        this.updateStatusEffects(player, enemy);
        this.updateCombatLog();
        this.updateEnemyInfo(enemy);
        
        if (player && player.skills) {
            this.updateAbilityButtons(Object.keys(player.skills));
        }
    }

    hideCombatUI() {
        this.setVisible(false);
    }

    update() {
        if (!this.isVisible || !this.combat) return;

        // Update all UI elements
        const combatStatus = this.combat.getCombatStatus();
        
        if (combatStatus.isInCombat) {
            this.updateHealthBars(this.combat.player, this.combat.currentTarget);
            this.updateStatusEffects(this.combat.player, this.combat.currentTarget);
            this.updateCombatLog();
            this.updateCombatStats();
            this.updateEnemyInfo(this.combat.currentTarget);
        }
    }
}

export default CombatUIGUI;
