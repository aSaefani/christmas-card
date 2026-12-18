"""Capture the built card and its social preview using local assets only."""
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "preview"
CARD = (ROOT / "dist/index.html").as_uri() + '?to=Sahabatku'
SHARE_LAYOUT = """
.site-header, .invitation, .scene-caption, .hanging-star { display: none }
.page-shell { padding: 0 72px }
main { display: grid; grid-template-columns: 1fr 1fr; align-items: center }
.greeting { margin: 0; text-align: left }
.greeting h1 { font-size: 59px; line-height: 1.1; letter-spacing: -1.8px }
.greeting-name { margin: 12px 0 0; letter-spacing: .035em; width: fit-content }
.dateline { justify-content: start; font-size: 17px; margin-bottom: 24px }
.dateline span { display: none }
.christmas-scene { height: 500px; margin-top: 84px }
.tree-wrap { top: 12px }
.flight-layer { clip-path: none !important }
#santa-flight { transform: translate3d(96px, 43px, 0) scale(.62) !important; transform-origin: top left }
"""


def capture_share(browser):
    page = browser.new_page(viewport={"width": 1200, "height": 630}, reduced_motion="reduce")
    page.goto(CARD)
    page.add_style_tag(content=SHARE_LAYOUT)
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
    session = page.context.new_cdp_session(page)
    shot = session.send("Page.captureScreenshot", {"format": "webp", "quality": 93})
    (OUTPUT / "share-preview.webp").write_bytes(base64.b64decode(shot["data"]))
    page.close()


def capture_card(browser, name, width, height):
    mobile = width < 700
    page = browser.new_page(viewport={"width": width, "height": height},
                            has_touch=mobile, is_mobile=mobile, reduced_motion="reduce")
    page.goto(CARD)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.screenshot(path=OUTPUT / (name + ".png"), full_page=True)
    if name == "desktop":
        page.locator("#ascii-tree").click()
        page.locator("#letter-dialog").screenshot(path=OUTPUT / "letter.png")
    page.close()


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", args=["--disable-gpu"])
        for width,height in [(320,680),(390,844),(1280,810)]:
            editor=browser.new_page(viewport={"width":width,"height":height},reduced_motion="reduce")
            editor.goto(CARD.split('?')[0])
            editor.locator('#compose').wait_for(timeout=4000)
            editor.screenshot(path=OUTPUT / f'studio-{width}.png', full_page=True)
            editor.close()
        capture_share(browser)
        capture_card(browser, "kartu-320", 320, 568)
        capture_card(browser, "small", 320, 740)
        capture_card(browser, "mobile", 390, 844)
        capture_card(browser, "desktop", 1440, 1000)
        browser.close()
