from playwright.sync_api import sync_playwright
import time
import subprocess
import os
import signal

def verify_reload_bg():
    # Start server
    server_process = subprocess.Popen(["python3", "-m", "http.server", "8000"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(2)

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1280, "height": 800})

            page.goto("http://localhost:8000/")

            # Wait for init
            time.sleep(1)

            # Check if transition is active on body
            # We can't easily check "is animating" without screenshots, but we can check the computed style 'transition'
            # Note: The script sets it to '' (empty) which maps to CSS rule, OR 'none'.

            # However, the key test is visual. Let's capture the load sequence.
            print("Reloading to capture sequence...")
            page.reload()

            # Capture immediately
            for i in range(10):
                page.screenshot(path=f"verification/reload_seq_{i}.png")
                time.sleep(0.1)

            print("Captured reload sequence.")
            browser.close()

    finally:
        os.kill(server_process.pid, signal.SIGTERM)

if __name__ == "__main__":
    verify_reload_bg()
