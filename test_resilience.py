"""Browser regressions for blocked APIs, tiny landscape screens and keyboard use."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

LIVE = '--live' in sys.argv
HOME = 'https://christmas-card-ark.pages.dev/' if LIVE else 'https://card.test/'
HTML = (Path(__file__).parent / 'dist/index.html').read_bytes()


def check_bar(page, dialog, button):
    assert page.locator(dialog).evaluate("""(d,selector)=>{
      d.scrollTop=d.scrollHeight;
      const box=d.getBoundingClientRect(), b=d.querySelector(selector).getBoundingClientRect();
      return b.top>=box.top-1 && b.bottom<=box.bottom+1 &&
        d.querySelector(selector).contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
    }""",button), f'{button} is not reachable at end of {dialog}'


def check(browser, engine):
    ctx=browser.new_context(locale='id-ID', viewport={'width':568,'height':320}, reduced_motion='reduce')
    ctx.set_default_timeout(4000)
    if not LIVE:
        ctx.route(HOME+'**',lambda route: route.fulfill(body=HTML,content_type='text/html'))
    ctx.add_init_script("""
        Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}});
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('blocked')}}});
        Object.defineProperty(navigator,'share',{value:async()=>{throw new DOMException('Cancelled','AbortError')}});
        Object.defineProperty(window, 'AudioContext', {value:undefined});
        Object.defineProperty(window, 'webkitAudioContext', {value:undefined});
    """)
    p=ctx.new_page()
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    assert p.goto(HOME).ok
    expect(p.locator('#sound-toggle')).to_be_hidden()
    p.fill('#message','Halo 🌲\n\n'+'Selamat Natal. '*250)
    p.fill('#to','W'*60)
    p.click('[value=create]')
    check_bar(p,'#sharing','#back-to-edit')
    link=p.input_value('#share-url')
    p.click('#native-share')
    expect(p.locator('#share-note')).to_be_empty()
    p.click('#copy-url')
    expect(p.locator('#share-note')).to_contain_text('Pilih Salin')
    assert p.locator('#share-url').evaluate('el=>el.selectionStart===0 && el.selectionEnd===el.value.length')
    p.click('#back-to-edit')
    p.fill('#to','\u200b')
    p.click('[value=create]')
    expect(p.locator('#sharing')).to_be_hidden()
    p.goto(link)
    p.wait_for_selector('#ascii-tree[role=button]')
    for kind in ('wish','star','rudolph'):
        p.click('[data-gift='+kind+']')
        check_bar(p,'#gift-dialog','#close-gift')
        p.click('#close-gift')
    p.set_viewport_size({'width':1200,'height':730})
    p.focus('#ascii-tree')
    p.keyboard.press('Enter')
    expect(p.locator('#letter-dialog')).to_be_hidden()
    p.keyboard.press('Space')
    expect(p.locator('#letter-dialog')).to_be_visible()
    p.keyboard.press('Escape')
    expect(p.locator('#constellation')).to_be_visible()
    p.evaluate("""()=>{window.oldBlob=HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob=function(){ throw new Error('No export') }; }""")
    p.click('#save-stars')
    expect(p.locator('#save-stars')).to_be_enabled()
    expect(p.locator('#save-note')).to_be_visible()
    p.evaluate('()=>{ HTMLCanvasElement.prototype.toBlob=window.oldBlob }')
    with p.expect_download() as download:
        p.click('#save-stars')
    assert download.value.suggested_filename.endswith('.png')
    expect(p.locator('#save-note')).to_be_empty()
    p.click('#return-to-tree')
    expect(p.locator('#ascii-tree')).to_be_focused()
    p.keyboard.press('Space')
    expect(p.locator('#letter-dialog')).to_be_visible()
    assert not errors,errors
    print('PASS',engine,'small landscape, blocked APIs, export recovery, keyboard, no errors')
    ctx.close()


with sync_playwright() as playwright:
    for engine in ('chrome','webkit'):
        browser=playwright.chromium.launch(channel='chrome') if engine=='chrome' else playwright.webkit.launch()
        check(browser,engine)
        browser.close()
