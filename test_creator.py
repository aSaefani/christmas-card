"""Exercise both ends of a card link against the local bundle or its public build."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BUNDLE = (Path(__file__).resolve().parent / 'dist/index.html').read_bytes()
PUBLIC = 'https://christmas-card-ark.pages.dev/'
live = '--live' in sys.argv
base = PUBLIC if live else 'https://card.test/'
errors = []

def check_width(page):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    for dialog in page.locator('dialog[open]').all():
        assert dialog.evaluate('(el) => el.scrollWidth <= el.clientWidth + 1')

with sync_playwright() as driver:
    browser = driver.chromium.launch(channel='chrome',headless=True)
    def open_page(mobile, width):
        ctx = browser.new_context(locale='id-ID', has_touch=mobile,is_mobile=mobile,
            viewport={'width':width,'height':568 if mobile else 820},reduced_motion='reduce')
        if not live:
            ctx.route('https://card.test/**', lambda r:r.fulfill(body=BUNDLE,content_type='text/html'))
        page = ctx.new_page()
        page.set_default_timeout(4500)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        return page

    for width,who,body,sender in [
        (320,'Ana & José 🎄','Hai <b>kamu</b>!\n\nSelamat Natal 🤍\n你好 #1 & 2', 'Rani'),
        (390,'A'*60,'雪'*4000,''),
        (1280,'Dina','<img src=x onerror=alert(1)> \n</script> & "★"', 'B'*60)
    ]:
        mobile = width < 700
        editor = open_page(mobile,width)
        result = editor.goto(base)
        assert result.ok, result.status
        assert editor.title() == 'christmas-card'
        assert editor.locator('meta[property="og:site_name"]').get_attribute('content') == 'christmas-card'
        if live:
            assert result.body()==BUNDLE,'Unexpected live bundle'
        expect(editor.locator('#compose')).to_be_visible()
        check_width(editor)
        editor.fill('#to','   ')
        editor.fill('#message','   ')
        editor.click('[value=create]')
        expect(editor.locator('#sharing')).to_be_hidden()
        editor.fill('#to',who)
        editor.fill('#message',body)
        editor.fill('#from',sender)
        expect(editor.locator('#recipient-preview')).to_have_text(who)
        editor.click('[value=preview]')
        expect(editor.locator('#letter-dialog')).to_be_visible()
        assert editor.text_content('#letter-message')==body
        check_width(editor)
        editor.click('#close-letter')
        editor.click('[value=create]')
        check_width(editor)
        url=editor.input_value('#share-url')
        assert url.startswith((base+'#k3.',base+'#z3.')) and who not in url
        editor.click('#copy-url')
        expect(editor.locator('#share-note')).to_contain_text('Tautan disalin')
        editor.click('#back-to-edit')
        editor.fill('#message','Versi kedua')
        editor.click('[value=create]')
        other=editor.input_value('#share-url')
        assert other != url
        reader = open_page(mobile,width)
        if live and width == 320:
            reader.goto(url.replace(PUBLIC, 'https://sepucuk-natal.pages.dev/'))
            assert reader.url == url, 'Legacy address must preserve the card fragment'
        else:
            reader.goto(url)
        assert reader.title() == 'christmas-card'
        check_width(reader)
        expect(reader.locator('#compose')).to_have_count(0)
        expect(reader.locator('#recipient-preview')).to_have_text(who)
        reader.click('#read-direct' if mobile else '#ascii-tree')
        expect(reader.locator('#letter-dialog')).to_be_visible()
        check_width(reader)
        assert reader.text_content('#letter-message')==body
        assert reader.locator('#letter-message *').count()==0
        assert reader.text_content('#letter-sender')==sender
        assert reader.locator('.letter-signoff').is_visible()==bool(sender)
        reader.click('#close-letter')
        expect(reader.locator('#constellation')).to_be_visible()
        reader.goto(other)
        expect(reader.locator('#letter-message')).to_have_text('Versi kedua')
        expect(reader.locator('.site-header,#new-letter')).to_have_count(0)
        reader.goto(base)
        expect(reader.locator('#to')).to_have_value('')
        reader.goto(url[:-6])
        expect(reader.locator('#invalid-card')).to_be_visible()
        editor.context.close()
        reader.context.close()
        print('PASS',width,'px,',len(body),'characters, preview, copy, new browser, edit, damaged link')
    browser.close()
    assert not errors,errors
    print('PASS',base,'no console or page errors')
