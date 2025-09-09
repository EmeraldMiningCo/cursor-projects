class InventoryGUI {
    constructor(scene, inventory) {
        this.scene = scene;
        this.inventory = inventory;
        this.gui = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI('inventoryGUI', true, scene);

        // GUI state
        this.isVisible = false;
        this.selectedItem = null;
        this.currentCategory = 'all';

        // Create basic GUI
        this.createMainPanel();
        this.createStatsDisplay();
        this.createCategoryTabs();
        this.createItemGrid();
        this.createActionButtons();

        // Setup keyboard shortcuts
        this.setupKeyboardShortcuts();

        // Hide initially
        this.hide();
    }

    createMainPanel() {
        // Main inventory panel
        this.mainPanel = new BABYLON.GUI.Rectangle();
        this.mainPanel.width = 0.8;
        this.mainPanel.height = 0.95;
        this.mainPanel.background = "rgba(10, 10, 10, 0.95)";
        this.mainPanel.borderColor = "#00ff88";
        this.mainPanel.borderThickness = 2;
        this.mainPanel.cornerRadius = 10;
        this.mainPanel.thickness = 0;
        this.gui.addControl(this.mainPanel);

        // Center the panel
        this.mainPanel.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
        this.mainPanel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;

        // Title
        const title = new BABYLON.GUI.TextBlock();
        title.text = "INVENTORY";
        title.color = "#00ff88";
        title.fontSize = 24;
        title.fontFamily = "Courier New";
        title.fontWeight = "bold";
        title.top = "-40%";
        title.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
        this.mainPanel.addControl(title);

        // Close button
        const closeButton = BABYLON.GUI.Button.CreateSimpleButton("closeBtn", "X");
        closeButton.width = "40px";
        closeButton.height = "40px";
        closeButton.color = "#00ff88";
        closeButton.background = "rgba(255, 0, 0, 0.2)";
        closeButton.borderColor = "#ff4444";
        closeButton.borderThickness = 1;
        closeButton.fontSize = 18;
        closeButton.fontFamily = "Courier New";
        closeButton.left = "45%";
        closeButton.top = "-40%";
        closeButton.onPointerClickObservable.add(() => this.hide());
        this.mainPanel.addControl(closeButton);
    }

    createStatsDisplay() {
        const summary = this.inventory.getDetailedInventorySummary();

        // Capacity stat
        const capacityText = new BABYLON.GUI.TextBlock();
        capacityText.text = `Slots: ${summary.usedCapacity}/${summary.maxCapacity}`;
        capacityText.color = summary.isFull ? "#ff4444" : "#00ff88";
        capacityText.fontSize = 14;
        capacityText.fontFamily = "Courier New";
        capacityText.left = "-35%";
        capacityText.top = "-35%";
        capacityText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        this.mainPanel.addControl(capacityText);

        // Weight stat
        const weightText = new BABYLON.GUI.TextBlock();
        weightText.text = `Weight: ${summary.weight.current.toFixed(1)}/${summary.weight.max}`;
        weightText.color = summary.weight.isFull ? "#ff4444" : "#00ff88";
        weightText.fontSize = 14;
        weightText.fontFamily = "Courier New";
        weightText.left = "-35%";
        weightText.top = "-25%";
        weightText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        this.mainPanel.addControl(weightText);

        // Value stat
        const valueText = new BABYLON.GUI.TextBlock();
        valueText.text = `Value: ${summary.value.total.toLocaleString()}`;
        valueText.color = "#ffff88";
        valueText.fontSize = 14;
        valueText.fontFamily = "Courier New";
        valueText.left = "15%";
        valueText.top = "-35%";
        valueText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        this.mainPanel.addControl(valueText);

        // Durability stat
        const durabilityText = new BABYLON.GUI.TextBlock();
        durabilityText.text = `Damaged: ${summary.durability.damaged}`;
        durabilityText.color = summary.durability.damaged > 0 ? "#ffaa44" : "#00ff88";
        durabilityText.fontSize = 14;
        durabilityText.fontFamily = "Courier New";
        durabilityText.left = "15%";
        durabilityText.top = "-25%";
        durabilityText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        this.mainPanel.addControl(durabilityText);
    }

    createCategoryTabs() {
        // Category tabs panel
        const tabsPanel = new BABYLON.GUI.Rectangle();
        tabsPanel.width = 0.9;
        tabsPanel.height = "40px";
        tabsPanel.background = "rgba(0, 255, 136, 0.05)";
        tabsPanel.borderColor = "#00ff88";
        tabsPanel.borderThickness = 1;
        tabsPanel.thickness = 0;
        tabsPanel.top = "-15%";
        tabsPanel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
        this.mainPanel.addControl(tabsPanel);

        // Create tabs
        const categories = [
            { id: 'all', label: 'ALL' },
            { id: 'materials', label: 'MATERIALS' },
            { id: 'components', label: 'COMPONENTS' },
            { id: 'equipment', label: 'EQUIPMENT' }
        ];

        const tabWidth = 0.22;
        this.categoryButtons = [];

        categories.forEach((category, index) => {
            const tabButton = BABYLON.GUI.Button.CreateSimpleButton(`tab_${category.id}`, category.label);
            tabButton.width = `${tabWidth * 100}%`;
            tabButton.height = "35px";
            tabButton.color = "#00ff88";
            tabButton.background = this.currentCategory === category.id ? "rgba(0, 255, 136, 0.2)" : "rgba(0, 255, 136, 0.1)";
            tabButton.borderColor = this.currentCategory === category.id ? "#00ff88" : "rgba(0, 255, 136, 0.3)";
            tabButton.borderThickness = this.currentCategory === category.id ? 2 : 1;
            tabButton.fontSize = 12;
            tabButton.fontFamily = "Courier New";
            tabButton.left = `${(index - 1.5) * (tabWidth * 100 + 5)}%`;
            tabButton.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
            tabButton.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;

            tabButton.onPointerClickObservable.add(() => {
                this.setCategory(category.id);
            });

            this.categoryButtons.push(tabButton);
            tabsPanel.addControl(tabButton);
        });
    }

    createItemGrid() {
        // Simple grid container
        this.gridContainer = new BABYLON.GUI.Rectangle();
        this.gridContainer.width = 0.9;
        this.gridContainer.height = "240px";
        this.gridContainer.background = "rgba(0, 0, 0, 0.3)";
        this.gridContainer.borderColor = "#00ff88";
        this.gridContainer.borderThickness = 1;
        this.gridContainer.thickness = 0;
        this.gridContainer.top = "18%";
        this.gridContainer.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
        this.mainPanel.addControl(this.gridContainer);

        this.updateItemGrid();
    }

    createActionButtons() {
        // Action buttons panel
        const actionPanel = new BABYLON.GUI.Rectangle();
        actionPanel.width = 0.9;
        actionPanel.height = "50px";
        actionPanel.background = "rgba(0, 255, 136, 0.05)";
        actionPanel.borderColor = "#00ff88";
        actionPanel.borderThickness = 1;
        actionPanel.thickness = 0;
        actionPanel.top = "42%";
        actionPanel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
        this.mainPanel.addControl(actionPanel);

        // Action buttons
        const actions = [
            { id: 'use', label: 'USE', color: '#00ff88' },
            { id: 'equip', label: 'EQUIP', color: '#8888ff' },
            { id: 'drop', label: 'DROP', color: '#ff4444' },
            { id: 'repair', label: 'REPAIR', color: '#ffff88' }
        ];

        const buttonWidth = 0.22;
        this.actionButtons = [];

        actions.forEach((action, index) => {
            const actionButton = BABYLON.GUI.Button.CreateSimpleButton(`action_${action.id}`, action.label);
            actionButton.width = `${buttonWidth * 100}%`;
            actionButton.height = "35px";
            actionButton.color = action.color;
            actionButton.background = "rgba(0, 255, 136, 0.1)";
            actionButton.borderColor = action.color;
            actionButton.borderThickness = 1;
            actionButton.fontSize = 12;
            actionButton.fontFamily = "Courier New";
            actionButton.left = `${(index - 1.5) * (buttonWidth * 100 + 5)}%`;
            actionButton.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
            actionButton.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
            actionButton.isEnabled = false;

            actionButton.onPointerClickObservable.add(() => {
                this.performAction(action.id);
            });

            this.actionButtons.push(actionButton);
            actionPanel.addControl(actionButton);
        });
    }

    updateItemGrid() {
        // Clear existing items
        if (this.itemSlots) {
            this.itemSlots.forEach(slot => this.gridContainer.removeControl(slot));
        }
        this.itemSlots = [];

        const items = this.getFilteredItems();
        const itemsPerRow = 8;
        const slotSize = 50;
        const spacing = 5;

        items.forEach((item, index) => {
            const row = Math.floor(index / itemsPerRow);
            const col = index % itemsPerRow;

            // Create item slot
            const slot = new BABYLON.GUI.Rectangle();
            slot.width = `${slotSize}px`;
            slot.height = `${slotSize}px`;
            slot.background = "rgba(0, 0, 0, 0.5)";
            slot.borderColor = "rgba(0, 255, 136, 0.3)";
            slot.borderThickness = 1;
            slot.thickness = 0;
            slot.left = `${col * (slotSize + spacing)}px`;
            slot.top = `${row * (slotSize + spacing)}px`;
            slot.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
            slot.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;

            // Item icon
            const icon = new BABYLON.GUI.TextBlock();
            icon.text = this.getItemIcon(item.type);
            icon.color = this.getRarityColor(item.rarity);
            icon.fontSize = 24;
            icon.fontFamily = "Courier New";
            icon.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
            icon.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
            slot.addControl(icon);

            // Quantity
            if (item.quantity > 1) {
                const quantity = new BABYLON.GUI.TextBlock();
                quantity.text = item.quantity.toString();
                quantity.color = "#ffffff";
                quantity.fontSize = 10;
                quantity.fontFamily = "Courier New";
                quantity.left = "15px";
                quantity.top = "15px";
                quantity.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
                quantity.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
                slot.addControl(quantity);
            }

            // Click handler
            slot.onPointerClickObservable.add(() => {
                this.selectItem(item);
            });

            // Hover effects and tooltips
            slot.onPointerEnterObservable.add(() => {
                slot.borderColor = "#00ff88";
                slot.borderThickness = 2;
                this.showItemTooltip(item, slot);
            });

            slot.onPointerOutObservable.add(() => {
                if (this.selectedItem?.id !== item.id) {
                    slot.borderColor = "rgba(0, 255, 136, 0.3)";
                    slot.borderThickness = 1;
                }
                this.hideItemTooltip();
            });

            this.gridContainer.addControl(slot);
            this.itemSlots.push(slot);
        });
    }

    showItemTooltip(item, slot) {
        // Create tooltip
        this.tooltip = new BABYLON.GUI.Rectangle();
        this.tooltip.width = "250px";
        this.tooltip.height = "auto";
        this.tooltip.background = "rgba(0, 0, 0, 0.9)";
        this.tooltip.borderColor = this.getRarityColor(item.rarity);
        this.tooltip.borderThickness = 2;
        this.tooltip.thickness = 0;
        this.tooltip.cornerRadius = 5;
        this.tooltip.zIndex = 1000;

        // Position tooltip near the slot
        this.tooltip.left = "60px";
        this.tooltip.top = "0px";
        this.tooltip.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        this.tooltip.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;

        // Tooltip content
        const tooltipText = new BABYLON.GUI.TextBlock();
        tooltipText.text = this.formatTooltipText(item);
        tooltipText.color = "#ffffff";
        tooltipText.fontSize = 12;
        tooltipText.fontFamily = "Courier New";
        tooltipText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
        tooltipText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
        this.tooltip.addControl(tooltipText);

        this.gui.addControl(this.tooltip);
    }

    hideItemTooltip() {
        if (this.tooltip) {
            this.gui.removeControl(this.tooltip);
            this.tooltip = null;
        }
    }

    formatTooltipText(item) {
        let text = `${item.name}\n`;
        text += `Type: ${item.type}\n`;
        text += `Rarity: ${item.rarity}\n`;
        text += `Quantity: ${item.quantity}\n`;
        text += `Value: ${item.value}\n`;
        text += `Weight: ${item.weight}kg\n`;

        if (item.maxDurability) {
            const durabilityPercent = Math.round((item.currentDurability / item.maxDurability) * 100);
            text += `Durability: ${item.currentDurability}/${item.maxDurability} (${durabilityPercent}%)\n`;
        }

        if (item.level) {
            text += `Level: ${item.level}\n`;
        }

        if (item.enchantment) {
            text += `Enchantment: +${item.enchantment}\n`;
        }

        if (this.inventory.isItemOnCooldown(item.id)) {
            const cooldown = Math.ceil(this.inventory.getItemCooldownRemaining(item.id) / 1000);
            text += `Cooldown: ${cooldown}s\n`;
        }

        text += `\n${item.description}`;

        return text;
    }

    getFilteredItems() {
        let items = [...this.inventory.items];

        // Filter by category
        if (this.currentCategory !== 'all') {
            const categoryMap = {
                'materials': 'material',
                'components': 'component',
                'equipment': 'equipment'
            };
            const typeFilter = categoryMap[this.currentCategory];
            if (typeFilter) {
                items = items.filter(item => item.type === typeFilter);
            }
        }

        return items;
    }

    setCategory(categoryId) {
        this.currentCategory = categoryId;
        this.updateCategoryTabs();
        this.updateItemGrid();
        this.selectedItem = null;
    }

    updateCategoryTabs() {
        this.categoryButtons.forEach(button => {
            const categoryId = button.name.replace('tab_', '');
            const isActive = categoryId === this.currentCategory;
            button.background = isActive ? "rgba(0, 255, 136, 0.2)" : "rgba(0, 255, 136, 0.1)";
            button.borderColor = isActive ? "#00ff88" : "rgba(0, 255, 136, 0.3)";
            button.borderThickness = isActive ? 2 : 1;
        });
    }

    getItemIcon(type) {
        const icons = {
            'material': '⚙',
            'component': '🔧',
            'equipment': '⚔',
            'consumable': '🧪',
            'weapon': '⚔',
            'armor': '🛡',
            'misc': '📦'
        };
        return icons[type] || '📦';
    }

    getRarityColor(rarity) {
        const colors = {
            'common': '#ffffff',
            'uncommon': '#00ff88',
            'rare': '#8888ff',
            'epic': '#ff8844',
            'legendary': '#ffff88'
        };
        return colors[rarity] || '#ffffff';
    }

    selectItem(item) {
        console.log(`Selected item: ${item.name}`);
        // Update selection visual
        this.itemSlots.forEach(slot => {
            slot.borderColor = "rgba(0, 255, 136, 0.3)";
            slot.borderThickness = 1;
        });

        // Find and highlight selected item slot
        const selectedIndex = this.getFilteredItems().indexOf(item);
        if (selectedIndex !== -1 && this.itemSlots[selectedIndex]) {
            this.itemSlots[selectedIndex].borderColor = "#00ff88";
            this.itemSlots[selectedIndex].borderThickness = 2;
        }

        this.selectedItem = item;
        this.updateActionButtons();
    }

    updateActionButtons() {
        if (!this.selectedItem) {
            this.actionButtons.forEach(button => button.isEnabled = false);
            return;
        }

        const item = this.selectedItem;

        // Enable/disable buttons based on item type and state
        const useBtn = this.actionButtons.find(btn => btn.name === "action_use");
        const equipBtn = this.actionButtons.find(btn => btn.name === "action_equip");
        const dropBtn = this.actionButtons.find(btn => btn.name === "action_drop");
        const repairBtn = this.actionButtons.find(btn => btn.name === "action_repair");

        // Use button - enabled for consumables and materials
        if (useBtn) {
            useBtn.isEnabled = ['consumable', 'material'].includes(item.type) && !this.inventory.isItemOnCooldown(item.id);
        }

        // Equip button - enabled for equipment
        if (equipBtn) {
            equipBtn.isEnabled = ['equipment', 'weapon', 'armor'].includes(item.type);
        }

        // Drop button - always enabled
        if (dropBtn) {
            dropBtn.isEnabled = true;
        }

        // Repair button - enabled for damaged items
        if (repairBtn) {
            repairBtn.isEnabled = item.maxDurability && item.currentDurability < item.maxDurability;
        }
    }

    performAction(actionId) {
        if (!this.selectedItem) return;

        const item = this.selectedItem;
        let success = false;

        switch (actionId) {
            case 'use':
                success = this.inventory.useItem(item.id, 'consume');
                if (success) {
                    console.log(`Used ${item.name}`);
                }
                break;
            case 'equip':
                success = this.inventory.useItem(item.id, 'equip');
                if (success) {
                    console.log(`Equipped ${item.name}`);
                }
                break;
            case 'drop':
                success = this.inventory.removeItem(item.id, 1, false);
                if (success) {
                    console.log(`Dropped ${item.name}`);
                }
                break;
            case 'repair':
                success = this.inventory.repairItem(item.id);
                if (success) {
                    console.log(`Repaired ${item.name}`);
                }
                break;
        }

        if (success) {
            this.updateItemGrid();
            this.updateStatsDisplay();
            this.updateActionButtons();
        }
    }

    show() {
        this.mainPanel.isVisible = true;
        this.isVisible = true;
        this.updateItemGrid(); // Refresh when showing
    }

    hide() {
        this.mainPanel.isVisible = false;
        this.isVisible = false;
        this.hideItemTooltip();
    }

    setupKeyboardShortcuts() {
        // Keyboard shortcuts for inventory
        this.scene.onKeyboardObservable.add((kbInfo) => {
            switch (kbInfo.type) {
                case BABYLON.KeyboardEventTypes.KEYDOWN:
                    // Toggle inventory with 'I' key
                    if (kbInfo.event.key === 'i' || kbInfo.event.key === 'I') {
                        this.toggle();
                        kbInfo.event.preventDefault();
                    }
                    // Close inventory with 'Escape' key
                    else if (kbInfo.event.key === 'Escape' && this.isVisible) {
                        this.hide();
                        kbInfo.event.preventDefault();
                    }
                    break;
            }
        });
    }

    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    update() {
        // Update inventory GUI logic here
        if (this.isVisible) {
            this.updateItemGrid();
        }
    }
}

export default InventoryGUI;