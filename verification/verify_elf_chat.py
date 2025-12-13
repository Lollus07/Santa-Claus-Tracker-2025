from playwright.sync_api import sync_playwright, expect

def verify_elf_chat_ui():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Use mobile view emulation for PWA testing
        context = browser.new_context(
            viewport={"width": 390, "height": 844},
            user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
        )
        page = context.new_page()

        print("Navigating to App view...")
        page.goto("http://localhost:8000/app/index.html")

        # Wait for page load
        page.wait_for_timeout(2000)

        # Hide loading screen if it persists (safety)
        page.add_style_tag(content="#loading-screen { display: none !important; }")

        # 1. Verify "Chat with Elf" button exists and has "Novità!" badge
        print("Checking for Chat button...")
        chat_btn = page.locator("button[onclick=\"openModal('chatModal')\"]")
        expect(chat_btn).to_be_visible()

        badge = chat_btn.locator("span[data-key='newLabel']")
        expect(badge).to_be_visible()
        print("Chat button and badge found.")

        # 2. Open Chat Modal
        print("Opening Chat Modal...")
        chat_btn.click()

        # Wait for modal animation
        page.wait_for_timeout(1000)

        modal = page.locator("#chatModal")
        expect(modal).to_be_visible()
        print("Chat Modal opened.")

        # 3. Verify Chat UI Elements
        header_title = modal.locator("h2[data-key='chatTitle']")
        expect(header_title).to_be_visible()

        input_field = modal.locator("#chat-input")
        expect(input_field).to_be_visible()

        send_btn = modal.locator("#chat-send-btn")
        expect(send_btn).to_be_visible()

        # 4. Verify Welcome Message
        print("Checking for welcome message...")
        # Allow time for JS to inject welcome message
        page.wait_for_timeout(500)
        welcome_msg = page.locator("#chat-messages").locator("div.bg-green-100").first
        expect(welcome_msg).to_be_visible()
        print("Welcome message visible.")

        # 5. Take Screenshot
        print("Taking screenshot...")
        page.screenshot(path="verification/elf_chat_verification.png")

        browser.close()
        print("Verification complete.")

if __name__ == "__main__":
    verify_elf_chat_ui()
