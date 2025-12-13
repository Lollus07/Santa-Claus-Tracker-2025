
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

            # Enable request interception to simulate missing CSS
            await page.route("https://cdn.tailwindcss.com", lambda route: route.abort())

            print("--- Loading with Blocked CSS ---")
            await page.goto("http://localhost:8000/index.html")
            await page.wait_for_timeout(3000)

            await page.screenshot(path="blocked_css.png")
            print("Screenshot 'blocked_css.png' taken.")

            # Check visibility of desktop title explicitly
            desktop_title = page.locator("div.hidden.lg\\:flex h1.title-font")
            is_visible = await desktop_title.is_visible()
            print(f"Desktop Title Visible (CSS Blocked): {is_visible}")

            # Since CSS is blocked, 'hidden' class won't work, so BOTH titles (desktop and mobile) might be visible/stacked.
            count = await page.locator("h1.title-font").count()
            print(f"Number of h1 elements visible: {count}")

            await browser.close()
    finally:
        server.kill()

if __name__ == "__main__":
    asyncio.run(run())
