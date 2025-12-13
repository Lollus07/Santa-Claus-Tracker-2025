from playwright.sync_api import sync_playwright
import time
import subprocess
import os
import signal
import sys

def verify_stability():
    # Start server
    server_process = subprocess.Popen(["python3", "-m", "http.server", "8000"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(2) # Wait for server

    try:
        with sync_playwright() as p:
            # Launch with specific viewport to simulate desktop
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1280, "height": 800})

            try:
                page.goto("http://localhost:8000/", timeout=10000)
            except Exception as e:
                print(f"Error navigating: {e}")
                sys.exit(1)

            # Wait for loading
            try:
                page.wait_for_selector("#loading-screen", state="hidden", timeout=10000)
                print("Loaded.")
            except:
                print("Timeout waiting for loading screen")
                # Continue anyway to check

            # Get initial position of a reference building (e.g., Stables)
            stables = page.locator("#stables")
            box_start = stables.bounding_box()
            print(f"Start Box: {box_start}")

            if not box_start:
                print("Error: Could not find stables")
                sys.exit(1)

            # Trigger transition (Click Sun/Moon)
            # Default is Day, so click Sun to toggle? Or just wait if it auto-toggles?
            # The script toggles via class 'night' on body usually.
            # Let's click the Sun/Moon if visible.
            # Actually, I can just programmatically toggle the class to force the background transition
            # which caused the lag/jitter.

            print("Toggling Night Mode...")
            page.evaluate("document.body.classList.toggle('night')")

            # Measure during transition
            stable = True
            for i in range(10):
                box_current = stables.bounding_box()
                if not box_current:
                    print("Lost element")
                    stable = False
                    break

                # Allow sub-pixel float differences, but strictly < 1px
                if abs(box_current['x'] - box_start['x']) > 1 or abs(box_current['y'] - box_start['y']) > 1:
                    print(f"FAILURE: Movement detected at step {i}: {box_current}")
                    stable = False
                    break
                time.sleep(0.3) # Total check ~3s (duration of transition)

            if stable:
                print("SUCCESS: Village remained stable.")

            browser.close()

    finally:
        os.kill(server_process.pid, signal.SIGTERM)

if __name__ == "__main__":
    verify_stability()
