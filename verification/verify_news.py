
import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto('http://localhost:8080')

        # Wait for the loading screen to be completely gone
        await page.wait_for_selector('#loading-screen', state='hidden', timeout=10000)

        # Check if we are in mobile view or desktop view
        is_mobile = await page.locator('#sidebar-toggle').is_visible()

        if is_mobile:
            news_button = page.locator('button[data-key="newsLabel"]')
            await news_button.wait_for(state='visible', timeout=5000)
            await news_button.click()
        else:
            news_link = page.locator('#news .building-visual')
            await news_link.wait_for(state='visible', timeout=5000)
            await news_link.click()

        await page.wait_for_selector('#newsModal.active')
        await page.screenshot(path='news_modal_fixed.png')
        await browser.close()

asyncio.run(main())
