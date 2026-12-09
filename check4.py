import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':700})
        await pg.goto('file:///home/claude/pestguard/index.html'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/home/claude/ui-desk2.png')
        await b.close()
asyncio.run(main())
