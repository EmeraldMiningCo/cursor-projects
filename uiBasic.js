class UIBasic {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;
        this.gui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('uiBasic', true, scene);

        // UI state management
        this.visiblePanels = {
            inventory: false,
            character: false,
            settings: false,
            minimap: true,
            notifications: true
        };

        // UI elements storage
        this.elements = {
            healthBar: null,
            manaBar: null,
            expBar: null,
            inventoryPanel: null,
            characterPanel: null,
            minimap: null,
            actionButtons: [],
            notifications: []
        };

        // Colors and styling
        this.colors = {
            health: { bg: '#ff0000', fg: '#00ff00' },
            mana: { bg: '#0000ff', fg: '#0080ff' },
            exp: { bg: '#333333', fg: '#ffff00' },
            ui: { bg: 'rgba(0, 0, 0, 0.7)', fg: '#ffffff' }
        };

        this.createGUI();
        this.setupEventListeners();
    }

    createGUI() {
        this.createStatusBars();
        this.createMinimap();
        this.createActionButtons();
        this.createInventoryPanel();
        this.createCharacterPanel();
        this.createSettingsPanel();
        this.createNotificationSystem();
    }

    createStatusBars() {
        // Health bar
        this.elements.healthBar = this.createProgressBar('Health', 10, 10, 300, 30, this.colors.health);
        this.elements.healthBar.value = 0.8;

        // Mana bar
        this.elements.manaBar = this.createProgressBar('Mana', 10, 50, 300, 30, this.colors.mana);
        this.elements.manaBar.value = 0.6;

        // Experience bar
        this.elements.expBar = this.createProgressBar('Experience', 10, 90, 300, 20, this.colors.exp);
        this.elements.expBar.value = 0.45;
    }

    createProgressBar(name, x, y, width, height, colors) {
        const container = new BABYLON.GUI.Rectangle();
        container.width = width + 'px';
        container.height = height + 'px';
        container.left = x + 'px';
        container.top = y + 'px';
        container.background = colors.bg;
        container.thickness = 2;
        container.cornerRadius = 5;
        this.gui.addControl(container);

        const bar = new BABYLON.GUI.Rectangle();
        bar.width = '0%';
        bar.height = '100%';
        bar.background = colors.fg;
        bar.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        container.addControl(bar);

        const label = new BABYLON.GUI.TextBlock();
        label.text = name + ': 0%';
        label.color = '#ffffff';
        label.fontSize = 12;
        label.left = '10px';
        container.addControl(label);

        return { container, bar, label, value: 0 };
    }

    createMinimap() {
        const minimapContainer = new BABYLON.GUI.Rectangle();
        minimapContainer.width = '200px';
        minimapContainer.height = '200px';
        minimapContainer.left = '10px';
        minimapContainer.top = '10px';
        minimapContainer.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
        minimapContainer.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        minimapContainer.background = 'rgba(0, 0, 0, 0.7)';
        minimapContainer.thickness = 2;
        minimapContainer.cornerRadius = 5;
        this.gui.addControl(minimapContainer);

        const minimapImage = new BABYLON.GUI.Image('minimap', 'data:image/svg+xml;base64,' + btoa(this.generateMinimapSVG()));
        minimapImage.width = '180px';
        minimapImage.height = '180px';
        minimapImage.left = '10px';
        minimapImage.top = '10px';
        minimapContainer.addControl(minimapImage);

        this.elements.minimap = { container: minimapContainer, image: minimapImage };
    }

    generateMinimapSVG() {
        return `<svg width="180" height="180" xmlns="http://www.w3.org/2000/svg">
            <rect width="180" height="180" fill="#2d5016"/>
            <circle cx="90" cy="90" r="5" fill="#ff0000"/>
            <rect x="70" y="70" width="40" height="40" fill="#8b4513" opacity="0.7"/>
            <circle cx="90" cy="90" r="30" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.5"/>
        </svg>`;
    }

    createActionButtons() {
        const buttonConfigs = [
            { name: 'Inventory', icon: '📦', action: () => this.togglePanel('inventory') },
            { name: 'Character', icon: '👤', action: () => this.togglePanel('character') },
            { name: 'Settings', icon: '⚙️', action: () => this.togglePanel('settings') },
            { name: 'Map', icon: '🗺️', action: () => this.toggleMinimap() }
        ];

        const buttonContainer = new BABYLON.GUI.StackPanel();
        buttonContainer.width = '60px';
        buttonContainer.height = '300px';
        buttonContainer.left = '10px';
        buttonContainer.top = '50%';
        buttonContainer.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
        buttonContainer.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        buttonContainer.spacing = 5;
        this.gui.addControl(buttonContainer);

        buttonConfigs.forEach(config => {
            const button = new BABYLON.GUI.Button();
            button.width = '50px';
            button.height = '50px';
            button.background = 'rgba(0, 0, 0, 0.7)';
            button.color = '#ffffff';
            button.thickness = 2;
            button.cornerRadius = 5;

            const text = new BABYLON.GUI.TextBlock();
            text.text = config.icon;
            text.fontSize = 20;
            button.addControl(text);

            button.onPointerClickObservable.add(() => config.action());

            buttonContainer.addControl(button);
            this.elements.actionButtons.push(button);
        });
    }

    createInventoryPanel() {
        const panel = new BABYLON.GUI.Rectangle();
        panel.width = '400px';
        panel.height = '500px';
        panel.left = '50%';
        panel.top = '50%';
        panel.background = this.colors.ui.bg;
        panel.thickness = 3;
        panel.cornerRadius = 10;
        panel.isVisible = false;
        this.gui.addControl(panel);

        const header = new BABYLON.GUI.TextBlock();
        header.text = 'INVENTORY';
        header.color = '#ffffff';
        header.fontSize = 24;
        header.top = '-230px';
        panel.addControl(header);

        const closeButton = new BABYLON.GUI.Button();
        closeButton.width = '30px';
        closeButton.height = '30px';
        closeButton.left = '170px';
        closeButton.top = '-230px';
        closeButton.background = '#ff4444';
        closeButton.color = '#ffffff';
        closeButton.thickness = 2;
        closeButton.onPointerClickObservable.add(() => this.togglePanel('inventory'));

        const closeText = new BABYLON.GUI.TextBlock();
        closeText.text = 'X';
        closeButton.addControl(closeText);
        panel.addControl(closeButton);

        // Create inventory grid
        const grid = new BABYLON.GUI.Grid();
        grid.width = '350px';
        grid.height = '400px';
        grid.top = '20px';
        grid.addColumnDefinition(1/6);
        grid.addColumnDefinition(1/6);
        grid.addColumnDefinition(1/6);
        grid.addColumnDefinition(1/6);
        grid.addColumnDefinition(1/6);
        grid.addColumnDefinition(1/6);

        for (let row = 0; row < 6; row++) {
            grid.addRowDefinition(1/6);
        }

        // Add sample inventory items
        for (let i = 0; i < 36; i++) {
            const itemSlot = new BABYLON.GUI.Rectangle();
            itemSlot.width = '45px';
            itemSlot.height = '45px';
            itemSlot.background = 'rgba(255, 255, 255, 0.1)';
            itemSlot.thickness = 1;
            itemSlot.cornerRadius = 3;

            const itemText = new BABYLON.GUI.TextBlock();
            itemText.text = i < 10 ? '⚔️' : i < 20 ? '🛡️' : i < 30 ? '💎' : '📜';
            itemText.fontSize = 20;
            itemSlot.addControl(itemText);

            grid.addControl(itemSlot, Math.floor(i / 6), i % 6);
        }

        panel.addControl(grid);
        this.elements.inventoryPanel = panel;
    }

    createCharacterPanel() {
        const panel = new BABYLON.GUI.Rectangle();
        panel.width = '350px';
        panel.height = '450px';
        panel.left = '50%';
        panel.top = '50%';
        panel.background = this.colors.ui.bg;
        panel.thickness = 3;
        panel.cornerRadius = 10;
        panel.isVisible = false;
        this.gui.addControl(panel);

        const header = new BABYLON.GUI.TextBlock();
        header.text = 'CHARACTER';
        header.color = '#ffffff';
        header.fontSize = 24;
        header.top = '-210px';
        panel.addControl(header);

        const closeButton = new BABYLON.GUI.Button();
        closeButton.width = '30px';
        closeButton.height = '30px';
        closeButton.left = '150px';
        closeButton.top = '-210px';
        closeButton.background = '#ff4444';
        closeButton.onPointerClickObservable.add(() => this.togglePanel('character'));

        const closeText = new BABYLON.GUI.TextBlock();
        closeText.text = 'X';
        closeButton.addControl(closeText);
        panel.addControl(closeButton);

        // Character stats
        const stats = ['Level: 15', 'Health: 850/1000', 'Mana: 320/500', 'Strength: 45', 'Defense: 30', 'Magic: 25'];
        stats.forEach((stat, index) => {
            const statText = new BABYLON.GUI.TextBlock();
            statText.text = stat;
            statText.color = '#ffffff';
            statText.fontSize = 16;
            statText.left = '-100px';
            statText.top = -180 + (index * 30) + 'px';
            statText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            panel.addControl(statText);
        });

        this.elements.characterPanel = panel;
    }

    createSettingsPanel() {
        const panel = new BABYLON.GUI.Rectangle();
        panel.width = '300px';
        panel.height = '350px';
        panel.left = '50%';
        panel.top = '50%';
        panel.background = this.colors.ui.bg;
        panel.thickness = 3;
        panel.cornerRadius = 10;
        panel.isVisible = false;
        this.gui.addControl(panel);

        const header = new BABYLON.GUI.TextBlock();
        header.text = 'SETTINGS';
        header.color = '#ffffff';
        header.fontSize = 24;
        header.top = '-160px';
        panel.addControl(header);

        const closeButton = new BABYLON.GUI.Button();
        closeButton.width = '30px';
        closeButton.height = '30px';
        closeButton.left = '125px';
        closeButton.top = '-160px';
        closeButton.background = '#ff4444';
        closeButton.onPointerClickObservable.add(() => this.togglePanel('settings'));

        const closeText = new BABYLON.GUI.TextBlock();
        closeText.text = 'X';
        closeButton.addControl(closeText);
        panel.addControl(closeButton);

        // Settings options
        const settings = [
            { label: 'Music Volume', type: 'slider' },
            { label: 'Sound Effects', type: 'toggle' },
            { label: 'Fullscreen', type: 'toggle' },
            { label: 'Show FPS', type: 'toggle' }
        ];

        settings.forEach((setting, index) => {
            const settingText = new BABYLON.GUI.TextBlock();
            settingText.text = setting.label;
            settingText.color = '#ffffff';
            settingText.fontSize = 14;
            settingText.left = '-100px';
            settingText.top = -120 + (index * 50) + 'px';
            settingText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            panel.addControl(settingText);

            if (setting.type === 'slider') {
                const slider = new BABYLON.GUI.Slider();
                slider.width = '120px';
                slider.height = '20px';
                slider.left = '50px';
                slider.top = -120 + (index * 50) + 'px';
                slider.minimum = 0;
                slider.maximum = 100;
                slider.value = 75;
                slider.background = '#666666';
                slider.color = '#ffffff';
                panel.addControl(slider);
            } else if (setting.type === 'toggle') {
                const toggle = new BABYLON.GUI.Checkbox();
                toggle.width = '20px';
                toggle.height = '20px';
                toggle.left = '80px';
                toggle.top = -120 + (index * 50) + 'px';
                toggle.isChecked = true;
                panel.addControl(toggle);
            }
        });

        this.elements.settingsPanel = panel;
    }

    createNotificationSystem() {
        const notificationContainer = new BABYLON.GUI.StackPanel();
        notificationContainer.width = '300px';
        notificationContainer.height = '200px';
        notificationContainer.left = '10px';
        notificationContainer.top = '10px';
        notificationContainer.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        notificationContainer.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
        notificationContainer.spacing = 5;
        this.gui.addControl(notificationContainer);

        this.elements.notificationContainer = notificationContainer;
    }

    setupEventListeners() {
        // Keyboard shortcuts
        this.scene.onKeyboardObservable.add((kbInfo) => {
            switch (kbInfo.type) {
                case BABYLON.KeyboardEventTypes.KEYDOWN:
                    switch (kbInfo.event.key) {
                        case 'i':
                        case 'I':
                            this.togglePanel('inventory');
                            break;
                        case 'c':
                        case 'C':
                            this.togglePanel('character');
                            break;
                        case 'Escape':
                            this.closeAllPanels();
                            break;
                    }
                    break;
            }
        });
    }

    togglePanel(panelName) {
        const panel = this.elements[panelName + 'Panel'];
        if (panel) {
            panel.isVisible = !panel.isVisible;
            this.visiblePanels[panelName] = panel.isVisible;
        }
    }

    toggleMinimap() {
        if (this.elements.minimap) {
            this.elements.minimap.container.isVisible = !this.elements.minimap.container.isVisible;
            this.visiblePanels.minimap = this.elements.minimap.container.isVisible;
        }
    }

    closeAllPanels() {
        Object.keys(this.visiblePanels).forEach(panelName => {
            if (panelName !== 'minimap' && panelName !== 'notifications') {
                this.visiblePanels[panelName] = false;
                const panel = this.elements[panelName + 'Panel'];
                if (panel) {
                    panel.isVisible = false;
                }
            }
        });
    }

    showNotification(message, type = 'info', duration = 3000) {
        const notification = new BABYLON.GUI.Rectangle();
        notification.width = '280px';
        notification.height = '40px';
        notification.background = type === 'error' ? '#ff4444' : type === 'success' ? '#44ff44' : '#4444ff';
        notification.thickness = 2;
        notification.cornerRadius = 5;

        const text = new BABYLON.GUI.TextBlock();
        text.text = message;
        text.color = '#ffffff';
        text.fontSize = 14;
        notification.addControl(text);

        this.elements.notificationContainer.addControl(notification);
        this.elements.notifications.push(notification);

        // Auto-remove after duration
        setTimeout(() => {
            if (notification.parent) {
                notification.parent.removeControl(notification);
                const index = this.elements.notifications.indexOf(notification);
                if (index > -1) {
                    this.elements.notifications.splice(index, 1);
                }
            }
        }, duration);
    }

    update() {
        if (this.player) {
            // Update health bar
            if (this.elements.healthBar) {
                const healthPercent = this.player.health / this.player.maxHealth;
                this.elements.healthBar.bar.width = (healthPercent * 100) + '%';
                this.elements.healthBar.label.text = `Health: ${Math.round(healthPercent * 100)}%`;
                this.elements.healthBar.value = healthPercent;
            }

            // Update mana bar
            if (this.elements.manaBar) {
                const manaPercent = this.player.mana / this.player.maxMana;
                this.elements.manaBar.bar.width = (manaPercent * 100) + '%';
                this.elements.manaBar.label.text = `Mana: ${Math.round(manaPercent * 100)}%`;
                this.elements.manaBar.value = manaPercent;
            }

            // Update experience bar
            if (this.elements.expBar) {
                const expPercent = this.player.experience / this.player.nextLevelExp;
                this.elements.expBar.bar.width = (expPercent * 100) + '%';
                this.elements.expBar.label.text = `Experience: ${Math.round(expPercent * 100)}%`;
                this.elements.expBar.value = expPercent;
            }
        }
    }

    dispose() {
        if (this.gui) {
            this.gui.dispose();
        }
    }
}

export default UIBasic;