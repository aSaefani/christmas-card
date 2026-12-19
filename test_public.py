"""Writer tools, local drafts, QR sharing, star messages and replies."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

LIVE = '--live' in sys.argv
HOME = 'https://christmas-card-ark.pages.dev/' if LIVE else 'https://card.test/'
HTML = (Path(__file__).parent / 'dist/index.html').read_bytes()


def check(browser, engine):
    ctx = browser.new_context(locale='id-ID', is_mobile=True, has_touch=True, viewport={'width':320,'height':568},
                              reduced_motion='reduce')
    ctx.set_default_timeout(6500)
    errors = []
    ctx.on('page',lambda pg:pg.on('pageerror',lambda err:errors.append(str(err))))
    ctx.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    if not LIVE:
        ctx.route(HOME+'**',lambda route:route.fulfill(body=HTML,content_type='text/html'))
    p = ctx.new_page()
    assert p.goto(HOME).ok
    recipient, sender = 'Adikku 🎄', 'Kak Nina'
    p.fill('#to',recipient)
    p.fill('#message','Halo!')
    p.tap('#ideas-toggle')
    samples = set()
    for i in range(6):
        p.select_option('#audience',index=i)
        samples.add(p.text_content('#example'))
    assert len(samples)==6
    p.select_option('#audience',index=1)
    message = 'Halo!\n\n' + p.text_content('#example')
    p.tap('#use-example')
    expect(p.locator('#message')).to_have_value(message)
    p.fill('#from',sender)
    p.tap('#surprise summary')
    wish = '<b>★</b>' + 'W'*72
    p.fill('#star-note',wish)
    expect(p.locator('#draft-status')).to_contain_text('tersimpan')
    p.reload()
    expect(p.locator('#draft-status')).to_contain_text('dipulihkan')
    expect(p.locator('#star-note')).to_have_value(wish)
    p.tap('#erase-draft')
    expect(p.locator('#message')).to_have_value('')
    assert p.evaluate("sessionStorage.getItem('christmas-card-draft')===null")
    p.tap('#erase-draft')
    expect(p.locator('#message')).to_have_value(message)
    p.tap('[value=preview]')
    expect(p.locator('#star-text')).to_have_text(wish)
    expect(p.locator('#reply')).to_be_hidden()
    p.tap('#close-letter')
    p.tap('[value=create]')
    link = p.input_value('#share-url')
    assert link.startswith(HOME+'#k2.')
    p.tap('#qr-panel summary')
    expect(p.locator('#save-qr')).to_be_visible()
    assert p.locator('#save-qr').get_attribute('href').startswith('data:image/png;base64,')
    assert p.evaluate("document.querySelector('#sharing').scrollWidth<=document.querySelector('#sharing').clientWidth+1")
    with p.expect_download() as down:
        p.tap('#save-qr')
    assert down.value.suggested_filename=='kartu-natal.png'
    with p.expect_popup() as pop:
        p.click('#open-card')
    reader = pop.value
    reader.wait_for_selector('#tree-hint')
    reader.tap('#read-direct' if reader.is_visible('#read-direct') else '#ascii-tree')
    expect(reader.locator('#letter-message')).to_have_text(message)
    expect(reader.locator('#star-preview')).to_be_hidden()
    with reader.expect_popup() as reply:
        reader.tap('#reply')
    r = reply.value
    expect(r.locator('#to')).to_have_value(sender)
    expect(r.locator('#from')).to_have_value(recipient)
    expect(r.locator('#message')).to_have_value('')
    expect(r.locator('#star-note')).to_have_value('')
    r.fill('#message','Untukmu juga!')
    r.tap('[value=create]')
    assert r.input_value('#share-url').startswith(HOME+'#k1.')
    r.close()
    reader.tap('#close-letter')
    for _ in range(3):
        reader.tap('#wish-star')
    expect(reader.locator('#hidden-wish')).to_have_text(wish)
    assert reader.locator('#hidden-wish *').count()==0
    assert reader.evaluate('document.documentElement.scrollWidth <= innerWidth')
    reader.tap('#return-to-tree')
    reader.close()
    p.tap('#back-to-edit')
    p.fill('#message','m'*4000)
    p.tap('#ideas-toggle')
    p.tap('#use-example')
    expect(p.locator('#idea-note')).to_contain_text('tidak cukup')
    expect(p.locator('#message')).to_have_value('m'*4000)
    p.tap('[value=create]')
    p.tap('#qr-panel summary')
    expect(p.locator('#qr-help')).to_contain_text('terlalu panjang')
    expect(p.locator('#save-qr')).to_be_hidden()
    assert not p.locator('#save-qr').get_attribute('href')
    p.tap('#back-to-edit')
    p.tap('#erase-draft')
    p.reload()
    expect(p.locator('#message')).to_have_value('')
    ctx.add_init_script("""Object.defineProperty(window,'sessionStorage',{get(){throw new Error('blocked')}})""")
    new = ctx.new_page()
    new.goto(HOME)
    new.fill('#to','Sahabat')
    new.fill('#message','Selamat Natal')
    expect(new.locator('#draft-status')).to_contain_text('tidak tersimpan')
    new.tap('[value=create]')
    with new.expect_popup() as pop:
        new.click('#open-card')
    unsigned = pop.value
    unsigned.wait_for_selector('#tree-hint')
    unsigned.tap('#read-direct' if unsigned.is_visible('#read-direct') else '#ascii-tree')
    expect(unsigned.locator('#reply')).to_be_hidden()
    expect(unsigned.locator('#letter-message')).to_have_text('Selamat Natal')
    ctx.close()
    assert not errors,errors
    print('PASS',engine,'ideas, drafts, blocked storage, QR PNG, long link, star, reply, anonymous card')


with sync_playwright() as p:
    for engine in ('chrome','webkit'):
        browser=p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        check(browser,engine)
        browser.close()
