const TimeManager = {
    realOffset: 0,
    activeOffset: 0,
    synced: false,
    disabled: false,

    // Initial system time reference to protect against clock changes if sync fails
    initialSystemTime: Date.now(),
    initialPerformanceTime: performance.now(),

    async init() {
        console.log("TimeManager: Initializing...");

        if (localStorage.getItem('santa_time_manager_disabled') === 'true') {
            console.warn("TimeManager: Fully DISABLED by user settings. Using raw system time.");
            this.disabled = true;
            this.synced = false;
            return;
        }

        while (!this.synced) {
            try {
                const serverTime = await this.fetchServerTime();
                // Calculate offset: Server Time - Performance Time
                this.realOffset = serverTime - performance.now();
                this.activeOffset = this.realOffset;
                this.synced = true;
                console.log("TimeManager: Synced with server. Offset:", this.activeOffset);
            } catch (error) {
                console.warn("TimeManager: Sync failed. Retrying in 2 seconds...", error);
                // Do NOT fall back to system time. Wait and retry.
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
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

        // Try Site Server Header (HEAD request)
        // This is very reliable as it uses the server hosting the site.
        try {
            console.log("Trying site server time...");
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);

            // Append random query param and use no-store to bypass cache
            const cacheBuster = '?t=' + new Date().getTime();
            const response = await fetch(window.location.href + cacheBuster, {
                method: 'HEAD',
                signal: controller.signal,
                cache: 'no-store'
            });
            clearTimeout(timeoutId);

            const dateHeader = response.headers.get('Date');
            if (dateHeader) {
                const serverTime = new Date(dateHeader).getTime() + 16000; // Add 16 seconds to compensate for cache delay
                if (!isNaN(serverTime)) {
                    console.log("Synced via Server Header (+16s adjustment)");
                    return serverTime;
                }
            }
        } catch (e) {
            console.log("Site Server Time failed", e);
        }

        throw new Error("All time APIs failed");
    },

    getNow() {
        if (this.disabled) {
            return new Date();
        }
        // If not synced yet (and not disabled), this might return an invalid date
        // But the app logic waits for init() to complete, so synced should be true here.
        if (!this.synced) {
             console.warn("TimeManager: getNow called before sync!");
             return new Date(this.initialSystemTime + (performance.now() - this.initialPerformanceTime));
        }
        return new Date(this.activeOffset + performance.now());
    },

    setManualTime(timestamp) {
        if (!timestamp) return;
        // activeOffset = targetTime - performance.now()
        // so getNow() -> (targetTime - now) + now = targetTime
        this.activeOffset = timestamp - performance.now();
        console.log("TimeManager: Manual time set to", new Date(timestamp));
    },

    resetTime() {
        this.activeOffset = this.realOffset;
        console.log("TimeManager: Time reset to real/synced time.");
    }
};
