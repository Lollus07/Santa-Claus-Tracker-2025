const NotificationsManager = (function() {
    const API_URL = 'https://api.npoint.io/c71f47d6f9762105a5d0';
    const DEPARTURE_TIME = new Date('2025-12-24T08:00:00+01:00').getTime();
    const ARRIVAL_THRESHOLD_KM = 20; // Notify if within 20km
    const POLLING_INTERVAL = 60000; // Check every minute

    let userLocation = null;
    let santaData = null;
    let hasNotifiedDeparture = false;
    let visitedStops = new Set(); // Keep track of notified stops to avoid spam

    // Load state from localStorage
    try {
        const storedLoc = localStorage.getItem('user_location');
        if (storedLoc) userLocation = JSON.parse(storedLoc);

        const storedVisited = localStorage.getItem('notified_stops');
        if (storedVisited) visitedStops = new Set(JSON.parse(storedVisited));

        hasNotifiedDeparture = localStorage.getItem('notified_departure') === 'true';
    } catch (e) {
        console.error("Error loading notification state", e);
    }

    function saveState() {
        if (userLocation) localStorage.setItem('user_location', JSON.stringify(userLocation));
        localStorage.setItem('notified_stops', JSON.stringify([...visitedStops]));
        localStorage.setItem('notified_departure', hasNotifiedDeparture);
    }

    function haversineDistance(coords1, coords2) {
        function toRad(x) { return x * Math.PI / 180; }
        const R = 6371; // km
        const dLat = toRad(coords2.lat - coords1.lat);
        const dLon = toRad(coords2.lng - coords1.lng);
        const lat1 = toRad(coords1.lat);
        const lat2 = toRad(coords2.lat);

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    function registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/service-worker.js')
                .then(registration => {
                    console.log('Service Worker Registered (NotificationsManager):', registration.scope);
                })
                .catch(error => {
                    console.error('Service Worker Registration Failed (NotificationsManager):', error);
                });
        }
    }

    async function requestPermission() {
        if (!('Notification' in window)) return false;

        registerServiceWorker(); // Ensure SW is registered

        const result = await Notification.requestPermission();
        if (result === 'granted') {
            console.log("Notification permission granted");
            updateLocation();
            startPolling();
            // Test notification
            // showNotification("Notifiche Attive!", "Ti avviseremo quando Babbo Natale parte o è vicino a te.");
        }
        return result === 'granted';
    }

    function updateLocation() {
        if (!('geolocation' in navigator)) return;

        navigator.geolocation.getCurrentPosition(position => {
            userLocation = {
                lat: position.coords.latitude,
                lng: position.coords.longitude
            };
            saveState();
            console.log("User location updated for notifications");
        }, err => {
            console.error("Geolocation error", err);
        });
    }

    async function showNotification(title, body) {
        if (Notification.permission !== 'granted') return;

        try {
            const reg = await navigator.serviceWorker.ready;
            const notificationOptions = {
                body: body,
                // Use absolute path or root-relative path for icons
                icon: 'app/icon-192.svg',
                badge: 'app/icon-192.svg',
                vibrate: [200, 100, 200],
                tag: 'santa-tracker-' + Date.now(),
                data: {
                    url: window.location.pathname.includes('/app/') ? '/app/' : '/'
                }
            };

            if (reg && reg.showNotification) {
                await reg.showNotification(title, notificationOptions);
            } else {
                new Notification(title, notificationOptions);
            }
        } catch (e) {
            console.error("Notification failed", e);
        }
    }

    async function fetchSantaData() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) return null;
            return await response.json();
        } catch (e) {
            console.error("Failed to fetch Santa data", e);
            return null;
        }
    }

    async function checkStatus() {
        const now = (typeof TimeManager !== 'undefined') ? TimeManager.getNow().getTime() : Date.now();

        // 1. Check Departure
        if (!hasNotifiedDeparture && now >= DEPARTURE_TIME) {
            showNotification("Babbo Natale è Partito! 🎅", "Il viaggio intorno al mondo è iniziato! Segui la slitta!");
            hasNotifiedDeparture = true;
            saveState();
        }

        // 2. Check Arrival (only if we have location and data)
        if (userLocation) {
            if (!santaData) {
                santaData = await fetchSantaData();
            }

            if (santaData && santaData.destinations) {
                // Unwrap longitude logic similar to tracker
                let lastUnwrappedLng = 0;
                // We need to re-process unwrapping every time or cache it.
                // Since this is a lightweight loop, we can just find current position.
                // Actually, for "Arrival", we just need to check if any stop is close to user and "active"

                // Find current stop
                // Logic: Find the stop where Arrival <= Now < Departure (On Ground)
                // or where Departure Previous < Now < Arrival Next (In Flight)

                // Simplified: Check all stops. If we are within range of a stop that is "happening now" or "just happened"

                for (const dest of santaData.destinations) {
                    const arrival = new Date(dest.arrival).getTime();
                    const departure = new Date(dest.departure).getTime();

                    // Check if this stop is "active" (Santa is there or just arriving)
                    // Let's say we notify if Santa arrives (Now >= Arrival)
                    // and we haven't notified for this specific city yet.
                    // And it's not "too old" (e.g. within last 30 mins)

                    if (now >= arrival && now <= departure + 1800000) { // Up to 30 mins after departure we can still say "was here" or "is here"
                        if (visitedStops.has(dest.city)) continue;

                        const dist = haversineDistance(userLocation, dest.location);
                        if (dist <= ARRIVAL_THRESHOLD_KM) {
                            showNotification("Babbo Natale è Qui! 🏠", `È stato avvistato a ${dest.city}! Corri a letto!`);
                            visitedStops.add(dest.city);
                            saveState();
                        }
                    }
                }
            }
        }
    }

    function startPolling() {
        // Initial check
        checkStatus();
        // Loop
        setInterval(checkStatus, POLLING_INTERVAL);
    }

    function init() {
        // Only start if we already have permission, otherwise wait for user action
        if (Notification.permission === 'granted') {
            updateLocation();
            startPolling();
        }
    }

    // Expose public methods
    return {
        init: init,
        requestPermission: requestPermission,
        // For debugging
        checkStatus: checkStatus
    };
})();
