(function() {
    let clickCount = 0;
    let clickTimer = null;

    document.addEventListener('click', () => {
        clickCount++;

        // Reset count if too much time passes between clicks
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => {
            clickCount = 0;
        }, 1000); // 1 second timeout

        if (clickCount === 10) {
            clickCount = 0;
            openDebugModal();
        }
    });

    function openDebugModal() {
        if (document.getElementById('debug-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'debug-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            color: black;
            font-family: sans-serif;
        `;

        modal.innerHTML = `
            <div style="background: white; padding: 20px; border-radius: 8px; width: 300px; text-align: center;">
                <h2 style="margin-top: 0; color: #d2691e;">🎅 Secret Debug Mode</h2>
                <p>Set a custom time for testing:</p>
                <input type="datetime-local" id="debug-time-input" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
                <div style="display: flex; justify-content: space-between; margin-top: 10px;">
                    <button id="debug-reset-btn" style="padding: 8px 16px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer;">Reset</button>
                    <button id="debug-apply-btn" style="padding: 8px 16px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer;">Apply</button>
                </div>
                <button id="debug-close-btn" style="margin-top: 10px; background: none; border: none; color: #888; text-decoration: underline; cursor: pointer;">Close</button>
            </div>
        `;

        document.body.appendChild(modal);

        // Pre-fill with current "TimeManager" time
        const now = TimeManager.getNow();
        // Format for datetime-local: YYYY-MM-DDTHH:mm
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        document.getElementById('debug-time-input').value = `${year}-${month}-${day}T${hours}:${minutes}`;

        // Event Listeners
        document.getElementById('debug-apply-btn').addEventListener('click', () => {
            const inputVal = document.getElementById('debug-time-input').value;
            if (inputVal) {
                const newTime = new Date(inputVal).getTime();
                TimeManager.setManualTime(newTime);
                alert(`Time set to ${new Date(newTime).toLocaleString()}`);
                closeDebugModal();
            }
        });

        document.getElementById('debug-reset-btn').addEventListener('click', () => {
            TimeManager.resetTime();
            alert("Time reset to real server time.");
            closeDebugModal();
        });

        document.getElementById('debug-close-btn').addEventListener('click', closeDebugModal);
    }

    function closeDebugModal() {
        const modal = document.getElementById('debug-modal');
        if (modal) {
            modal.remove();
        }
    }
})();
