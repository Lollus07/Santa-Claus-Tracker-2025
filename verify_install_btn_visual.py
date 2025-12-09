from playwright.sync_api import sync_playwright
import os

def verify_visual():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Set a standard desktop viewport
        page = browser.new_page(viewport={"width": 1280, "height": 720})

        # Load the page
        url = f"file://{os.getcwd()}/index.html"
        page.goto(url)

        # Inject script to force the button to be visible (normally requires beforeinstallprompt)
        page.evaluate("document.getElementById('install-btn').style.display = 'flex'")
        page.evaluate("document.getElementById('install-btn').classList.remove('hidden')")

        # Take a screenshot of the top right area
        screenshot_path = "verification_install_btn.png"
        page.screenshot(path=screenshot_path)
        print(f"Screenshot saved to {screenshot_path}")
        browser.close()

if __name__ == "__main__":
    verify_visual()
