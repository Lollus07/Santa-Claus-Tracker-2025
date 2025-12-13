from playwright.sync_api import sync_playwright
import time
import subprocess
import os
import signal
import sys

def capture_village_appearance():
    # Start server
    server_process = subprocess.Popen(["python3", "-m", "http.server", "8000"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(2) # Wait for server

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1280, "height": 800})

            page.goto("http://localhost:8000/")

            try:
                page.wait_for_selector("#loading-screen", state="hidden", timeout=10000)
            except:
                pass # Proceed

            # Take screenshot of day mode
            page.screenshot(path="/home/jules/verification/village_day.png")

            # Toggle night
            page.evaluate("document.body.classList.toggle('night')")
            time.sleep(1) # Wait for transition start

            # Take screenshot of night mode (transitioning)
            page.screenshot(path="/home/jules/verification/village_night.png")

            print("Screenshots captured.")
            browser.close()

    finally:
        os.kill(server_process.pid, signal.SIGTERM)

if __name__ == "__main__":
    capture_village_appearance()
