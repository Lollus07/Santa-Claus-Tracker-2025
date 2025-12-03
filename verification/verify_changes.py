from playwright.sync_api import sync_playwright, expect

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # 1. Desktop Verification
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.goto("http://localhost:8000")

        # Check FAB is visible on desktop
        fab = page.locator("div.hidden.lg\\:flex.fixed.bottom-6.right-6")
        expect(fab).to_be_visible()

        # Open Tracker Comparison Modal
        fab.click()

        # Wait for modal content
        modal = page.locator("#trackersComparisonModal")
        expect(modal).to_be_visible()

        # Take screenshot of the modal content
        page.screenshot(path="verification/desktop_comparison_modal.png")
        print("Desktop screenshot taken.")

        # 2. Mobile Verification
        page_mobile = browser.new_page(viewport={"width": 375, "height": 667})
        page_mobile.goto("http://localhost:8000")

        # Check FAB is hidden on mobile
        fab_mobile = page_mobile.locator("div.hidden.lg\\:flex.fixed.bottom-6.right-6")
        expect(fab_mobile).not_to_be_visible()

        # Open Sidebar
        sidebar_toggle = page_mobile.locator("#sidebar-toggle")
        sidebar_toggle.click()

        # Check for new link in sidebar
        sidebar_link = page_mobile.locator("#mobile-sidebar >> text=Tracker Comparison")
        expect(sidebar_link).to_be_visible()

        # Take screenshot of mobile sidebar
        page_mobile.screenshot(path="verification/mobile_sidebar.png")
        print("Mobile screenshot taken.")

        # 3. Debug Mode Verification
        page_debug = browser.new_page()
        page_debug.goto("http://localhost:8000")

        # Click 10 times - switch should NOT appear
        for _ in range(10):
            page_debug.mouse.click(100, 100)
            page_debug.wait_for_timeout(50) # fast clicks

        page_debug.wait_for_timeout(1500) # Wait for logic
        switch = page_debug.locator("#debug-switch-container")
        expect(switch).not_to_be_visible()

        # Click 30 times - switch SHOULD appear
        # Reload to reset counter
        page_debug.reload()
        for _ in range(30):
            page_debug.mouse.click(100, 100)
            page_debug.wait_for_timeout(20) # fast clicks

        # Wait for switch to appear
        try:
            expect(switch).to_be_visible(timeout=5000)
            print("Debug switch appeared after 30 clicks.")
        except AssertionError:
            print("Debug switch did NOT appear after 30 clicks.")

        browser.close()

if __name__ == "__main__":
    run()
