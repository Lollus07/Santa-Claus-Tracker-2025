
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

            # We DO NOT block CSS this time. We expect it to load (from network or cache).
            # Note: We can't easily verify the service worker *cached* it without complex SW inspection,
            # but we can verify the page loads correctly now.

            print("--- Loading Normally (Verification) ---")
            await page.goto("http://localhost:8000/index.html")
            await page.wait_for_timeout(3000)

            # Verification:
            # 1. Desktop Title should be visible
            # 2. Loading screen should be gone

            desktop_title = page.locator("div.hidden.lg\\:flex h1.title-font")
            is_visible = await desktop_title.is_visible()
            print(f"Desktop Title Visible: {is_visible}")

            loading_screen = page.locator("#loading-screen")
            loading_display = await loading_screen.evaluate("el => getComputedStyle(el).display")
            print(f"Loading Screen Display: {loading_display}")

            await page.screenshot(path="verification/fixed_load.png")
            print("Screenshot 'fixed_load.png' taken.")

            await browser.close()
    finally:
        server.kill()

if __name__ == "__main__":
    asyncio.run(run())
