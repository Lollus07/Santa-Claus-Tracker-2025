// App specific logic for the dashboard
// Mainly handling the countdown and potentially navigation if different from main script

document.addEventListener('DOMContentLoaded', () => {
    // Initial Countdown Update
    updateAppCountdown();
    setInterval(updateAppCountdown, 1000);
});

function updateAppCountdown() {
    const timerElement = document.getElementById('timer-app');
    if (!timerElement) return;

    const now = TimeManager.getNow();
    const currentYear = now.getUTCFullYear();
    const christmas = new Date(Date.UTC(currentYear, 11, 25, 0, 0, 0)); // Dec 25th UTC

    if (now.getMonth() === 11 && now.getDate() > 25) {
        christmas.setUTCFullYear(currentYear + 1);
    }

    const diff = christmas - now;

    if (diff <= 0) {
        timerElement.innerText = "Santa has arrived!";
        return;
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
    const modal = document.getElementById('trackerModal');
    const iframe = document.getElementById('tracker-iframe');
    if (modal && iframe) {
        // Point to the tracker index, adjusting path since we are in /app/
        iframe.src = "../tracker/index.html";
        modal.classList.remove('hidden');
        modal.querySelector('.modal-content').classList.add('active'); // Trigger animation if any
    }
}
