class ForgeEngineGUI {
    constructor(scene) {
        this.scene = scene;
        this.forge = scene.forge;
        this.gui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('forgeEngineGUI', true, scene);

        // GUI state management
        this.activeTab = 'forge';
        this.selectedTokenType = 'common';
        this.selectedRecipe = null;
        this.mintingInProgress = false;
        this.craftingInProgress = false;
        this.batchQuantity = 1;
        this.autoMintEnabled = false;
        this.autoMintInterval = null;

        // UI elements storage
        this.panels = {};
        this.buttons = {};
        this.textBlocks = {};
        this.progressBars = {};
        this.containers = {};

        this.createGUI();
        this.setupEventListeners();
    }

    createGUI() {
        this.createMainContainer();
        this.createHeader();
        this.createTabButtons();

        // Create all panels
        this.createForgePanel();
        this.createMaterialsPanel();
        this.createTokenMintingPanel();
        this.createCraftingPanel();
        this.createMarketPanel();
        this.createStatisticsPanel();

        this.showPanel('forge');
    }

    createMainContainer() {
        this.mainContainer = new BABYLON.GUI.Rectangle('forgeMainContainer');
        this.mainContainer.width = 0.9;
        this.mainContainer.height = 0.8;
        this.mainContainer.background = 'rgba(0, 0, 0, 0.8)';
        this.mainContainer.thickness = 2;
        this.mainContainer.cornerRadius = 10;
        this.mainContainer.color = '#FFD700';
        this.gui.addControl(this.mainContainer);
        this.mainContainer.isVisible = true;
    }

    createHeader() {
        const header = new BABYLON.GUI.TextBlock('forgeHeader', '🔥 CryptoForge Engine 🔥');
        header.width = 1;
        header.height = '50px';
        header.color = '#FFD700';
        header.fontSize = 24;
        header.fontWeight = 'bold';
        header.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        header.top = '20px';
        this.mainContainer.addControl(header);
        this.textBlocks.header = header;
    }

    createTabButtons() {
        const tabs = ['forge', 'materials', 'minting', 'crafting', 'market', 'stats'];
        const tabNames = ['Forge', 'Materials', 'Minting', 'Crafting', 'Market', 'Stats'];

        const tabContainer = new BABYLON.GUI.StackPanel('tabContainer');
        tabContainer.width = 1;
        tabContainer.height = '40px';
        tabContainer.isVertical = false;
        tabContainer.spacing = 5;
        tabContainer.top = '80px';
        tabContainer.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        this.mainContainer.addControl(tabContainer);

        tabs.forEach((tab, index) => {
            const button = BABYLON.GUI.Button.CreateSimpleButton(`tab_${tab}`, tabNames[index]);
            button.width = `${100 / tabs.length - 2}%`;
            button.height = '35px';
            button.color = '#FFFFFF';
            button.background = 'rgba(255, 215, 0, 0.2)';
            button.thickness = 1;
            button.onPointerClickObservable.add(() => this.showPanel(tab));
            tabContainer.addControl(button);
            this.buttons[`tab_${tab}`] = button;
        });
    }

    createForgePanel() {
        const panel = new BABYLON.GUI.StackPanel('forgePanel');
        panel.width = 1;
        panel.height = '500px';
        panel.top = '140px';
        panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        panel.spacing = 10;
        this.mainContainer.addControl(panel);
        this.panels.forge = panel;

        // Current tier display
        const tierDisplay = this.createTierDisplay();
        panel.addControl(tierDisplay);

        // Upgrade options
        const upgradeDisplay = this.createUpgradeDisplay();
        panel.addControl(upgradeDisplay);

        // Forge stats
        const statsDisplay = this.createForgeStatsDisplay();
        panel.addControl(statsDisplay);
    }

    createTierDisplay() {
        const container = new BABYLON.GUI.Rectangle('tierContainer');
        container.width = 1;
        container.height = '120px';
        container.background = 'rgba(255, 255, 255, 0.1)';
        container.thickness = 1;
        container.cornerRadius = 5;

        const tierText = new BABYLON.GUI.TextBlock('tierText', 'Current Forge: Basic (Level 1)');
        tierText.width = 1;
        tierText.height = '40px';
        tierText.color = '#FFD700';
        tierText.fontSize = 18;
        tierText.top = '10px';
        container.addControl(tierText);
        this.textBlocks.tierText = tierText;

        const efficiencyText = new BABYLON.GUI.TextBlock('efficiencyText', 'Efficiency: 1.0x | Cooldown: 5000ms');
        efficiencyText.width = 1;
        efficiencyText.height = '30px';
        efficiencyText.color = '#FFFFFF';
        efficiencyText.fontSize = 14;
        efficiencyText.top = '50px';
        container.addControl(efficiencyText);
        this.textBlocks.efficiencyText = efficiencyText;

        const maxQualityText = new BABYLON.GUI.TextBlock('maxQualityText', 'Max Quality: Standard');
        maxQualityText.width = 1;
        maxQualityText.height = '30px';
        maxQualityText.color = '#FFFFFF';
        maxQualityText.fontSize = 14;
        maxQualityText.top = '80px';
        container.addControl(maxQualityText);
        this.textBlocks.maxQualityText = maxQualityText;

        return container;
    }

    createUpgradeDisplay() {
        const container = new BABYLON.GUI.Rectangle('upgradeContainer');
        container.width = 1;
        container.height = '200px';
        container.background = 'rgba(255, 255, 255, 0.1)';
        container.thickness = 1;
        container.cornerRadius = 5;

        const title = new BABYLON.GUI.TextBlock('upgradeTitle', 'Forge Upgrades');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 16;
        title.top = '10px';
        container.addControl(title);

        // Upgrade info display
        const infoContainer = new BABYLON.GUI.Rectangle('upgradeInfoContainer');
        infoContainer.width = 1;
        infoContainer.height = '60px';
        infoContainer.background = 'rgba(0, 0, 0, 0.3)';
        infoContainer.thickness = 1;
        infoContainer.cornerRadius = 3;
        infoContainer.top = '45px';
        container.addControl(infoContainer);

        const upgradeInfo = new BABYLON.GUI.TextBlock('upgradeInfo', 'Click an upgrade to see details');
        upgradeInfo.width = 1;
        upgradeInfo.height = '50px';
        upgradeInfo.color = '#FFFFFF';
        upgradeInfo.fontSize = 11;
        upgradeInfo.top = '5px';
        infoContainer.addControl(upgradeInfo);
        this.textBlocks.upgradeInfo = upgradeInfo;

        // Upgrade buttons container
        const buttonContainer = new BABYLON.GUI.StackPanel('upgradeButtons');
        buttonContainer.width = 1;
        buttonContainer.height = '80px';
        buttonContainer.isVertical = false;
        buttonContainer.spacing = 5;
        buttonContainer.top = '110px';
        container.addControl(buttonContainer);

        const tiers = ['basic', 'advanced', 'quantum', 'legendary'];
        tiers.forEach(tier => {
            const button = BABYLON.GUI.Button.CreateSimpleButton(`upgrade_${tier}`, `${tier.charAt(0).toUpperCase() + tier.slice(1)}`);
            button.width = '23%';
            button.height = '35px';
            button.color = '#FFFFFF';
            button.background = 'rgba(0, 255, 0, 0.3)';
            button.thickness = 1;
            button.onPointerClickObservable.add(() => this.showUpgradeDetails(tier));
            button.onPointerEnterObservable.add(() => this.previewUpgrade(tier));
            button.onPointerOutObservable.add(() => this.clearUpgradePreview());
            buttonContainer.addControl(button);
            this.buttons[`upgrade_${tier}`] = button;
        });

        return container;
    }

    createForgeStatsDisplay() {
        const container = new BABYLON.GUI.Rectangle('forgeStatsContainer');
        container.width = 1;
        container.height = '80px';
        container.background = 'rgba(255, 255, 255, 0.1)';
        container.thickness = 1;
        container.cornerRadius = 5;

        const statsText = new BABYLON.GUI.TextBlock('forgeStatsText', 'Total Minted: 0 | Success Rate: 0% | Achievements: 0');
        statsText.width = 1;
        statsText.height = '40px';
        statsText.color = '#FFFFFF';
        statsText.fontSize = 14;
        statsText.top = '20px';
        container.addControl(statsText);
        this.textBlocks.forgeStatsText = statsText;

        return container;
    }

    createMaterialsPanel() {
        const panel = new BABYLON.GUI.StackPanel('materialsPanel');
        panel.width = 1;
        panel.height = '500px';
        panel.top = '140px';
        panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        panel.spacing = 10;
        this.mainContainer.addControl(panel);
        this.panels.materials = panel;

        const title = new BABYLON.GUI.TextBlock('materialsTitle', 'Materials Inventory');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 18;
        panel.addControl(title);

        // Materials grid
        const materialsGrid = new BABYLON.GUI.Grid('materialsGrid');
        materialsGrid.width = 1;
        materialsGrid.height = '400px';
        materialsGrid.addColumnDefinition(0.25);
        materialsGrid.addColumnDefinition(0.25);
        materialsGrid.addColumnDefinition(0.25);
        materialsGrid.addColumnDefinition(0.25);
        materialsGrid.addRowDefinition(0.2);
        materialsGrid.addRowDefinition(0.2);
        materialsGrid.addRowDefinition(0.2);
        materialsGrid.addRowDefinition(0.2);
        materialsGrid.addRowDefinition(0.2);
        panel.addControl(materialsGrid);

        const materials = ['metal', 'energy', 'rare_metal', 'data_crystal', 'legendary_core'];
        const materialEmojis = { metal: '⚙️', energy: '⚡', rare_metal: '🔧', data_crystal: '💎', legendary_core: '👑' };

        materials.forEach((material, index) => {
            const row = Math.floor(index / 4);
            const col = index % 4;

            const container = new BABYLON.GUI.Rectangle(`${material}Container`);
            container.background = 'rgba(255, 255, 255, 0.1)';
            container.thickness = 1;
            container.cornerRadius = 3;
            materialsGrid.addControl(container, row, col);

            const emoji = new BABYLON.GUI.TextBlock(`${material}Emoji`, materialEmojis[material]);
            emoji.width = '30px';
            emoji.height = '30px';
            emoji.color = '#FFD700';
            emoji.fontSize = 16;
            emoji.left = '10px';
            emoji.top = '10px';
            emoji.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            emoji.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            container.addControl(emoji);

            const nameText = new BABYLON.GUI.TextBlock(`${material}Name`, material.replace('_', ' ').toUpperCase());
            nameText.width = '120px';
            nameText.height = '20px';
            nameText.color = '#FFFFFF';
            nameText.fontSize = 10;
            nameText.left = '45px';
            nameText.top = '10px';
            nameText.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            nameText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            container.addControl(nameText);

            const countText = new BABYLON.GUI.TextBlock(`${material}Count`, '0');
            countText.width = '100px';
            countText.height = '25px';
            countText.color = '#00FF00';
            countText.fontSize = 14;
            countText.fontWeight = 'bold';
            countText.left = '45px';
            countText.top = '30px';
            countText.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            countText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            container.addControl(countText);
            this.textBlocks[`${material}Count`] = countText;

            // Price display
            const priceText = new BABYLON.GUI.TextBlock(`${material}Price`, 'Loading...');
            priceText.width = '80px';
            priceText.height = '15px';
            priceText.color = '#FFD700';
            priceText.fontSize = 9;
            priceText.left = '45px';
            priceText.top = '55px';
            priceText.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            priceText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            container.addControl(priceText);
            this.textBlocks[`${material}Price`] = priceText;

            // Quantity selector
            const quantityContainer = new BABYLON.GUI.StackPanel(`${material}QuantityContainer`);
            quantityContainer.width = '80px';
            quantityContainer.height = '25px';
            quantityContainer.isVertical = false;
            quantityContainer.left = '10px';
            quantityContainer.top = '70px';
            quantityContainer.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            quantityContainer.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            container.addControl(quantityContainer);

            const minusButton = BABYLON.GUI.Button.CreateSimpleButton(`${material}Minus`, '-');
            minusButton.width = '20px';
            minusButton.height = '20px';
            minusButton.color = '#FFFFFF';
            minusButton.background = 'rgba(255, 0, 0, 0.5)';
            minusButton.fontSize = 12;
            minusButton.onPointerClickObservable.add(() => this.adjustQuantity(material, -1));
            quantityContainer.addControl(minusButton);

            const quantityText = new BABYLON.GUI.TextBlock(`${material}Quantity`, '1');
            quantityText.width = '30px';
            quantityText.height = '20px';
            quantityText.color = '#FFFFFF';
            quantityText.fontSize = 12;
            quantityText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
            quantityContainer.addControl(quantityText);
            this.textBlocks[`${material}Quantity`] = quantityText;

            const plusButton = BABYLON.GUI.Button.CreateSimpleButton(`${material}Plus`, '+');
            plusButton.width = '20px';
            plusButton.height = '20px';
            plusButton.color = '#FFFFFF';
            plusButton.background = 'rgba(0, 255, 0, 0.5)';
            plusButton.fontSize = 12;
            plusButton.onPointerClickObservable.add(() => this.adjustQuantity(material, 1));
            quantityContainer.addControl(plusButton);

            // Buy/Sell buttons with quantity
            const buyButton = BABYLON.GUI.Button.CreateSimpleButton(`buy_${material}`, 'BUY');
            buyButton.width = '35px';
            buyButton.height = '25px';
            buyButton.color = '#FFFFFF';
            buyButton.background = 'rgba(0, 255, 0, 0.5)';
            buyButton.fontSize = 10;
            buyButton.left = '10px';
            buyButton.top = '100px';
            buyButton.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            buyButton.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            buyButton.onPointerClickObservable.add(() => this.buyMaterial(material, parseInt(this.textBlocks[`${material}Quantity`].text)));
            container.addControl(buyButton);

            const sellButton = BABYLON.GUI.Button.CreateSimpleButton(`sell_${material}`, 'SELL');
            sellButton.width = '35px';
            sellButton.height = '25px';
            sellButton.color = '#FFFFFF';
            sellButton.background = 'rgba(255, 0, 0, 0.5)';
            sellButton.fontSize = 10;
            sellButton.left = '50px';
            sellButton.top = '100px';
            sellButton.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            sellButton.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            sellButton.onPointerClickObservable.add(() => this.sellMaterial(material, parseInt(this.textBlocks[`${material}Quantity`].text)));
            container.addControl(sellButton);

            // Bulk operations
            const bulkContainer = new BABYLON.GUI.StackPanel(`${material}BulkContainer`);
            bulkContainer.width = '80px';
            bulkContainer.height = '20px';
            bulkContainer.isVertical = false;
            bulkContainer.left = '10px';
            bulkContainer.top = '130px';
            bulkContainer.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            bulkContainer.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
            container.addControl(bulkContainer);

            const bulkBuyButton = BABYLON.GUI.Button.CreateSimpleButton(`${material}BulkBuy`, 'BUY 10');
            bulkBuyButton.width = '35px';
            bulkBuyButton.height = '18px';
            bulkBuyButton.color = '#FFFFFF';
            bulkBuyButton.background = 'rgba(0, 255, 0, 0.3)';
            bulkBuyButton.fontSize = 8;
            bulkBuyButton.onPointerClickObservable.add(() => this.buyMaterial(material, 10));
            bulkContainer.addControl(bulkBuyButton);

            const bulkSellButton = BABYLON.GUI.Button.CreateSimpleButton(`${material}BulkSell`, 'SELL 10');
            bulkSellButton.width = '35px';
            bulkSellButton.height = '18px';
            bulkSellButton.color = '#FFFFFF';
            bulkSellButton.background = 'rgba(255, 0, 0, 0.3)';
            bulkSellButton.fontSize = 8;
            bulkSellButton.onPointerClickObservable.add(() => this.sellMaterial(material, 10));
            bulkContainer.addControl(bulkSellButton);
        });
    }

    createTokenMintingPanel() {
        const panel = new BABYLON.GUI.StackPanel('mintingPanel');
        panel.width = 1;
        panel.height = '500px';
        panel.top = '140px';
        panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        panel.spacing = 10;
        this.mainContainer.addControl(panel);
        this.panels.minting = panel;

        const title = new BABYLON.GUI.TextBlock('mintingTitle', 'Token Minting');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 18;
        panel.addControl(title);

        // Token selection
        const tokenSelector = this.createTokenSelector();
        panel.addControl(tokenSelector);

        // Minting controls
        const mintingControls = this.createMintingControls();
        panel.addControl(mintingControls);

        // Quality preview
        const qualityPreview = this.createQualityPreview();
        panel.addControl(qualityPreview);
    }

    createTokenSelector() {
        const container = new BABYLON.GUI.Rectangle('tokenSelectorContainer');
        container.width = 1;
        container.height = '120px';
        container.background = 'rgba(255, 255, 255, 0.1)';
        container.thickness = 1;
        container.cornerRadius = 5;

        const title = new BABYLON.GUI.TextBlock('tokenSelectorTitle', 'Select Token Type');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 16;
        title.top = '10px';
        container.addControl(title);

        const buttonContainer = new BABYLON.GUI.StackPanel('tokenButtons');
        buttonContainer.width = 1;
        buttonContainer.height = '80px';
        buttonContainer.isVertical = false;
        buttonContainer.spacing = 5;
        buttonContainer.top = '40px';
        container.addControl(buttonContainer);

        const tokenTypes = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
        const colors = ['#8B8B8B', '#FFFFFF', '#00FF00', '#FFD700', '#FF6B35'];

        tokenTypes.forEach((type, index) => {
            const button = BABYLON.GUI.Button.CreateSimpleButton(`token_${type}`, type.charAt(0).toUpperCase() + type.slice(1));
            button.width = '18%';
            button.height = '35px';
            button.color = colors[index];
            button.background = 'rgba(255, 215, 0, 0.2)';
            button.thickness = 2;
            button.onPointerClickObservable.add(() => this.selectTokenType(type));
            buttonContainer.addControl(button);
            this.buttons[`token_${type}`] = button;
        });

        return container;
    }

    createMintingControls() {
        const container = new BABYLON.GUI.Rectangle('mintingControlsContainer');
        container.width = 1;
        container.height = '220px';
        container.background = 'rgba(255, 255, 255, 0.1)';
        container.thickness = 1;
        container.cornerRadius = 5;

        const title = new BABYLON.GUI.TextBlock('mintingControlsTitle', 'Minting Controls');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 16;
        title.top = '10px';
        container.addControl(title);

        // Token info display
        const infoText = new BABYLON.GUI.TextBlock('tokenInfoText', 'Select a token type to see details');
        infoText.width = 1;
        infoText.height = '40px';
        infoText.color = '#FFFFFF';
        infoText.fontSize = 12;
        infoText.top = '40px';
        container.addControl(infoText);
        this.textBlocks.tokenInfoText = infoText;

        // Batch quantity selector
        const batchContainer = new BABYLON.GUI.StackPanel('batchContainer');
        batchContainer.width = 1;
        batchContainer.height = '30px';
        batchContainer.isVertical = false;
        batchContainer.top = '85px';
        container.addControl(batchContainer);

        const batchLabel = new BABYLON.GUI.TextBlock('batchLabel', 'Batch:');
        batchLabel.width = '60px';
        batchLabel.height = '25px';
        batchLabel.color = '#FFFFFF';
        batchLabel.fontSize = 12;
        batchContainer.addControl(batchLabel);

        const batchMinus = BABYLON.GUI.Button.CreateSimpleButton('batchMinus', '-');
        batchMinus.width = '25px';
        batchMinus.height = '25px';
        batchMinus.color = '#FFFFFF';
        batchMinus.background = 'rgba(255, 0, 0, 0.5)';
        batchMinus.onPointerClickObservable.add(() => this.adjustBatchQuantity(-1));
        batchContainer.addControl(batchMinus);

        const batchQuantity = new BABYLON.GUI.TextBlock('batchQuantity', '1');
        batchQuantity.width = '40px';
        batchQuantity.height = '25px';
        batchQuantity.color = '#FFD700';
        batchQuantity.fontSize = 14;
        batchQuantity.fontWeight = 'bold';
        batchContainer.addControl(batchQuantity);
        this.textBlocks.batchQuantity = batchQuantity;

        const batchPlus = BABYLON.GUI.Button.CreateSimpleButton('batchPlus', '+');
        batchPlus.width = '25px';
        batchPlus.height = '25px';
        batchPlus.color = '#FFFFFF';
        batchPlus.background = 'rgba(0, 255, 0, 0.5)';
        batchPlus.onPointerClickObservable.add(() => this.adjustBatchQuantity(1));
        batchContainer.addControl(batchPlus);

        // Mint buttons container
        const buttonContainer = new BABYLON.GUI.StackPanel('mintButtonsContainer');
        buttonContainer.width = 1;
        buttonContainer.height = '40px';
        buttonContainer.isVertical = false;
        buttonContainer.spacing = 10;
        buttonContainer.top = '120px';
        container.addControl(buttonContainer);

        // Single mint button
        const mintButton = BABYLON.GUI.Button.CreateSimpleButton('mintButton', '🪙 MINT');
        mintButton.width = '90px';
        mintButton.height = '35px';
        mintButton.color = '#FFFFFF';
        mintButton.background = 'rgba(0, 255, 0, 0.6)';
        mintButton.fontSize = 12;
        mintButton.thickness = 2;
        mintButton.onPointerClickObservable.add(() => this.mintToken());
        buttonContainer.addControl(mintButton);
        this.buttons.mintButton = mintButton;

        // Batch mint button
        const batchMintButton = BABYLON.GUI.Button.CreateSimpleButton('batchMintButton', '🔄 BATCH MINT');
        batchMintButton.width = '110px';
        batchMintButton.height = '35px';
        batchMintButton.color = '#FFFFFF';
        batchMintButton.background = 'rgba(0, 255, 0, 0.4)';
        batchMintButton.fontSize = 12;
        batchMintButton.thickness = 2;
        batchMintButton.onPointerClickObservable.add(() => this.batchMintTokens());
        buttonContainer.addControl(batchMintButton);
        this.buttons.batchMintButton = batchMintButton;

        // Auto-mint toggle
        const autoMintButton = BABYLON.GUI.Button.CreateSimpleButton('autoMintButton', '🤖 AUTO MINT: OFF');
        autoMintButton.width = '120px';
        autoMintButton.height = '35px';
        autoMintButton.color = '#FFFFFF';
        autoMintButton.background = 'rgba(255, 165, 0, 0.4)';
        autoMintButton.fontSize = 10;
        autoMintButton.thickness = 2;
        autoMintButton.onPointerClickObservable.add(() => this.toggleAutoMint());
        buttonContainer.addControl(autoMintButton);
        this.buttons.autoMintButton = autoMintButton;

        // Progress bar for minting
        const progressBar = new BABYLON.GUI.Rectangle('mintingProgress');
        progressBar.width = '400px';
        progressBar.height = '12px';
        progressBar.background = 'rgba(255, 255, 255, 0.2)';
        progressBar.thickness = 1;
        progressBar.top = '170px';
        container.addControl(progressBar);
        this.progressBars.mintingProgress = progressBar;

        const progressFill = new BABYLON.GUI.Rectangle('mintingProgressFill');
        progressFill.width = '0%';
        progressFill.height = 1;
        progressFill.background = '#00FF00';
        progressFill.thickness = 0;
        progressFill.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        progressBar.addControl(progressFill);
        this.progressBars.mintingProgressFill = progressFill;

        // Status text
        const statusText = new BABYLON.GUI.TextBlock('mintingStatus', 'Ready to mint');
        statusText.width = 1;
        statusText.height = '25px';
        statusText.color = '#FFFFFF';
        statusText.fontSize = 11;
        statusText.top = '190px';
        container.addControl(statusText);
        this.textBlocks.mintingStatus = statusText;

        return container;
    }

    createQualityPreview() {
        const container = new BABYLON.GUI.Rectangle('qualityPreviewContainer');
        container.width = 1;
        container.height = '80px';
        container.background = 'rgba(255, 255, 255, 0.1)';
        container.thickness = 1;
        container.cornerRadius = 5;

        const title = new BABYLON.GUI.TextBlock('qualityPreviewTitle', 'Quality Preview');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 16;
        title.top = '10px';
        container.addControl(title);

        const qualityText = new BABYLON.GUI.TextBlock('qualityPreviewText', 'Quality: Standard (100% value)');
        qualityText.width = 1;
        qualityText.height = '30px';
        qualityText.color = '#FFFFFF';
        qualityText.fontSize = 14;
        qualityText.top = '40px';
        container.addControl(qualityText);
        this.textBlocks.qualityPreviewText = qualityText;

        return container;
    }

    createCraftingPanel() {
        const panel = new BABYLON.GUI.StackPanel('craftingPanel');
        panel.width = 1;
        panel.height = '500px';
        panel.top = '140px';
        panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        panel.spacing = 10;
        this.mainContainer.addControl(panel);
        this.panels.crafting = panel;

        const title = new BABYLON.GUI.TextBlock('craftingTitle', 'Crafting Workshop');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 18;
        panel.addControl(title);

        // Filter controls
        const filterContainer = new BABYLON.GUI.StackPanel('filterContainer');
        filterContainer.width = 1;
        filterContainer.height = '40px';
        filterContainer.isVertical = false;
        filterContainer.spacing = 5;
        panel.addControl(filterContainer);

        const filterLabel = new BABYLON.GUI.TextBlock('filterLabel', 'Filter:');
        filterLabel.width = '50px';
        filterLabel.height = '30px';
        filterLabel.color = '#FFFFFF';
        filterLabel.fontSize = 12;
        filterContainer.addControl(filterLabel);

        const filterButtons = ['all', 'available', 'locked'];
        filterButtons.forEach(filter => {
            const button = BABYLON.GUI.Button.CreateSimpleButton(`filter_${filter}`, filter.charAt(0).toUpperCase() + filter.slice(1));
            button.width = '70px';
            button.height = '30px';
            button.color = '#FFFFFF';
            button.background = 'rgba(255, 215, 0, 0.3)';
            button.fontSize = 10;
            button.onPointerClickObservable.add(() => this.setRecipeFilter(filter));
            filterContainer.addControl(button);
            this.buttons[`filter_${filter}`] = button;
        });

        // Recipe details panel
        const detailsContainer = new BABYLON.GUI.Rectangle('recipeDetailsContainer');
        detailsContainer.width = 1;
        detailsContainer.height = '100px';
        detailsContainer.background = 'rgba(0, 0, 0, 0.3)';
        detailsContainer.thickness = 1;
        detailsContainer.cornerRadius = 5;
        panel.addControl(detailsContainer);

        const recipeDetails = new BABYLON.GUI.TextBlock('recipeDetails', 'Select a recipe to see details');
        recipeDetails.width = 1;
        recipeDetails.height = '80px';
        recipeDetails.color = '#FFFFFF';
        recipeDetails.fontSize = 11;
        recipeDetails.top = '10px';
        detailsContainer.addControl(recipeDetails);
        this.textBlocks.recipeDetails = recipeDetails;

        // Recipe list
        const recipeContainer = new BABYLON.GUI.Rectangle('recipeContainer');
        recipeContainer.width = 1;
        recipeContainer.height = '280px';
        recipeContainer.background = 'rgba(255, 255, 255, 0.1)';
        recipeContainer.thickness = 1;
        recipeContainer.cornerRadius = 5;
        panel.addControl(recipeContainer);

        const recipeList = new BABYLON.GUI.StackPanel('recipeList');
        recipeList.width = 1;
        recipeList.height = '200px';
        recipeList.top = '10px';
        recipeList.spacing = 3;
        recipeContainer.addControl(recipeList);
        this.containers.recipeList = recipeList;

        // Crafting controls
        const controlsContainer = new BABYLON.GUI.StackPanel('craftingControls');
        controlsContainer.width = 1;
        controlsContainer.height = '50px';
        controlsContainer.isVertical = false;
        controlsContainer.spacing = 10;
        controlsContainer.top = '220px';
        recipeContainer.addControl(controlsContainer);

        // Quantity selector
        const quantityContainer = new BABYLON.GUI.StackPanel('craftQuantityContainer');
        quantityContainer.width = '120px';
        quantityContainer.height = '40px';
        quantityContainer.isVertical = false;
        controlsContainer.addControl(quantityContainer);

        const qtyMinus = BABYLON.GUI.Button.CreateSimpleButton('craftQtyMinus', '-');
        qtyMinus.width = '25px';
        qtyMinus.height = '25px';
        qtyMinus.color = '#FFFFFF';
        qtyMinus.background = 'rgba(255, 0, 0, 0.5)';
        qtyMinus.onPointerClickObservable.add(() => this.adjustCraftQuantity(-1));
        quantityContainer.addControl(qtyMinus);

        const craftQuantity = new BABYLON.GUI.TextBlock('craftQuantity', '1');
        craftQuantity.width = '40px';
        craftQuantity.height = '25px';
        craftQuantity.color = '#FFD700';
        craftQuantity.fontSize = 14;
        craftQuantity.fontWeight = 'bold';
        quantityContainer.addControl(craftQuantity);
        this.textBlocks.craftQuantity = craftQuantity;

        const qtyPlus = BABYLON.GUI.Button.CreateSimpleButton('craftQtyPlus', '+');
        qtyPlus.width = '25px';
        qtyPlus.height = '25px';
        qtyPlus.color = '#FFFFFF';
        qtyPlus.background = 'rgba(0, 255, 0, 0.5)';
        qtyPlus.onPointerClickObservable.add(() => this.adjustCraftQuantity(1));
        quantityContainer.addControl(qtyPlus);

        // Craft button
        const craftButton = BABYLON.GUI.Button.CreateSimpleButton('craftButton', '🔧 CRAFT');
        craftButton.width = '120px';
        craftButton.height = '40px';
        craftButton.color = '#FFFFFF';
        craftButton.background = 'rgba(0, 255, 0, 0.6)';
        craftButton.fontSize = 14;
        craftButton.thickness = 2;
        craftButton.onPointerClickObservable.add(() => this.craftItem());
        controlsContainer.addControl(craftButton);
        this.buttons.craftButton = craftButton;

        // Queue button
        const queueButton = BABYLON.GUI.Button.CreateSimpleButton('queueButton', '📋 ADD TO QUEUE');
        queueButton.width = '140px';
        queueButton.height = '40px';
        queueButton.color = '#FFFFFF';
        queueButton.background = 'rgba(0, 150, 255, 0.6)';
        queueButton.fontSize = 12;
        queueButton.thickness = 2;
        queueButton.onPointerClickObservable.add(() => this.addToCraftingQueue());
        controlsContainer.addControl(queueButton);
        this.buttons.queueButton = queueButton;

        // Initialize crafting queue
        this.craftingQueue = [];
        this.currentFilter = 'all';
        this.craftQuantity = 1;

        this.populateRecipes();
    }

    createMarketPanel() {
        const panel = new BABYLON.GUI.StackPanel('marketPanel');
        panel.width = 1;
        panel.height = '500px';
        panel.top = '140px';
        panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        panel.spacing = 10;
        this.mainContainer.addControl(panel);
        this.panels.market = panel;

        const title = new BABYLON.GUI.TextBlock('marketTitle', 'Market Exchange');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 18;
        panel.addControl(title);

        // Market prices display
        const pricesContainer = new BABYLON.GUI.Rectangle('pricesContainer');
        pricesContainer.width = 1;
        pricesContainer.height = '200px';
        pricesContainer.background = 'rgba(255, 255, 255, 0.1)';
        pricesContainer.thickness = 1;
        pricesContainer.cornerRadius = 5;
        panel.addControl(pricesContainer);

        const pricesTitle = new BABYLON.GUI.TextBlock('pricesTitle', 'Current Market Prices');
        pricesTitle.width = 1;
        pricesTitle.height = '30px';
        pricesTitle.color = '#FFD700';
        pricesTitle.fontSize = 16;
        pricesTitle.top = '10px';
        pricesContainer.addControl(pricesTitle);

        const pricesText = new BABYLON.GUI.TextBlock('pricesText', 'Loading prices...');
        pricesText.width = 1;
        pricesText.height = '150px';
        pricesText.color = '#FFFFFF';
        pricesText.fontSize = 12;
        pricesText.top = '40px';
        pricesContainer.addControl(pricesText);
        this.textBlocks.pricesText = pricesText;

        // Quick trade buttons
        const tradeContainer = new BABYLON.GUI.Rectangle('tradeContainer');
        tradeContainer.width = 1;
        tradeContainer.height = '150px';
        tradeContainer.background = 'rgba(255, 255, 255, 0.1)';
        tradeContainer.thickness = 1;
        tradeContainer.cornerRadius = 5;
        panel.addControl(tradeContainer);

        const tradeTitle = new BABYLON.GUI.TextBlock('tradeTitle', 'Quick Trade');
        tradeTitle.width = 1;
        tradeTitle.height = '30px';
        tradeTitle.color = '#FFD700';
        tradeTitle.fontSize = 16;
        tradeTitle.top = '10px';
        tradeContainer.addControl(tradeTitle);

        const buttonContainer = new BABYLON.GUI.StackPanel('tradeButtons');
        buttonContainer.width = 1;
        buttonContainer.height = '100px';
        buttonContainer.isVertical = false;
        buttonContainer.spacing = 5;
        buttonContainer.top = '40px';
        tradeContainer.addControl(buttonContainer);

        const tradeActions = [
            { name: 'Buy Materials', action: 'buy_materials' },
            { name: 'Sell Tokens', action: 'sell_tokens' },
            { name: 'Exchange', action: 'exchange' }
        ];

        tradeActions.forEach(action => {
            const button = BABYLON.GUI.Button.CreateSimpleButton(`trade_${action.action}`, action.name);
            button.width = '32%';
            button.height = '40px';
            button.color = '#FFFFFF';
            button.background = 'rgba(0, 255, 0, 0.3)';
            button.thickness = 1;
            button.onPointerClickObservable.add(() => this.performTrade(action.action));
            buttonContainer.addControl(button);
        });
    }

    createStatisticsPanel() {
        const panel = new BABYLON.GUI.StackPanel('statsPanel');
        panel.width = 1;
        panel.height = '500px';
        panel.top = '140px';
        panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        panel.spacing = 10;
        this.mainContainer.addControl(panel);
        this.panels.stats = panel;

        const title = new BABYLON.GUI.TextBlock('statsTitle', 'Forge Statistics');
        title.width = 1;
        title.height = '30px';
        title.color = '#FFD700';
        title.fontSize = 18;
        panel.addControl(title);

        // Statistics display
        const statsContainer = new BABYLON.GUI.Rectangle('statsContainer');
        statsContainer.width = 1;
        statsContainer.height = '200px';
        statsContainer.background = 'rgba(255, 255, 255, 0.1)';
        statsContainer.thickness = 1;
        statsContainer.cornerRadius = 5;
        panel.addControl(statsContainer);

        const statsText = new BABYLON.GUI.TextBlock('statsText', 'Loading statistics...');
        statsText.width = 1;
        statsText.height = '180px';
        statsText.color = '#FFFFFF';
        statsText.fontSize = 12;
        statsText.top = '10px';
        statsContainer.addControl(statsText);
        this.textBlocks.statsText = statsText;

        // Achievements display
        const achievementsContainer = new BABYLON.GUI.Rectangle('achievementsContainer');
        achievementsContainer.width = 1;
        achievementsContainer.height = '200px';
        achievementsContainer.background = 'rgba(255, 255, 255, 0.1)';
        achievementsContainer.thickness = 1;
        achievementsContainer.cornerRadius = 5;
        panel.addControl(achievementsContainer);

        const achievementsTitle = new BABYLON.GUI.TextBlock('achievementsTitle', 'Achievements');
        achievementsTitle.width = 1;
        achievementsTitle.height = '30px';
        achievementsTitle.color = '#FFD700';
        achievementsTitle.fontSize = 16;
        achievementsTitle.top = '10px';
        achievementsContainer.addControl(achievementsTitle);

        const achievementsText = new BABYLON.GUI.TextBlock('achievementsText', 'No achievements unlocked yet');
        achievementsText.width = 1;
        achievementsText.height = '150px';
        achievementsText.color = '#FFFFFF';
        achievementsText.fontSize = 12;
        achievementsText.top = '40px';
        achievementsContainer.addControl(achievementsText);
        this.textBlocks.achievementsText = achievementsText;
    }

    setupEventListeners() {
        // Listen for forge events if available
        if (this.forge && this.forge.on) {
            this.forge.on('mintingComplete', (data) => this.onMintingComplete(data));
            this.forge.on('craftingComplete', (data) => this.onCraftingComplete(data));
            this.forge.on('upgradeComplete', (data) => this.onUpgradeComplete(data));
        }
    }

    showPanel(panelName) {
        Object.values(this.panels).forEach(panel => {
            panel.isVisible = false;
        });
        if (this.panels[panelName]) {
            this.panels[panelName].isVisible = true;
        }
        this.activeTab = panelName;

        // Update tab button styles
        Object.keys(this.buttons).forEach(key => {
            if (key.startsWith('tab_')) {
                const button = this.buttons[key];
                if (key === `tab_${panelName}`) {
                    button.background = 'rgba(255, 215, 0, 0.6)';
                    button.thickness = 2;
                } else {
                    button.background = 'rgba(255, 215, 0, 0.2)';
                    button.thickness = 1;
                }
            }
        });
    }

    selectTokenType(tokenType) {
        this.selectedTokenType = tokenType;
        this.updateTokenDisplay();

        // Update button styles
        Object.keys(this.buttons).forEach(key => {
            if (key.startsWith('token_')) {
                const button = this.buttons[key];
                if (key === `token_${tokenType}`) {
                    button.background = 'rgba(255, 215, 0, 0.6)';
                    button.thickness = 3;
                } else {
                    button.background = 'rgba(255, 215, 0, 0.2)';
                    button.thickness = 1;
                }
            }
        });
    }

    updateTokenDisplay() {
        if (!this.forge || !this.forge.tokenTypes[this.selectedTokenType]) return;

        const tokenData = this.forge.tokenTypes[this.selectedTokenType];
        const infoText = `🪙 ${tokenData.name} | Value: ${tokenData.baseValue} | Cost: ${tokenData.mintingCost} | Success: ${(tokenData.successRate * 100).toFixed(1)}%`;
        this.textBlocks.tokenInfoText.text = infoText;

        // Update quality preview based on forge capabilities
        const currentTier = this.forge.forgeTiers[this.forge.currentTier];
        const maxQuality = Math.min(currentTier.maxQuality, Object.keys(this.forge.qualityLevels).length);
        const qualityData = this.forge.qualityLevels[maxQuality];
        this.textBlocks.qualityPreviewText.text = `Quality: ${qualityData.name} (${(qualityData.multiplier * 100).toFixed(0)}% value)`;
        this.textBlocks.qualityPreviewText.color = qualityData.color;
    }

    mintToken() {
        if (!this.forge || this.mintingInProgress) return;

        this.mintingInProgress = true;
        this.buttons.mintButton.isEnabled = false;
        this.buttons.mintButton.textBlock.text = 'MINTING...';

        // Start progress animation
        this.animateProgress('minting', this.forge.forgeTiers[this.forge.currentTier].cooldown);

        // Perform minting
        const result = this.forge.mintToken(this.selectedTokenType);

        // Reset after cooldown
        setTimeout(() => {
            this.mintingInProgress = false;
            this.buttons.mintButton.isEnabled = true;
            this.buttons.mintButton.textBlock.text = '🪙 MINT';
            this.progressBars.mintingProgressFill.width = '0%';
            this.textBlocks.mintingStatus.text = 'Ready to mint';

            if (result.success) {
                this.showNotification(`✅ ${result.message}`, '#00FF00');
            } else {
                this.showNotification(`❌ ${result.message}`, '#FF0000');
            }
        }, this.forge.forgeTiers[this.forge.currentTier].cooldown);
    }

    adjustBatchQuantity(delta) {
        this.batchQuantity = Math.max(1, Math.min(50, this.batchQuantity + delta));
        this.textBlocks.batchQuantity.text = this.batchQuantity.toString();
    }

    batchMintTokens() {
        if (!this.forge || this.mintingInProgress) return;

        const quantity = this.batchQuantity;
        if (quantity <= 1) {
            this.mintToken();
            return;
        }

        this.mintingInProgress = true;
        this.buttons.batchMintButton.isEnabled = false;
        this.buttons.batchMintButton.textBlock.text = 'MINTING...';
        this.textBlocks.mintingStatus.text = `Minting ${quantity} tokens...`;

        let completed = 0;
        let successCount = 0;
        const cooldown = this.forge.forgeTiers[this.forge.currentTier].cooldown;

        const mintNext = () => {
            if (completed >= quantity) {
                // All minting complete
                this.mintingInProgress = false;
                this.buttons.batchMintButton.isEnabled = true;
                this.buttons.batchMintButton.textBlock.text = '🔄 BATCH MINT';
                this.progressBars.mintingProgressFill.width = '0%';
                this.textBlocks.mintingStatus.text = `Batch complete: ${successCount}/${quantity} successful`;
                this.showNotification(`✅ Batch minting complete: ${successCount}/${quantity} successful`, '#00FF00');
                return;
            }

            this.textBlocks.mintingStatus.text = `Minting... (${completed + 1}/${quantity})`;

            // Update progress bar
            const progress = ((completed + 0.5) / quantity) * 100;
            this.progressBars.mintingProgressFill.width = `${progress}%`;

            const result = this.forge.mintToken(this.selectedTokenType);
            completed++;

            if (result.success) {
                successCount++;
                this.textBlocks.mintingStatus.text = `Success! (${completed}/${quantity})`;
            } else {
                this.textBlocks.mintingStatus.text = `Failed! (${completed}/${quantity})`;
            }

            // Mint next token after cooldown
            setTimeout(mintNext, cooldown);
        };

        // Start batch minting
        mintNext();
    }

    toggleAutoMint() {
        this.autoMintEnabled = !this.autoMintEnabled;

        if (this.autoMintEnabled) {
            this.buttons.autoMintButton.textBlock.text = '🤖 AUTO MINT: ON';
            this.buttons.autoMintButton.background = 'rgba(0, 255, 0, 0.6)';
            this.startAutoMint();
            this.showNotification('🤖 Auto-minting enabled', '#00FF00');
        } else {
            this.buttons.autoMintButton.textBlock.text = '🤖 AUTO MINT: OFF';
            this.buttons.autoMintButton.background = 'rgba(255, 165, 0, 0.4)';
            this.stopAutoMint();
            this.showNotification('🤖 Auto-minting disabled', '#FFD700');
        }
    }

    startAutoMint() {
        if (this.autoMintInterval) return;

        const cooldown = this.forge.forgeTiers[this.forge.currentTier].cooldown;
        this.autoMintInterval = setInterval(() => {
            if (!this.mintingInProgress && this.autoMintEnabled) {
                this.mintToken();
            }
        }, cooldown + 500); // Add small buffer
    }

    stopAutoMint() {
        if (this.autoMintInterval) {
            clearInterval(this.autoMintInterval);
            this.autoMintInterval = null;
        }
    }

    animateProgress(type, duration) {
        const progressBar = this.progressBars[`${type}ProgressFill`];
        if (!progressBar) return;

        let startTime = Date.now();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            progressBar.width = `${progress * 100}%`;

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    upgradeForge(tier) {
        if (!this.forge) return;

        const result = this.forge.upgradeForge(tier);
        if (result.success) {
            this.showNotification(`✅ ${result.message}`, '#00FF00');
            this.updateForgeDisplay();
        } else {
            this.showNotification(`❌ ${result.message}`, '#FF0000');
        }
    }

    showUpgradeDetails(tier) {
        if (!this.forge || !this.forge.forgeTiers[tier]) return;

        const tierData = this.forge.forgeTiers[tier];
        const currentLevel = tierData.level;
        const maxLevel = tierData.maxLevel;
        const nextLevel = Math.min(currentLevel + 1, maxLevel);

        if (currentLevel >= maxLevel) {
            this.textBlocks.upgradeInfo.text = `${tierData.name} is at maximum level (${maxLevel})`;
            return;
        }

        const upgradeCost = tierData.upgradeCost * nextLevel;
        const canAfford = this.scene.player.currency >= upgradeCost;

        let infoText = `${tierData.name} Level ${currentLevel} → ${nextLevel}\n`;
        infoText += `Cost: ${upgradeCost} 💰 | ${canAfford ? '✅ Can afford' : '❌ Insufficient funds'}\n`;

        if (tierData.benefits) {
            infoText += `Benefits: ${tierData.benefits}`;
        }

        if (tierData.requires) {
            infoText += '\nRequires: ';
            const requirements = Object.entries(tierData.requires).map(([reqTier, reqLevel]) => {
                const currentReqLevel = this.forge.forgeTiers[reqTier].level;
                const met = currentReqLevel >= reqLevel;
                return `${reqTier} Lv.${reqLevel} ${met ? '✅' : '❌'}(${currentReqLevel})`;
            });
            infoText += requirements.join(', ');
        }

        this.textBlocks.upgradeInfo.text = infoText;

        // Show confirmation dialog if can afford
        if (canAfford) {
            this.showUpgradeConfirmation(tier, upgradeCost, nextLevel);
        }
    }

    previewUpgrade(tier) {
        if (!this.forge || !this.forge.forgeTiers[tier]) return;

        const tierData = this.forge.forgeTiers[tier];
        const currentLevel = tierData.level;
        const maxLevel = tierData.maxLevel;

        if (currentLevel >= maxLevel) {
            this.textBlocks.upgradeInfo.text = `${tierData.name}: MAX LEVEL (${maxLevel})`;
            return;
        }

        const nextLevel = Math.min(currentLevel + 1, maxLevel);
        const upgradeCost = tierData.upgradeCost * nextLevel;

        let previewText = `Preview: ${tierData.name} Lv.${nextLevel}\n`;
        previewText += `Efficiency: ${(tierData.efficiency * nextLevel).toFixed(1)}x\n`;
        previewText += `Cooldown: ${Math.max(100, tierData.cooldown - nextLevel * 100)}ms\n`;
        previewText += `Max Quality: ${this.forge.qualityLevels[Math.min(tierData.maxQuality + nextLevel - 1, Object.keys(this.forge.qualityLevels).length)].name}`;

        this.textBlocks.upgradeInfo.text = previewText;
    }

    clearUpgradePreview() {
        this.textBlocks.upgradeInfo.text = 'Hover over upgrades to preview benefits';
    }

    showUpgradeConfirmation(tier, cost, newLevel) {
        // Create confirmation dialog
        const dialog = new BABYLON.GUI.Rectangle('upgradeDialog');
        dialog.width = '300px';
        dialog.height = '150px';
        dialog.background = 'rgba(0, 0, 0, 0.9)';
        dialog.thickness = 2;
        dialog.cornerRadius = 10;
        dialog.color = '#FFD700';
        dialog.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
        dialog.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
        this.gui.addControl(dialog);

        const title = new BABYLON.GUI.TextBlock('dialogTitle', `Upgrade to ${tier} Level ${newLevel}?`);
        title.width = 1;
        title.height = '40px';
        title.color = '#FFD700';
        title.fontSize = 16;
        title.top = '10px';
        dialog.addControl(title);

        const costText = new BABYLON.GUI.TextBlock('dialogCost', `Cost: ${cost} 💰`);
        costText.width = 1;
        costText.height = '30px';
        costText.color = '#FFFFFF';
        costText.fontSize = 14;
        costText.top = '50px';
        dialog.addControl(costText);

        // Buttons container
        const buttonContainer = new BABYLON.GUI.StackPanel('dialogButtons');
        buttonContainer.width = 1;
        buttonContainer.height = '40px';
        buttonContainer.isVertical = false;
        buttonContainer.spacing = 10;
        buttonContainer.top = '90px';
        dialog.addControl(buttonContainer);

        const confirmButton = BABYLON.GUI.Button.CreateSimpleButton('confirmUpgrade', 'CONFIRM');
        confirmButton.width = '120px';
        confirmButton.height = '35px';
        confirmButton.color = '#FFFFFF';
        confirmButton.background = 'rgba(0, 255, 0, 0.6)';
        confirmButton.onPointerClickObservable.add(() => {
            this.upgradeForge(tier);
            this.gui.removeControl(dialog);
        });
        buttonContainer.addControl(confirmButton);

        const cancelButton = BABYLON.GUI.Button.CreateSimpleButton('cancelUpgrade', 'CANCEL');
        cancelButton.width = '120px';
        cancelButton.height = '35px';
        cancelButton.color = '#FFFFFF';
        cancelButton.background = 'rgba(255, 0, 0, 0.6)';
        cancelButton.onPointerClickObservable.add(() => {
            this.gui.removeControl(dialog);
        });
        buttonContainer.addControl(cancelButton);
    }

    buyMaterial(material, quantity) {
        if (!this.forge) return;

        const result = this.forge.buyMaterials(material, quantity);
        if (result.success) {
            this.showNotification(`✅ ${result.message}`, '#00FF00');
        } else {
            this.showNotification(`❌ ${result.message}`, '#FF0000');
        }
    }

    sellMaterial(material, quantity) {
        if (!this.forge) return;

        const result = this.forge.sellMaterials(material, quantity);
        if (result.success) {
            this.showNotification(`✅ ${result.message}`, '#00FF00');
        } else {
            this.showNotification(`❌ ${result.message}`, '#FF0000');
        }
    }

    populateRecipes() {
        if (!this.forge || !this.containers.recipeList) return;

        // Clear existing recipes
        this.containers.recipeList.children.forEach(child => {
            this.containers.recipeList.removeControl(child);
        });

        Object.entries(this.forge.recipes).forEach(([id, recipe]) => {
            // Apply filter
            if (this.currentFilter !== 'all') {
                const canCraft = this.canCraftRecipe(id);
                if (this.currentFilter === 'available' && !canCraft) return;
                if (this.currentFilter === 'locked' && canCraft) return;
            }

            const recipeButton = BABYLON.GUI.Button.CreateSimpleButton(`recipe_${id}`, recipe.name);
            recipeButton.width = 1;
            recipeButton.height = '35px';
            recipeButton.color = '#FFFFFF';
            recipeButton.thickness = 1;
            recipeButton.textBlock.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;

            // Style based on availability
            const canCraft = this.canCraftRecipe(id);
            if (canCraft) {
                recipeButton.background = 'rgba(0, 255, 0, 0.3)';
                recipeButton.textBlock.text += ' ✅';
            } else {
                recipeButton.background = 'rgba(255, 0, 0, 0.2)';
                recipeButton.textBlock.text += ' ❌';
            }

            recipeButton.onPointerClickObservable.add(() => this.selectRecipe(id));
            this.containers.recipeList.addControl(recipeButton);
            this.buttons[`recipe_${id}`] = recipeButton;
        });
    }

    canCraftRecipe(recipeId) {
        if (!this.forge || !this.forge.recipes[recipeId]) return false;

        const recipe = this.forge.recipes[recipeId];
        const materials = this.forge.materials;

        // Check if all required materials are available
        for (const [material, required] of Object.entries(recipe.materials)) {
            if (!materials[material] || materials[material] < required) {
                return false;
            }
        }

        return true;
    }

    updateRecipeDetails() {
        if (!this.selectedRecipe || !this.forge.recipes[this.selectedRecipe]) {
            this.textBlocks.recipeDetails.text = 'Select a recipe to see details';
            return;
        }

        const recipe = this.forge.recipes[this.selectedRecipe];
        const materials = this.forge.materials;
        const canCraft = this.canCraftRecipe(this.selectedRecipe);

        let detailsText = `${recipe.name}\n`;
        detailsText += `Description: ${recipe.description || 'No description'}\n\n`;
        detailsText += `Ingredients:\n`;

        for (const [material, required] of Object.entries(recipe.materials)) {
            const available = materials[material] || 0;
            const status = available >= required ? '✅' : '❌';
            detailsText += `${material}: ${available}/${required} ${status}\n`;
        }

        detailsText += `\nCan craft: ${canCraft ? 'YES ✅' : 'NO ❌'}`;
        if (recipe.craftingTime) {
            detailsText += `\nCrafting time: ${recipe.craftingTime}ms`;
        }

        this.textBlocks.recipeDetails.text = detailsText;
    }

    selectRecipe(recipeId) {
        this.selectedRecipe = recipeId;
        this.updateRecipeDetails();

        // Update button styles
        Object.keys(this.buttons).forEach(key => {
            if (key.startsWith('recipe_')) {
                const button = this.buttons[key];
                const isSelected = key === `recipe_${recipeId}`;
                const canCraft = this.canCraftRecipe(key.replace('recipe_', ''));

                if (isSelected) {
                    button.background = 'rgba(255, 215, 0, 0.8)';
                    button.thickness = 3;
                } else if (canCraft) {
                    button.background = 'rgba(0, 255, 0, 0.3)';
                    button.thickness = 1;
                } else {
                    button.background = 'rgba(255, 0, 0, 0.2)';
                    button.thickness = 1;
                }
            }
        });
    }

    craftItem() {
        if (!this.forge || !this.selectedRecipe || this.craftingInProgress) return;

        const quantity = this.craftQuantity;
        if (quantity <= 1) {
            this.craftSingleItem();
            return;
        }

        this.craftMultipleItems(quantity);
    }

    craftSingleItem() {
        if (!this.forge || !this.selectedRecipe || this.craftingInProgress) return;

        this.craftingInProgress = true;
        this.buttons.craftButton.isEnabled = false;
        this.buttons.craftButton.textBlock.text = 'CRAFTING...';

        const result = this.forge.craftItem(this.selectedRecipe);

        setTimeout(() => {
            this.craftingInProgress = false;
            this.buttons.craftButton.isEnabled = true;
            this.buttons.craftButton.textBlock.text = '🔧 CRAFT';

            if (result.success) {
                this.showNotification(`✅ ${result.message}`, '#00FF00');
                this.updateRecipeDetails(); // Refresh ingredient availability
                this.populateRecipes(); // Refresh recipe list
            } else {
                this.showNotification(`❌ ${result.message}`, '#FF0000');
            }
        }, 2000); // 2 second crafting time
    }

    craftMultipleItems(quantity) {
        if (!this.forge || !this.selectedRecipe || this.craftingInProgress) return;

        this.craftingInProgress = true;
        this.buttons.craftButton.isEnabled = false;
        this.buttons.craftButton.textBlock.text = 'CRAFTING...';

        let completed = 0;
        let successCount = 0;

        const craftNext = () => {
            if (completed >= quantity) {
                this.craftingInProgress = false;
                this.buttons.craftButton.isEnabled = true;
                this.buttons.craftButton.textBlock.text = '🔧 CRAFT';

                this.showNotification(`✅ Batch crafting complete: ${successCount}/${quantity} successful`, '#00FF00');
                this.updateRecipeDetails();
                this.populateRecipes();
                return;
            }

            const result = this.forge.craftItem(this.selectedRecipe);
            completed++;

            if (result.success) {
                successCount++;
            }

            setTimeout(craftNext, 2000);
        };

        craftNext();
    }

    adjustCraftQuantity(delta) {
        this.craftQuantity = Math.max(1, Math.min(20, this.craftQuantity + delta));
        this.textBlocks.craftQuantity.text = this.craftQuantity.toString();
    }

    setRecipeFilter(filter) {
        this.currentFilter = filter;

        // Update filter button styles
        Object.keys(this.buttons).forEach(key => {
            if (key.startsWith('filter_')) {
                const button = this.buttons[key];
                if (key === `filter_${filter}`) {
                    button.background = 'rgba(255, 215, 0, 0.6)';
                    button.thickness = 2;
                } else {
                    button.background = 'rgba(255, 215, 0, 0.3)';
                    button.thickness = 1;
                }
            }
        });

        this.populateRecipes();
    }

    addToCraftingQueue() {
        if (!this.selectedRecipe) {
            this.showNotification('❌ Please select a recipe first', '#FF0000');
            return;
        }

        const queueItem = {
            recipeId: this.selectedRecipe,
            quantity: this.craftQuantity,
            timestamp: Date.now()
        };

        this.craftingQueue.push(queueItem);
        this.showNotification(`📋 Added to queue: ${this.craftQuantity}x ${this.forge.recipes[this.selectedRecipe].name}`, '#00FF00');

        // Auto-start queue processing if not already running
        this.processCraftingQueue();
    }

    processCraftingQueue() {
        if (this.craftingInProgress || this.craftingQueue.length === 0) return;

        const nextItem = this.craftingQueue.shift();
        this.selectedRecipe = nextItem.recipeId;
        this.craftQuantity = nextItem.quantity;

        this.craftItem();
    }

    performTrade(action) {
        switch (action) {
            case 'buy_materials':
                this.showNotification('🛒 Opening material purchase interface...', '#FFD700');
                break;
            case 'sell_tokens':
                this.showNotification('💰 Opening token selling interface...', '#FFD700');
                break;
            case 'exchange':
                this.showNotification('🔄 Opening exchange interface...', '#FFD700');
                break;
        }
    }

    showNotification(message, color) {
        // Create notification overlay
        const notification = new BABYLON.GUI.TextBlock('notification', message);
        notification.width = '400px';
        notification.height = '50px';
        notification.color = color;
        notification.background = 'rgba(0, 0, 0, 0.8)';
        notification.fontSize = 14;
        notification.thickness = 2;
        notification.cornerRadius = 5;
        notification.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
        notification.top = '-100px';

        this.gui.addControl(notification);

        // Animate in
        notification.top = '-50px';

        // Remove after 3 seconds
        setTimeout(() => {
            this.gui.removeControl(notification);
        }, 3000);
    }

    updateForgeDisplay() {
        if (!this.forge) return;

        const currentTier = this.forge.forgeTiers[this.forge.currentTier];
        this.textBlocks.tierText.text = `Current Forge: ${currentTier.name} (Level ${currentTier.level})`;
        this.textBlocks.efficiencyText.text = `Efficiency: ${currentTier.efficiency}x | Cooldown: ${currentTier.cooldown}ms`;
        this.textBlocks.maxQualityText.text = `Max Quality: ${this.forge.qualityLevels[currentTier.maxQuality].name}`;

        const stats = this.forge.getStats();
        this.textBlocks.forgeStatsText.text = `Total Minted: ${stats.totalMinted} | Success Rate: ${stats.successRate}% | Achievements: ${stats.achievements.length}`;
    }

    updateMaterialsDisplay() {
        if (!this.forge) return;

        Object.entries(this.forge.materials).forEach(([material, count]) => {
            if (this.textBlocks[`${material}Count`]) {
                this.textBlocks[`${material}Count`].text = count.toString();
            }

            // Update price display
            if (this.textBlocks[`${material}Price`]) {
                const prices = this.forge.getMarketPrices();
                if (prices[material]) {
                    this.textBlocks[`${material}Price`].text = `${prices[material].buy}/${prices[material].sell}`;
                }
            }
        });
    }

    adjustQuantity(material, delta) {
        if (!this.textBlocks[`${material}Quantity`]) return;

        let currentQuantity = parseInt(this.textBlocks[`${material}Quantity`].text);
        currentQuantity = Math.max(1, Math.min(100, currentQuantity + delta));
        this.textBlocks[`${material}Quantity`].text = currentQuantity.toString();
    }

    updateMarketDisplay() {
        if (!this.forge) return;

        const prices = this.forge.getMarketPrices();
        let pricesText = '';
        Object.entries(prices).forEach(([item, price]) => {
            pricesText += `${item}: ${price.buy}/${price.sell}\n`;
        });
        this.textBlocks.pricesText.text = pricesText;
    }

    updateStatisticsDisplay() {
        if (!this.forge) return;

        const stats = this.forge.getStats();
        let statsText = `Total Minted: ${stats.totalMinted}\n`;
        statsText += `Success Count: ${stats.successCount}\n`;
        statsText += `Failure Count: ${stats.failureCount}\n`;
        statsText += `Success Rate: ${stats.successRate}%\n`;
        statsText += `Current Tier: ${stats.currentTier} (Level ${stats.tierLevel})\n`;
        statsText += `Efficiency: ${stats.efficiency}\n`;
        statsText += `Max Quality: ${this.forge.qualityLevels[this.forge.forgeTiers[this.forge.currentTier].maxQuality].name}`;

        this.textBlocks.statsText.text = statsText;

        // Update achievements
        if (stats.achievements.length > 0) {
            this.textBlocks.achievementsText.text = stats.achievements.join('\n');
        }
    }

    update() {
        // Update all displays
        this.updateForgeDisplay();
        this.updateMaterialsDisplay();
        this.updateMarketDisplay();
        this.updateStatisticsDisplay();
        this.updateTokenDisplay();

        // Update button states
        this.updateButtonStates();
    }

    updateButtonStates() {
        if (!this.forge) return;

        // Update upgrade button availability
        Object.keys(this.forge.forgeTiers).forEach(tier => {
            const button = this.buttons[`upgrade_${tier}`];
            if (button) {
                const tierData = this.forge.forgeTiers[tier];
                const canUpgrade = tierData.level < tierData.maxLevel &&
                    (!tierData.requires || Object.entries(tierData.requires).every(([reqTier, reqLevel]) =>
                        this.forge.forgeTiers[reqTier].level >= reqLevel
                    ));
                button.isEnabled = canUpgrade;
                button.alpha = canUpgrade ? 1.0 : 0.5;
            }
        });

        // Update minting button
        if (this.buttons.mintButton) {
            this.buttons.mintButton.isEnabled = !this.mintingInProgress;
        }

        // Update crafting button
        if (this.buttons.craftButton) {
            this.buttons.craftButton.isEnabled = !this.craftingInProgress && !!this.selectedRecipe;
        }
    }

    // Event handlers
    onMintingComplete(data) {
        this.showNotification(`🪙 Minting complete: ${data.tokenType} (${data.quality})`, '#00FF00');
    }

    onCraftingComplete(data) {
        this.showNotification(`🔧 Crafting complete: ${data.item}`, '#00FF00');
    }

    onUpgradeComplete(data) {
        this.showNotification(`⬆️ Forge upgraded: ${data.tier}`, '#FFD700');
    }

    // Cleanup method
    dispose() {
        if (this.gui) {
            this.gui.dispose();
        }
    }
}

export default ForgeEngineGUI;