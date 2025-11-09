
import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        await page.goto('http://localhost:8080')

        await page.wait_for_selector('#loading-screen', state='hidden', timeout=10000)

        is_mobile = await page.locator('#sidebar-toggle').is_visible()

        if is_mobile:
            await page.click('#sidebar-toggle')
            await page.wait_for_selector('#mobile-sidebar.open')
            updates_button = page.locator('#mobile-sidebar a[data-key="updatesLabel"]')
            await updates_button.wait_for(state='visible', timeout=5000)
            await updates_button.click()
        else:
            updates_link = page.locator('#countdown-desktop a[data-key="updatesLabel"]')
            await updates_link.wait_for(state='visible', timeout=5000)
            await updates_link.click()

        await page.wait_for_selector('#updatesModal.active')
        await page.screenshot(path='updates_modal.png')
        await browser.close()

asyncio.run(main())
