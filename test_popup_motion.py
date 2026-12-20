"""Motion in a generated popup when an embedded browser suppresses animation."""
from pathlib import Path
import base64
import json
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
    expect(editor.locator('#enable-animation,#sound-toggle')).to_have_count(0)
    assert editor.evaluate('cardMotion.matches')
    editor.fill('#to','Rani')
    editor.fill('#message','Selamat Natal!')
    editor.click('[value=create]')
    with editor.expect_popup() as popup:
        editor.click('#open-card')
    reader = popup.value
    reader.wait_for_selector('#tree-hint')
    expect(reader.locator('.site-header,#enable-animation')).to_have_count(0)
    assert reader.evaluate("cardSettings.motion==='auto' && cardSettings.audio==='music'")
    # A fresh recipient tab must already be moving before any input or device change.
    assert reader.evaluate('cardMotion.matches')
    expect_motion(reader)
    reader.tap('[data-gift=wish]')
    reader.tap('#close-gift')
    expect_motion(reader)
    reader.emulate_media(reduced_motion='no-preference')
    expect_motion(reader)
    reader.tap('[data-gift=star]')
    expect(reader.locator('#gift-dialog')).to_be_visible()
    reader.tap('#close-gift')
    expect_motion(reader)
    reader.reload()
    reader.wait_for_selector('#tree-hint')
    expect_motion(reader)
    reader.emulate_media(reduced_motion='reduce')
    reader.wait_for_function('cardMotion.matches',polling=100)
    expect_motion(reader)
    reader.emulate_media(reduced_motion='no-preference')
    expect_motion(reader)
    # Pre-existing links may explicitly request muted playback and reduced motion.
    legacy = ['Rani','Selamat Natal!','','','id','muted','reduce']
    encoded = base64.urlsafe_b64encode(json.dumps(legacy).encode()).decode().rstrip('=')
    frozen = ctx.new_page()
    frozen.emulate_media(reduced_motion='no-preference')
    frozen.goto(SITE+'#k3.'+encoded)
    assert frozen.evaluate("cardMotion.matches && cardSettings.audio==='muted'")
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
