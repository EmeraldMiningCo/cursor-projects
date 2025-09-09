class SkillsCrypto {
    constructor(scene) {
        this.scene = scene;

        // Initialize main crypto skills with XP and levels
        this.skills = {
            blockchainEngineering: {
                level: 1,
                xp: 0,
                xpToNext: 100,
                subSkills: {
                    simpleContract: 0,
                    oracle: 0,
                    defi: 0
                }
            },
            defiTrading: {
                level: 1,
                xp: 0,
                xpToNext: 100,
                subSkills: {
                    basicFlip: 0,
                    botArbitrage: 0,
                    marketManipulation: 0
                }
            },
            cryptoForging: {
                level: 1,
                xp: 0,
                xpToNext: 100,
                subSkills: {
                    basicMint: 0,
                    liquidityAdd: 0,
                    multiStake: 0
                }
            }
        };

        // Skill configurations
        this.skillConfigs = {
            blockchainEngineering: {
                dv: { min: 9, max: 17 },
                baseEbits: { min: 5, max: 15 },
                subSkillMultipliers: {
                    simpleContract: 1.0,
                    oracle: 1.3,
                    defi: 1.6
                }
            },
            defiTrading: {
                dv: { min: 11, max: 19 },
                baseEbits: { min: 8, max: 20 },
                subSkillMultipliers: {
                    basicFlip: 1.0,
                    botArbitrage: 1.4,
                    marketManipulation: 1.8
                }
            },
            cryptoForging: {
                dv: { min: 8, max: 16 },
                baseEbits: { min: 3, max: 12 },
                subSkillMultipliers: {
                    basicMint: 1.0,
                    liquidityAdd: 1.2,
                    multiStake: 1.5
                }
            }
        };

        // Risk and success rates
        this.riskFactors = {
            blockchainEngineering: 0.1, // 10% failure rate
            defiTrading: 0.25, // 25% failure rate (higher risk)
            cryptoForging: 0.15 // 15% failure rate
        };

        // Current active contracts and trades
        this.activeContracts = [];
        this.activeTrades = [];
        this.forgedTokens = [];
    }

    // Blockchain Engineering Methods
    createSimpleContract(complexity = 1) {
        return this._performBlockchainAction('simpleContract', complexity, 'contract');
    }

    createOracleContract(dataSource) {
        if (!dataSource) {
            console.log('Error: Oracle contract requires a data source');
            return false;
        }
        return this._performBlockchainAction('oracle', 2, 'oracle_contract', { dataSource });
    }

    createDefiContract(protocolType, riskLevel = 'medium') {
        const complexity = riskLevel === 'low' ? 1 : riskLevel === 'medium' ? 2 : 3;
        return this._performBlockchainAction('defi', complexity, 'defi_contract', { protocolType, riskLevel });
    }

    // DeFi Trading Methods
    executeBasicFlip(tokenPair, amount) {
        if (amount <= 0) {
            console.log('Error: Invalid trade amount');
            return false;
        }
        return this._performTradingAction('basicFlip', amount, 'flip', { tokenPair });
    }

    runArbitrageBot(tokenA, tokenB, tokenC, initialAmount) {
        if (initialAmount <= 0) {
            console.log('Error: Invalid arbitrage amount');
            return false;
        }
        return this._performTradingAction('botArbitrage', initialAmount * 3, 'arbitrage', {
            path: [tokenA, tokenB, tokenC],
            initialAmount
        });
    }

    manipulateMarket(token, direction, intensity) {
        const skillLevel = this.skills.defiTrading.subSkills.marketManipulation;
        if (skillLevel < 5) {
            console.log('Error: Market manipulation requires level 5+ market manipulation skill');
            return false;
        }
        return this._performTradingAction('marketManipulation', intensity * 10, 'manipulation', {
            token, direction, intensity
        });
    }

    // Crypto Forging Methods
    mintBasicToken(name, supply, decimals = 18) {
        if (!name || supply <= 0) {
            console.log('Error: Invalid token parameters');
            return false;
        }
        return this._performForgingAction('basicMint', supply, 'mint', {
            name, supply, decimals
        });
    }

    addLiquidity(tokenA, tokenB, amountA, amountB) {
        if (amountA <= 0 || amountB <= 0) {
            console.log('Error: Invalid liquidity amounts');
            return false;
        }
        return this._performForgingAction('liquidityAdd', (amountA + amountB), 'liquidity', {
            tokenA, tokenB, amountA, amountB
        });
    }

    createMultiStakePool(tokens, rewards) {
        if (!tokens || tokens.length < 2) {
            console.log('Error: Multi-stake requires at least 2 tokens');
            return false;
        }
        return this._performForgingAction('multiStake', tokens.length * 100, 'multistake', {
            tokens, rewards
        });
    }

    // Synergy methods
    applySynergyBonus(skillName, relatedSkill) {
        const synergies = {
            blockchainEngineering: {
                netrunning: 0.1, // +10% success with Netrunning
                dataMining: 0.05 // +5% Ebits with Data Mining
            },
            defiTrading: {
                dataMining: 0.15, // +15% Ebits with Data Mining
                hardwareFabrication: 0.08 // +8% success with Hardware Fabrication
            },
            cryptoForging: {
                hardwareFabrication: 0.1, // +10% success with Hardware Fabrication
                urbanForaging: 0.07 // +7% Ebits with Urban Foraging
            }
        };

        return synergies[skillName]?.[relatedSkill] || 0;
    }

    // Legacy method aliases for compatibility
    code() {
        return this.createSimpleContract(1);
    }

    trade() {
        return this.executeBasicFlip('ETH/USDC', 100);
    }

    forge() {
        return this.mintBasicToken('MyToken', 1000000);
    }

    // Core action handlers
    _performBlockchainAction(subSkill, complexity, actionType, params = {}) {
        const skill = this.skills.blockchainEngineering;
        const config = this.skillConfigs.blockchainEngineering;

        // Calculate success rate
        const baseSuccess = 1 - this.riskFactors.blockchainEngineering;
        const skillMultiplier = skill.subSkills[subSkill] * 0.05;
        const levelBonus = skill.level * 0.02;
        const successRate = Math.min(baseSuccess + skillMultiplier + levelBonus, 0.95);

        if (Math.random() > successRate) {
            console.log(`Blockchain ${subSkill} failed!`);
            return false;
        }

        // Calculate XP and Ebits
        const dv = this._calculateDV(config.dv, skill.level);
        const xpGained = dv * complexity * config.subSkillMultipliers[subSkill];
        const ebitsGained = this._calculateEbits(config.baseEbits, skill.level, complexity);

        this._gainXP('blockchainEngineering', xpGained);
        this._earnEbits(ebitsGained, `${actionType} creation`);

        // Add to active contracts
        this.activeContracts.push({
            type: actionType,
            subSkill,
            params,
            created: Date.now(),
            dv,
            ebitsGained
        });

        console.log(`Successfully created ${actionType} with ${subSkill}! +${xpGained} XP, +${ebitsGained} Ebits`);
        return true;
    }

    _performTradingAction(subSkill, intensity, actionType, params = {}) {
        const skill = this.skills.defiTrading;
        const config = this.skillConfigs.defiTrading;

        // Calculate success rate with market volatility
        const baseSuccess = 1 - this.riskFactors.defiTrading;
        const marketVolatility = this._getMarketVolatility();
        const adjustedSuccess = baseSuccess - marketVolatility;
        const skillMultiplier = skill.subSkills[subSkill] * 0.04;
        const levelBonus = skill.level * 0.015;
        const successRate = Math.min(Math.max(adjustedSuccess + skillMultiplier + levelBonus, 0.1), 0.9);

        if (Math.random() > successRate) {
            console.log(`Trading ${subSkill} failed! Market conditions unfavorable.`);
            return false;
        }

        // Calculate XP and Ebits with potential bonus
        const dv = this._calculateDV(config.dv, skill.level);
        const xpGained = dv * intensity * 0.1 * config.subSkillMultipliers[subSkill];
        const ebitsGained = this._calculateEbits(config.baseEbits, skill.level, intensity) *
                          (1 + marketVolatility); // Higher volatility = higher rewards

        this._gainXP('defiTrading', xpGained);
        this._earnEbits(ebitsGained, `${actionType} trade`);

        // Add to active trades
        this.activeTrades.push({
            type: actionType,
            subSkill,
            params,
            executed: Date.now(),
            dv,
            ebitsGained,
            marketVolatility
        });

        console.log(`Successfully executed ${actionType} with ${subSkill}! +${xpGained} XP, +${ebitsGained} Ebits`);
        return true;
    }

    _performForgingAction(subSkill, scale, actionType, params = {}) {
        const skill = this.skills.cryptoForging;
        const config = this.skillConfigs.cryptoForging;

        // Calculate success rate
        const baseSuccess = 1 - this.riskFactors.cryptoForging;
        const skillMultiplier = skill.subSkills[subSkill] * 0.03;
        const levelBonus = skill.level * 0.025;
        const successRate = Math.min(baseSuccess + skillMultiplier + levelBonus, 0.85);

        if (Math.random() > successRate) {
            console.log(`Forging ${subSkill} failed! Token creation error.`);
            return false;
        }

        // Calculate XP and Ebits
        const dv = this._calculateDV(config.dv, skill.level);
        const xpGained = dv * scale * 0.08 * config.subSkillMultipliers[subSkill];
        const ebitsGained = this._calculateEbits(config.baseEbits, skill.level, scale);

        this._gainXP('cryptoForging', xpGained);
        this._earnEbits(ebitsGained, `${actionType} creation`);

        // Add to forged tokens
        this.forgedTokens.push({
            type: actionType,
            subSkill,
            params,
            created: Date.now(),
            dv,
            ebitsGained
        });

        console.log(`Successfully forged ${actionType} with ${subSkill}! +${xpGained} XP, +${ebitsGained} Ebits`);
        return true;
    }

    // Utility methods
    _calculateDV(dvRange, level) {
        const progress = Math.min(level / 20, 1); // Max at level 20
        return dvRange.min + (dvRange.max - dvRange.min) * progress;
    }

    _calculateEbits(ebitsRange, level, multiplier = 1) {
        const base = ebitsRange.min + Math.random() * (ebitsRange.max - ebitsRange.min);
        const levelBonus = level * 0.1;
        return Math.floor((base + levelBonus) * multiplier);
    }

    _gainXP(skillName, amount) {
        const skill = this.skills[skillName];
        skill.xp += amount;

        // Level up if enough XP
        while (skill.xp >= skill.xpToNext) {
            skill.xp -= skill.xpToNext;
            skill.level++;
            skill.xpToNext = Math.floor(skill.xpToNext * 1.2); // Exponential growth

            console.log(`${skillName} leveled up to ${skill.level}!`);
        }
    }

    _earnEbits(amount, reason) {
        if (this.scene && this.scene.economy) {
            this.scene.economy.generateEbits(amount, reason);
        }
    }

    _getMarketVolatility() {
        // Simulate market volatility (0.0 to 0.5)
        return Math.random() * 0.5;
    }

    // Information methods
    getSkillLevel(skillName) {
        return this.skills[skillName]?.level || 1;
    }

    getSubSkillLevel(skillName, subSkill) {
        return this.skills[skillName]?.subSkills[subSkill] || 0;
    }

    getSkillInfo(skillName) {
        return this.skills[skillName];
    }

    getActiveContracts() {
        return this.activeContracts;
    }

    getActiveTrades() {
        return this.activeTrades;
    }

    getForgedTokens() {
        return this.forgedTokens;
    }

    getTotalEbitsEarned() {
        return this.activeContracts.reduce((sum, contract) => sum + contract.ebitsGained, 0) +
               this.activeTrades.reduce((sum, trade) => sum + trade.ebitsGained, 0) +
               this.forgedTokens.reduce((sum, token) => sum + token.ebitsGained, 0);
    }

    update() {
        // Clean up old records (older than 24 hours)
        const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);

        this.activeContracts = this.activeContracts.filter(contract =>
            contract.created > oneDayAgo
        );

        this.activeTrades = this.activeTrades.filter(trade =>
            trade.executed > oneDayAgo
        );

        this.forgedTokens = this.forgedTokens.filter(token =>
            token.created > oneDayAgo
        );

        // Update sub-skill progress based on main skill usage
        Object.keys(this.skills).forEach(skillName => {
            const skill = this.skills[skillName];
            const totalSubSkill = Object.values(skill.subSkills).reduce((sum, val) => sum + val, 0);
            if (totalSubSkill > 0) {
                // Gradually increase sub-skill levels based on main skill usage
                Object.keys(skill.subSkills).forEach(subSkill => {
                    skill.subSkills[subSkill] += skill.level * 0.01;
                });
            }
        });
    }
}

export default SkillsCrypto;