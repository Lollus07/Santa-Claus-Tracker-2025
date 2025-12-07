from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch()
    context = browser.new_context(viewport={"width": 375, "height": 812}) # Mobile viewport
    page = context.new_page()

    # 1. Verify App View
    try:
        page.goto("http://localhost:8000/app/index.html")
        page.wait_for_timeout(2000) # Wait for loading

        # Check title
        expect(page).to_have_title("Santa Tracker App")

        # Check grid exists
        expect(page.locator(".grid.grid-cols-2")).to_be_visible()

        # Check some buttons - using specific key data-key if text fails
        # The text "Track Santa" in HTML gets replaced by "Go to Tracker 🚀" from en.json
        expect(page.locator('[data-key="goToTracker"]')).to_be_visible()
        expect(page.locator('[data-key="snakeLabel"]')).to_be_visible()

        page.screenshot(path="verification/app_view.png")
        print("App view verified.")

    except Exception as e:
        print(f"App view verification failed: {e}")

    # 2. Verify Home Page Install Button
    try:
        page_desktop = browser.new_page(viewport={"width": 1280, "height": 720})
        page_desktop.goto("http://localhost:8000/index.html")

        # Simulate beforeinstallprompt event manually since Playwright doesn't trigger it automatically
        page_desktop.evaluate("window.dispatchEvent(new Event('beforeinstallprompt'))")

        # Check if button appears
        install_btn = page_desktop.locator("#install-btn")
        expect(install_btn).to_be_visible()

        page_desktop.screenshot(path="verification/home_install_btn.png")
        print("Home page install button verified.")

    except Exception as e:
        print(f"Home page verification failed: {e}")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
