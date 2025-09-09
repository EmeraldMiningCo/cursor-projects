class CraftUI {
    constructor(scene, craftingSystem, inventory, characterData) {
        this.scene = scene;
        this.crafting = craftingSystem;
        this.inventory = inventory;
        this.characterData = characterData;
        this.playerSkills = craftingSystem ? craftingSystem.playerSkills : null;

        this.gui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('craftUI', true, scene);

        // UI State
        this.currentCategory = 'hardware';
        this.selectedRecipe = null;
        this.isVisible = false;

        // UI Elements
        this.elements = {
            mainPanel: null,
            categoryTabs: {},
            recipeList: null,
            recipeDetails: null,
            craftingQueue: null,
            materialRequirements: null,
            craftButton: null
        };

        this.createGUI();
    }

    createGUI() {
        this.createMainPanel();
        this.createCategoryTabs();
        this.createRecipeList();
        this.createRecipeDetails();
        this.createCraftingQueue();
        this.createCraftButton();

        this.setVisible(false);
    }

    createMainPanel() {
        // Main crafting panel background
        const panel = new BABYLON.GUI.Rectangle('craftingPanel');
        panel.width = '90%';
        panel.height = '80%';
        panel.color = 'rgba(20, 20, 30, 0.95)';
        panel.thickness = 2;
        panel.cornerRadius = 10;
        this.gui.addControl(panel);
        this.elements.mainPanel = panel;

        // Panel title
        const title = new BABYLON.GUI.TextBlock('craftingTitle', 'CRAFTING STATION');
        title.color = '#00ffff';
        title.fontSize = '24px';
        title.top = '-35%';
        title.fontFamily = 'Courier New';
        panel.addControl(title);
    }

    createCategoryTabs() {
        const categories = ['hardware', 'synth', 'blockchain', 'crypto'];
        const tabContainer = new BABYLON.GUI.Rectangle('tabContainer');
        tabContainer.width = '95%';
        tabContainer.height = '60px';
        tabContainer.top = '-30%';
        tabContainer.color = 'rgba(0, 0, 0, 0.5)';
        tabContainer.thickness = 1;
        this.elements.mainPanel.addControl(tabContainer);

        const tabWidth = 1 / categories.length;
        categories.forEach((category, index) => {
            const tab = new BABYLON.GUI.Button.CreateSimpleButton(`tab_${category}`,
                this.crafting ? this.crafting.categories[category] : category.toUpperCase());
            tab.width = `${tabWidth * 100}%`;
            tab.height = '100%';
            tab.left = `${(index * tabWidth - 0.5 + tabWidth/2) * 100}%`;
            tab.color = category === this.currentCategory ? '#00ffff' : '#666666';
            tab.background = 'rgba(50, 50, 60, 0.8)';
            tab.thickness = 2;
            tab.fontSize = '14px';
            tab.fontFamily = 'Courier New';

            tab.onPointerClickObservable.add(() => {
                this.switchCategory(category);
            });

            tabContainer.addControl(tab);
            this.elements.categoryTabs[category] = tab;
        });
    }

    createRecipeList() {
        const listContainer = new BABYLON.GUI.Rectangle('recipeListContainer');
        listContainer.width = '45%';
        listContainer.height = '60%';
        listContainer.left = '-25%';
        listContainer.top = '5%';
        listContainer.color = 'rgba(0, 0, 0, 0.5)';
        listContainer.thickness = 1;
        this.elements.mainPanel.addControl(listContainer);

        const listTitle = new BABYLON.GUI.TextBlock('recipeListTitle', 'AVAILABLE RECIPES');
        listTitle.color = '#ffffff';
        listTitle.fontSize = '16px';
        listTitle.top = '-45%';
        listTitle.fontFamily = 'Courier New';
        listContainer.addControl(listTitle);

        // Scrollable area for recipes
        const scrollViewer = new BABYLON.GUI.ScrollViewer('recipeScrollViewer');
        scrollViewer.width = '95%';
        scrollViewer.height = '85%';
        scrollViewer.top = '5%';
        scrollViewer.color = 'transparent';
        scrollViewer.thickness = 0;
        listContainer.addControl(scrollViewer);

        this.elements.recipeList = {
            container: listContainer,
            scrollViewer: scrollViewer,
            items: []
        };
    }

    createRecipeDetails() {
        const detailsContainer = new BABYLON.GUI.Rectangle('recipeDetailsContainer');
        detailsContainer.width = '45%';
        detailsContainer.height = '60%';
        detailsContainer.left = '25%';
        detailsContainer.top = '5%';
        detailsContainer.color = 'rgba(0, 0, 0, 0.5)';
        detailsContainer.thickness = 1;
        this.elements.mainPanel.addControl(detailsContainer);

        const detailsTitle = new BABYLON.GUI.TextBlock('recipeDetailsTitle', 'RECIPE DETAILS');
        detailsTitle.color = '#ffffff';
        detailsTitle.fontSize = '16px';
        detailsTitle.top = '-45%';
        detailsTitle.fontFamily = 'Courier New';
        detailsContainer.addControl(detailsTitle);

        this.elements.recipeDetails = {
            container: detailsContainer,
            title: detailsTitle,
            content: null
        };
    }

    createCraftingQueue() {
        const queueContainer = new BABYLON.GUI.Rectangle('queueContainer');
        queueContainer.width = '95%';
        queueContainer.height = '15%';
        queueContainer.top = '40%';
        queueContainer.color = 'rgba(0, 0, 0, 0.5)';
        queueContainer.thickness = 1;
        this.elements.mainPanel.addControl(queueContainer);

        const queueTitle = new BABYLON.GUI.TextBlock('queueTitle', 'CRAFTING QUEUE');
        queueTitle.color = '#ffffff';
        queueTitle.fontSize = '16px';
        queueTitle.top = '-40%';
        queueTitle.fontFamily = 'Courier New';
        queueContainer.addControl(queueTitle);

        this.elements.craftingQueue = {
            container: queueContainer,
            title: queueTitle,
            items: []
        };
    }

    createCraftButton() {
        const craftButton = new BABYLON.GUI.Button.CreateSimpleButton('craftButton', 'CRAFT ITEM');
        craftButton.width = '200px';
        craftButton.height = '40px';
        craftButton.top = '45%';
        craftButton.color = '#00ff00';
        craftButton.background = 'rgba(0, 100, 0, 0.8)';
        craftButton.thickness = 2;
        craftButton.fontSize = '16px';
        craftButton.fontFamily = 'Courier New';

        craftButton.onPointerClickObservable.add(() => {
            this.craftSelectedRecipe();
        });

        this.elements.mainPanel.addControl(craftButton);
        this.elements.craftButton = craftButton;
    }

    switchCategory(category) {
        // Update tab colors
        Object.keys(this.elements.categoryTabs).forEach(cat => {
            this.elements.categoryTabs[cat].color = cat === category ? '#00ffff' : '#666666';
        });

        this.currentCategory = category;
        this.selectedRecipe = null;
        this.updateRecipeList();
        this.updateRecipeDetails();
    }

    updateRecipeList() {
        if (!this.crafting || !this.crafting.recipes) return;

        // Clear existing recipe items
        this.elements.recipeList.items.forEach(item => {
            this.elements.recipeList.scrollViewer.removeControl(item);
        });
        this.elements.recipeList.items = [];

        const recipes = this.crafting.recipes[this.currentCategory] || [];
        let yOffset = -40;

        recipes.forEach((recipe, index) => {
            const recipeButton = new BABYLON.GUI.Button.CreateSimpleButton(`recipe_${recipe.id}`, recipe.name);
            recipeButton.width = '90%';
            recipeButton.height = '40px';
            recipeButton.top = `${yOffset}%`;
            recipeButton.color = '#ffffff';
            recipeButton.background = 'rgba(60, 60, 70, 0.8)';
            recipeButton.thickness = 1;
            recipeButton.fontSize = '14px';
            recipeButton.fontFamily = 'Courier New';
            recipeButton.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            recipeButton.paddingLeft = '10px';

            // Check if player can craft this recipe
            const canCraft = this.canCraftRecipe(recipe);
            recipeButton.color = canCraft ? '#ffffff' : '#666666';

            recipeButton.onPointerClickObservable.add(() => {
                this.selectRecipe(recipe);
            });

            this.elements.recipeList.scrollViewer.addControl(recipeButton);
            this.elements.recipeList.items.push(recipeButton);

            yOffset += 8;
        });
    }

    selectRecipe(recipe) {
        this.selectedRecipe = recipe;
        this.updateRecipeDetails();
    }

    updateRecipeDetails() {
        if (!this.selectedRecipe) {
            // Clear details
            if (this.elements.recipeDetails.content) {
                this.elements.recipeDetails.container.removeControl(this.elements.recipeDetails.content);
                this.elements.recipeDetails.content = null;
            }
            return;
        }

        const recipe = this.selectedRecipe;

        // Clear existing content
        if (this.elements.recipeDetails.content) {
            this.elements.recipeDetails.container.removeControl(this.elements.recipeDetails.content);
        }

        const detailsPanel = new BABYLON.GUI.Rectangle('detailsPanel');
        detailsPanel.width = '95%';
        detailsPanel.height = '90%';
        detailsPanel.top = '5%';
        detailsPanel.color = 'transparent';
        detailsPanel.thickness = 0;
        this.elements.recipeDetails.container.addControl(detailsPanel);

        // Recipe name
        const nameText = new BABYLON.GUI.TextBlock('recipeName', recipe.name);
        nameText.color = '#00ffff';
        nameText.fontSize = '18px';
        nameText.top = '-40%';
        nameText.fontFamily = 'Courier New';
        detailsPanel.addControl(nameText);

        // Recipe description
        const descText = new BABYLON.GUI.TextBlock('recipeDesc', recipe.description);
        descText.color = '#cccccc';
        descText.fontSize = '12px';
        descText.top = '-25%';
        descText.textWrapping = true;
        descText.fontFamily = 'Courier New';
        detailsPanel.addControl(descText);

        // Skill requirement
        const skillLevel = this.playerSkills ? this.playerSkills.getSkillLevel(recipe.skill) : 1;
        const skillText = new BABYLON.GUI.TextBlock('skillReq',
            `Skill: ${recipe.skill} (Level ${skillLevel}/${recipe.levelRequired})`);
        skillText.color = skillLevel >= recipe.levelRequired ? '#00ff00' : '#ff6666';
        skillText.fontSize = '14px';
        skillText.top = '-5%';
        skillText.fontFamily = 'Courier New';
        detailsPanel.addControl(skillText);

        // Crafting time
        const timeText = new BABYLON.GUI.TextBlock('craftTime',
            `Crafting Time: ${Math.floor(recipe.craftingTime / 1000)}s`);
        timeText.color = '#ffffff';
        timeText.fontSize = '14px';
        timeText.top = '10%';
        timeText.fontFamily = 'Courier New';
        detailsPanel.addControl(timeText);

        // XP reward
        const xpText = new BABYLON.GUI.TextBlock('xpReward', `XP Reward: ${recipe.xpReward}`);
        xpText.color = '#ffff00';
        xpText.fontSize = '14px';
        xpText.top = '25%';
        xpText.fontFamily = 'Courier New';
        detailsPanel.addControl(xpText);

        this.elements.recipeDetails.content = detailsPanel;
        this.updateMaterialRequirements();
    }

    updateMaterialRequirements() {
        if (!this.selectedRecipe) return;

        // Clear existing material requirements
        if (this.elements.materialRequirements && this.elements.materialRequirements.container) {
            this.elements.recipeDetails.container.removeControl(this.elements.materialRequirements.container);
        }

        const materialsPanel = new BABYLON.GUI.Rectangle('materialsPanel');
        materialsPanel.width = '95%';
        materialsPanel.height = '30%';
        materialsPanel.top = '40%';
        materialsPanel.color = 'rgba(0, 0, 0, 0.3)';
        materialsPanel.thickness = 1;
        this.elements.recipeDetails.container.addControl(materialsPanel);

        const materialsTitle = new BABYLON.GUI.TextBlock('materialsTitle', 'REQUIRED MATERIALS');
        materialsTitle.color = '#ffffff';
        materialsTitle.fontSize = '14px';
        materialsTitle.top = '-40%';
        materialsTitle.fontFamily = 'Courier New';
        materialsPanel.addControl(materialsTitle);

        let yOffset = -20;
        this.selectedRecipe.materials.forEach(material => {
            const itemInInventory = this.inventory ? this.inventory.findItemById(material.item) : null;
            const hasEnough = itemInInventory && itemInInventory.quantity >= material.quantity;

            const materialText = new BABYLON.GUI.TextBlock(`material_${material.item}`,
                `${material.item}: ${itemInInventory ? itemInInventory.quantity : 0}/${material.quantity}`);
            materialText.color = hasEnough ? '#00ff00' : '#ff6666';
            materialText.fontSize = '12px';
            materialText.top = `${yOffset}%`;
            materialText.fontFamily = 'Courier New';
            materialsPanel.addControl(materialText);

            yOffset += 15;
        });

        this.elements.materialRequirements = {
            container: materialsPanel,
            items: []
        };
    }

    canCraftRecipe(recipe) {
        if (!recipe) return false;

        // Check skill level
        if (this.playerSkills && this.playerSkills.getSkillLevel(recipe.skill) < recipe.levelRequired) {
            return false;
        }

        // Check materials
        if (!this.inventory) return false;
        return recipe.materials.every(material => {
            const itemInInventory = this.inventory.findItemById(material.item);
            return itemInInventory && itemInInventory.quantity >= material.quantity;
        });
    }

    craftSelectedRecipe() {
        if (!this.selectedRecipe || !this.canCraftRecipe(this.selectedRecipe)) return;

        // Add to crafting queue
        if (this.crafting && this.crafting.addToQueue(this.selectedRecipe.id)) {
            // Remove materials from inventory
            this.selectedRecipe.materials.forEach(material => {
                if (this.inventory) {
                    this.inventory.removeItem(material.item, material.quantity);
                }
            });

            this.updateRecipeDetails();
            this.updateCraftingQueue();
            console.log(`Started crafting: ${this.selectedRecipe.name}`);
        } else {
            console.log('Crafting queue is full!');
        }
    }

    updateCraftingQueue() {
        if (!this.crafting) return;

        // Clear existing queue items
        this.elements.craftingQueue.items.forEach(item => {
            this.elements.craftingQueue.container.removeControl(item);
        });
        this.elements.craftingQueue.items = [];

        const queue = this.crafting.craftingQueue || [];
        if (queue.length === 0) {
            const emptyText = new BABYLON.GUI.TextBlock('emptyQueue', 'No items in crafting queue');
            emptyText.color = '#666666';
            emptyText.fontSize = '14px';
            emptyText.fontFamily = 'Courier New';
            this.elements.craftingQueue.container.addControl(emptyText);
            this.elements.craftingQueue.items.push(emptyText);
            return;
        }

        let xOffset = -45;
        queue.forEach((queuedItem, index) => {
            const recipe = this.findRecipeById(queuedItem.recipeId);
            if (!recipe) return;

            const queueItem = new BABYLON.GUI.Rectangle(`queueItem_${index}`);
            queueItem.width = '150px';
            queueItem.height = '80%';
            queueItem.left = `${xOffset}%`;
            queueItem.color = 'rgba(60, 60, 70, 0.8)';
            queueItem.thickness = 1;
            this.elements.craftingQueue.container.addControl(queueItem);

            // Recipe name
            const nameText = new BABYLON.GUI.TextBlock(`queueName_${index}`, recipe.name);
            nameText.color = '#ffffff';
            nameText.fontSize = '12px';
            nameText.top = '-25%';
            nameText.fontFamily = 'Courier New';
            queueItem.addControl(nameText);

            // Progress bar background
            const progressBg = new BABYLON.GUI.Rectangle(`progressBg_${index}`);
            progressBg.width = '90%';
            progressBg.height = '20px';
            progressBg.top = '10%';
            progressBg.color = '#333333';
            progressBg.thickness = 1;
            queueItem.addControl(progressBg);

            // Progress bar fill
            const progressPercent = (queuedItem.elapsedTime / queuedItem.craftingTime) * 100;
            const progressBar = new BABYLON.GUI.Rectangle(`progressBar_${index}`);
            progressBar.width = `${Math.min(progressPercent, 100)}%`;
            progressBar.height = '100%';
            progressBar.color = '#00ffff';
            progressBar.thickness = 0;
            progressBg.addControl(progressBar);

            // Time remaining
            const timeRemaining = Math.max(0, Math.floor((queuedItem.craftingTime - queuedItem.elapsedTime) / 1000));
            const timeText = new BABYLON.GUI.TextBlock(`timeText_${index}`, `${timeRemaining}s`);
            timeText.color = '#ffffff';
            timeText.fontSize = '10px';
            timeText.top = '35%';
            timeText.fontFamily = 'Courier New';
            queueItem.addControl(timeText);

            this.elements.craftingQueue.items.push(queueItem);
            xOffset += 20;
        });
    }

    findRecipeById(recipeId) {
        if (!this.crafting || !this.crafting.recipes) return null;

        for (const category in this.crafting.recipes) {
            const recipe = this.crafting.recipes[category].find(r => r.id === recipeId);
            if (recipe) return recipe;
        }
        return null;
    }

    update() {
        if (!this.isVisible) return;

        this.updateRecipeList();
        this.updateRecipeDetails();
        this.updateCraftingQueue();

        // Update craft button state
        if (this.elements.craftButton && this.selectedRecipe) {
            const canCraft = this.canCraftRecipe(this.selectedRecipe);
            this.elements.craftButton.color = canCraft ? '#00ff00' : '#666666';
            this.elements.craftButton.background = canCraft ? 'rgba(0, 100, 0, 0.8)' : 'rgba(100, 100, 100, 0.8)';
        }
    }

    setVisible(visible) {
        this.isVisible = visible;
        if (this.elements.mainPanel) {
            this.elements.mainPanel.isVisible = visible;
        }

        if (visible) {
            this.updateRecipeList();
            this.updateCraftingQueue();
        }
    }

    toggleVisibility() {
        this.setVisible(!this.isVisible);
    }
}

export default CraftUI;