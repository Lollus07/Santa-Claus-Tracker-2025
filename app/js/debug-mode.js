(function() {
    let clickCount = 0;
    let clickTimer = null;
    let debugSwitch = null;

    document.addEventListener('click', () => {
        // If the switch is already revealed, do nothing on clicks
        if (debugSwitch) return;

        clickCount++;

        // Reset count if too much time passes between clicks
        clearTimeout(clickTimer);
        clickTimer = setTimeout(() => {
            clickCount = 0;
        }, 1000); // 1 second timeout

        if (clickCount === 30) {
            clickCount = 0;
            revealDebugSwitch();
        }
    });

    function revealDebugSwitch() {
        if (debugSwitch) return;

        debugSwitch = document.createElement('div');
        debugSwitch.id = 'debug-switch-container';
        debugSwitch.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 10001;
            font-family: sans-serif;
            background: white;
            padding: 10px;
            border-radius: 20px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 10px;
        `;

        debugSwitch.innerHTML = `
            <span style="font-size: 14px; font-weight: bold; color: #333;">Real Time</span>
            <label class="switch" style="position: relative; display: inline-block; width: 40px; height: 20px;">
                <input type="checkbox" id="debug-toggle" checked style="opacity: 0; width: 0; height: 0;">
                <span class="slider round" style="position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; border-radius: 20px;">
                    <span class="slider-knob" style="position: absolute; content: ''; height: 16px; width: 16px; left: 2px; bottom: 2px; background-color: white; transition: .4s; border-radius: 50%;"></span>
                </span>
            </label>
        `;

        // Add dynamic styles for the switch animation
        const style = document.createElement('style');
        style.innerHTML = `
            #debug-toggle:checked + .slider {
                background-color: #28a745;
            }
            #debug-toggle:checked + .slider .slider-knob {
                transform: translateX(20px);
            }
        `;
        debugSwitch.appendChild(style);
        document.body.appendChild(debugSwitch);

        // Switch Event Listener
        const toggle = debugSwitch.querySelector('#debug-toggle');
        toggle.addEventListener('change', (e) => {
            if (!e.target.checked) {
                // Switch turned OFF -> Enter Manual Mode (Open Panel)
                openDebugPanel();
            } else {
                // Switch turned ON -> Back to Real Time (Close Panel)
                closeDebugPanel();
                TimeManager.resetTime();
            }
        });
    }

    function openDebugPanel() {
        if (document.getElementById('debug-modal')) return;

        const panel = document.createElement('div');
        panel.id = 'debug-modal'; // Keeping ID for compatibility if needed, but styling as panel
        panel.style.cssText = `
            position: fixed;
            bottom: 80px; /* Above the switch */
            right: 20px;
            width: 300px;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
            z-index: 10000;
            color: black;
            font-family: sans-serif;
            padding: 20px;
            text-align: center;
        `;

        panel.innerHTML = `
            <h2 style="margin-top: 0; color: #d2691e; font-size: 18px;">🎅 Secret Debug Mode</h2>
            <p style="font-size: 14px; margin-bottom: 10px;">Set a custom time for testing:</p>
            <input type="datetime-local" id="debug-time-input" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ccc; border-radius: 4px;">
            <div style="display: flex; justify-content: space-between; margin-top: 10px;">
                <button id="debug-reset-btn" style="padding: 6px 12px; background: #6c757d; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;">Reset</button>
                <button id="debug-apply-btn" style="padding: 6px 12px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 14px;">Apply</button>
            </div>
            <button id="debug-close-btn" style="margin-top: 15px; background: none; border: none; color: #888; text-decoration: underline; cursor: pointer; font-size: 12px;">Close (Restore Real Time)</button>
        `;

        document.body.appendChild(panel);

        // Pre-fill with current "TimeManager" time
        updateTimeInput();

        // Event Listeners
        document.getElementById('debug-apply-btn').addEventListener('click', () => {
            const inputVal = document.getElementById('debug-time-input').value;
            if (inputVal) {
                const newTime = new Date(inputVal).getTime();
                TimeManager.setManualTime(newTime);
                const btn = document.getElementById('debug-apply-btn');
                const originalText = btn.innerText;
                btn.innerText = "Applied!";
                setTimeout(() => btn.innerText = originalText, 1000);
            }
        });

        document.getElementById('debug-reset-btn').addEventListener('click', () => {
            TimeManager.resetTime();
            updateTimeInput();
            const btn = document.getElementById('debug-reset-btn');
            const originalText = btn.innerText;
            btn.innerText = "Reset!";
            setTimeout(() => btn.innerText = originalText, 1000);
        });

        document.getElementById('debug-close-btn').addEventListener('click', () => {
             // Close button -> Turn switch ON (Real Time) -> Reset Time
             const toggle = document.querySelector('#debug-toggle');
             if (toggle) {
                 toggle.checked = true;
                 closeDebugPanel();
                 TimeManager.resetTime();
             }
        });
    }

    function updateTimeInput() {
        const input = document.getElementById('debug-time-input');
        if (!input) return;

        const now = TimeManager.getNow();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        input.value = `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    function closeDebugPanel() {
        const panel = document.getElementById('debug-modal');
        if (panel) {
            panel.remove();
        }
    }
})();
