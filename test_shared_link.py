"""Follow an actual editor popup with motion enabled, including an interrupted reveal."""
import sys
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

LIVE = '--live' in sys.argv
SITE = 'https://christmas-card-ark.pages.dev/' if LIVE else 'https://card.test/'
BUNDLE = (Path(__file__).parent / 'dist/index.html').read_bytes()


def check_geometry(page, width, height):
    page.set_viewport_size({'width': width, 'height': height})
    page.wait_for_function("""() => {
      const el = q => document.querySelector(q);
      const layer = el('.flight-layer');
      const polygon = layer.style.clipPath.split(',');
      const maskTop = parseFloat(polygon[6]?.trim().split(' ')[1]);
      const treeTop = el('#ascii-tree').getBoundingClientRect().top - layer.getBoundingClientRect().top;
      const button = el('#read-direct').getBoundingClientRect();
      return Math.abs(maskTop - treeTop) < 1.5 && button.bottom <= innerHeight + 1 &&
        el('#tree-hint').getBoundingClientRect().top >= el('.gifts').getBoundingClientRect().bottom;
    }""")


def check(browser, engine):
    ctx = browser.new_context(locale='id-ID', viewport={'width':390,'height':844}, is_mobile=True,
                              has_touch=True, reduced_motion='no-preference')
    ctx.set_default_timeout(6000)
    if not LIVE:
        ctx.route(SITE+'**', lambda r:r.fulfill(body=BUNDLE,content_type='text/html'))
    errors=[]
    ctx.on('page', lambda pg: pg.on('pageerror',lambda e:errors.append(str(e))))
    ctx.on('console', lambda m: errors.append(m.text) if m.type=='error' else None)
    ctx.add_init_script("""
      // Simulate an embedded browser that exposes a motion API but gives no samples.
      window.addEventListener('devicemotion', event => event.stopImmediatePropagation(), true);
      window.simulateHidden = value => {
        Object.defineProperty(document,'hidden',{configurable:true,value});
        document.dispatchEvent(new Event('visibilitychange'));
      };
    """)
    editor=ctx.new_page()
    assert editor.goto(SITE).ok
    editor.fill('#to','W'*60)
    editor.fill('#message','Selamat Natal! 🎄')
    editor.click('[value=create]')
    with editor.expect_popup() as popup:
        editor.click('#open-card')
    reader=popup.value
    reader.wait_for_selector('#tree-hint')
    assert reader.url==editor.input_value('#share-url')
    assert reader.text_content('#recipient-preview')=='W'*60
    for size in [(390,844),(320,568),(768,1024),(390,844)]:
        check_geometry(reader,*size)
    reader.wait_for_function("""() => {
      const flight = document.querySelector('#santa-flight');
      if (!window.firstPos) window.firstPos = flight.style.transform;
      return flight.style.transform !== firstPos;
    }""")
    expect(reader.locator('#ascii-tree')).to_have_attribute('role','button',timeout=8000)
    target = '#ascii-tree'
    reader.tap(target)
    reader.wait_for_function("document.body.dataset.reveal === 'envelope'")
    reader.evaluate("simulateHidden(true)")
    reader.wait_for_timeout(750)
    assert reader.evaluate('document.body.dataset.reveal')=='envelope'
    reader.evaluate("simulateHidden(false)")
    reader.wait_for_selector('#letter-dialog[open]')
    assert reader.text_content('#letter-message')=='Selamat Natal! 🎄'
    reader.tap('#close-letter')
    reader.wait_for_selector('#constellation')
    reader.wait_for_function("""() => {
      const c=document.querySelector('#name-stars');
      return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x>0);
    }""")
    expect(reader.locator('#wish-hint')).to_be_visible()
    for _ in range(3):
        reader.tap('#wish-star')
    expect(reader.locator('#hidden-wish')).to_be_visible()
    reader.tap('#return-to-tree')
    reader.tap('[data-gift=star]')
    expect(reader.locator('#gift-dialog')).to_be_visible()
    reader.tap('#close-gift')
    reader.tap(target)
    expect(reader.locator('#letter-dialog')).to_be_visible()
    reader.close()
    expect(editor.locator('#sharing')).to_be_visible()
    editor.click('#back-to-edit')
    expect(editor.locator('#message')).to_have_value('Selamat Natal! 🎄')
    ctx.close()
    assert not errors, errors
    print('PASS',engine,'real popup, tree alignment, background interruption, stars, gift and reread')


with sync_playwright() as p:
    for engine in ['chrome','webkit']:
        b=p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        check(b,engine)
        b.close()
