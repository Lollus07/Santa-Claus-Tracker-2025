
import asyncio
from playwright.async_api import async_playwright
import subprocess
import time
import os

async def run():
    # Start local server
    server = subprocess.Popen(["python3", "-m", "http.server", "8000"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(2) # Wait for server

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(viewport={'width': 1920, 'height': 1080})
            page = await context.new_page()

            print("--- Initial Load ---")
            await page.goto("http://localhost:8000/index.html")

            # Wait for loading screen to disappear (it has a timeout of 500ms after init)
            # We wait a bit longer to be safe
            await page.wait_for_timeout(3000)

            # Check Title Visibility
            title_visible = await page.is_visible("h1.title-font")
            print(f"Title Visible (Initial): {title_visible}")

            # Get Title Bounding Box
            if title_visible:
                box = await page.locator("h1.title-font").bounding_box()
                print(f"Title Box (Initial): {box}")

            await page.screenshot(path="initial_load.png")

            print("\n--- Reloading ---")
            await page.reload()

            # Wait again
            await page.wait_for_timeout(3000)

            # Check Title Visibility Again
            title_visible_reload = await page.is_visible("h1.title-font")
            print(f"Title Visible (Reload): {title_visible_reload}")

            if title_visible_reload:
                box = await page.locator("h1.title-font").bounding_box()
                print(f"Title Box (Reload): {box}")

            # Check for layout shift (e.g., container height)
            container_height = await page.evaluate("document.querySelector('.lg\\\\:flex').clientHeight")
            print(f"Container Height (Reload): {container_height}")

            await page.screenshot(path="reload_load.png")

            await browser.close()
    finally:
        server.kill()

if __name__ == "__main__":
    asyncio.run(run())
