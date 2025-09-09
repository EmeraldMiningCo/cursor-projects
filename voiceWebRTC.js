class VoiceWebRTC {
    constructor(scene) {
        this.scene = scene;
        this.peerConnections = new Map();
        this.localStream = null;
        this.audioContext = null;
        this.isInitialized = false;
        this.isMuted = false;
        this.volume = 1.0;
        this.connectionStatus = 'disconnected';
        this.eventListeners = new Map();
        this.audioQuality = 'high';
        this.maxPeers = 4;

        // Push-to-talk properties
        this.pushToTalkEnabled = false;
        this.pushToTalkKey = ' '; // Space key
        this.isPushToTalkActive = false;
        this.pushToTalkReleaseDelay = 200; // ms
        this.pushToTalkReleaseTimeout = null;

        // Spatial audio properties
        this.spatialAudioEnabled = false;
        this.listenerPosition = { x: 0, y: 0, z: 0 };
        this.peerPositions = new Map();
        this.spatialAudioNodes = new Map();
        this.audioListener = null;

        // Voice activity detection properties
        this.voiceActivityDetectionEnabled = false;
        this.voiceActivityThreshold = -40; // dB
        this.voiceActivityTimeout = 1000; // ms
        this.voiceActivityTimeoutId = null;
        this.isVoiceActive = false;
        this.voiceActivityAnalyzer = null;
        this.voiceActivityBuffer = new Float32Array(2048);
        this.silenceTimeout = 500; // ms
        this.silenceTimeoutId = null;

        // Keyboard event listeners for push-to-talk
        this.keydownHandler = this.handleKeyDown.bind(this);
        this.keyupHandler = this.handleKeyUp.bind(this);

        this.initialize();
    }

    async initialize() {
        try {
            console.log('Initializing Voice WebRTC...');

            // Request microphone permission
            this.localStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true,
                    sampleRate: 44100,
                    channelCount: 1
                }
            });

            // Initialize audio context for processing
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

            // Set up audio processing chain
            this.setupAudioProcessing();

            this.isInitialized = true;
            this.connectionStatus = 'ready';
            this.emit('initialized', { success: true });

            console.log('Voice WebRTC initialized successfully');

        } catch (error) {
            console.error('Failed to initialize voice chat:', error);
            this.emit('error', { type: 'initialization', error: error.message });
            this.connectionStatus = 'error';
        }
    }

    setupAudioProcessing() {
        if (!this.audioContext || !this.localStream) return;

        const source = this.audioContext.createMediaStreamSource(this.localStream);

        // Create gain node for volume control
        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = this.volume;

        // Create compressor for consistent audio levels
        this.compressor = this.audioContext.createDynamicsCompressor();
        this.compressor.threshold.value = -24;
        this.compressor.knee.value = 30;
        this.compressor.ratio.value = 12;
        this.compressor.attack.value = 0.003;
        this.compressor.release.value = 0.25;

        // Set up spatial audio listener
        this.audioListener = this.audioContext.listener;
        this.audioListener.positionX.value = this.listenerPosition.x;
        this.audioListener.positionY.value = this.listenerPosition.y;
        this.audioListener.positionZ.value = this.listenerPosition.z;

        // Set up voice activity detection analyzer
        this.voiceActivityAnalyzer = this.audioContext.createAnalyser();
        this.voiceActivityAnalyzer.fftSize = 2048;
        this.voiceActivityAnalyzer.smoothingTimeConstant = 0.8;

        // Connect audio processing chain
        source.connect(this.compressor);
        this.compressor.connect(this.gainNode);

        // Connect to voice activity analyzer
        source.connect(this.voiceActivityAnalyzer);

        // Connect to destination (will be modified for spatial audio)
        this.gainNode.connect(this.audioContext.destination);

        // Start voice activity detection if enabled
        if (this.voiceActivityDetectionEnabled) {
            this.startVoiceActivityDetection();
        }
    }

    async connectToPeer(peerId, offer = null) {
        if (!this.isInitialized) {
            throw new Error('Voice WebRTC not initialized');
        }

        if (this.peerConnections.size >= this.maxPeers) {
            throw new Error('Maximum peer connections reached');
        }

        try {
            console.log(`Connecting to peer: ${peerId}`);

            const peerConnection = new RTCPeerConnection({
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'stun:stun1.l.google.com:19302' }
                ]
            });

            // Add local audio track
            this.localStream.getAudioTracks().forEach(track => {
                peerConnection.addTrack(track, this.localStream);
            });

            // Set up event handlers
            peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    this.emit('ice-candidate', {
                        peerId,
                        candidate: event.candidate
                    });
                }
            };

            peerConnection.ontrack = (event) => {
                console.log(`Received audio track from peer: ${peerId}`);
                this.handleRemoteAudio(peerId, event.streams[0]);
            };

            peerConnection.onconnectionstatechange = () => {
                this.handleConnectionStateChange(peerId, peerConnection.connectionState);
            };

            this.peerConnections.set(peerId, peerConnection);

            if (offer) {
                // Handle incoming offer (answer mode)
                await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
                const answer = await peerConnection.createAnswer();
                await peerConnection.setLocalDescription(answer);

                this.emit('answer-created', {
                    peerId,
                    answer: peerConnection.localDescription
                });
            } else {
                // Create outgoing offer
                const offer = await peerConnection.createOffer();
                await peerConnection.setLocalDescription(offer);

                this.emit('offer-created', {
                    peerId,
                    offer: peerConnection.localDescription
                });
            }

        } catch (error) {
            console.error(`Failed to connect to peer ${peerId}:`, error);
            this.emit('error', { type: 'connection', peerId, error: error.message });
        }
    }

    handleRemoteAudio(peerId, stream) {
        if (this.spatialAudioEnabled) {
            this.setupSpatialAudioForPeer(peerId, stream);
        } else {
            // Create audio element for remote peer (non-spatial)
            const audioElement = new Audio();
            audioElement.srcObject = stream;
            audioElement.autoplay = true;
            audioElement.volume = this.volume;

            // Store audio element for later control
            if (!this.peerConnections.get(peerId).audioElement) {
                this.peerConnections.get(peerId).audioElement = audioElement;
            }
        }

        this.emit('remote-audio-received', { peerId, stream });
    }

    setupSpatialAudioForPeer(peerId, stream) {
        if (!this.audioContext) return;

        const peerConnection = this.peerConnections.get(peerId);
        if (!peerConnection) return;

        // Create audio source from stream
        const source = this.audioContext.createMediaStreamSource(stream);

        // Create panner node for 3D spatial positioning
        const panner = this.audioContext.createPanner();
        panner.panningModel = 'HRTF';
        panner.distanceModel = 'inverse';
        panner.refDistance = 1;
        panner.maxDistance = 100;
        panner.rolloffFactor = 1;

        // Set initial position (will be updated by setPeerPosition)
        const position = this.peerPositions.get(peerId) || { x: 0, y: 0, z: 0 };
        panner.positionX.value = position.x;
        panner.positionY.value = position.y;
        panner.positionZ.value = position.z;

        // Create gain node for individual peer volume control
        const gainNode = this.audioContext.createGain();
        gainNode.gain.value = this.volume;

        // Connect spatial audio chain
        source.connect(panner);
        panner.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        // Store spatial audio nodes
        const spatialNodes = {
            source,
            panner,
            gainNode,
            position
        };

        this.spatialAudioNodes.set(peerId, spatialNodes);
        peerConnection.spatialNodes = spatialNodes;
    }

    handleConnectionStateChange(peerId, state) {
        console.log(`Peer ${peerId} connection state: ${state}`);
        this.emit('connection-state-changed', { peerId, state });

        if (state === 'failed' || state === 'disconnected') {
            this.disconnectPeer(peerId);
        }
    }

    disconnectPeer(peerId) {
        const peerConnection = this.peerConnections.get(peerId);
        if (peerConnection) {
            peerConnection.close();

            if (peerConnection.audioElement) {
                peerConnection.audioElement.srcObject = null;
            }
        }

        this.peerConnections.delete(peerId);
        this.emit('peer-disconnected', { peerId });
    }

    disconnectAllPeers() {
        for (const peerId of this.peerConnections.keys()) {
            this.disconnectPeer(peerId);
        }
    }

    mute() {
        if (this.localStream) {
            this.localStream.getAudioTracks().forEach(track => {
                track.enabled = false;
            });
            this.isMuted = true;
            this.emit('muted', { muted: true });
        }
    }

    unmute() {
        if (this.localStream) {
            this.localStream.getAudioTracks().forEach(track => {
                track.enabled = true;
            });
            this.isMuted = false;
            this.emit('muted', { muted: false });
        }
    }

    toggleMute() {
        if (this.isMuted) {
            this.unmute();
        } else {
            this.mute();
        }
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));

        if (this.gainNode) {
            this.gainNode.gain.value = this.volume;
        }

        // Update volume for all remote audio elements
        for (const peerConnection of this.peerConnections.values()) {
            if (peerConnection.audioElement) {
                peerConnection.audioElement.volume = this.volume;
            }
        }

        this.emit('volume-changed', { volume: this.volume });
    }

    setAudioQuality(quality) {
        if (!['low', 'medium', 'high'].includes(quality)) {
            throw new Error('Invalid audio quality. Must be low, medium, or high');
        }

        this.audioQuality = quality;
        this.emit('audio-quality-changed', { quality });

        // In a real implementation, you'd renegotiate connections with new quality
        console.log(`Audio quality changed to ${quality}. Restart required for full effect.`);
    }

    // Event system for handling callbacks
    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);
    }

    off(event, callback) {
        const listeners = this.eventListeners.get(event);
        if (listeners) {
            const index = listeners.indexOf(callback);
            if (index > -1) {
                listeners.splice(index, 1);
            }
        }
    }

    emit(event, data) {
        const listeners = this.eventListeners.get(event);
        if (listeners) {
            listeners.forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            });
        }
    }

    // Utility methods for managing connections
    async handleAnswer(peerId, answer) {
        const peerConnection = this.peerConnections.get(peerId);
        if (peerConnection) {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        }
    }

    async handleICECandidate(peerId, candidate) {
        const peerConnection = this.peerConnections.get(peerId);
        if (peerConnection) {
            await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        }
    }

    // Connection monitoring and quality checks
    checkConnectionQuality() {
        // Check connection quality for all peers
        for (const [peerId, peerConnection] of this.peerConnections) {
            const stats = peerConnection.getStats();
            // In a real implementation, you'd analyze the stats for quality metrics
            this.emit('connection-quality', {
                peerId,
                quality: this.getConnectionQualityFromStats(stats)
            });
        }
    }

    getConnectionQualityFromStats(stats) {
        // Placeholder for connection quality analysis
        // In a real implementation, you'd analyze packet loss, jitter, bandwidth, etc.
        return 'good';
    }

    getPeerStats(peerId) {
        const peerConnection = this.peerConnections.get(peerId);
        if (!peerConnection) {
            return null;
        }

        return {
            peerId,
            connectionState: peerConnection.connectionState,
            iceConnectionState: peerConnection.iceConnectionState,
            hasAudioElement: !!peerConnection.audioElement,
            localDescription: peerConnection.localDescription?.type,
            remoteDescription: peerConnection.remoteDescription?.type
        };
    }

    getAllPeerStats() {
        const stats = {};
        for (const peerId of this.peerConnections.keys()) {
            stats[peerId] = this.getPeerStats(peerId);
        }
        return stats;
    }

    // ===============================
    // PUSH-TO-TALK FUNCTIONALITY
    // ===============================

    enablePushToTalk(key = ' ') {
        if (this.pushToTalkEnabled) {
            this.disablePushToTalk();
        }

        this.pushToTalkEnabled = true;
        this.pushToTalkKey = key;

        // Add keyboard event listeners
        document.addEventListener('keydown', this.keydownHandler);
        document.addEventListener('keyup', this.keyupHandler);

        console.log(`Push-to-talk enabled with key: '${key}'`);
        this.emit('push-to-talk-enabled', { key });
    }

    disablePushToTalk() {
        if (!this.pushToTalkEnabled) return;

        this.pushToTalkEnabled = false;

        // Remove keyboard event listeners
        document.removeEventListener('keydown', this.keydownHandler);
        document.removeEventListener('keyup', this.keyupHandler);

        // Clear any active push-to-talk state
        if (this.isPushToTalkActive) {
            this.releasePushToTalk();
        }

        // Clear timeout
        if (this.pushToTalkReleaseTimeout) {
            clearTimeout(this.pushToTalkReleaseTimeout);
            this.pushToTalkReleaseTimeout = null;
        }

        console.log('Push-to-talk disabled');
        this.emit('push-to-talk-disabled');
    }

    handleKeyDown(event) {
        // Prevent default behavior for the push-to-talk key
        if (event.key === this.pushToTalkKey) {
            event.preventDefault();

            if (!this.isPushToTalkActive) {
                this.activatePushToTalk();
            }

            // Clear any pending release timeout
            if (this.pushToTalkReleaseTimeout) {
                clearTimeout(this.pushToTalkReleaseTimeout);
                this.pushToTalkReleaseTimeout = null;
            }
        }
    }

    handleKeyUp(event) {
        if (event.key === this.pushToTalkKey) {
            event.preventDefault();

            // Add a small delay before releasing to handle key repeat
            this.pushToTalkReleaseTimeout = setTimeout(() => {
                this.releasePushToTalk();
            }, this.pushToTalkReleaseDelay);
        }
    }

    activatePushToTalk() {
        if (!this.pushToTalkEnabled || this.isPushToTalkActive) return;

        this.isPushToTalkActive = true;

        // Unmute if we were muted
        if (this.isMuted) {
            this.wasMutedBeforePushToTalk = true;
            this.unmute();
        } else {
            this.wasMutedBeforePushToTalk = false;
        }

        this.emit('push-to-talk-activated');
    }

    releasePushToTalk() {
        if (!this.isPushToTalkActive) return;

        this.isPushToTalkActive = false;

        // Restore previous mute state if we weren't muted before
        if (this.wasMutedBeforePushToTalk) {
            this.mute();
        }

        this.emit('push-to-talk-released');
    }

    setPushToTalkKey(key) {
        const wasEnabled = this.pushToTalkEnabled;

        if (wasEnabled) {
            this.disablePushToTalk();
        }

        this.pushToTalkKey = key;

        if (wasEnabled) {
            this.enablePushToTalk(key);
        }

        this.emit('push-to-talk-key-changed', { key });
    }

    // ===============================
    // SPATIAL AUDIO FUNCTIONALITY
    // ===============================

    enableSpatialAudio() {
        if (this.spatialAudioEnabled) return;

        this.spatialAudioEnabled = true;

        // Reconnect all existing peers with spatial audio
        for (const [peerId, peerConnection] of this.peerConnections) {
            if (peerConnection.audioElement) {
                // Remove old audio element
                peerConnection.audioElement.srcObject = null;
                peerConnection.audioElement = null;

                // Re-setup with spatial audio
                const stream = peerConnection.getRemoteStreams()[0];
                if (stream) {
                    this.setupSpatialAudioForPeer(peerId, stream);
                }
            }
        }

        console.log('Spatial audio enabled');
        this.emit('spatial-audio-enabled');
    }

    disableSpatialAudio() {
        if (!this.spatialAudioEnabled) return;

        this.spatialAudioEnabled = false;

        // Disconnect spatial audio nodes
        for (const [peerId, spatialNodes] of this.spatialAudioNodes) {
            spatialNodes.source.disconnect();
            spatialNodes.panner.disconnect();
            spatialNodes.gainNode.disconnect();
        }

        this.spatialAudioNodes.clear();

        // Reconnect all peers with regular audio
        for (const [peerId, peerConnection] of this.peerConnections) {
            if (peerConnection.spatialNodes) {
                peerConnection.spatialNodes = null;

                // Re-setup with regular audio
                const stream = peerConnection.getRemoteStreams()[0];
                if (stream) {
                    const audioElement = new Audio();
                    audioElement.srcObject = stream;
                    audioElement.autoplay = true;
                    audioElement.volume = this.volume;
                    peerConnection.audioElement = audioElement;
                }
            }
        }

        console.log('Spatial audio disabled');
        this.emit('spatial-audio-disabled');
    }

    setListenerPosition(x, y, z) {
        this.listenerPosition = { x, y, z };

        if (this.audioListener) {
            this.audioListener.positionX.value = x;
            this.audioListener.positionY.value = y;
            this.audioListener.positionZ.value = z;
        }

        this.emit('listener-position-changed', { position: this.listenerPosition });
    }

    setPeerPosition(peerId, x, y, z) {
        const position = { x, y, z };
        this.peerPositions.set(peerId, position);

        if (this.spatialAudioEnabled) {
            const spatialNodes = this.spatialAudioNodes.get(peerId);
            if (spatialNodes) {
                spatialNodes.panner.positionX.value = x;
                spatialNodes.panner.positionY.value = y;
                spatialNodes.panner.positionZ.value = z;
                spatialNodes.position = position;
            }
        }

        this.emit('peer-position-changed', { peerId, position });
    }

    getPeerPosition(peerId) {
        return this.peerPositions.get(peerId) || { x: 0, y: 0, z: 0 };
    }

    // ===============================
    // VOICE ACTIVITY DETECTION
    // ===============================

    enableVoiceActivityDetection(options = {}) {
        this.voiceActivityDetectionEnabled = true;
        this.voiceActivityThreshold = options.threshold || this.voiceActivityThreshold;
        this.voiceActivityTimeout = options.timeout || this.voiceActivityTimeout;
        this.silenceTimeout = options.silenceTimeout || this.silenceTimeout;

        if (this.voiceActivityAnalyzer) {
            this.startVoiceActivityDetection();
        }

        console.log('Voice activity detection enabled');
        this.emit('voice-activity-detection-enabled', {
            threshold: this.voiceActivityThreshold,
            timeout: this.voiceActivityTimeout,
            silenceTimeout: this.silenceTimeout
        });
    }

    disableVoiceActivityDetection() {
        this.voiceActivityDetectionEnabled = false;

        if (this.voiceActivityTimeoutId) {
            clearTimeout(this.voiceActivityTimeoutId);
            this.voiceActivityTimeoutId = null;
        }

        if (this.silenceTimeoutId) {
            clearTimeout(this.silenceTimeoutId);
            this.silenceTimeoutId = null;
        }

        // Reset voice activity state
        this.isVoiceActive = false;

        console.log('Voice activity detection disabled');
        this.emit('voice-activity-detection-disabled');
    }

    startVoiceActivityDetection() {
        if (!this.voiceActivityAnalyzer || !this.voiceActivityDetectionEnabled) return;

        const analyze = () => {
            if (!this.voiceActivityDetectionEnabled) return;

            // Get frequency data
            this.voiceActivityAnalyzer.getFloatFrequencyData(this.voiceActivityBuffer);

            // Calculate RMS (Root Mean Square) for voice activity detection
            let sum = 0;
            for (let i = 0; i < this.voiceActivityBuffer.length; i++) {
                sum += this.voiceActivityBuffer[i] * this.voiceActivityBuffer[i];
            }
            const rms = Math.sqrt(sum / this.voiceActivityBuffer.length);

            // Convert to dB
            const db = rms > 0 ? 20 * Math.log10(rms) : -Infinity;

            this.checkVoiceActivity(db);

            // Continue analyzing
            requestAnimationFrame(analyze);
        };

        analyze();
    }

    checkVoiceActivity(db) {
        const wasVoiceActive = this.isVoiceActive;
        this.isVoiceActive = db > this.voiceActivityThreshold;

        if (this.isVoiceActive !== wasVoiceActive) {
            if (this.isVoiceActive) {
                // Voice started
                this.handleVoiceStart();
            } else {
                // Voice stopped
                this.handleVoiceStop();
            }
        }
    }

    handleVoiceStart() {
        // Clear any pending silence timeout
        if (this.silenceTimeoutId) {
            clearTimeout(this.silenceTimeoutId);
            this.silenceTimeoutId = null;
        }

        // If we're muted and not in push-to-talk mode, temporarily unmute
        if (this.isMuted && !this.isPushToTalkActive) {
            this.wasAutoMuted = true;
            this.unmute();
        }

        this.emit('voice-activity-started', { db: this.getCurrentAudioLevel() });
    }

    handleVoiceStop() {
        // Start silence timeout
        this.silenceTimeoutId = setTimeout(() => {
            this.handleSilenceTimeout();
        }, this.silenceTimeout);

        this.emit('voice-activity-stopped', { db: this.getCurrentAudioLevel() });
    }

    handleSilenceTimeout() {
        this.silenceTimeoutId = null;

        // Auto-mute after silence timeout if we were auto-unmuted
        if (this.wasAutoMuted && !this.isPushToTalkActive) {
            this.mute();
            this.wasAutoMuted = false;
        }

        this.emit('voice-silence-timeout');
    }

    getCurrentAudioLevel() {
        if (!this.voiceActivityAnalyzer) return -Infinity;

        this.voiceActivityAnalyzer.getFloatFrequencyData(this.voiceActivityBuffer);

        let sum = 0;
        for (let i = 0; i < this.voiceActivityBuffer.length; i++) {
            sum += this.voiceActivityBuffer[i] * this.voiceActivityBuffer[i];
        }
        const rms = Math.sqrt(sum / this.voiceActivityBuffer.length);
        return rms > 0 ? 20 * Math.log10(rms) : -Infinity;
    }

    setVoiceActivityThreshold(threshold) {
        this.voiceActivityThreshold = Math.max(-60, Math.min(0, threshold));
        this.emit('voice-activity-threshold-changed', { threshold: this.voiceActivityThreshold });
    }

    setVoiceActivityTimeout(timeout) {
        this.voiceActivityTimeout = Math.max(100, timeout);
        this.emit('voice-activity-timeout-changed', { timeout: this.voiceActivityTimeout });
    }

    // ===============================
    // CLEANUP AND DISPOSAL
    // ===============================

    dispose() {
        console.log('Disposing Voice WebRTC...');

        // Disable all features
        this.disablePushToTalk();
        this.disableSpatialAudio();
        this.disableVoiceActivityDetection();

        // Stop all tracks
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
        }

        // Close all peer connections
        this.disconnectAllPeers();

        // Clean up audio processing
        if (this.audioContext) {
            this.audioContext.close();
        }

        // Clear event listeners
        this.eventListeners.clear();

        // Clear spatial audio nodes
        this.spatialAudioNodes.clear();
        this.peerPositions.clear();

        this.isInitialized = false;
        this.connectionStatus = 'disposed';

        console.log('Voice WebRTC disposed');
    }

    update() {
        // Update method called by game loop
        // Could be used for periodic maintenance tasks

        // Check if audio context needs to be resumed (required by some browsers)
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        // Emit status update
        this.emit('status-update', {
            connectionStatus: this.connectionStatus,
            peerCount: this.peerConnections.size,
            isMuted: this.isMuted,
            volume: this.volume,
            audioQuality: this.audioQuality,
            // Push-to-talk status
            pushToTalkEnabled: this.pushToTalkEnabled,
            pushToTalkActive: this.isPushToTalkActive,
            pushToTalkKey: this.pushToTalkKey,
            // Spatial audio status
            spatialAudioEnabled: this.spatialAudioEnabled,
            listenerPosition: this.listenerPosition,
            // Voice activity detection status
            voiceActivityDetectionEnabled: this.voiceActivityDetectionEnabled,
            voiceActivityActive: this.isVoiceActive,
            currentAudioLevel: this.getCurrentAudioLevel(),
            voiceActivityThreshold: this.voiceActivityThreshold
        });
    }
}

export default VoiceWebRTC;