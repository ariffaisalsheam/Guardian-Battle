// Simple sound manager for battle sounds
// Using placeholder functions that can be replaced with actual audio library

class SoundManager {
    constructor() {
        this.muted = false;
        this.volume = 0.5;
        this.sounds = {};
    }

    // Initialize audio (optional - can load sounds here if using actual files)
    init() {
        // Placeholder - could initialize Howler.js or Web Audio API here
        console.log('Sound manager initialized');
    }

    play(soundName) {
        if (this.muted) return;

        // Placeholder console feedback
        // In production, you would load/play actual sound files
        console.log(`🔊 Playing sound: ${soundName}`);

        // Example: Using Web Audio API for simple beeps
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // Different frequencies for different sounds
            switch (soundName) {
                case 'attack':
                    oscillator.frequency.value = 200;
                    gainNode.gain.value = this.volume * 0.1;
                    break;
                case 'special':
                    oscillator.frequency.value = 400;
                    gainNode.gain.value = this.volume * 0.15;
                    break;
                case 'heal':
                    oscillator.frequency.value = 600;
                    gainNode.gain.value = this.volume * 0.1;
                    break;
                case 'victory':
                    oscillator.frequency.value = 800;
                    gainNode.gain.value = this.volume * 0.2;
                    break;
                case 'defeat':
                    oscillator.frequency.value = 100;
                    gainNode.gain.value = this.volume * 0.15;
                    break;
                case 'critHit':
                    oscillator.frequency.value = 1000;
                    gainNode.gain.value = this.volume * 0.2;
                    break;
                default:
                    oscillator.frequency.value = 440;
                    gainNode.gain.value = this.volume * 0.1;
            }

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (err) {
            // Silent fail if audio context not supported
        }
    }

    setVolume(level) {
        this.volume = Math.max(0, Math.min(1, level));
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }

    setMuted(muted) {
        this.muted = muted;
    }
}

// Export a singleton instance
export const soundManager = new SoundManager();
soundManager.init();
