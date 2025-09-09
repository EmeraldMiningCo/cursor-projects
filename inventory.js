class Inventory {
    constructor(scene) {
        this.scene = scene;
        this.items = [];
        this.maxCapacity = 100; // Maximum number of item slots
        this.maxStackSize = 99; // Maximum quantity per stack
        this.maxWeight = 500; // Maximum weight capacity
        this.currentWeight = 0;

        // Item cooldowns and durability tracking
        this.itemCooldowns = new Map();
        this.itemDurability = new Map();

        // Inventory presets
        this.presets = new Map();

        // Initialize with some basic materials for testing
        this.initializeBasicMaterials();
    }

    initializeBasicMaterials() {
        const basicMaterials = [
            {
                id: 'scrap_metal',
                name: 'Scrap Metal',
                quantity: 20,
                type: 'material',
                rarity: 'common',
                weight: 2.5,
                maxDurability: 100,
                currentDurability: 100,
                description: 'Common scrap metal used in basic crafting',
                value: 5
            },
            {
                id: 'basic_circuit',
                name: 'Basic Circuit',
                quantity: 10,
                type: 'component',
                rarity: 'common',
                weight: 0.5,
                maxDurability: 50,
                currentDurability: 50,
                description: 'Simple electronic circuit board',
                value: 15
            },
            {
                id: 'power_cell',
                name: 'Power Cell',
                quantity: 5,
                type: 'component',
                rarity: 'uncommon',
                weight: 1.0,
                maxDurability: 75,
                currentDurability: 75,
                description: 'Rechargeable power source with moderate capacity',
                value: 30
            },
            {
                id: 'chemical_compound',
                name: 'Chemical Compound',
                quantity: 15,
                type: 'material',
                rarity: 'common',
                weight: 1.2,
                maxDurability: 80,
                currentDurability: 80,
                description: 'Volatile chemical mixture used in synthesis',
                value: 8
            },
            {
                id: 'bio_fluid',
                name: 'Bio Fluid',
                quantity: 8,
                type: 'material',
                rarity: 'uncommon',
                weight: 0.8,
                maxDurability: 60,
                currentDurability: 60,
                description: 'Organic fluid harvested from bio-sources',
                value: 25
            },
            {
                id: 'empty_syringe',
                name: 'Empty Syringe',
                quantity: 12,
                type: 'component',
                rarity: 'common',
                weight: 0.1,
                maxDurability: 30,
                currentDurability: 30,
                description: 'Medical syringe, empty and ready for use',
                value: 3
            },
            {
                id: 'data_crystal',
                name: 'Data Crystal',
                quantity: 6,
                type: 'material',
                rarity: 'rare',
                weight: 0.3,
                maxDurability: 90,
                currentDurability: 90,
                description: 'Crystal storage device capable of holding vast amounts of data',
                value: 100
            },
            {
                id: 'code_fragment',
                name: 'Code Fragment',
                quantity: 25,
                type: 'material',
                rarity: 'common',
                weight: 0.1,
                maxDurability: 100,
                currentDurability: 100,
                description: 'Snippet of digital code used in programming',
                value: 2
            },
            {
                id: 'encryption_key',
                name: 'Encryption Key',
                quantity: 3,
                type: 'component',
                rarity: 'rare',
                weight: 0.2,
                maxDurability: 100,
                currentDurability: 100,
                description: 'Digital key used for decrypting secure data',
                value: 150
            }
        ];

        basicMaterials.forEach(material => {
            this.items.push(material);
            this.updateWeight();
        });
    }

    addItem(item) {
        // Ensure item has required properties
        this.sanitizeItem(item);

        // Check weight capacity first
        const totalWeight = this.currentWeight + (item.weight * item.quantity);
        if (totalWeight > this.maxWeight) {
            console.log('Inventory weight capacity exceeded! Cannot add item.');
            return false;
        }

        // Check if item already exists in inventory
        const existingItem = this.findItemById(item.id);

        if (existingItem) {
            // Stack the item if possible
            const canStack = existingItem.quantity + item.quantity <= this.maxStackSize;
            if (canStack) {
                existingItem.quantity += item.quantity;
                this.updateWeight();
                console.log(`Added ${item.quantity} ${item.name} to existing stack (total: ${existingItem.quantity})`);
                return true;
            } else {
                // Can't stack, check if we have space for a new stack
                if (this.items.length >= this.maxCapacity) {
                    console.log('Inventory slot capacity full! Cannot add item.');
                    return false;
                }
                // Add as new stack with remaining quantity
                const remainingQuantity = (existingItem.quantity + item.quantity) - this.maxStackSize;
                existingItem.quantity = this.maxStackSize;
                item.quantity = remainingQuantity;
                this.items.push(item);
                this.updateWeight();
                console.log(`Item added to inventory: ${item.name} (quantity: ${item.quantity})`);
                return true;
            }
        } else {
            // Check if we have space for new item
            if (this.items.length >= this.maxCapacity) {
                console.log('Inventory slot capacity full! Cannot add item.');
                return false;
            }

            // Add new item
            this.items.push(item);
            this.updateWeight();
            console.log(`Item added to inventory: ${item.name} (quantity: ${item.quantity})`);
            return true;
        }
    }

    removeItem(itemId, quantity = 1, reduceDurability = true) {
        const item = this.findItemById(itemId);
        if (!item) {
            console.log(`Item ${itemId} not found in inventory`);
            return false;
        }

        if (item.quantity < quantity) {
            console.log(`Not enough ${item.name} in inventory`);
            return false;
        }

        item.quantity -= quantity;

        // Reduce durability when using/removing items
        if (reduceDurability && item.maxDurability) {
            this.reduceItemDurability(itemId, Math.ceil(quantity * 0.1)); // 10% durability loss per item used
        }

        if (item.quantity <= 0) {
            // Remove item from inventory if quantity is 0
            const index = this.items.indexOf(item);
            this.items.splice(index, 1);
        }

        this.updateWeight();
        console.log(`Removed ${quantity} ${item.name} from inventory`);
        return true;
    }

    findItemById(itemId) {
        return this.items.find(item => item.id === itemId);
    }

    findItemByName(itemName) {
        return this.items.find(item => item.name === itemName);
    }

    getItemQuantity(itemId) {
        const item = this.findItemById(itemId);
        return item ? item.quantity : 0;
    }

    hasItem(itemId, quantity = 1) {
        const itemQuantity = this.getItemQuantity(itemId);
        return itemQuantity >= quantity;
    }

    getItemsByType(type) {
        return this.items.filter(item => item.type === type);
    }

    getItemsByRarity(rarity) {
        return this.items.filter(item => item.rarity === rarity);
    }

    getTotalItemCount() {
        return this.items.length;
    }

    getUsedCapacity() {
        return this.items.length;
    }

    getAvailableCapacity() {
        return this.maxCapacity - this.getUsedCapacity();
    }

    isFull() {
        return this.getUsedCapacity() >= this.maxCapacity;
    }

    // Enhanced search method for crafting materials
    findItem(itemIdentifier) {
        // Try to find by ID first
        let item = this.findItemById(itemIdentifier);
        if (item) return item;

        // Try to find by name
        item = this.findItemByName(itemIdentifier);
        if (item) return item;

        // Try to find by partial name match
        item = this.items.find(item =>
            item.name.toLowerCase().includes(itemIdentifier.toLowerCase()) ||
            item.id.toLowerCase().includes(itemIdentifier.toLowerCase())
        );

        return item;
    }

    // Get inventory summary for UI
    getInventorySummary() {
        const summary = {
            totalItems: this.getTotalItemCount(),
            usedCapacity: this.getUsedCapacity(),
            availableCapacity: this.getAvailableCapacity(),
            isFull: this.isFull(),
            materials: this.getItemsByType('material'),
            components: this.getItemsByType('component'),
            crafted: this.getItemsByType('crafted'),
            equipment: this.getItemsByType('equipment')
        };

        return summary;
    }

    // Transfer items between inventories (for trading, etc.)
    transferItem(itemId, targetInventory, quantity = 1) {
        if (!this.hasItem(itemId, quantity)) {
            console.log(`Not enough ${itemId} to transfer`);
            return false;
        }

        const item = this.findItemById(itemId);
        const transferItem = {
            id: item.id,
            name: item.name,
            quantity: quantity,
            type: item.type,
            rarity: item.rarity,
            weight: item.weight,
            maxDurability: item.maxDurability,
            currentDurability: item.currentDurability,
            description: item.description,
            value: item.value,
            level: item.level,
            enchantment: item.enchantment
        };

        if (targetInventory.addItem(transferItem)) {
            this.removeItem(itemId, quantity, false); // Don't reduce durability on transfer
            console.log(`Transferred ${quantity} ${item.name} to target inventory`);
            return true;
        }

        return false;
    }

    update() {
        // Update inventory logic here (cooldowns, item decay, etc.)
        this.updateItemCooldowns();
        this.updateItemDecay();
    }

    updateItemCooldowns() {
        // Clean up expired cooldowns
        const now = Date.now();
        for (const [itemId, cooldownEnd] of this.itemCooldowns.entries()) {
            if (now >= cooldownEnd) {
                this.itemCooldowns.delete(itemId);
                console.log(`Cooldown expired for ${itemId}`);
            }
        }
    }

    updateItemDecay() {
        // Handle item decay for perishable items
        this.items.forEach(item => {
            if (item.perishable && item.decayRate) {
                // Reduce durability over time for perishable items
                const decayAmount = item.decayRate * 0.01; // 1% decay per update
                if (item.currentDurability > 0) {
                    item.currentDurability = Math.max(0, item.currentDurability - decayAmount);

                    if (item.currentDurability <= 0) {
                        console.log(`${item.name} decayed and became unusable!`);
                        // Could remove item or mark as spoiled
                        item.spoiled = true;
                    }
                }
            }
        });
    }

    // Sort inventory by different criteria
    sortByName() {
        this.items.sort((a, b) => a.name.localeCompare(b.name));
    }

    sortByType() {
        this.items.sort((a, b) => a.type.localeCompare(b.type));
    }

    sortByRarity() {
        const rarityOrder = { 'common': 1, 'uncommon': 2, 'rare': 3, 'epic': 4, 'legendary': 5 };
        this.items.sort((a, b) => (rarityOrder[a.rarity] || 0) - (rarityOrder[b.rarity] || 0));
    }

    sortByQuantity() {
        this.items.sort((a, b) => b.quantity - a.quantity);
    }

    // Weight management methods
    updateWeight() {
        this.currentWeight = this.items.reduce((total, item) => {
            return total + (item.weight * item.quantity);
        }, 0);
    }

    getCurrentWeight() {
        return this.currentWeight;
    }

    getMaxWeight() {
        return this.maxWeight;
    }

    getAvailableWeight() {
        return this.maxWeight - this.currentWeight;
    }

    isWeightFull() {
        return this.currentWeight >= this.maxWeight;
    }

    // Durability system methods
    reduceItemDurability(itemId, amount = 1) {
        const item = this.findItemById(itemId);
        if (!item || !item.maxDurability) return false;

        item.currentDurability = Math.max(0, item.currentDurability - amount);

        if (item.currentDurability <= 0) {
            // Item breaks and is removed
            this.removeItem(itemId, 1, false); // Don't reduce durability again to avoid infinite loop
            console.log(`${item.name} broke due to low durability!`);
            return true;
        }

        return true;
    }

    repairItem(itemId, repairAmount = null) {
        const item = this.findItemById(itemId);
        if (!item || !item.maxDurability) return false;

        const repairCost = repairAmount || Math.ceil((item.maxDurability - item.currentDurability) * 0.5);
        // Assume repair costs resources - this would integrate with crafting/economy system

        item.currentDurability = Math.min(item.maxDurability, item.currentDurability + (repairAmount || item.maxDurability));
        console.log(`Repaired ${item.name} to ${item.currentDurability}/${item.maxDurability} durability`);
        return true;
    }

    getItemDurability(itemId) {
        const item = this.findItemById(itemId);
        return item ? { current: item.currentDurability, max: item.maxDurability } : null;
    }

    // Cooldown system methods
    setItemCooldown(itemId, cooldownMs) {
        const cooldownEnd = Date.now() + cooldownMs;
        this.itemCooldowns.set(itemId, cooldownEnd);
        console.log(`Set cooldown for ${itemId}: ${cooldownMs}ms`);
    }

    isItemOnCooldown(itemId) {
        const cooldownEnd = this.itemCooldowns.get(itemId);
        if (!cooldownEnd) return false;

        if (Date.now() >= cooldownEnd) {
            this.itemCooldowns.delete(itemId);
            return false;
        }

        return true;
    }

    getItemCooldownRemaining(itemId) {
        const cooldownEnd = this.itemCooldowns.get(itemId);
        if (!cooldownEnd) return 0;

        return Math.max(0, cooldownEnd - Date.now());
    }

    // Item usage system
    useItem(itemId, usageType = 'consume') {
        if (this.isItemOnCooldown(itemId)) {
            console.log(`Item ${itemId} is on cooldown`);
            return false;
        }

        const item = this.findItemById(itemId);
        if (!item) return false;

        switch (usageType) {
            case 'consume':
                return this.consumeItem(itemId);
            case 'equip':
                return this.equipItem(itemId);
            case 'activate':
                return this.activateItem(itemId);
            default:
                console.log(`Unknown usage type: ${usageType}`);
                return false;
        }
    }

    consumeItem(itemId) {
        const item = this.findItemById(itemId);
        if (!item) return false;

        // Different effects based on item type
        switch (item.type) {
            case 'consumable':
                console.log(`Consumed ${item.name}`);
                this.setItemCooldown(itemId, 5000); // 5 second cooldown
                break;
            case 'material':
                console.log(`Used ${item.name} in crafting`);
                break;
            default:
                console.log(`Used ${item.name}`);
        }

        return this.removeItem(itemId, 1);
    }

    equipItem(itemId) {
        const item = this.findItemById(itemId);
        if (!item || !['equipment', 'weapon', 'armor'].includes(item.type)) {
            console.log(`Cannot equip ${itemId}`);
            return false;
        }

        console.log(`Equipped ${item.name}`);
        this.setItemCooldown(itemId, 1000); // 1 second equip cooldown
        return true;
    }

    activateItem(itemId) {
        const item = this.findItemById(itemId);
        if (!item) return false;

        console.log(`Activated ${item.name}`);
        this.setItemCooldown(itemId, 30000); // 30 second activation cooldown
        return true;
    }

    // Item enhancement system
    enhanceItem(itemId, enhancementType = 'upgrade') {
        const item = this.findItemById(itemId);
        if (!item) return false;

        // Check if player has required materials (would integrate with crafting system)
        const canEnhance = this.checkEnhancementRequirements(item, enhancementType);
        if (!canEnhance) {
            console.log(`Cannot enhance ${item.name}: missing requirements`);
            return false;
        }

        switch (enhancementType) {
            case 'upgrade':
                item.level = (item.level || 1) + 1;
                item.maxDurability += 10;
                item.currentDurability = item.maxDurability;
                console.log(`Upgraded ${item.name} to level ${item.level}`);
                break;
            case 'enchant':
                item.enchantment = (item.enchantment || 0) + 1;
                console.log(`Enchanted ${item.name} (+${item.enchantment})`);
                break;
            case 'reforge':
                item.rarity = this.getNextRarity(item.rarity);
                console.log(`Reforged ${item.name} to ${item.rarity} rarity`);
                break;
        }

        return true;
    }

    checkEnhancementRequirements(item, type) {
        // Placeholder - would integrate with crafting/materials system
        return true;
    }

    getNextRarity(currentRarity) {
        const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
        const currentIndex = rarities.indexOf(currentRarity);
        return currentIndex < rarities.length - 1 ? rarities[currentIndex + 1] : currentRarity;
    }

    // Inventory presets system
    savePreset(presetName) {
        const preset = {
            items: JSON.parse(JSON.stringify(this.items)), // Deep copy
            timestamp: Date.now(),
            weight: this.currentWeight
        };

        this.presets.set(presetName, preset);
        console.log(`Saved inventory preset: ${presetName}`);
        return true;
    }

    loadPreset(presetName) {
        const preset = this.presets.get(presetName);
        if (!preset) {
            console.log(`Preset ${presetName} not found`);
            return false;
        }

        // Check if we can load this preset (weight/capacity constraints)
        const presetWeight = preset.weight;
        if (presetWeight > this.maxWeight) {
            console.log(`Cannot load preset: weight exceeds capacity`);
            return false;
        }

        this.items = JSON.parse(JSON.stringify(preset.items));
        this.updateWeight();
        console.log(`Loaded inventory preset: ${presetName}`);
        return true;
    }

    deletePreset(presetName) {
        if (this.presets.delete(presetName)) {
            console.log(`Deleted preset: ${presetName}`);
            return true;
        }
        return false;
    }

    listPresets() {
        return Array.from(this.presets.keys());
    }

    // Enhanced item properties
    getItemTooltip(itemId) {
        const item = this.findItemById(itemId);
        if (!item) return null;

        const tooltip = {
            name: item.name,
            description: item.description || 'No description available',
            type: item.type,
            rarity: item.rarity,
            quantity: item.quantity,
            value: item.value || 0,
            weight: item.weight || 0
        };

        if (item.maxDurability) {
            tooltip.durability = `${item.currentDurability}/${item.maxDurability}`;
            tooltip.durabilityPercent = Math.round((item.currentDurability / item.maxDurability) * 100);
        }

        if (item.level) {
            tooltip.level = item.level;
        }

        if (item.enchantment) {
            tooltip.enchantment = item.enchantment;
        }

        if (this.isItemOnCooldown(itemId)) {
            tooltip.cooldown = Math.ceil(this.getItemCooldownRemaining(itemId) / 1000);
        }

        return tooltip;
    }

    // Item sanitization and validation
    sanitizeItem(item) {
        if (!item.id) item.id = `item_${Date.now()}_${Math.random()}`;
        if (!item.name) item.name = 'Unknown Item';
        if (!item.quantity || item.quantity < 1) item.quantity = 1;
        if (!item.type) item.type = 'misc';
        if (!item.rarity) item.rarity = 'common';
        if (!item.weight) item.weight = 1.0;
        if (!item.maxDurability) item.maxDurability = 100;
        if (!item.currentDurability) item.currentDurability = item.maxDurability;
        if (!item.description) item.description = '';
        if (!item.value) item.value = 0;

        return item;
    }

    // Enhanced inventory summary
    getDetailedInventorySummary() {
        const summary = this.getInventorySummary();

        summary.weight = {
            current: this.currentWeight,
            max: this.maxWeight,
            available: this.getAvailableWeight(),
            isFull: this.isWeightFull()
        };

        summary.durability = {
            damaged: this.items.filter(item => item.currentDurability < item.maxDurability).length,
            broken: this.items.filter(item => item.currentDurability <= 0).length
        };

        summary.cooldowns = {
            active: Array.from(this.itemCooldowns.keys()).length
        };

        summary.value = {
            total: this.items.reduce((total, item) => total + (item.value * item.quantity), 0),
            average: this.items.length > 0 ? Math.round(this.items.reduce((total, item) => total + item.value, 0) / this.items.length) : 0
        };

        summary.presets = {
            count: this.presets.size,
            names: this.listPresets()
        };

        return summary;
    }

    // Persistence methods
    saveInventory() {
        const saveData = {
            items: this.items,
            maxCapacity: this.maxCapacity,
            maxWeight: this.maxWeight,
            currentWeight: this.currentWeight,
            itemCooldowns: Array.from(this.itemCooldowns.entries()),
            itemDurability: Array.from(this.itemDurability.entries()),
            presets: Array.from(this.presets.entries()),
            timestamp: Date.now()
        };

        // In a real game, this would save to localStorage, database, or file
        console.log('Inventory saved');
        return JSON.stringify(saveData);
    }

    loadInventory(saveData) {
        try {
            const data = typeof saveData === 'string' ? JSON.parse(saveData) : saveData;

            this.items = data.items || [];
            this.maxCapacity = data.maxCapacity || 100;
            this.maxWeight = data.maxWeight || 500;
            this.currentWeight = data.currentWeight || 0;
            this.itemCooldowns = new Map(data.itemCooldowns || []);
            this.itemDurability = new Map(data.itemDurability || []);
            this.presets = new Map(data.presets || []);

            console.log('Inventory loaded successfully');
            return true;
        } catch (error) {
            console.error('Failed to load inventory:', error);
            return false;
        }
    }
}

export default Inventory;