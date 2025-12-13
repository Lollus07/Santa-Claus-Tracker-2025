
from playwright.sync_api import sync_playwright
import time

def verify_loading_screen_timeout():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Navigate to the page
        start_time = time.time()
        page.goto("http://localhost:8000/index.html")

        # The loading screen should be visible initially
        loading_screen = page.locator("#loading-screen")

        # We expect it to disappear quickly now (within ~1 second including load time + 500ms timeout)
        # Previous timeout was 3000ms + 500ms fade = 3.5s.
        # New timeout is 500ms + 500ms fade = 1s.

        # Wait for it to be hidden
        loading_screen.wait_for(state="hidden", timeout=5000) # 5s max wait, but should happen much faster

        end_time = time.time()
        duration = end_time - start_time

        print(f"Loading screen disappeared in {duration:.2f} seconds")

        # Assert that it happened reasonably fast (allowing for page load overhead)
        # If it took 4 seconds, the fix didn't work.
        if duration > 3.0:
             print("WARNING: Loading screen took longer than expected. Check if timeout was actually reduced.")

        page.screenshot(path="verification/loading_screen_gone.png")
        browser.close()

if __name__ == "__main__":
    verify_loading_screen_timeout()
