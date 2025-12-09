from playwright.sync_api import sync_playwright, expect
import re

def run(playwright):
    browser = playwright.chromium.launch()
    context = browser.new_context(viewport={"width": 375, "height": 812}) # Mobile viewport
    page = context.new_page()

    try:
        page.goto("http://localhost:8000/app/index.html")
        page.wait_for_timeout(2000)

        # 1. Check if tracker button is locked
        tracker_btn = page.locator("#app-tracker-btn")
        # In python playwright, re is passed as a compiled regex object to 'has_text' or similar,
        # but to_have_class usually takes a string or regex.
        # Let's just check if it contains the class using get_attribute
        classes = tracker_btn.get_attribute("class")
        if "locked" in classes:
             print("Tracker button has 'locked' class.")
        else:
             print(f"Tracker button MISSING 'locked' class. Classes: {classes}")
             # Fail here if needed, but let's continue to check behavior

        # 2. Try to click it
        tracker_btn.click()
        page.wait_for_timeout(500)

        # Check if tracker modal is NOT visible
        modal = page.locator("#trackerModal")
        # Check visibility directly
        if not modal.is_visible():
            print("Tracker modal did not open (remained hidden).")
        else:
            print("Tracker modal OPENED (failed lock).")

        page.screenshot(path="verification/app_tracker_locked.png")
        print("Verification screenshot taken.")

    except Exception as e:
        print(f"Verification failed: {e}")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
