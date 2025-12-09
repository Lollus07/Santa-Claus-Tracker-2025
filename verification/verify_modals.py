from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch()
    context = browser.new_context(viewport={"width": 375, "height": 812}) # Mobile viewport
    page = context.new_page()

    try:
        page.goto("http://localhost:8000/app/index.html")
        page.wait_for_timeout(2000)

        # Open a game modal to verify CSS
        page.click("button[onclick=\"openModal('snakeGameModal')\"]")
        page.wait_for_timeout(1000)

        # Verify modal content visibility and style
        modal_content = page.locator("#snakeGameModal .modal-content")
        expect(modal_content).to_be_visible()

        # Check if background color from CSS is applied (beige)
        # Using evaluate to check computed style
        bg_color = modal_content.evaluate("el => getComputedStyle(el).backgroundColor")
        print(f"Modal background color: {bg_color}")

        page.screenshot(path="verification/app_modal_fix.png")
        print("Modal verification screenshot taken.")

    except Exception as e:
        print(f"Modal verification failed: {e}")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
