class Withdrawal {
    constructor(scene) {
        this.scene = scene;
        this.withdrawalRequests = [];
        this.withdrawalFee = 0.05; // 5% fee
        this.minWithdrawal = 10;
        this.maxWithdrawal = 10000;
        this.dailyLimit = 5000;
        this.dailyWithdrawn = 0;
        this.lastWithdrawalTime = 0;
        this.cooldownPeriod = 30000; // 30 seconds cooldown
        this.processingQueue = [];
        this.withdrawalHistory = [];
        this.feeTiers = {
            standard: 0.05, // 5%
            premium: 0.03,  // 3%
            vip: 0.01       // 1%
        };

        // Enhanced features
        this.scheduledWithdrawals = [];
        this.multiCurrencySupport = {
            'ETH': { symbol: 'ETH', decimals: 18, minWithdrawal: 0.01, maxWithdrawal: 100 },
            'BTC': { symbol: 'BTC', decimals: 8, minWithdrawal: 0.0001, maxWithdrawal: 10 },
            'USDT': { symbol: 'USDT', decimals: 6, minWithdrawal: 10, maxWithdrawal: 10000 },
            'GAME': { symbol: 'GAME', decimals: 18, minWithdrawal: 100, maxWithdrawal: 100000 }
        };
        this.defaultCurrency = 'USDT';

        // Security and risk management
        this.securitySettings = {
            require2FA: true,
            maxFailedAttempts: 3,
            lockoutDuration: 3600000, // 1 hour
            suspiciousActivityThreshold: 1000,
            ipWhitelist: [],
            deviceTracking: new Map(),
            multiSigRequired: false,
            multiSigThreshold: 2
        };

        // Network and gas management
        this.networkStatus = {
            congestion: 'normal', // normal, high, critical
            gasPrice: 20, // gwei
            lastUpdate: Date.now()
        };

        // Analytics and monitoring
        this.analytics = {
            totalVolume24h: 0,
            totalFees24h: 0,
            successfulWithdrawals24h: 0,
            failedWithdrawals24h: 0,
            averageProcessingTime: 0,
            peakHours: [14, 15, 20, 21], // Peak withdrawal hours
            fraudAlerts: []
        };

        // Recovery and retry system
        this.retryQueue = [];
        this.maxRetries = 3;
        this.retryDelays = [30000, 60000, 300000]; // 30s, 1m, 5m

        // Webhook and notification system
        this.webhooks = {
            withdrawalCompleted: [],
            withdrawalFailed: [],
            largeWithdrawal: []
        };

        // Geographic and compliance
        this.geographicRestrictions = {
            restrictedCountries: ['NK', 'IR', 'CU'],
            highRiskCountries: ['RU', 'CN', 'VN'],
            kycRequired: false,
            kycLevel: 1
        };

        // Initialize systems
        this.initializeSecurityMonitoring();
        this.initializeNetworkMonitoring();
    }

    // Main withdrawal method with enhanced validation
    batchSkillSend(amount, method = 'standard', priority = false) {
        const validation = this.validateWithdrawal(amount, method);
        if (!validation.valid) {
            console.log(`Withdrawal failed: ${validation.reason}`);
            return { success: false, reason: validation.reason };
        }

        const fee = this.calculateFee(amount, method);
        const totalAmount = amount + fee;

        // Check if player has enough currency including fee
        if (this.scene.player.currency < totalAmount) {
            console.log('Insufficient funds including withdrawal fee');
            return { success: false, reason: 'Insufficient funds including fee' };
        }

        // Process the withdrawal
        const withdrawalRequest = {
            id: this.generateRequestId(),
            amount: amount,
            fee: fee,
            totalAmount: totalAmount,
            method: method,
            timestamp: Date.now(),
            status: 'processing',
            priority: priority
        };

        this.withdrawalRequests.push(withdrawalRequest);
        this.scene.player.currency -= totalAmount;
        this.dailyWithdrawn += amount;

        // Add to processing queue
        if (priority) {
            this.processingQueue.unshift(withdrawalRequest);
        } else {
            this.processingQueue.push(withdrawalRequest);
        }

        console.log(`Withdrawal request queued: ${amount} (fee: ${fee})`);
        return {
            success: true,
            requestId: withdrawalRequest.id,
            estimatedTime: this.getEstimatedProcessingTime()
        };
    }

    // Enhanced validation with multiple checks
    validateWithdrawal(amount, method) {
        // Basic amount validation
        if (typeof amount !== 'number' || amount <= 0) {
            return { valid: false, reason: 'Invalid amount' };
        }

        if (amount < this.minWithdrawal) {
            return { valid: false, reason: `Minimum withdrawal is ${this.minWithdrawal}` };
        }

        if (amount > this.maxWithdrawal) {
            return { valid: false, reason: `Maximum withdrawal is ${this.maxWithdrawal}` };
        }

        // Daily limit check
        if (this.dailyWithdrawn + amount > this.dailyLimit) {
            return { valid: false, reason: `Daily limit exceeded. Remaining: ${this.dailyLimit - this.dailyWithdrawn}` };
        }

        // Cooldown check
        const timeSinceLastWithdrawal = Date.now() - this.lastWithdrawalTime;
        if (timeSinceLastWithdrawal < this.cooldownPeriod) {
            const remainingCooldown = Math.ceil((this.cooldownPeriod - timeSinceLastWithdrawal) / 1000);
            return { valid: false, reason: `Cooldown active. Wait ${remainingCooldown} seconds` };
        }

        // Method validation
        if (!this.feeTiers[method]) {
            return { valid: false, reason: 'Invalid withdrawal method' };
        }

        // Player level requirements for premium methods
        if (method === 'premium' && this.scene.player.level < 10) {
            return { valid: false, reason: 'Premium withdrawals require level 10+' };
        }

        if (method === 'vip' && this.scene.player.level < 25) {
            return { valid: false, reason: 'VIP withdrawals require level 25+' };
        }

        return { valid: true };
    }

    // Calculate fee based on method and amount
    calculateFee(amount, method) {
        let baseFee = this.feeTiers[method] || this.feeTiers.standard;

        // Volume discount for large withdrawals
        if (amount >= 1000) {
            baseFee *= 0.9; // 10% discount
        } else if (amount >= 500) {
            baseFee *= 0.95; // 5% discount
        }

        return Math.round(amount * baseFee * 100) / 100; // Round to 2 decimal places
    }

    // Process queued withdrawals
    processWithdrawals() {
        const now = Date.now();
        const processedRequests = [];

        for (let i = this.processingQueue.length - 1; i >= 0; i--) {
            const request = this.processingQueue[i];
            const processingTime = now - request.timestamp;

            // Simulate processing time (shorter for priority)
            const requiredTime = request.priority ? 5000 : 10000; // 5s or 10s

            if (processingTime >= requiredTime) {
                request.status = 'completed';
                request.completedAt = now;
                this.withdrawalHistory.push(request);
                processedRequests.push(request);
                this.processingQueue.splice(i, 1);

                // Update last withdrawal time
                this.lastWithdrawalTime = now;

                console.log(`Withdrawal completed: ${request.amount} (${request.id})`);
            }
        }

        return processedRequests;
    }

    // Cancel a withdrawal request
    cancelWithdrawal(requestId) {
        const requestIndex = this.withdrawalRequests.findIndex(req => req.id === requestId);
        if (requestIndex === -1) {
            return { success: false, reason: 'Request not found' };
        }

        const request = this.withdrawalRequests[requestIndex];

        // Only allow cancellation if not completed or failed
        if (request.status === 'completed' || request.status === 'failed') {
            return { success: false, reason: 'Cannot cancel completed or failed request' };
        }

        // Refund the amount (minus a small cancellation fee)
        const refundAmount = request.totalAmount * 0.95; // 5% cancellation fee
        this.scene.player.currency += refundAmount;

        request.status = 'cancelled';
        request.cancelledAt = Date.now();

        // Remove from processing queue
        const queueIndex = this.processingQueue.findIndex(req => req.id === requestId);
        if (queueIndex !== -1) {
            this.processingQueue.splice(queueIndex, 1);
        }

        console.log(`Withdrawal cancelled: ${requestId}, refunded: ${refundAmount}`);
        return { success: true, refunded: refundAmount };
    }

    // Get withdrawal statistics
    getWithdrawalStats() {
        const completedRequests = this.withdrawalHistory.filter(req => req.status === 'completed');
        const totalWithdrawn = completedRequests.reduce((sum, req) => sum + req.amount, 0);
        const totalFees = completedRequests.reduce((sum, req) => sum + req.fee, 0);

        return {
            totalWithdrawn: totalWithdrawn,
            totalFees: totalFees,
            requestCount: this.withdrawalRequests.length,
            completedCount: completedRequests.length,
            pendingCount: this.processingQueue.length,
            dailyRemaining: this.dailyLimit - this.dailyWithdrawn,
            averageProcessingTime: this.getAverageProcessingTime()
        };
    }

    // Get estimated processing time for new requests
    getEstimatedProcessingTime() {
        const queueLength = this.processingQueue.length;
        const baseTime = 10000; // 10 seconds base
        const queueMultiplier = Math.min(queueLength * 2, 10); // Max 10x multiplier

        return baseTime * (1 + queueMultiplier);
    }

    // Get average processing time from history
    getAverageProcessingTime() {
        const completedRequests = this.withdrawalHistory.filter(req => req.completedAt);
        if (completedRequests.length === 0) return 0;

        const totalTime = completedRequests.reduce((sum, req) =>
            sum + (req.completedAt - req.timestamp), 0);

        return totalTime / completedRequests.length;
    }

    // Generate unique request ID
    generateRequestId() {
        return `WD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Reset daily limits (call this daily)
    resetDailyLimits() {
        this.dailyWithdrawn = 0;
        console.log('Daily withdrawal limits reset');
    }

    // Get pending withdrawals for a player
    getPendingWithdrawals() {
        return this.processingQueue.map(req => ({
            id: req.id,
            amount: req.amount,
            fee: req.fee,
            method: req.method,
            timestamp: req.timestamp,
            priority: req.priority
        }));
    }

    // Initialize security monitoring system
    initializeSecurityMonitoring() {
        this.failedAttempts = new Map();
        this.suspiciousActivities = [];
        console.log('Security monitoring initialized');
    }

    // Initialize network monitoring
    initializeNetworkMonitoring() {
        // Simulate network monitoring
        setInterval(() => {
            this.updateNetworkStatus();
        }, 30000); // Update every 30 seconds
    }

    // Enhanced withdrawal method with multi-currency support
    batchSkillSend(amount, method = 'standard', priority = false, currency = null, scheduledTime = null) {
        currency = currency || this.defaultCurrency;
        const validation = this.validateWithdrawal(amount, method, currency);

        if (!validation.valid) {
            this.logFailedAttempt();
            console.log(`Withdrawal failed: ${validation.reason}`);
            return { success: false, reason: validation.reason };
        }

        // Security checks
        if (!this.performSecurityChecks(amount, currency)) {
            return { success: false, reason: 'Security check failed' };
        }

        const fee = this.calculateDynamicFee(amount, method, currency);
        const networkFee = this.calculateNetworkFee(currency);
        const totalAmount = amount + fee + networkFee;

        // Check if player has enough currency including fees
        const playerBalance = this.getPlayerBalance(currency);
        if (playerBalance < totalAmount) {
            console.log('Insufficient funds including fees');
            return { success: false, reason: 'Insufficient funds including fees' };
        }

        // Handle scheduled withdrawals
        if (scheduledTime) {
            return this.scheduleWithdrawal(amount, method, currency, scheduledTime, fee, networkFee);
        }

        // Process immediate withdrawal
        const withdrawalRequest = this.createWithdrawalRequest(amount, fee, networkFee, method, currency, priority);

        this.withdrawalRequests.push(withdrawalRequest);
        this.updatePlayerBalance(currency, -totalAmount);
        this.dailyWithdrawn += this.convertToUSD(amount, currency);

        // Add to processing queue
        if (priority) {
            this.processingQueue.unshift(withdrawalRequest);
        } else {
            this.processingQueue.push(withdrawalRequest);
        }

        // Trigger webhooks for large withdrawals
        if (amount >= this.securitySettings.suspiciousActivityThreshold) {
            this.triggerWebhook('largeWithdrawal', withdrawalRequest);
        }

        console.log(`Withdrawal request queued: ${amount} ${currency} (fee: ${fee + networkFee})`);
        return {
            success: true,
            requestId: withdrawalRequest.id,
            estimatedTime: this.getEstimatedProcessingTime(),
            totalCost: totalAmount
        };
    }

    // Create withdrawal request with enhanced data
    createWithdrawalRequest(amount, fee, networkFee, method, currency, priority) {
        return {
            id: this.generateRequestId(),
            amount: amount,
            fee: fee,
            networkFee: networkFee,
            totalAmount: amount + fee + networkFee,
            method: method,
            currency: currency,
            timestamp: Date.now(),
            status: 'processing',
            priority: priority,
            securityData: {
                ip: this.getClientIP(),
                deviceId: this.getDeviceId(),
                userAgent: navigator.userAgent,
                twoFactorVerified: false
            },
            retryCount: 0,
            blockchainTxHash: null
        };
    }

    // Schedule a withdrawal for later
    scheduleWithdrawal(amount, method, currency, scheduledTime, fee, networkFee) {
        const scheduledRequest = {
            id: this.generateRequestId(),
            amount: amount,
            fee: fee,
            networkFee: networkFee,
            method: method,
            currency: currency,
            scheduledTime: scheduledTime,
            createdAt: Date.now(),
            status: 'scheduled'
        };

        this.scheduledWithdrawals.push(scheduledRequest);
        console.log(`Withdrawal scheduled for ${new Date(scheduledTime).toLocaleString()}`);

        return {
            success: true,
            requestId: scheduledRequest.id,
            scheduledTime: scheduledTime
        };
    }

    // Process scheduled withdrawals
    processScheduledWithdrawals() {
        const now = Date.now();
        const dueWithdrawals = this.scheduledWithdrawals.filter(req =>
            req.scheduledTime <= now && req.status === 'scheduled'
        );

        dueWithdrawals.forEach(request => {
            request.status = 'processing';
            this.processingQueue.push(request);
            console.log(`Scheduled withdrawal ${request.id} is now processing`);
        });

        // Remove processed scheduled withdrawals
        this.scheduledWithdrawals = this.scheduledWithdrawals.filter(req =>
            req.scheduledTime > now || req.status !== 'scheduled'
        );
    }

    // Enhanced validation with multi-currency and security checks
    validateWithdrawal(amount, method, currency = null) {
        currency = currency || this.defaultCurrency;

        // Basic amount validation
        if (typeof amount !== 'number' || amount <= 0) {
            return { valid: false, reason: 'Invalid amount' };
        }

        // Currency validation
        if (!this.multiCurrencySupport[currency]) {
            return { valid: false, reason: 'Unsupported currency' };
        }

        const currencyConfig = this.multiCurrencySupport[currency];

        if (amount < currencyConfig.minWithdrawal) {
            return { valid: false, reason: `Minimum withdrawal is ${currencyConfig.minWithdrawal} ${currency}` };
        }

        if (amount > currencyConfig.maxWithdrawal) {
            return { valid: false, reason: `Maximum withdrawal is ${currencyConfig.maxWithdrawal} ${currency}` };
        }

        // Convert to USD for daily limit check
        const usdAmount = this.convertToUSD(amount, currency);
        if (this.dailyWithdrawn + usdAmount > this.dailyLimit) {
            return { valid: false, reason: `Daily limit exceeded. Remaining: ${this.dailyLimit - this.dailyWithdrawn} USD` };
        }

        // Cooldown check
        const timeSinceLastWithdrawal = Date.now() - this.lastWithdrawalTime;
        if (timeSinceLastWithdrawal < this.cooldownPeriod) {
            const remainingCooldown = Math.ceil((this.cooldownPeriod - timeSinceLastWithdrawal) / 1000);
            return { valid: false, reason: `Cooldown active. Wait ${remainingCooldown} seconds` };
        }

        // Method validation
        if (!this.feeTiers[method]) {
            return { valid: false, reason: 'Invalid withdrawal method' };
        }

        // Player level requirements
        if (method === 'premium' && this.scene.player.level < 10) {
            return { valid: false, reason: 'Premium withdrawals require level 10+' };
        }

        if (method === 'vip' && this.scene.player.level < 25) {
            return { valid: false, reason: 'VIP withdrawals require level 25+' };
        }

        // Geographic restrictions
        const countryCode = this.getPlayerCountry();
        if (this.geographicRestrictions.restrictedCountries.includes(countryCode)) {
            return { valid: false, reason: 'Withdrawals not available in your region' };
        }

        // KYC requirements for large amounts
        if (usdAmount >= 1000 && !this.scene.player.kycVerified) {
            return { valid: false, reason: 'KYC verification required for large withdrawals' };
        }

        return { valid: true };
    }

    // Dynamic fee calculation based on network conditions
    calculateDynamicFee(amount, method, currency) {
        let baseFee = this.feeTiers[method] || this.feeTiers.standard;

        // Network congestion multiplier
        const congestionMultiplier = this.getNetworkCongestionMultiplier();

        // Time-based discounts (off-peak hours)
        const timeDiscount = this.getTimeBasedDiscount();

        // Volume discount
        let volumeDiscount = 1.0;
        if (amount >= 1000) {
            volumeDiscount = 0.9; // 10% discount
        } else if (amount >= 500) {
            volumeDiscount = 0.95; // 5% discount
        }

        // Loyalty discount based on withdrawal history
        const loyaltyDiscount = this.getLoyaltyDiscount();

        const finalFee = baseFee * congestionMultiplier * timeDiscount * volumeDiscount * loyaltyDiscount;

        return Math.round(amount * finalFee * 100) / 100;
    }

    // Calculate network-specific fees
    calculateNetworkFee(currency) {
        const baseNetworkFees = {
            'ETH': 0.005,
            'BTC': 0.0005,
            'USDT': 0.001,
            'GAME': 0.01
        };

        const baseFee = baseNetworkFees[currency] || 0.001;
        const congestionMultiplier = this.networkStatus.congestion === 'high' ? 2 :
                                   this.networkStatus.congestion === 'critical' ? 3 : 1;

        return baseFee * congestionMultiplier;
    }

    // Security checks
    performSecurityChecks(amount, currency) {
        const usdAmount = this.convertToUSD(amount, currency);

        // 2FA requirement for large amounts
        if (usdAmount >= 500 && this.securitySettings.require2FA && !this.scene.player.twoFactorVerified) {
            return false;
        }

        // Check for suspicious patterns
        if (this.detectSuspiciousActivity(amount, currency)) {
            this.createFraudAlert('Suspicious withdrawal pattern detected');
            return false;
        }

        // Device tracking
        const deviceId = this.getDeviceId();
        if (!this.securitySettings.deviceTracking.has(deviceId)) {
            this.securitySettings.deviceTracking.set(deviceId, {
                firstSeen: Date.now(),
                withdrawalCount: 0,
                totalWithdrawn: 0
            });
        }

        const deviceData = this.securitySettings.deviceTracking.get(deviceId);
        deviceData.withdrawalCount++;
        deviceData.totalWithdrawn += usdAmount;
        deviceData.lastActivity = Date.now();

        return true;
    }

    // Fraud detection
    detectSuspiciousActivity(amount, currency) {
        const usdAmount = this.convertToUSD(amount, currency);
        const recentWithdrawals = this.withdrawalHistory.filter(req =>
            Date.now() - req.timestamp < 3600000 // Last hour
        );

        // Check for rapid successive withdrawals
        if (recentWithdrawals.length >= 3) {
            const avgAmount = recentWithdrawals.reduce((sum, req) => sum + req.amount, 0) / recentWithdrawals.length;
            if (usdAmount > avgAmount * 2) {
                return true;
            }
        }

        // Check for unusual time patterns
        const hour = new Date().getHours();
        if (!this.analytics.peakHours.includes(hour) && usdAmount >= this.securitySettings.suspiciousActivityThreshold) {
            return true;
        }

        return false;
    }

    // Enhanced processing with retry logic
    processWithdrawals() {
        const now = Date.now();
        const processedRequests = [];
        const failedRequests = [];

        for (let i = this.processingQueue.length - 1; i >= 0; i--) {
            const request = this.processingQueue[i];
            const processingTime = now - request.timestamp;

            // Simulate processing time (shorter for priority)
            const requiredTime = request.priority ? 5000 : 10000; // 5s or 10s

            if (processingTime >= requiredTime) {
                // Simulate random success/failure
                const successRate = this.calculateSuccessRate(request);

                if (Math.random() < successRate) {
                    request.status = 'completed';
                    request.completedAt = now;
                    request.blockchainTxHash = this.generateBlockchainTxHash();
                    this.withdrawalHistory.push(request);
                    processedRequests.push(request);
                    this.processingQueue.splice(i, 1);

                    // Update analytics
                    this.analytics.successfulWithdrawals24h++;
                    this.analytics.totalVolume24h += this.convertToUSD(request.amount, request.currency);
                    this.analytics.totalFees24h += request.fee + request.networkFee;

                    // Trigger webhook
                    this.triggerWebhook('withdrawalCompleted', request);

                    console.log(`Withdrawal completed: ${request.amount} ${request.currency} (${request.id})`);
                } else {
                    // Handle failure with retry logic
                    request.retryCount = (request.retryCount || 0) + 1;

                    if (request.retryCount < this.maxRetries) {
                        // Add to retry queue
                        const retryDelay = this.retryDelays[request.retryCount - 1] || 300000;
                        request.nextRetryTime = now + retryDelay;
                        this.retryQueue.push(request);
                        console.log(`Withdrawal failed, retry ${request.retryCount}/${this.maxRetries} in ${retryDelay/1000}s`);
                    } else {
                        request.status = 'failed';
                        request.failedAt = now;
                        failedRequests.push(request);

                        // Trigger webhook
                        this.triggerWebhook('withdrawalFailed', request);

                        console.log(`Withdrawal permanently failed: ${request.id}`);
                    }

                    this.processingQueue.splice(i, 1);
                }

                // Update last withdrawal time
                this.lastWithdrawalTime = now;
            }
        }

        return { processed: processedRequests, failed: failedRequests };
    }

    // Process retry queue
    processRetryQueue() {
        const now = Date.now();
        const readyRetries = this.retryQueue.filter(req => req.nextRetryTime <= now);

        readyRetries.forEach(request => {
            this.processingQueue.push(request);
            console.log(`Retrying withdrawal ${request.id} (attempt ${request.retryCount + 1})`);
        });

        this.retryQueue = this.retryQueue.filter(req => req.nextRetryTime > now);
    }

    // Calculate success rate based on network conditions and request parameters
    calculateSuccessRate(request) {
        let baseRate = 0.95; // 95% base success rate

        // Network congestion affects success rate
        if (this.networkStatus.congestion === 'high') {
            baseRate *= 0.9;
        } else if (this.networkStatus.congestion === 'critical') {
            baseRate *= 0.8;
        }

        // Priority requests have higher success rate
        if (request.priority) {
            baseRate *= 1.05;
        }

        // VIP method has higher success rate
        if (request.method === 'vip') {
            baseRate *= 1.1;
        }

        return Math.min(baseRate, 0.99); // Cap at 99%
    }

    // Update network status
    updateNetworkStatus() {
        // Simulate network status updates
        const random = Math.random();
        if (random < 0.7) {
            this.networkStatus.congestion = 'normal';
            this.networkStatus.gasPrice = 20 + Math.random() * 10;
        } else if (random < 0.9) {
            this.networkStatus.congestion = 'high';
            this.networkStatus.gasPrice = 40 + Math.random() * 20;
        } else {
            this.networkStatus.congestion = 'critical';
            this.networkStatus.gasPrice = 80 + Math.random() * 40;
        }

        this.networkStatus.lastUpdate = Date.now();
    }

    // Get network congestion multiplier
    getNetworkCongestionMultiplier() {
        switch (this.networkStatus.congestion) {
            case 'high': return 1.5;
            case 'critical': return 2.0;
            default: return 1.0;
        }
    }

    // Get time-based discount
    getTimeBasedDiscount() {
        const hour = new Date().getHours();
        // Off-peak hours: 2 AM - 6 AM
        if (hour >= 2 && hour <= 6) {
            return 0.9; // 10% discount
        }
        return 1.0;
    }

    // Get loyalty discount based on withdrawal history
    getLoyaltyDiscount() {
        const completedCount = this.withdrawalHistory.filter(req => req.status === 'completed').length;

        if (completedCount >= 50) return 0.85; // 15% discount
        if (completedCount >= 25) return 0.9;  // 10% discount
        if (completedCount >= 10) return 0.95; // 5% discount

        return 1.0;
    }

    // Currency conversion utilities
    convertToUSD(amount, currency) {
        const rates = {
            'ETH': 2000,
            'BTC': 30000,
            'USDT': 1,
            'GAME': 0.1
        };
        return amount * (rates[currency] || 1);
    }

    getPlayerBalance(currency) {
        // In a real implementation, this would check the player's wallet balance
        return this.scene.player.currency || 0;
    }

    updatePlayerBalance(currency, amount) {
        // In a real implementation, this would update the player's wallet balance
        this.scene.player.currency = (this.scene.player.currency || 0) + amount;
    }

    // Utility methods
    getClientIP() { return '192.168.1.1'; } // Placeholder
    getDeviceId() { return 'device_' + Math.random().toString(36).substr(2, 9); }
    getPlayerCountry() { return 'US'; } // Placeholder
    generateBlockchainTxHash() { return '0x' + Math.random().toString(16).substr(2, 64); }

    logFailedAttempt() {
        const key = this.getClientIP();
        const attempts = this.failedAttempts.get(key) || 0;
        this.failedAttempts.set(key, attempts + 1);

        if (attempts + 1 >= this.securitySettings.maxFailedAttempts) {
            this.createFraudAlert('Multiple failed withdrawal attempts');
        }
    }

    createFraudAlert(message) {
        const alert = {
            id: this.generateRequestId(),
            message: message,
            timestamp: Date.now(),
            ip: this.getClientIP(),
            severity: 'medium'
        };

        this.analytics.fraudAlerts.push(alert);
        console.warn('Fraud alert:', message);
    }

    triggerWebhook(eventType, data) {
        const webhooks = this.webhooks[eventType] || [];
        webhooks.forEach(webhook => {
            // In a real implementation, this would send HTTP requests
            console.log(`Webhook triggered: ${eventType}`, data);
        });
    }

    // Enhanced statistics
    getWithdrawalStats() {
        const completedRequests = this.withdrawalHistory.filter(req => req.status === 'completed');
        const totalWithdrawn = completedRequests.reduce((sum, req) => sum + this.convertToUSD(req.amount, req.currency), 0);
        const totalFees = completedRequests.reduce((sum, req) => sum + req.fee + req.networkFee, 0);

        // Calculate currency breakdown
        const currencyBreakdown = {};
        completedRequests.forEach(req => {
            currencyBreakdown[req.currency] = (currencyBreakdown[req.currency] || 0) + req.amount;
        });

        return {
            totalWithdrawn: totalWithdrawn,
            totalFees: totalFees,
            requestCount: this.withdrawalRequests.length,
            completedCount: completedRequests.length,
            pendingCount: this.processingQueue.length,
            scheduledCount: this.scheduledWithdrawals.length,
            retryCount: this.retryQueue.length,
            dailyRemaining: this.dailyLimit - this.dailyWithdrawn,
            averageProcessingTime: this.getAverageProcessingTime(),
            currencyBreakdown: currencyBreakdown,
            networkStatus: this.networkStatus,
            securityAlerts: this.analytics.fraudAlerts.length
        };
    }

    // Add webhook URL
    addWebhook(eventType, url) {
        if (!this.webhooks[eventType]) {
            this.webhooks[eventType] = [];
        }
        this.webhooks[eventType].push(url);
        console.log(`Webhook added for ${eventType}: ${url}`);
    }

    // Update method - called every frame
    update(deltaTime) {
        // Process withdrawals in queue
        this.processWithdrawals();

        // Process scheduled withdrawals
        this.processScheduledWithdrawals();

        // Process retry queue
        this.processRetryQueue();

        // Auto-reset daily limits at midnight (simplified)
        const now = new Date();
        if (now.getHours() === 0 && now.getMinutes() === 0) {
            this.resetDailyLimits();
        }

        // Clean up old completed requests (keep last 100)
        if (this.withdrawalHistory.length > 100) {
            this.withdrawalHistory = this.withdrawalHistory.slice(-100);
        }

        // Clean up old analytics data (keep last 24 hours)
        const oneDayAgo = Date.now() - 86400000;
        this.analytics.fraudAlerts = this.analytics.fraudAlerts.filter(alert => alert.timestamp > oneDayAgo);
    }
}

export default Withdrawal;