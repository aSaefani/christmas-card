"""Writer tools, local drafts, QR sharing, star messages and replies."""
import base64
import json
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
    assert link.startswith(HOME+'#k3.')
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
    assert r.input_value('#share-url').startswith(HOME+'#k3.')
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
    assert '#z3.' in p.input_value('#share-url')
    expect(p.locator('#save-qr')).to_be_visible()
    short=ctx.new_page()
    short.goto(p.input_value('#share-url'))
    assert short.evaluate('christmasLetter.message')=='m'*4000
    short.close()
    p.tap('#back-to-edit')
    p.fill('#message',''.join(chr(0x4e00+i) for i in range(2000)))
    p.tap('[value=create]')
    p.tap('#qr-panel summary')
    expect(p.locator('#qr-help')).to_contain_text('terlalu panjang')
    expect(p.locator('#save-qr')).to_be_hidden()
    assert not p.locator('#save-qr').get_attribute('href')
    p.tap('#back-to-edit')
    p.tap('#erase-draft')
    p.reload()
    expect(p.locator('#message')).to_have_value('')
    # A draft saved before gift notes existed should keep all four original fields.
    p.evaluate('''() => sessionStorage.setItem('christmas-card-draft',JSON.stringify({
      draftId:history.state.draftId,values:['Nadia','Selamat Natal!','Ayu','Bintang']
    }))''')
    p.reload()
    expect(p.locator('#to')).to_have_value('Nadia')
    expect(p.locator('#star-note')).to_have_value('Bintang')
    expect(p.locator('#note-wish')).to_have_value('')
    p.tap('#gift-notes summary')
    p.fill('#note-wish','Untuk')
    p.fill('#note-star','<b>Selamat Natal</b>\n🎄')
    p.fill('#note-rudolph','W'*120)
    expect(p.locator('#count-rudolph')).to_have_text('120 / 120')
    p.tap('[data-language=en]')
    expect(p.locator('#gift-notes summary')).to_contain_text('Gift messages')
    p.tap('[value=snow]+span')
    p.reload()
    expect(p.locator('#note-star')).to_be_visible()
    expect(p.locator('#note-star')).to_have_value('<b>Selamat Natal</b>\n🎄')
    p.tap('#erase-draft')
    expect(p.locator('#note-star')).to_have_value('')
    p.tap('#erase-draft')
    p.tap('[value=preview]')
    expect(p.locator('#text-wish')).to_have_text('Untuk')
    assert p.locator('#text-star').text_content()=='<b>Selamat Natal</b>\n🎄'
    expect(p.locator('#text-rudolph')).to_have_text('W'*120)
    assert p.locator('#letter-dialog').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
    p.tap('#close-letter')
    p.tap('[value=create]')
    custom=p.input_value('#share-url')
    assert custom.startswith(HOME+'#k5.')
    p.tap('#qr-panel summary')
    expect(p.locator('#save-qr')).to_be_visible()
    with p.expect_popup() as popup:
        p.click('#open-card')
    gifts=popup.value
    expect(gifts.locator('html')).to_have_attribute('lang','en')
    expect(gifts.locator('html')).to_have_attribute('data-theme','snow')
    expect(gifts.locator('.site-header,#gift-notes')).to_have_count(0)
    for kind, note in [('wish','Untuk'),('star','<b>Selamat Natal</b>\n🎄'),('rudolph','W'*120)]:
        gifts.tap('[data-gift='+kind+']')
        assert gifts.locator('#gift-message').text_content()==note
        expect(gifts.locator('#gift-message *')).to_have_count(0)
        assert gifts.locator('#gift-dialog').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
        gifts.tap('#close-gift')
    gifts.tap('#read-direct' if gifts.is_visible('#read-direct') else '#ascii-tree')
    expect(gifts.locator('.note-preview:visible')).to_have_count(0)
    with gifts.expect_popup() as response:
        gifts.tap('#reply')
    for kind in ['wish','star','rudolph']:
        expect(response.value.locator('#note-'+kind)).to_have_value('')
    response.value.close()
    gifts.close()
    p.tap('#back-to-edit')
    p.fill('#note-star','   ')
    p.tap('[value=preview]')
    expect(p.locator('#preview-star')).to_be_hidden()
    p.tap('#close-letter')
    p.tap('[value=create]')
    mixed = ctx.new_page()
    mixed.goto(p.input_value('#share-url'))
    mixed.tap('[data-gift=wish]')
    expect(mixed.locator('#gift-message')).to_have_text('Untuk')
    mixed.tap('#close-gift')
    mixed.tap('[data-gift=star]')
    expect(mixed.locator('#gift-title')).to_contain_text('light')
    expect(mixed.locator('.gift-copy.personal')).to_have_count(0)
    assert mixed.locator('#gift-message').text_content().strip()
    data=json.loads(base64.urlsafe_b64decode(custom.split('#k5.')[1]+'=='))
    data[-1]='x'*121
    invalid=base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip('=')
    mixed.goto(HOME+'#k5.'+invalid)
    expect(mixed.locator('#invalid-card')).to_be_visible()
    mixed.close()
    p.tap('#back-to-edit')
    p.tap('[data-language=id]')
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
    print('PASS',engine,'ideas, legacy drafts, gift messages, fallback, QR, long link, star, reply, anonymous card')


with sync_playwright() as p:
    for engine in ('chrome','webkit'):
        browser=p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        check(browser,engine)
        browser.close()
