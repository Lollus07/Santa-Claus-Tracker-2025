// App specific logic for the dashboard
// Mainly handling the countdown and potentially navigation if different from main script

document.addEventListener('DOMContentLoaded', () => {
    // Initial Countdown Update
    updateAppCountdown();
    setInterval(updateAppCountdown, 1000);

    // Initialize Notifications on first user interaction to comply with browser policy
    // The user requested "the browser asks", but browsers block this on load.
    // We bind it to the first click anywhere.
    function triggerNotificationPermission() {
        if (typeof NotificationsManager !== 'undefined') {
            NotificationsManager.requestPermission().then(granted => {
                if (granted) {
                     // Permission granted or already granted
                     console.log("Notification flow started");
                }
            });
        }
        document.removeEventListener('click', triggerNotificationPermission);
        document.removeEventListener('touchstart', triggerNotificationPermission);
    }

    // Check if we already have permission, if so init immediately
    if (Notification.permission === 'granted' && typeof NotificationsManager !== 'undefined') {
        NotificationsManager.init();
    } else {
        // Otherwise wait for interaction
        document.addEventListener('click', triggerNotificationPermission);
        document.addEventListener('touchstart', triggerNotificationPermission);
    }
});

function updateAppCountdown() {
    const timerElement = document.getElementById('timer-app');
    if (!timerElement) return;

    const now = TimeManager.getNow();
    const currentYear = now.getUTCFullYear();
    // Target: Dec 24th, 08:00 CET. CET is UTC+1. So 07:00 UTC.
    const christmas = new Date(Date.UTC(currentYear, 11, 24, 7, 0, 0));

    if (now.getMonth() === 11 && now.getDate() > 25) {
        christmas.setUTCFullYear(currentYear + 1);
    }

    const diff = christmas - now;
    const trackerBtn = document.getElementById('app-tracker-btn');

    if (diff <= 0) {
        timerElement.innerText = "Santa is on his way!";
        if (trackerBtn) trackerBtn.classList.remove('locked');
        return;
    }

    if (trackerBtn && !trackerBtn.classList.contains('locked')) {
        trackerBtn.classList.add('locked');
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    timerElement.innerText = `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

// Function to handle opening the tracker modal
// This duplicates some logic from script.js but ensures it works in the app context
function openTrackerModal() {
    const btn = document.getElementById('app-tracker-btn');
    if (btn && btn.classList.contains('locked')) {
        // Reuse showCustomAlert if available (from script.js scope if loaded), or simple alert
        if (typeof showCustomAlert === 'function') {
            showCustomAlert("Santa hasn't taken off yet!", "info");
        } else {
            alert("Santa hasn't taken off yet!");
        }
        return;
    }

    const modal = document.getElementById('trackerModal');
    const iframe = document.getElementById('tracker-iframe');
    if (modal && iframe) {
        // Point to the tracker index, adjusting path since we are in /app/
        iframe.src = "../tracker/index.html";
        modal.classList.remove('hidden');
        modal.querySelector('.modal-content').classList.add('active'); // Trigger animation if any
    }
}
