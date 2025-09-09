class ExchangeListing {
    constructor(scene) {
        this.scene = scene;
        // Initialize exchange listing logic here
        this.listings = [];
        this.listingId = 0;
        this.priceHistory = new Map(); // Track price history for market analysis
        this.tradingStats = {
            totalVolume: 0,
            totalTransactions: 0,
            dailyVolume: 0,
            lastReset: Date.now()
        };

        // Listing configuration
        this.config = {
            listingFee: 5, // Base listing fee
            maxListingDuration: 7 * 24 * 60 * 60 * 1000, // 7 days
            minListingDuration: 60 * 60 * 1000, // 1 hour
            maxListingsPerUser: 50,
            autoRelistThreshold: 0.8 // Relist if 80% of duration remains
        };

        // Initialize market data integration
        this.initializeMarketIntegration();
    }

    initializeMarketIntegration() {
        // Connect with economy system for market data
        if (this.scene.economy) {
            this.economy = this.scene.economy;
        }

        // Rarity multipliers for item valuation
        this.rarityMultipliers = {
            'common': 1.0,
            'uncommon': 2.5,
            'rare': 6.0,
            'epic': 15.0,
            'legendary': 40.0,
            'mythic': 100.0
        };

        // Item type base values
        this.itemTypeBaseValues = {
            'material': 10,
            'component': 25,
            'equipment': 100,
            'consumable': 5,
            'weapon': 200,
            'armor': 150,
            'accessory': 75
        };
    }

    valueAlgo(item) {
        // Enhanced value algorithm using multiple factors
        let baseValue = this.calculateBaseValue(item);

        // Apply market volatility if economy system is available
        if (this.economy && this.economy.market.commodities[item.id]) {
            const commodity = this.economy.market.commodities[item.id];
            const volatilityFactor = 1 + (commodity.volatility * (Math.random() - 0.5) * 2);
            const trendFactor = 1 + (commodity.trend * 0.1);
            baseValue *= volatilityFactor * trendFactor;
        }

        // Apply quantity discount for bulk items
        if (item.quantity > 1) {
            const quantityDiscount = Math.max(0.5, 1 - (item.quantity - 1) * 0.05);
            baseValue *= quantityDiscount;
        }

        // Apply market demand factor based on recent trading
        const demandFactor = this.calculateDemandFactor(item);
        baseValue *= demandFactor;

        // Ensure minimum value
        baseValue = Math.max(1, Math.floor(baseValue));

        return baseValue;
    }

    calculateBaseValue(item) {
        let value = 0;

        // Base value from item type
        if (this.itemTypeBaseValues[item.type]) {
            value = this.itemTypeBaseValues[item.type];
        } else {
            value = 10; // Default base value
        }

        // Apply rarity multiplier
        if (item.rarity && this.rarityMultipliers[item.rarity]) {
            value *= this.rarityMultipliers[item.rarity];
        }

        // Add item-specific modifiers
        if (item.level) {
            value *= (1 + item.level * 0.1); // 10% increase per level
        }

        if (item.quality) {
            const qualityMultiplier = {
                'poor': 0.5,
                'common': 1.0,
                'good': 1.5,
                'excellent': 2.0,
                'perfect': 3.0
            };
            value *= (qualityMultiplier[item.quality] || 1.0);
        }

        return value;
    }

    calculateDemandFactor(item) {
        // Calculate demand based on recent trading history
        const history = this.priceHistory.get(item.id) || [];
        if (history.length < 5) return 1.0;

        // Look at price trend over last few transactions
        const recentPrices = history.slice(-5);
        const avgRecent = recentPrices.reduce((sum, price) => sum + price, 0) / recentPrices.length;
        const avgOlder = history.length > 10 ?
            history.slice(-10, -5).reduce((sum, price) => sum + price, 0) / 5 : avgRecent;

        if (avgOlder === 0) return 1.0;

        const trend = avgRecent / avgOlder;
        return Math.max(0.5, Math.min(2.0, trend)); // Clamp between 0.5x and 2x
    }

    addListing(listingData) {
        // Comprehensive listing creation with validation and pricing
        if (!this.validateListing(listingData)) {
            return false;
        }

        const listing = this.createListingObject(listingData);

        // Apply listing fee if economy system is available
        if (this.economy && this.economy.currency >= this.config.listingFee) {
            this.economy.currency -= this.config.listingFee;
            if (this.economy.taxation) {
                this.economy.taxation.taxCollected += this.config.listingFee * this.economy.taxation.transactionTax;
            }
            console.log(`Listing fee of ${this.config.listingFee} deducted from currency`);
        }

        this.listings.push(listing);

        // Update trading statistics
        this.updateTradingStats(listing);

        console.log(`Listing created: ${listing.item.name} x${listing.quantity} for ${listing.price} currency`);
        console.log(`Listing ID: ${listing.id}, Expires: ${new Date(listing.expiresAt).toLocaleString()}`);

        return listing;
    }

    validateListing(listingData) {
        // Validate required fields
        if (!listingData.item || !listingData.item.id || !listingData.item.name) {
            console.error('Invalid listing: Missing item data');
            return false;
        }

        if (!listingData.sellerId) {
            console.error('Invalid listing: Missing seller ID');
            return false;
        }

        // Check quantity
        if (!listingData.quantity || listingData.quantity <= 0) {
            console.error('Invalid listing: Invalid quantity');
            return false;
        }

        // Validate price
        if (!listingData.price || listingData.price <= 0) {
            console.error('Invalid listing: Invalid price');
            return false;
        }

        // Check user's listing limit
        const userListings = this.listings.filter(l => l.sellerId === listingData.sellerId && !l.sold);
        if (userListings.length >= this.config.maxListingsPerUser) {
            console.error(`User has reached maximum listings limit (${this.config.maxListingsPerUser})`);
            return false;
        }

        // Check listing duration
        const duration = listingData.duration || (24 * 60 * 60 * 1000); // Default 24 hours
        if (duration < this.config.minListingDuration || duration > this.config.maxListingDuration) {
            console.error(`Invalid duration: Must be between ${this.config.minListingDuration}ms and ${this.config.maxListingDuration}ms`);
            return false;
        }

        return true;
    }

    createListingObject(listingData) {
        const now = Date.now();
        const duration = listingData.duration || (24 * 60 * 60 * 1000); // Default 24 hours

        return {
            id: ++this.listingId,
            item: listingData.item,
            quantity: listingData.quantity,
            price: listingData.price,
            sellerId: listingData.sellerId,
            listingType: listingData.listingType || 'sell', // 'sell' or 'buy'
            pricingStrategy: listingData.pricingStrategy || 'fixed', // 'fixed', 'auction', 'negotiable'
            createdAt: now,
            expiresAt: now + duration,
            sold: false,
            buyerId: null,
            soldAt: null,
            autoRelist: listingData.autoRelist || false,
            minPrice: listingData.minPrice || listingData.price,
            maxPrice: listingData.maxPrice || listingData.price,
            bids: [], // For auction-style listings
            metadata: listingData.metadata || {}
        };
    }

    updateTradingStats(listing) {
        // Update daily volume reset
        const now = Date.now();
        if (now - this.tradingStats.lastReset > 24 * 60 * 60 * 1000) {
            this.tradingStats.dailyVolume = 0;
            this.tradingStats.lastReset = now;
        }

        // Update statistics
        this.tradingStats.totalVolume += listing.price * listing.quantity;
        this.tradingStats.dailyVolume += listing.price * listing.quantity;
        this.tradingStats.totalTransactions++;
    }

    removeListing(listingId, reason = 'manual') {
        const index = this.listings.findIndex(l => l.id === listingId);
        if (index === -1) {
            console.error(`Listing ${listingId} not found`);
            return false;
        }

        const listing = this.listings[index];

        // Handle auto-relist for expired listings
        if (reason === 'expired' && listing.autoRelist) {
            const remainingTime = listing.expiresAt - Date.now();
            const totalDuration = listing.expiresAt - listing.createdAt;

            if (remainingTime / totalDuration >= this.config.autoRelistThreshold) {
                // Extend listing duration
                listing.expiresAt = Date.now() + totalDuration;
                console.log(`Auto-relisted item: ${listing.item.name} (ID: ${listing.id})`);
                return true;
            }
        }

        this.listings.splice(index, 1);
        console.log(`Listing ${listingId} removed (${reason}): ${listing.item.name}`);
        return true;
    }

    searchListings(filters = {}) {
        let results = [...this.listings];

        // Filter by item name/id
        if (filters.itemName) {
            results = results.filter(l =>
                l.item.name.toLowerCase().includes(filters.itemName.toLowerCase()) ||
                l.item.id.toLowerCase().includes(filters.itemName.toLowerCase())
            );
        }

        // Filter by item type
        if (filters.itemType) {
            results = results.filter(l => l.item.type === filters.itemType);
        }

        // Filter by rarity
        if (filters.rarity) {
            results = results.filter(l => l.item.rarity === filters.rarity);
        }

        // Filter by price range
        if (filters.minPrice !== undefined) {
            results = results.filter(l => l.price >= filters.minPrice);
        }
        if (filters.maxPrice !== undefined) {
            results = results.filter(l => l.price <= filters.maxPrice);
        }

        // Filter by seller
        if (filters.sellerId) {
            results = results.filter(l => l.sellerId === filters.sellerId);
        }

        // Filter by listing type
        if (filters.listingType) {
            results = results.filter(l => l.listingType === filters.listingType);
        }

        // Filter out expired listings
        if (filters.includeExpired !== true) {
            const now = Date.now();
            results = results.filter(l => l.expiresAt > now && !l.sold);
        }

        // Sort results
        if (filters.sortBy) {
            results.sort((a, b) => {
                switch (filters.sortBy) {
                    case 'price_asc':
                        return a.price - b.price;
                    case 'price_desc':
                        return b.price - a.price;
                    case 'newest':
                        return b.createdAt - a.createdAt;
                    case 'oldest':
                        return a.createdAt - b.createdAt;
                    case 'expires_soon':
                        return a.expiresAt - b.expiresAt;
                    default:
                        return 0;
                }
            });
        }

        return results;
    }

    update(deltaTime = 0) {
        // Comprehensive update logic for exchange listings
        const now = Date.now();

        // Clean up expired listings
        this.cleanupExpiredListings(now);

        // Update market analysis
        this.updateMarketAnalysis(now);

        // Process pending transactions
        this.processPendingTransactions();

        // Update automated features
        this.updateAutomatedFeatures(now);
    }

    cleanupExpiredListings(now) {
        const expiredListings = this.listings.filter(l =>
            !l.sold && l.expiresAt <= now
        );

        expiredListings.forEach(listing => {
            this.removeListing(listing.id, 'expired');
        });

        if (expiredListings.length > 0) {
            console.log(`Cleaned up ${expiredListings.length} expired listings`);
        }
    }

    updateMarketAnalysis(now) {
        // Update price history and market trends
        const recentTransactions = this.listings.filter(l =>
            l.sold && (now - l.soldAt) < 24 * 60 * 60 * 1000 // Last 24 hours
        );

        recentTransactions.forEach(listing => {
            const itemId = listing.item.id;
            if (!this.priceHistory.has(itemId)) {
                this.priceHistory.set(itemId, []);
            }

            const history = this.priceHistory.get(itemId);
            history.push({
                price: listing.price,
                quantity: listing.quantity,
                timestamp: listing.soldAt,
                buyerId: listing.buyerId,
                sellerId: listing.sellerId
            });

            // Keep only last 100 transactions for memory efficiency
            if (history.length > 100) {
                history.shift();
            }
        });
    }

    processPendingTransactions() {
        // Process buy/sell order matching
        const sellOrders = this.listings.filter(l =>
            !l.sold && l.listingType === 'sell'
        );
        const buyOrders = this.listings.filter(l =>
            !l.sold && l.listingType === 'buy'
        );

        // Simple order matching (can be enhanced with more complex algorithms)
        sellOrders.forEach(sellOrder => {
            const matchingBuy = buyOrders.find(buyOrder =>
                buyOrder.item.id === sellOrder.item.id &&
                buyOrder.price >= sellOrder.price &&
                buyOrder.quantity >= sellOrder.quantity
            );

            if (matchingBuy) {
                this.executeTransaction(sellOrder, matchingBuy);
            }
        });
    }

    executeTransaction(sellOrder, buyOrder) {
        // Execute the transaction
        const transactionPrice = sellOrder.price;
        const quantity = Math.min(sellOrder.quantity, buyOrder.quantity);
        const totalValue = transactionPrice * quantity;

        // Mark orders as sold
        sellOrder.sold = true;
        sellOrder.buyerId = buyOrder.sellerId; // buyerId on sell order is the buyer
        sellOrder.soldAt = Date.now();

        // Reduce buy order quantity or mark as complete
        buyOrder.quantity -= quantity;
        if (buyOrder.quantity <= 0) {
            buyOrder.sold = true;
            buyOrder.soldAt = Date.now();
        }

        // Apply transaction taxes
        let taxAmount = 0;
        if (this.economy && this.economy.taxation) {
            taxAmount = totalValue * this.economy.taxation.transactionTax;
            this.economy.taxation.taxCollected += taxAmount;
            this.economy.currency += taxAmount; // Government collects tax
        }

        // Update trading statistics
        this.tradingStats.totalVolume += totalValue;
        this.tradingStats.dailyVolume += totalValue;
        this.tradingStats.totalTransactions++;

        console.log(`Transaction executed: ${sellOrder.item.name} x${quantity} for ${transactionPrice} each`);
        console.log(`Total value: ${totalValue}, Tax collected: ${taxAmount}`);

        return {
            sellOrder: sellOrder.id,
            buyOrder: buyOrder.id,
            item: sellOrder.item,
            quantity,
            price: transactionPrice,
            totalValue,
            timestamp: Date.now()
        };
    }

    updateAutomatedFeatures(now) {
        // Update auto-pricing for listings
        this.listings.filter(l => !l.sold && l.pricingStrategy === 'dynamic').forEach(listing => {
            this.updateDynamicPricing(listing, now);
        });

        // Process auction bids
        this.listings.filter(l => !l.sold && l.pricingStrategy === 'auction').forEach(listing => {
            this.processAuctionBids(listing, now);
        });
    }

    updateDynamicPricing(listing, now) {
        // Adjust price based on market conditions and time
        const age = (now - listing.createdAt) / (listing.expiresAt - listing.createdAt);
        const basePrice = this.valueAlgo(listing.item);

        // Price adjustment based on listing age and market demand
        let adjustmentFactor = 1.0;

        if (age > 0.8) {
            // Lower price as listing approaches expiration
            adjustmentFactor *= (1 - (age - 0.8) * 2);
        } else if (age < 0.2) {
            // Slight premium for very fresh listings
            adjustmentFactor *= 1.05;
        }

        // Apply market demand factor
        const demandFactor = this.calculateDemandFactor(listing.item);
        adjustmentFactor *= demandFactor;

        const newPrice = Math.max(listing.minPrice, Math.min(listing.maxPrice, basePrice * adjustmentFactor));
        listing.price = Math.floor(newPrice);
    }

    processAuctionBids(listing, now) {
        // Process bids for auction-style listings
        if (listing.bids.length === 0) return;

        // Sort bids by amount (highest first)
        listing.bids.sort((a, b) => b.amount - a.amount);
        const highestBid = listing.bids[0];

        // Update current price to highest bid + minimum increment
        const minIncrement = Math.max(1, Math.floor(listing.price * 0.05)); // 5% minimum increment
        listing.price = highestBid.amount + minIncrement;

        // Check if auction should end
        const timeRemaining = listing.expiresAt - now;
        if (timeRemaining < 5 * 60 * 1000) { // Less than 5 minutes remaining
            // Extend auction by 5 minutes if new bid in last 5 minutes
            const lastBidTime = listing.bids[listing.bids.length - 1].timestamp;
            if (now - lastBidTime < 5 * 60 * 1000) {
                listing.expiresAt += 5 * 60 * 1000;
            }
        }
    }

    placeBid(listingId, bidderId, amount) {
        const listing = this.listings.find(l => l.id === listingId);
        if (!listing || listing.pricingStrategy !== 'auction' || listing.sold) {
            console.error('Invalid bid: Listing not found or not an auction');
            return false;
        }

        if (amount <= listing.price) {
            console.error(`Bid too low. Current price: ${listing.price}`);
            return false;
        }

        // Check if bidder has enough currency
        if (this.economy && this.economy.currency < amount) {
            console.error('Insufficient funds for bid');
            return false;
        }

        listing.bids.push({
            bidderId,
            amount,
            timestamp: Date.now()
        });

        console.log(`Bid placed: ${amount} on ${listing.item.name} by ${bidderId}`);
        return true;
    }

    // Quick methods for common operations
    quickSell(item, sellerId, price = null) {
        return this.addListing({
            item,
            quantity: item.quantity,
            price: price || this.valueAlgo(item),
            sellerId,
            pricingStrategy: 'fixed',
            duration: 24 * 60 * 60 * 1000
        });
    }

    quickBuy(item, buyerId, maxPrice, quantity = 1) {
        return this.addListing({
            item,
            quantity,
            price: maxPrice,
            sellerId: buyerId, // For buy orders, sellerId is the buyer
            listingType: 'buy',
            pricingStrategy: 'fixed',
            duration: 24 * 60 * 60 * 1000
        });
    }

    bulkListItems(items, sellerId, pricingStrategy = 'fixed') {
        const results = [];
        const successful = [];
        const failed = [];

        items.forEach(item => {
            const price = pricingStrategy === 'auto' ? this.valueAlgo(item) : item.price;
            const listingData = {
                item,
                quantity: item.quantity,
                price,
                sellerId,
                pricingStrategy,
                duration: 24 * 60 * 60 * 1000 // 24 hours
            };

            const result = this.addListing(listingData);
            if (result) {
                successful.push(result);
            } else {
                failed.push(item);
            }
        });

        console.log(`Bulk listing complete: ${successful.length} successful, ${failed.length} failed`);
        return { successful, failed };
    }

    // Market analysis methods
    getMarketStats(itemId) {
        const history = this.priceHistory.get(itemId) || [];
        if (history.length === 0) return null;

        const prices = history.map(h => h.price);
        const volumes = history.map(h => h.quantity);

        return {
            itemId,
            totalTransactions: history.length,
            averagePrice: prices.reduce((sum, price) => sum + price, 0) / prices.length,
            minPrice: Math.min(...prices),
            maxPrice: Math.max(...prices),
            totalVolume: volumes.reduce((sum, vol) => sum + vol, 0),
            priceVolatility: this.calculateVolatility(prices),
            recentTrend: this.calculateTrend(history),
            lastUpdated: history[history.length - 1]?.timestamp
        };
    }

    calculateVolatility(prices) {
        if (prices.length < 2) return 0;

        const mean = prices.reduce((sum, price) => sum + price, 0) / prices.length;
        const variance = prices.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / prices.length;
        return Math.sqrt(variance) / mean; // Coefficient of variation
    }

    calculateTrend(history) {
        if (history.length < 5) return 0;

        const recent = history.slice(-5);
        const older = history.slice(-10, -5);

        if (older.length === 0) return 0;

        const recentAvg = recent.reduce((sum, h) => sum + h.price, 0) / recent.length;
        const olderAvg = older.reduce((sum, h) => sum + h.price, 0) / older.length;

        return (recentAvg - olderAvg) / olderAvg; // Percentage change
    }

    // Analytics and reporting
    getTradingReport(timeframe = 24 * 60 * 60 * 1000) {
        const cutoff = Date.now() - timeframe;
        const recentListings = this.listings.filter(l => l.createdAt >= cutoff);

        const soldListings = recentListings.filter(l => l.sold);
        const activeListings = recentListings.filter(l => !l.sold && l.expiresAt > Date.now());

        const totalValue = soldListings.reduce((sum, l) => sum + (l.price * l.quantity), 0);
        const averagePrice = soldListings.length > 0 ?
            totalValue / soldListings.length : 0;

        return {
            timeframe: `${timeframe / (60 * 60 * 1000)} hours`,
            totalListings: recentListings.length,
            soldListings: soldListings.length,
            activeListings: activeListings.length,
            sellThroughRate: recentListings.length > 0 ? soldListings.length / recentListings.length : 0,
            totalValue,
            averagePrice,
            topItems: this.getTopTradedItems(soldListings, 5)
        };
    }

    getTopTradedItems(listings, limit = 5) {
        const itemCounts = {};
        listings.forEach(listing => {
            const itemId = listing.item.id;
            if (!itemCounts[itemId]) {
                itemCounts[itemId] = {
                    name: listing.item.name,
                    count: 0,
                    totalValue: 0
                };
            }
            itemCounts[itemId].count++;
            itemCounts[itemId].totalValue += listing.price * listing.quantity;
        });

        return Object.values(itemCounts)
            .sort((a, b) => b.totalValue - a.totalValue)
            .slice(0, limit);
    }

    // Utility methods
    getListingById(listingId) {
        return this.listings.find(l => l.id === listingId);
    }

    getUserListings(userId, includeSold = false) {
        return this.listings.filter(l =>
            l.sellerId === userId && (includeSold || !l.sold)
        );
    }

    getExpiredListings() {
        const now = Date.now();
        return this.listings.filter(l => !l.sold && l.expiresAt <= now);
    }

    getActiveListings() {
        const now = Date.now();
        return this.listings.filter(l => !l.sold && l.expiresAt > now);
    }

    // Configuration methods
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
        console.log('Exchange listing configuration updated:', this.config);
    }

    getConfig() {
        return { ...this.config };
    }

    // Statistics methods
    getTradingStats() {
        return { ...this.tradingStats };
    }

    resetDailyStats() {
        this.tradingStats.dailyVolume = 0;
        this.tradingStats.lastReset = Date.now();
        console.log('Daily trading statistics reset');
    }
}

export default ExchangeListing;