
import os
from playwright.sync_api import sync_playwright

def verify_transitions_disabled():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Mock time to ensure Night mode (e.g., 20:00)
        # We need a context to inject the script
        context = browser.new_context()

        # Override Date to force night time (2024-12-24 20:00:00)
        # This ensures initDayNightCycle sets 'night' class.
        context.add_init_script("""
            const originalDate = Date;
            class MockDate extends originalDate {
                constructor(...args) {
                    if (args.length === 0) {
                        return new originalDate('2024-12-24T20:00:00');
                    }
                    return new originalDate(...args);
                }
                static now() {
                    return new originalDate('2024-12-24T20:00:00').getTime();
                }
            }
            window.Date = MockDate;
        """)

        page = context.new_page()
        page.goto("http://localhost:8000/index.html")

        # Wait for initialization
        page.wait_for_load_state("networkidle")

        # Verify Body Class (Night)
        body_class = page.get_attribute("body", "class")
        print(f"Body class: {body_class}")
        if "night" not in body_class:
            print("ERROR: Body does not have 'night' class")
            # This would mean our time mocking failed or logic is broken,
            # but for this specific test, we care about transition property state.

        # Verify Transitions are restored
        # My code sets them to '' at the end.
        # Computed style should not be 'none' anymore (it should be whatever CSS defines, or default)
        # Actually, if CSS defines transition: transform 3s, computed style for transition-property should be 'transform'
        # and transition-duration should be '3s'.
        # If my code left it at 'none', it would be 'none'.

        moon_style = page.evaluate("window.getComputedStyle(document.getElementById('moon')).transition")
        sun_style = page.evaluate("window.getComputedStyle(document.getElementById('sun')).transition")

        print(f"Moon transition computed: {moon_style}")
        print(f"Sun transition computed: {sun_style}")

        # Taking a screenshot of the night view to ensure elements are positioned correctly (Moon visible, Sun hidden/down)
        os.makedirs("verification", exist_ok=True)
        page.screenshot(path="verification/night_view_fixed.png")

        # To strictly verify the FIX (that they didn't animate), we can't easily do it post-load.
        # But we can verify that the code *ran* and restored the state.

        # Check inline styles are empty (cleaned up)
        moon_inline = page.get_attribute("#moon", "style")
        sun_inline = page.get_attribute("#sun", "style")
        print(f"Moon inline style: {moon_inline}")
        print(f"Sun inline style: {sun_inline}")

        # Ideally inline style for transition should be empty or not present if I set it to ''
        # Note: Snow might add inline styles for top/left/etc? No, snow is separate divs.

        browser.close()

if __name__ == "__main__":
    verify_transitions_disabled()
