
import asyncio
from playwright.async_api import async_playwright
import subprocess
import time

async def run():
    server = subprocess.Popen(["python3", "-m", "http.server", "8000"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(2)

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(viewport={'width': 1920, 'height': 1080})
            page = await context.new_page()

            print("--- Initial Load ---")
            await page.goto("http://localhost:8000/index.html")
            await page.wait_for_timeout(3000)

            # Check Body Classes
            body_class = await page.evaluate("document.body.className")
            print(f"Body Class (Initial): {body_class}")

            # Check Sun/Moon Positions
            sun_transform = await page.evaluate("getComputedStyle(document.getElementById('sun')).transform")
            moon_transform = await page.evaluate("getComputedStyle(document.getElementById('moon')).transform")
            print(f"Sun Transform (Initial): {sun_transform}")
            print(f"Moon Transform (Initial): {moon_transform}")

            print("\n--- Reloading ---")
            await page.reload()
            await page.wait_for_timeout(1000) # Short wait to catch immediate state

            # Check Body Classes Again
            body_class_reload = await page.evaluate("document.body.className")
            print(f"Body Class (Reload): {body_class_reload}")

             # Check Sun/Moon Positions Again
            sun_transform_reload = await page.evaluate("getComputedStyle(document.getElementById('sun')).transform")
            moon_transform_reload = await page.evaluate("getComputedStyle(document.getElementById('moon')).transform")
            print(f"Sun Transform (Reload): {sun_transform_reload}")
            print(f"Moon Transform (Reload): {moon_transform_reload}")

            # Check if layout is broken (e.g. huge empty space or elements off screen)
            # We check the 'top' of the main container
            container_top = await page.evaluate("document.querySelector('.lg\\\\:flex').getBoundingClientRect().top")
            print(f"Container Top (Reload): {container_top}")

            await page.screenshot(path="day_night_debug.png")

            await browser.close()
    finally:
        server.kill()

if __name__ == "__main__":
    asyncio.run(run())
