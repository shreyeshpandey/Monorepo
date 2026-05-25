/**
 * Audio Buffer Manager
 * Collects audio chunks and triggers STT when enough data is collected
 */

class AudioBuffer {
    constructor(options = {}) {
        this.chunks = [];
        this.maxDurationMs = options.maxDurationMs || 10000; // 10 seconds default
        this.startTime = null;
        this.totalBytes = 0;
    }

    addChunk(base64Chunk) {
        if (!this.startTime) {
            this.startTime = Date.now();
        }

        const buffer = Buffer.from(base64Chunk, 'base64');
        this.chunks.push(buffer);
        this.totalBytes += buffer.length;
    }

    shouldFlush() {
        if (!this.startTime) return false;
        const elapsed = Date.now() - this.startTime;
        return elapsed >= this.maxDurationMs || this.totalBytes > 160000; // ~10s of 16kHz audio
    }

    flush() {
        if (this.chunks.length === 0) return null;

        const combinedBuffer = Buffer.concat(this.chunks);

        // Reset
        this.chunks = [];
        this.startTime = null;
        this.totalBytes = 0;

        return combinedBuffer;
    }

    reset() {
        this.chunks = [];
        this.startTime = null;
        this.totalBytes = 0;
    }
}

module.exports = AudioBuffer;
