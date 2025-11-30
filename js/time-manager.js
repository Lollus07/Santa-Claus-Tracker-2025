const TimeManager = {
    offset: 0,
    synced: false,

    // Initial system time reference to protect against clock changes if sync fails
    initialSystemTime: Date.now(),
    initialPerformanceTime: performance.now(),

    async init() {
        console.log("TimeManager: Initializing...");
        try {
            const serverTime = await this.fetchServerTime();
            // Calculate offset: Server Time - Performance Time
            // When we want current time: Offset + Current Performance Time
            this.offset = serverTime - performance.now();
            this.synced = true;
            console.log("TimeManager: Synced with server. Offset:", this.offset);
        } catch (error) {
            console.warn("TimeManager: Sync failed, falling back to initial system time.", error);
            // Fallback: Use the system time captured at load (initialSystemTime)
            // Offset = Initial System Time - Initial Performance Time
            this.offset = this.initialSystemTime - this.initialPerformanceTime;
            this.synced = false;
        }
    },

    async fetchServerTime() {
        // Try WorldTimeAPI
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s timeout
            const response = await fetch('https://worldtimeapi.org/api/timezone/Etc/UTC', { signal: controller.signal });
            clearTimeout(timeoutId);
            if (!response.ok) throw new Error('WorldTimeAPI failed');
            const data = await response.json();
            return new Date(data.utc_datetime).getTime();
        } catch (e) {
            console.log("WorldTimeAPI failed, trying next...", e);
        }

        // Try TimeAPI.io
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000); // 3s timeout
            const response = await fetch('https://timeapi.io/api/Time/current/zone?timeZone=UTC', { signal: controller.signal });
            clearTimeout(timeoutId);
            if (!response.ok) throw new Error('TimeAPI failed');
            const data = await response.json();
            // TimeAPI returns date without 'Z' sometimes or in different formats, but usually ISO 8601 compatible
            // Let's ensure it's treated as UTC
            let dateStr = data.dateTime;
            if (!dateStr.endsWith('Z') && !dateStr.includes('+')) {
                dateStr += 'Z';
            }
            return new Date(dateStr).getTime();
        } catch (e) {
             console.log("TimeAPI failed", e);
        }

        throw new Error("All time APIs failed");
    },

    getNow() {
        return new Date(this.offset + performance.now());
    }
};
