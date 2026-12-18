from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).parent.resolve() / 'dist/sepucuk-natal.html').as_uri() + '?to=Nadia'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width':390,'height':844})
    page.goto(URL)
    snapshot = 'document.querySelector("#santa-flight").toDataURL()'
    first = page.evaluate(snapshot)
    orbit_snapshot = 'document.querySelector("#orbit-lights").toDataURL()'
    orbit_first = page.evaluate(orbit_snapshot)
    bulb = page.locator('.ornament-motion').first
    original = bulb.evaluate('(el)=>getComputedStyle(el).transform')
    page.wait_for_timeout(400)
    assert first != page.evaluate(snapshot)
    assert orbit_first != page.evaluate(orbit_snapshot)
    assert page.locator('#orbit-lights').evaluate('(el)=>getComputedStyle(el).pointerEvents') == 'none'
    assert original != bulb.evaluate('(el)=>getComputedStyle(el).transform')
    assert page.locator('#motion-toggle').count() == 0
    print('PASS: Santa and ornaments animate continuously without pause control')
    assert page.evaluate('document.getAnimations().length < 15')
    def background():
        return page.evaluate('''['snowfall','santa-flight','orbit-lights'].map(id =>
          document.getElementById(id).toDataURL())''')
    page.locator('[data-gift=wish]').click()
    frozen = background()
    page.wait_for_timeout(420)
    assert background() == frozen
    page.locator('#close-gift').click()
    page.wait_for_timeout(420)
    assert all(a != b for a,b in zip(background(), frozen))
    print('PASS: limited mobile animations, snow, Santa and lights pause behind gift and resume')
    reduced = browser.new_page(reduced_motion='reduce')
    reduced.goto(URL)
    first = reduced.evaluate(snapshot)
    orbit_first = reduced.evaluate(orbit_snapshot)
    reduced.wait_for_timeout(350)
    assert first == reduced.evaluate(snapshot)
    assert orbit_first == reduced.evaluate(orbit_snapshot)
    assert reduced.locator('#ascii-tree').evaluate('(el)=>el.getAnimations().length') == 0
    print('PASS: system reduced-motion preference still respected')
    browser.close()
