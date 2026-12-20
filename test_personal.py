from pathlib import Path
import sys
from urllib.parse import parse_qs,urlsplit
from playwright.sync_api import sync_playwright,expect

live = '--live' in sys.argv
home = 'https://christmas-card-ark.pages.dev/' if live else 'https://card.test/'
html = Path('dist/index.html').read_bytes()

def check(browser,engine):
    ctx=browser.new_context(locale='id-ID',viewport={'width':320,'height':568},has_touch=True,is_mobile=True)
    ctx.set_default_timeout(11000)
    if not live:
        ctx.route(home+'**',lambda r:r.fulfill(body=html,content_type='text/html'))
    errors=[]
    ctx.on('page',lambda q:q.on('pageerror',lambda e:errors.append(str(e))))
    ctx.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p=ctx.new_page()
    assert p.goto(home).body()==html
    p.tap('[value=create]')
    expect(p.locator('#form-error')).to_be_visible()
    p.fill('#to','Yuki')
    p.fill('#from','Mira')
    p.fill('#message','Selamat Natal 🎄')
    p.tap('#customize summary')
    p.select_option('#song',index=1)
    p.select_option('#script',index=2)
    p.select_option('#paper',index=1)
    p.tap('#gift-notes summary')
    p.select_option('#art-wish',index=2)
    p.fill('#note-wish','冬の夜に')
    p.tap('[value=golden]+span')
    for lang in ['zh','ko','ja']:
        p.tap('[data-language='+lang+']')
        expect(p.locator('html')).to_have_attribute('lang',lang)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.tap('#ideas-toggle')
        p.select_option('#audience',index=7)
        assert p.locator('#example').get_attribute('lang')==lang
        p.tap('#ideas-toggle')
        with p.expect_popup() as new:
            p.tap('#full-preview')
        q=new.value
        q.wait_for_selector('#tree-hint')
        expect(q.locator('html')).to_have_attribute('lang',lang)
        assert q.evaluate("cardSong===1 && document.documentElement.dataset.script==='2'")
        if lang=='ja':
            for kind in ['wish','star','rudolph']:
                q.tap('[data-gift='+kind+']')
                if kind=='wish':
                    expect(q.locator('.rudolph-nose')).to_be_visible()
                    expect(q.locator('#gift-message')).to_have_text('冬の夜に')
                if kind=='rudolph':
                    expect(q.locator('#bonus')).to_be_visible()
                q.tap('#close-gift')
            q.tap('#read-direct' if q.is_visible('#read-direct') else '#ascii-tree')
            expect(q.locator('#letter-message')).to_have_text('Selamat Natal 🎄')
            expect(q.locator('#letter-title')).to_have_text('メリークリスマス！')
            q.tap('#close-letter')
            expect(q.locator('#constellation')).to_be_visible()
        q.close()
    p.tap('[value=create]')
    link=p.input_value('#share-url')
    assert link.startswith(home+'#k6.')
    assert parse_qs(urlsplit(p.get_attribute('#whatsapp','href')).query)['text']==[link]
    with p.expect_download() as saved:
        p.tap('#save-card')
    assert saved.value.path().read_bytes().startswith(bytes.fromhex('89504e47'))
    with p.expect_popup() as new:
        p.tap('#another')
    next_card=new.value
    expect(next_card.locator('#message')).to_have_value('')
    expect(next_card.locator('#to')).to_have_value('')
    expect(next_card.locator('html')).to_have_attribute('data-theme','golden')
    assert next_card.evaluate('cardSong===1')
    ctx.close()
    assert not errors,errors
    print('PASS',engine,'languages, options, preview, gifts, bonus, PNG, WhatsApp URL, new card')

with sync_playwright() as p:
    for engine in ['chrome','webkit']:
        b=p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        check(b,engine)
        b.close()
