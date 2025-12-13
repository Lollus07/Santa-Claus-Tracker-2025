
from playwright.sync_api import sync_playwright
import time

def verify_ground_stability():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Navigate to the page
        page.goto("http://localhost:8000/index.html")

        # Wait for loading to finish
        page.wait_for_selector("#loading-screen", state="hidden")

        # Check computed style of ground
        ground = page.locator(".desktop-ground")

        # Verify transition is none
        transition = ground.evaluate("el => getComputedStyle(el).transition")
        print(f"Ground Transition: {transition}")

        # Verify transform is translateZ(0) (or matrix equivalent)
        transform = ground.evaluate("el => getComputedStyle(el).transform")
        print(f"Ground Transform: {transform}")

        # Take screenshot to ensure it looks correct
        page.screenshot(path="verification/ground_stable.png")

        browser.close()

if __name__ == "__main__":
    verify_ground_stability()
