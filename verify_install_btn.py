from playwright.sync_api import sync_playwright
import sys
import os

def verify_install_button_position():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Load the page
        url = f"file://{os.getcwd()}/index.html"
        page.goto(url)

        # Get elements
        install_btn = page.locator("#install-btn")
        music_btn = page.locator("#music-toggle-btn")

        # Check classes
        install_classes = install_btn.get_attribute("class")
        print(f"Install Btn Classes: {install_classes}")

        if "right-20" not in install_classes:
            print("ERROR: #install-btn does not have 'right-20' class")
            sys.exit(1)

        if "left-20" in install_classes:
             print("ERROR: #install-btn still has 'left-20' class")
             sys.exit(1)

        music_classes = music_btn.get_attribute("class")
        if "right-4" not in music_classes:
            print("ERROR: #music-toggle-btn does not have 'right-4' class")
            sys.exit(1)

        print("SUCCESS: Button classes are correct.")
        browser.close()

if __name__ == "__main__":
    verify_install_button_position()
