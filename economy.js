class Economy {
    constructor(scene) {
        this.scene = scene;
        // Initialize economy logic here
        this.currency = 1000;
        this.exchangeRate = 0.1;
        this.ebits = 0;
        this.lastUpdate = Date.now();

        // Enhanced Market System with Stock Exchange and Cryptocurrency
        this.market = {
            // Stock Market
            stocks: {
                'cybercorp': { basePrice: 1000, volatility: 0.12, trend: 0.02, sector: 'tech', pe: 15, dividend: 0.02 },
                'neural_net': { basePrice: 800, volatility: 0.18, trend: -0.01, sector: 'ai', pe: 25, dividend: 0.015 },
                'quantum_power': { basePrice: 1200, volatility: 0.25, trend: 0.03, sector: 'energy', pe: 20, dividend: 0.025 },
                'data_stream': { basePrice: 600, volatility: 0.15, trend: 0.01, sector: 'data', pe: 12, dividend: 0.03 },
                'biotech_labs': { basePrice: 1500, volatility: 0.20, trend: 0.02, sector: 'biotech', pe: 30, dividend: 0.01 }
            },

            // Cryptocurrency Exchange
            cryptocurrencies: {
                'EBIT': { basePrice: 100, volatility: 0.25, marketCap: 10000000, circulatingSupply: 100000 },
                'NEURO': { basePrice: 50, volatility: 0.30, marketCap: 5000000, circulatingSupply: 100000 },
                'SYNTH': { basePrice: 75, volatility: 0.22, marketCap: 7500000, circulatingSupply: 100000 },
                'DATA': { basePrice: 25, volatility: 0.35, marketCap: 2500000, circulatingSupply: 100000 },
                'HARDWARE': { basePrice: 200, volatility: 0.20, marketCap: 20000000, circulatingSupply: 100000 }
            },

            // Traditional Commodities
            commodities: {
                'rare_metal': { basePrice: 500, volatility: 0.25, trend: 0, supply: 1000, demand: 800 },
                'energy_cell': { basePrice: 50, volatility: 0.1, trend: 0, supply: 5000, demand: 4500 },
                'data_crystal': { basePrice: 200, volatility: 0.2, trend: 0, supply: 2000, demand: 1800 },
                'nano_fiber': { basePrice: 300, volatility: 0.15, trend: 0, supply: 1500, demand: 1600 },
                'quantum_chip': { basePrice: 800, volatility: 0.18, trend: 0, supply: 500, demand: 600 }
            },

            // Market State
            lastUpdate: Date.now(),
            updateInterval: 30000, // Update every 30 seconds for more dynamic market
            marketHours: { open: 9, close: 17 }, // Market hours
            marketOpen: true,

            // Order Book System
            orderBook: new Map(),

            // Market News and Events
            news: [],
            events: []
        };

        // NFT Marketplace
        this.nftMarketplace = {
            collections: new Map(),
            listings: new Map(),
            auctions: new Map(),
            tradingVolume: 0,
            floorPrices: new Map()
        };

        // Player Portfolio
        this.playerPortfolio = {
            stocks: new Map(), // stock_symbol -> {quantity, avgPrice, currentValue}
            crypto: new Map(), // crypto_symbol -> {quantity, avgPrice, currentValue}
            commodities: new Map(), // commodity -> {quantity, avgPrice, currentValue}
            nfts: new Map(), // tokenId -> nftData
            watchlist: new Set(),
            tradingHistory: [],
            totalValue: 0,
            totalInvested: 0,
            totalReturns: 0
        };

        // DeFi Features
        this.defi = {
            liquidityPools: new Map(),
            stakingPools: new Map(),
            yieldFarms: new Map(),
            lending: {
                supplied: new Map(),
                borrowed: new Map(),
                interestRates: { supply: 0.05, borrow: 0.08 }
            }
        };

        // Economic Indicators
        this.economicIndicators = {
            inflation: 0.02,
            unemployment: 0.05,
            gdpGrowth: 0.03,
            consumerConfidence: 0.75,
            techAdoption: 0.85,
            marketSentiment: 'neutral' // bullish, bearish, neutral
        };

        // Taxation system
        this.taxation = {
            transactionTax: 0.05, // 5% on transactions
            propertyTax: 0.02,    // 2% on property value
            incomeTax: 0.1,       // 10% on income
            taxCollected: 0
        };

        // Investment opportunities
        this.investments = {
            'tech_startup': { cost: 1000, risk: 0.3, reward: 0.4, duration: 86400000 }, // 24 hours
            'mining_operation': { cost: 500, risk: 0.2, reward: 0.25, duration: 43200000 }, // 12 hours
            'trading_company': { cost: 2000, risk: 0.4, reward: 0.6, duration: 172800000 } // 48 hours
        };
        this.activeInvestments = [];

        // Staking system
        this.staking = {
            pools: {
                'conservative': { apy: 0.05, minStake: 100, lockPeriod: 604800000 }, // 7 days
                'balanced': { apy: 0.12, minStake: 500, lockPeriod: 2592000000 },   // 30 days
                'aggressive': { apy: 0.25, minStake: 1000, lockPeriod: 7776000000 }  // 90 days
            },
            activeStakes: []
        };

        // Economic events
        this.economicEvents = {
            active: [],
            history: [],
            eventTypes: {
                'boom': { probability: 0.1, duration: 3600000, effect: { priceMultiplier: 1.5, volumeMultiplier: 2 } },
                'crash': { probability: 0.05, duration: 1800000, effect: { priceMultiplier: 0.5, volumeMultiplier: 0.3 } },
                'inflation': { probability: 0.15, duration: 7200000, effect: { inflationRate: 0.02 } },
                'deflation': { probability: 0.12, duration: 5400000, effect: { deflationRate: 0.015 } }
            }
        };

        // Enhanced Economic Statistics
        this.statistics = {
            totalTransactions: 0,
            totalVolume: 0,
            highestBalance: 1000,
            totalTaxPaid: 0,
            investmentsMade: 0,
            investmentReturns: 0,
            stakingRewards: 0,
            marketEvents: 0,
            tradingVolume: 0,
            nftSales: 0,
            defiActivity: 0,
            portfolioPeak: 0,
            totalDividends: 0,
            cryptoTrades: 0,
            stockTrades: 0
        };

        // Initialize DeFi pools
        this.initializeDefiPools();
    }

    // Initialize DeFi liquidity and staking pools
    initializeDefiPools() {
        // Liquidity Pools
        this.defi.liquidityPools.set('EBIT-USD', {
            tokenA: 'EBIT',
            tokenB: 'USD',
            reserveA: 10000,
            reserveB: 1000000,
            totalLiquidity: 100000,
            apy: 0.15
        });

        this.defi.liquidityPools.set('NEURO-DATA', {
            tokenA: 'NEURO',
            tokenB: 'DATA',
            reserveA: 5000,
            reserveB: 20000,
            totalLiquidity: 35000,
            apy: 0.20
        });

        // Staking Pools
        this.defi.stakingPools.set('EBIT-staking', {
            token: 'EBIT',
            totalStaked: 50000,
            apy: 0.12,
            lockPeriod: 2592000000, // 30 days
            minimumStake: 100
        });

        this.defi.stakingPools.set('HARDWARE-staking', {
            token: 'HARDWARE',
            totalStaked: 25000,
            apy: 0.18,
            lockPeriod: 7776000000, // 90 days
            minimumStake: 50
        });

        // Yield Farms
        this.defi.yieldFarms.set('EBIT-NEURO-farm', {
            pool: 'EBIT-USD',
            rewardToken: 'NEURO',
            totalStaked: 25000,
            apy: 0.25,
            period: 604800000 // 7 days
        });
    }

    generateEbits(action) {
        // Ebits generation logic based on action
        const ebitsGenerated = Math.floor(Math.random() * 15) + 1; // 1-15 Ebits
        this.ebits += ebitsGenerated;
        console.log(`Generated ${ebitsGenerated} Ebits for ${action}`);
    }

    burnEbits(amount) {
        // Burn Ebits logic here
        if (this.ebits >= amount) {
            this.ebits -= amount;
            console.log(`Burned ${amount} Ebits`);
        } else {
            console.log('Not enough Ebits to burn');
        }
    }

    applyDecay() {
        // Apply decay logic here (0.2% hourly)
        const now = Date.now();
        const timeElapsed = (now - this.lastUpdate) / 1000 / 3600; // hours
        if (timeElapsed > 0) {
            const decayAmount = this.ebits * 0.002 * timeElapsed;
            this.ebits -= decayAmount;
            this.lastUpdate = now;
            console.log(`Applied ${decayAmount} Ebits decay`);
        }
    }

    tradeCustom(item, quantity) {
        // Trade custom logic here
        if (this.hasEnoughCurrency(quantity)) {
            this.currency -= quantity;
            this.generateEbits('trade');
            console.log(`Traded ${quantity} ${item}`);
        } else {
            console.log('Not enough currency');
        }
    }

    hasEnoughCurrency(quantity) {
        // Check if the player has enough currency
        return this.currency >= quantity;
    }

    convertCurrency(amount) {
        // Convert currency logic here
        return amount * this.exchangeRate;
    }

    // Market system methods
    updateMarket() {
        const now = Date.now();
        if (now - this.market.lastUpdate >= this.market.updateInterval) {
            this.updateCommodityPrices();
            this.checkForEconomicEvents();
            this.market.lastUpdate = now;
        }
    }

    updateCommodityPrices() {
        Object.keys(this.market.commodities).forEach(commodity => {
            const data = this.market.commodities[commodity];
            // Random walk with trend and volatility
            const randomChange = (Math.random() - 0.5) * data.volatility;
            const trendChange = data.trend * 0.01;
            const totalChange = randomChange + trendChange;

            // Apply economic event effects
            let finalChange = totalChange;
            this.economicEvents.active.forEach(event => {
                if (event.effect.priceMultiplier) {
                    finalChange *= event.effect.priceMultiplier;
                }
            });

            data.basePrice *= (1 + finalChange);
            data.basePrice = Math.max(data.basePrice, 1); // Minimum price of 1

            // Update trend based on recent performance
            data.trend += (Math.random() - 0.5) * 0.1;
            data.trend = Math.max(-1, Math.min(1, data.trend)); // Keep trend between -1 and 1
        });

        // Update economic indicators
        this.updateEconomicIndicators();
    }

    // Enhanced market update with stock and crypto prices
    updateMarketPrices() {
        Object.keys(this.market.stocks).forEach(stock => {
            const data = this.market.stocks[stock];
            const randomChange = (Math.random() - 0.5) * data.volatility * 2; // More volatile for stocks
            const trendChange = data.trend * 0.5;
            const marketSentiment = this.getMarketSentimentModifier();

            const totalChange = randomChange + trendChange + marketSentiment;
            data.basePrice *= (1 + totalChange);
            data.basePrice = Math.max(data.basePrice * 0.1, data.basePrice); // Minimum 10% of original
        });

        Object.keys(this.market.cryptocurrencies).forEach(crypto => {
            const data = this.market.cryptocurrencies[crypto];
            const randomChange = (Math.random() - 0.5) * data.volatility * 3; // Very volatile for crypto
            const marketSentiment = this.getMarketSentimentModifier() * 1.5;

            const totalChange = randomChange + marketSentiment;
            data.basePrice *= (1 + totalChange);
            data.basePrice = Math.max(1, data.basePrice); // Minimum $1

            // Update market cap based on price
            data.marketCap = data.basePrice * data.circulatingSupply;
        });

        // Update commodities with supply/demand dynamics
        Object.keys(this.market.commodities).forEach(commodity => {
            const data = this.market.commodities[commodity];
            const supplyDemandRatio = data.demand / data.supply;
            const priceAdjustment = (supplyDemandRatio - 1) * 0.1; // 10% adjustment based on supply/demand

            const randomChange = (Math.random() - 0.5) * data.volatility;
            const totalChange = randomChange + priceAdjustment;

            data.basePrice *= (1 + totalChange);
            data.basePrice = Math.max(1, data.basePrice);

            // Simulate supply/demand changes
            data.supply += Math.floor((Math.random() - 0.5) * 10);
            data.demand += Math.floor((Math.random() - 0.5) * 15);
            data.supply = Math.max(1, data.supply);
            data.demand = Math.max(1, data.demand);
        });
    }

    // Get market sentiment modifier
    getMarketSentimentModifier() {
        const sentiment = this.economicIndicators.marketSentiment;
        switch (sentiment) {
            case 'bullish': return 0.02;
            case 'bearish': return -0.02;
            default: return 0;
        }
    }

    getCommodityPrice(commodity) {
        return this.market.commodities[commodity]?.basePrice || 0;
    }

    buyCommodity(commodity, quantity) {
        const price = this.getCommodityPrice(commodity);
        const totalCost = price * quantity;
        const tax = totalCost * this.taxation.transactionTax;

        if (this.hasEnoughCurrency(totalCost + tax)) {
            this.currency -= (totalCost + tax);
            this.taxation.taxCollected += tax;
            this.statistics.totalTransactions++;
            this.statistics.totalVolume += totalCost;
            this.updateHighestBalance();
            console.log(`Bought ${quantity} ${commodity} for ${totalCost} (tax: ${tax})`);
            return true;
        }
        return false;
    }

    sellCommodity(commodity, quantity) {
        const price = this.getCommodityPrice(commodity);
        const totalValue = price * quantity;
        const tax = totalValue * this.taxation.transactionTax;

        const netValue = totalValue - tax;
        this.currency += netValue;
        this.taxation.taxCollected += tax;
        this.statistics.totalTransactions++;
        this.statistics.totalVolume += totalValue;
        this.updateHighestBalance();
        console.log(`Sold ${quantity} ${commodity} for ${netValue} (tax: ${tax})`);
    }

    // Stock Trading Methods
    buyStock(symbol, quantity) {
        const stock = this.market.stocks[symbol];
        if (!stock) return { success: false, message: 'Stock not found' };

        const price = stock.basePrice;
        const totalCost = price * quantity;
        const tax = totalCost * this.taxation.transactionTax;

        if (this.currency < totalCost + tax) {
            return { success: false, message: 'Insufficient funds' };
        }

        // Deduct cost
        this.currency -= (totalCost + tax);
        this.taxation.taxCollected += tax;

        // Update portfolio
        const currentHolding = this.playerPortfolio.stocks.get(symbol) || { quantity: 0, totalCost: 0 };
        const newQuantity = currentHolding.quantity + quantity;
        const newTotalCost = currentHolding.totalCost + totalCost;

        this.playerPortfolio.stocks.set(symbol, {
            quantity: newQuantity,
            avgPrice: newTotalCost / newQuantity,
            totalCost: newTotalCost,
            currentValue: newQuantity * price
        });

        // Update statistics
        this.statistics.stockTrades++;
        this.statistics.tradingVolume += totalCost;
        this.updatePortfolioValue();

        // Record transaction
        this.recordTransaction('stock_buy', { symbol, quantity, price, totalCost });

        return { success: true, message: `Bought ${quantity} shares of ${symbol}`, totalCost: totalCost + tax };
    }

    sellStock(symbol, quantity) {
        const holding = this.playerPortfolio.stocks.get(symbol);
        if (!holding || holding.quantity < quantity) {
            return { success: false, message: 'Insufficient shares' };
        }

        const stock = this.market.stocks[symbol];
        const price = stock.basePrice;
        const totalValue = price * quantity;
        const tax = totalValue * this.taxation.transactionTax;
        const netValue = totalValue - tax;

        // Update portfolio
        const remainingQuantity = holding.quantity - quantity;
        if (remainingQuantity > 0) {
            const remainingCost = (holding.totalCost / holding.quantity) * remainingQuantity;
            this.playerPortfolio.stocks.set(symbol, {
                quantity: remainingQuantity,
                avgPrice: remainingCost / remainingQuantity,
                totalCost: remainingCost,
                currentValue: remainingQuantity * price
            });
        } else {
            this.playerPortfolio.stocks.delete(symbol);
        }

        // Add proceeds
        this.currency += netValue;
        this.taxation.taxCollected += tax;

        // Calculate profit/loss
        const costBasis = (holding.totalCost / holding.quantity) * quantity;
        const profit = totalValue - costBasis;

        // Update statistics
        this.statistics.stockTrades++;
        this.statistics.tradingVolume += totalValue;
        this.updatePortfolioValue();

        // Record transaction
        this.recordTransaction('stock_sell', { symbol, quantity, price, profit, netValue });

        return { success: true, message: `Sold ${quantity} shares of ${symbol}`, profit, netValue };
    }

    // Cryptocurrency Trading Methods
    buyCrypto(symbol, quantity) {
        const crypto = this.market.cryptocurrencies[symbol];
        if (!crypto) return { success: false, message: 'Cryptocurrency not found' };

        const price = crypto.basePrice;
        const totalCost = price * quantity;

        if (this.currency < totalCost) {
            return { success: false, message: 'Insufficient funds' };
        }

        // Deduct cost
        this.currency -= totalCost;

        // Update portfolio
        const currentHolding = this.playerPortfolio.crypto.get(symbol) || { quantity: 0, totalCost: 0 };
        const newQuantity = currentHolding.quantity + quantity;
        const newTotalCost = currentHolding.totalCost + totalCost;

        this.playerPortfolio.crypto.set(symbol, {
            quantity: newQuantity,
            avgPrice: newTotalCost / newQuantity,
            totalCost: newTotalCost,
            currentValue: newQuantity * price
        });

        // Update statistics
        this.statistics.cryptoTrades++;
        this.statistics.tradingVolume += totalCost;
        this.updatePortfolioValue();

        // Record transaction
        this.recordTransaction('crypto_buy', { symbol, quantity, price, totalCost });

        return { success: true, message: `Bought ${quantity} ${symbol}`, totalCost };
    }

    sellCrypto(symbol, quantity) {
        const holding = this.playerPortfolio.crypto.get(symbol);
        if (!holding || holding.quantity < quantity) {
            return { success: false, message: 'Insufficient crypto' };
        }

        const crypto = this.market.cryptocurrencies[symbol];
        const price = crypto.basePrice;
        const totalValue = price * quantity;

        // Update portfolio
        const remainingQuantity = holding.quantity - quantity;
        if (remainingQuantity > 0) {
            const remainingCost = (holding.totalCost / holding.quantity) * remainingQuantity;
            this.playerPortfolio.crypto.set(symbol, {
                quantity: remainingQuantity,
                avgPrice: remainingCost / remainingQuantity,
                totalCost: remainingCost,
                currentValue: remainingQuantity * price
            });
        } else {
            this.playerPortfolio.crypto.delete(symbol);
        }

        // Add proceeds
        this.currency += totalValue;

        // Calculate profit/loss
        const costBasis = (holding.totalCost / holding.quantity) * quantity;
        const profit = totalValue - costBasis;

        // Update statistics
        this.statistics.cryptoTrades++;
        this.statistics.tradingVolume += totalValue;
        this.updatePortfolioValue();

        // Record transaction
        this.recordTransaction('crypto_sell', { symbol, quantity, price, profit, totalValue });

        return { success: true, message: `Sold ${quantity} ${symbol}`, profit, totalValue };
    }

    // NFT Marketplace Methods
    createNFT(collection, name, description, attributes = {}) {
        const tokenId = `nft_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        const nft = {
            tokenId,
            collection,
            name,
            description,
            attributes,
            creator: 'player',
            createdAt: Date.now(),
            rarity: this.calculateNFTRarity(attributes)
        };

        // Add to collection
        if (!this.nftMarketplace.collections.has(collection)) {
            this.nftMarketplace.collections.set(collection, []);
        }
        this.nftMarketplace.collections.get(collection).push(nft);

        // Add to player portfolio
        this.playerPortfolio.nfts.set(tokenId, nft);

        return { success: true, tokenId, nft };
    }

    listNFT(tokenId, price) {
        const nft = this.playerPortfolio.nfts.get(tokenId);
        if (!nft) return { success: false, message: 'NFT not found in portfolio' };

        const listing = {
            tokenId,
            nft,
            price,
            seller: 'player',
            listedAt: Date.now(),
            status: 'active'
        };

        this.nftMarketplace.listings.set(tokenId, listing);

        return { success: true, message: `Listed ${nft.name} for ${price} credits` };
    }

    buyNFT(tokenId) {
        const listing = this.nftMarketplace.listings.get(tokenId);
        if (!listing || listing.status !== 'active') {
            return { success: false, message: 'NFT not available' };
        }

        if (this.currency < listing.price) {
            return { success: false, message: 'Insufficient funds' };
        }

        // Transfer payment
        this.currency -= listing.price;

        // Transfer NFT
        this.playerPortfolio.nfts.set(tokenId, listing.nft);
        listing.status = 'sold';

        // Update statistics
        this.statistics.nftSales++;
        this.nftMarketplace.tradingVolume += listing.price;

        // Record transaction
        this.recordTransaction('nft_buy', { tokenId, price: listing.price, nft: listing.nft });

        return { success: true, message: `Purchased ${listing.nft.name}`, nft: listing.nft };
    }

    // DeFi Methods
    addLiquidity(poolId, tokenA, amountA, tokenB, amountB) {
        const pool = this.defi.liquidityPools.get(poolId);
        if (!pool) return { success: false, message: 'Pool not found' };

        // Check if player has sufficient tokens
        const cryptoA = this.playerPortfolio.crypto.get(tokenA);
        const cryptoB = this.playerPortfolio.crypto.get(tokenB);

        if (!cryptoA || cryptoA.quantity < amountA) {
            return { success: false, message: `Insufficient ${tokenA}` };
        }
        if (!cryptoB || cryptoB.quantity < amountB) {
            return { success: false, message: `Insufficient ${tokenB}` };
        }

        // Add liquidity to pool
        pool.reserveA += amountA;
        pool.reserveB += amountB;
        pool.totalLiquidity += Math.sqrt(amountA * amountB);

        // Remove from player portfolio
        cryptoA.quantity -= amountA;
        cryptoB.quantity -= amountB;

        // Issue LP tokens to player
        const lpTokens = Math.sqrt(amountA * amountB);
        if (!this.playerPortfolio.defi) this.playerPortfolio.defi = new Map();
        const currentLP = this.playerPortfolio.defi.get(poolId) || 0;
        this.playerPortfolio.defi.set(poolId, currentLP + lpTokens);

        // Update statistics
        this.statistics.defiActivity++;

        return { success: true, message: `Added liquidity: ${amountA} ${tokenA} + ${amountB} ${tokenB}`, lpTokens };
    }

    stakeTokens(poolId, amount) {
        const pool = this.defi.stakingPools.get(poolId);
        if (!pool) return { success: false, message: 'Staking pool not found' };

        if (amount < pool.minimumStake) {
            return { success: false, message: `Minimum stake is ${pool.minimumStake}` };
        }

        const crypto = this.playerPortfolio.crypto.get(pool.token);
        if (!crypto || crypto.quantity < amount) {
            return { success: false, message: `Insufficient ${pool.token}` };
        }

        // Stake tokens
        pool.totalStaked += amount;
        crypto.quantity -= amount;

        // Record stake
        const stake = {
            poolId,
            amount,
            stakedAt: Date.now(),
            lockUntil: Date.now() + pool.lockPeriod,
            apy: pool.apy
        };

        if (!this.playerPortfolio.defi) this.playerPortfolio.defi = new Map();
        const currentStakes = this.playerPortfolio.defi.get(`stakes_${poolId}`) || [];
        currentStakes.push(stake);
        this.playerPortfolio.defi.set(`stakes_${poolId}`, currentStakes);

        // Update statistics
        this.statistics.defiActivity++;

        return { success: true, message: `Staked ${amount} ${pool.token}`, stake };
    }

    // Market Analysis Methods
    getMarketAnalysis() {
        const analysis = {
            marketSentiment: this.economicIndicators.marketSentiment,
            topPerformers: [],
            worstPerformers: [],
            sectorPerformance: {},
            volatilityIndex: 0,
            marketCap: 0
        };

        // Calculate stock performance
        const stockPerformance = Object.entries(this.market.stocks).map(([symbol, data]) => ({
            symbol,
            price: data.basePrice,
            change: data.trend * 100,
            sector: data.sector
        }));

        analysis.topPerformers = stockPerformance.sort((a, b) => b.change - a.change).slice(0, 5);
        analysis.worstPerformers = stockPerformance.sort((a, b) => a.change - b.change).slice(0, 5);

        // Sector performance
        const sectors = {};
        stockPerformance.forEach(stock => {
            if (!sectors[stock.sector]) sectors[stock.sector] = [];
            sectors[stock.sector].push(stock.change);
        });

        Object.keys(sectors).forEach(sector => {
            const changes = sectors[sector];
            analysis.sectorPerformance[sector] = changes.reduce((a, b) => a + b, 0) / changes.length;
        });

        // Market volatility and cap
        const allVolatilities = Object.values(this.market.stocks).map(s => s.volatility);
        analysis.volatilityIndex = allVolatilities.reduce((a, b) => a + b, 0) / allVolatilities.length;

        analysis.marketCap = Object.values(this.market.cryptocurrencies)
            .reduce((total, crypto) => total + crypto.marketCap, 0);

        return analysis;
    }

    getPortfolioSummary() {
        this.updatePortfolioValue();

        return {
            totalValue: this.playerPortfolio.totalValue,
            totalInvested: this.playerPortfolio.totalInvested,
            totalReturns: this.playerPortfolio.totalReturns,
            returnPercentage: this.playerPortfolio.totalInvested > 0 ?
                (this.playerPortfolio.totalReturns / this.playerPortfolio.totalInvested) * 100 : 0,
            stocks: Object.fromEntries(this.playerPortfolio.stocks),
            crypto: Object.fromEntries(this.playerPortfolio.crypto),
            nfts: Array.from(this.playerPortfolio.nfts.values()),
            allocations: this.getPortfolioAllocations()
        };
    }

    getPortfolioAllocations() {
        const allocations = { stocks: 0, crypto: 0, nfts: 0, cash: this.currency };

        this.playerPortfolio.stocks.forEach(holding => {
            allocations.stocks += holding.currentValue;
        });

        this.playerPortfolio.crypto.forEach(holding => {
            allocations.crypto += holding.currentValue;
        });

        // NFTs are harder to value, use floor price estimates
        this.playerPortfolio.nfts.forEach(nft => {
            const floorPrice = this.nftMarketplace.floorPrices.get(nft.collection) || 100;
            allocations.nfts += floorPrice;
        });

        const totalInvested = allocations.stocks + allocations.crypto + allocations.nfts + allocations.cash;

        if (totalInvested > 0) {
            Object.keys(allocations).forEach(key => {
                allocations[key] = (allocations[key] / totalInvested) * 100;
            });
        }

        return allocations;
    }

    // Update portfolio value
    updatePortfolioValue() {
        let totalValue = 0;
        let totalInvested = 0;

        // Calculate stock value
        this.playerPortfolio.stocks.forEach((holding, symbol) => {
            const currentPrice = this.market.stocks[symbol].basePrice;
            holding.currentValue = holding.quantity * currentPrice;
            totalValue += holding.currentValue;
            totalInvested += holding.totalCost;
        });

        // Calculate crypto value
        this.playerPortfolio.crypto.forEach((holding, symbol) => {
            const currentPrice = this.market.cryptocurrencies[symbol].basePrice;
            holding.currentValue = holding.quantity * currentPrice;
            totalValue += holding.currentValue;
            totalInvested += holding.totalCost;
        });

        this.playerPortfolio.totalValue = totalValue + this.currency;
        this.playerPortfolio.totalInvested = totalInvested;
        this.playerPortfolio.totalReturns = totalValue - totalInvested;

        // Update peak
        if (this.playerPortfolio.totalValue > this.statistics.portfolioPeak) {
            this.statistics.portfolioPeak = this.playerPortfolio.totalValue;
        }
    }

    // Update economic indicators
    updateEconomicIndicators() {
        // Random economic events
        if (Math.random() < 0.05) { // 5% chance each update
            const events = ['tech_boom', 'market_crash', 'regulatory_change', 'innovation_breakthrough'];
            const event = events[Math.floor(Math.random() * events.length)];

            switch (event) {
                case 'tech_boom':
                    this.economicIndicators.marketSentiment = 'bullish';
                    this.economicIndicators.consumerConfidence += 0.1;
                    this.market.news.push({
                        title: 'Major Tech Breakthrough Announced',
                        impact: 'positive',
                        timestamp: Date.now()
                    });
                    break;
                case 'market_crash':
                    this.economicIndicators.marketSentiment = 'bearish';
                    this.economicIndicators.consumerConfidence -= 0.2;
                    this.market.news.push({
                        title: 'Market Correction in Progress',
                        impact: 'negative',
                        timestamp: Date.now()
                    });
                    break;
            }

            // Normalize indicators
            this.economicIndicators.consumerConfidence =
                Math.max(0, Math.min(1, this.economicIndicators.consumerConfidence));
        }
    }

    // Record transaction for history
    recordTransaction(type, data) {
        const transaction = {
            type,
            timestamp: Date.now(),
            ...data
        };

        this.playerPortfolio.tradingHistory.push(transaction);

        // Keep only last 100 transactions
        if (this.playerPortfolio.tradingHistory.length > 100) {
            this.playerPortfolio.tradingHistory.shift();
        }
    }

    // Calculate NFT rarity
    calculateNFTRarity(attributes) {
        // Simple rarity calculation based on attributes
        let rarityScore = 0;
        Object.values(attributes).forEach(value => {
            if (typeof value === 'string') {
                // Assume string attributes have rarity
                rarityScore += Math.random();
            } else if (typeof value === 'number') {
                rarityScore += value / 100;
            }
        });

        if (rarityScore > 1.5) return 'legendary';
        if (rarityScore > 1.0) return 'epic';
        if (rarityScore > 0.7) return 'rare';
        if (rarityScore > 0.4) return 'uncommon';
        return 'common';
    }

    // Investment methods
    makeInvestment(type) {
        const investment = this.investments[type];
        if (!investment || this.currency < investment.cost) {
            console.log('Investment not available or insufficient funds');
            return false;
        }

        this.currency -= investment.cost;
        const investmentData = {
            type: type,
            startTime: Date.now(),
            endTime: Date.now() + investment.duration,
            cost: investment.cost,
            risk: investment.risk,
            potentialReward: investment.reward,
            completed: false
        };

        this.activeInvestments.push(investmentData);
        this.statistics.investmentsMade++;
        console.log(`Made investment in ${type} for ${investment.cost}`);
        return true;
    }

    checkInvestmentReturns() {
        const now = Date.now();
        this.activeInvestments = this.activeInvestments.filter(investment => {
            if (now >= investment.endTime && !investment.completed) {
                const success = Math.random() > investment.risk;
                if (success) {
                    const returns = investment.cost * (1 + investment.potentialReward);
                    this.currency += returns;
                    this.statistics.investmentReturns += returns;
                    console.log(`Investment ${investment.type} successful! Gained ${returns}`);
                } else {
                    console.log(`Investment ${investment.type} failed! Lost ${investment.cost}`);
                }
                investment.completed = true;
                return false; // Remove from active list
            }
            return true;
        });
    }

    // Staking methods
    stakeCurrency(poolType, amount) {
        const pool = this.staking.pools[poolType];
        if (!pool || amount < pool.minStake || this.currency < amount) {
            console.log('Staking requirements not met');
            return false;
        }

        this.currency -= amount;
        const stakeData = {
            poolType: poolType,
            amount: amount,
            startTime: Date.now(),
            endTime: Date.now() + pool.lockPeriod,
            apy: pool.apy,
            rewards: 0
        };

        this.staking.activeStakes.push(stakeData);
        console.log(`Staked ${amount} in ${poolType} pool`);
        return true;
    }

    calculateStakingRewards() {
        const now = Date.now();
        this.staking.activeStakes.forEach(stake => {
            if (now >= stake.endTime) {
                const timeHeld = (now - stake.startTime) / (365 * 24 * 60 * 60 * 1000); // Years
                const rewards = stake.amount * stake.apy * timeHeld;
                stake.rewards += rewards;
                this.statistics.stakingRewards += rewards;
            }
        });
    }

    unstakeCurrency(stakeIndex) {
        const stake = this.staking.activeStakes[stakeIndex];
        if (!stake) return false;

        const now = Date.now();
        if (now < stake.endTime) {
            console.log('Stake still locked');
            return false;
        }

        const totalReturn = stake.amount + stake.rewards;
        this.currency += totalReturn;
        this.staking.activeStakes.splice(stakeIndex, 1);
        console.log(`Unstaked ${stake.amount} plus ${stake.rewards} rewards`);
        return true;
    }

    // Economic events
    checkForEconomicEvents() {
        Object.keys(this.economicEvents.eventTypes).forEach(eventType => {
            const eventData = this.economicEvents.eventTypes[eventType];
            if (Math.random() < eventData.probability) {
                this.triggerEconomicEvent(eventType);
            }
        });

        // Remove expired events
        this.economicEvents.active = this.economicEvents.active.filter(event => {
            if (Date.now() > event.endTime) {
                console.log(`Economic event ${event.type} ended`);
                return false;
            }
            return true;
        });
    }

    triggerEconomicEvent(type) {
        const eventData = this.economicEvents.eventTypes[type];
        const event = {
            type: type,
            startTime: Date.now(),
            endTime: Date.now() + eventData.duration,
            effect: eventData.effect
        };

        this.economicEvents.active.push(event);
        this.economicEvents.history.push(event);
        this.statistics.marketEvents++;

        console.log(`Economic event triggered: ${type}`);

        // Apply immediate effects
        if (type === 'inflation') {
            this.applyInflation(event.effect.inflationRate);
        } else if (type === 'deflation') {
            this.applyDeflation(event.effect.deflationRate);
        }
    }

    applyInflation(rate) {
        Object.keys(this.market.commodities).forEach(commodity => {
            this.market.commodities[commodity].basePrice *= (1 + rate);
        });
        this.exchangeRate *= (1 + rate);
    }

    applyDeflation(rate) {
        Object.keys(this.market.commodities).forEach(commodity => {
            this.market.commodities[commodity].basePrice *= (1 - rate);
        });
        this.exchangeRate *= (1 - rate);
    }

    // Taxation methods
    calculateTaxes() {
        // Property tax on currency holdings
        const propertyTax = this.currency * this.taxation.propertyTax;
        this.currency -= propertyTax;
        this.taxation.taxCollected += propertyTax;
        this.statistics.totalTaxPaid += propertyTax;
    }

    // Statistics methods
    updateHighestBalance() {
        if (this.currency > this.statistics.highestBalance) {
            this.statistics.highestBalance = this.currency;
        }
    }

    getEconomicReport() {
        return {
            currentBalance: this.currency,
            ebits: this.ebits,
            activeInvestments: this.activeInvestments.length,
            activeStakes: this.staking.activeStakes.length,
            marketEvents: this.statistics.marketEvents,
            totalTaxCollected: this.taxation.taxCollected,
            commodityPrices: Object.keys(this.market.commodities).reduce((acc, key) => {
                acc[key] = this.market.commodities[key].basePrice;
                return acc;
            }, {})
        };
    }

    update() {
        // Update economy logic here
        this.applyDecay();
        this.updateMarket();
        this.checkInvestmentReturns();
        this.calculateStakingRewards();

        // Periodic tax calculation (every hour)
        if (Date.now() - this.lastUpdate > 3600000) {
            this.calculateTaxes();
        }
    }
}

export default Economy;