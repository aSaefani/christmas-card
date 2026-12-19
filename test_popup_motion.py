"""Motion in a generated popup when an embedded browser suppresses animation."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

LIVE = '--live' in sys.argv
SITE = 'https://christmas-card-ark.pages.dev/' if LIVE else 'https://card.test/'
BUNDLE = (Path(__file__).parent / 'dist/index.html').read_bytes()


def expect_motion(page):
    # Check actual pixels and flight position, independently of the frame API.
    page.evaluate("""() => {
      window.sampleScene = () => [
        document.querySelector('#santa-flight').style.transform,
        ...['orbit-lights','snowfall'].map(id=>document.getElementById(id).toDataURL()),
        getComputedStyle(document.querySelector('.ornament-motion')).transform
      ];
      window.initial = sampleScene();
    }""")
    page.wait_for_function("sampleScene().every((v,i)=>v!==initial[i])",polling=100)


def check(browser, engine, stalled):
    ctx = browser.new_context(locale='id-ID', viewport={'width':320,'height':568}, has_touch=True,
                              is_mobile=True, reduced_motion='reduce')
    errors = []
    ctx.on('page',lambda page:page.on('pageerror',lambda err:errors.append(str(err))))
    ctx.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
    ctx.set_default_timeout(6000)
    if not LIVE:
        ctx.route(SITE+'**',lambda route:route.fulfill(body=BUNDLE,content_type='text/html'))
    if stalled:
        ctx.add_init_script("""window.requestAnimationFrame=()=>0;
          Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}});""")
    editor = ctx.new_page()
    assert editor.goto(SITE).ok
    expect(editor.locator('#enable-animation')).to_have_text('Aktifkan animasi')
    editor.fill('#to','Rani')
    editor.fill('#message','Selamat Natal!')
    editor.tap('#enable-animation')
    expect(editor.locator('#enable-animation')).to_have_text('Kurangi gerak')
    editor.click('[value=create]')
    with editor.expect_popup() as popup:
        editor.click('#open-card')
    reader = popup.value
    reader.wait_for_selector('#tree-hint')
    expect(reader.locator('.site-header,#enable-animation')).to_have_count(0)
    if stalled:
        # No device opt-in available in this new tab with blocked storage.
        assert reader.evaluate('document.getAnimations().length===0')
        reader.emulate_media(reduced_motion='no-preference')
    expect_motion(reader)
    reader.tap('[data-gift=star]')
    expect(reader.locator('#gift-dialog')).to_be_visible()
    reader.tap('#close-gift')
    expect_motion(reader)
    reader.reload()
    reader.wait_for_selector('#tree-hint')
    expect_motion(reader)
    editor.click('#back-to-edit')
    editor.tap('#enable-animation')
    expect(editor.locator('#enable-animation')).to_have_text('Aktifkan animasi')
    expect_motion(reader)
    editor.click('[value=create]')
    frozen = ctx.new_page()
    frozen.emulate_media(reduced_motion='no-preference')
    frozen.goto(editor.input_value('#share-url'))
    frozen.evaluate("window.still = document.querySelector('#santa-flight').style.transform")
    frozen.wait_for_timeout(460)
    assert frozen.evaluate("""document.getAnimations().length===0 &&
        document.querySelector('#santa-flight').style.transform===still""")
    ctx.close()
    assert not errors, errors
    print('PASS',engine,'popup motion, gift, preference change,',
          'no frames/storage' if stalled else 'sender settings and reload')


with sync_playwright() as p:
    for engine in ['chrome','webkit']:
        browser = p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        for stalled in [False,True]:
            check(browser,engine,stalled)
        browser.close()
