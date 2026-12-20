from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).parent.resolve() / 'dist/sepucuk-natal.html').as_uri() + '?to=Nadia'
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(reduced_motion='no-preference', viewport={'width':390,'height':844})
    page.goto(URL)
    snapshot = 'document.querySelector("#santa-flight").toDataURL()'
    first = page.evaluate(snapshot)
    orbit_snapshot = 'document.querySelector("#orbit-lights").toDataURL()'
    orbit_first = page.evaluate(orbit_snapshot)
    bulb = page.locator('.ornament-motion').first
    original = bulb.evaluate('(el)=>getComputedStyle(el).transform')
    # A busy test host can deliver only a couple of frames in a fixed delay.
    def expect_changes(ids, initial):
        page.wait_for_function('''({ids,initial}) => ids.every((id,i) =>
          document.getElementById(id).toDataURL() !== initial[i])''',
          arg={'ids':ids,'initial':initial},polling=100,timeout=3500)
    expect_changes(['santa-flight','orbit-lights'], [first, orbit_first])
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
    expect_changes(['snowfall','santa-flight','orbit-lights'], frozen)
    print('PASS: limited mobile animations, snow, Santa and lights pause behind gift and resume')
    reduced = browser.new_page(reduced_motion='reduce')
    reduced.goto(URL)
    first = reduced.evaluate(snapshot)
    orbit_first = reduced.evaluate(orbit_snapshot)
    reduced.wait_for_function('''([flight,orbit])=>
        document.querySelector('#santa-flight').toDataURL()!==flight &&
        document.querySelector('#orbit-lights').toDataURL()!==orbit''',
        arg=[first,orbit_first],polling=100,timeout=4500)
    assert reduced.evaluate("cardMotion.matches && !cardMotion.still")
    assert reduced.evaluate("document.getAnimations().every(a=>['quiet-swing','star-glimmer'].includes(a.animationName))")
    assert reduced.locator('#ascii-tree').evaluate('(el)=>el.getAnimations().length') == 0
    print('PASS: reduced motion keeps gentle ambient animation without large effects')
    browser.close()
