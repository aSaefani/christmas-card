"""End-to-end ID/EN switching, including old links and user content."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

LIVE = '--live' in sys.argv
BASE = 'https://christmas-card-ark.pages.dev/' if LIVE else 'https://card.test/'
BUNDLE = (Path(__file__).parent / 'dist/index.html').read_bytes()


def setup(browser, locale, errors):
    ctx = browser.new_context(locale=locale, is_mobile=True, has_touch=True, reduced_motion='reduce',
                              viewport={'width':320,'height':568})
    ctx.set_default_timeout(6000)
    ctx.on('page', lambda p:p.on('pageerror',lambda err:errors.append(str(err))))
    ctx.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    if not LIVE:
        ctx.route(BASE+'**',lambda r:r.fulfill(body=BUNDLE,content_type='text/html'))
    return ctx


def check_header(page):
    page.locator(".site-header").scroll_into_view_if_needed()
    assert page.evaluate("""() => {
      const nodes = [...document.querySelectorAll('.site-header button, .site-header a')];
      return document.documentElement.scrollWidth <= innerWidth && nodes.filter(el=>el.offsetWidth).every(el=>{
        const r=el.getBoundingClientRect();
        return r.x>=0 && r.right<=innerWidth && r.height>=40 &&
          el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      })
    }""")


def check(browser, engine):
    errors = []
    ctx=setup(browser,'id-ID',errors)
    p=ctx.new_page()
    assert p.goto(BASE).ok
    expect(p.locator('html')).to_have_attribute('lang','id')
    check_header(p)
    p.tap('[data-language=en]')
    expect(p.locator('#write-title')).to_have_text('Write a card')
    expect(p.locator('[data-language=en]')).to_have_attribute('aria-pressed','true')
    expect(p.locator('.site-header button')).to_have_text(['ID','EN','日本語','中文','한국어'])
    assert p.locator('#to').evaluate('e=>e.validationMessage')=='Enter the recipient’s name.'
    p.tap('#ideas-toggle')
    p.select_option('#audience',index=1)
    expect(p.locator('#example')).to_contain_text('Christmas')
    p.tap('[data-language=id]')
    expect(p.locator('#example')).to_contain_text('Natal')
    p.tap('#ideas-toggle')
    p.fill('#to','Untuk')
    p.fill('#from','Sahabat')
    p.fill('#message','Selamat Natal!')
    p.tap('#surprise summary')
    p.fill('#star-note','Ketuk pohon untuk baca ulang.')
    p.tap('[data-language=en]')
    expect(p.locator('#message')).to_have_value('Selamat Natal!')
    expect(p.locator('#recipient-preview')).to_have_text('Untuk')
    p.reload()
    expect(p.locator('#draft-status')).to_have_text('Draft restored.')
    expect(p.locator('#star-note')).to_have_value('Ketuk pohon untuk baca ulang.')
    check_header(p)
    p.tap('[value=create]')
    expect(p.locator('#ready-title')).to_have_text('A card for Untuk')
    link=p.input_value('#share-url')
    p.tap('#qr-panel summary')
    expect(p.locator('#save-qr')).to_have_attribute('download','christmas-card.png')
    expect(p.locator('#qr-help')).to_contain_text('before printing')
    with p.expect_popup() as opened:
        p.click('#open-card')
    reader=opened.value
    reader.wait_for_selector('#tree-hint')
    expect(reader.locator('#tree-hint')).to_contain_text('letter')
    expect(reader.locator('.site-header,[data-language],#enable-animation,#sound-toggle,#new-letter')).to_have_count(0)
    expect(reader.locator('.gifts')).to_have_attribute('aria-label','Tap one of the three gifts for a surprise')
    for kind, word in [('wish','rest'),('rudolph','Rudolph'),('star','light')]:
        reader.tap('[data-gift='+kind+']')
        expect(reader.locator('#gift-title')).to_contain_text(word)
        reader.tap('#close-gift')
    expect(reader.locator('[data-gift=star]')).to_have_attribute('aria-label','Open the gold gift with a star. Already opened')
    # Editing a new card must not change the shared one, even in a sibling tab.
    p.click('#back-to-edit')
    p.click('[data-language=id]')
    p.click('[value=create]')
    other = p.input_value('#share-url')
    assert other != link
    expect(reader.locator('html')).to_have_attribute('lang','en')
    assert reader.url==link
    reader.tap('#read-direct' if reader.is_visible('#read-direct') else '#ascii-tree')
    expect(reader.locator('#letter-title')).to_have_text('Merry Christmas!')
    expect(reader.locator('#letter-message')).to_have_text('Selamat Natal!')
    expect(reader.locator('#letter-sender')).to_have_text('Sahabat')
    with reader.expect_popup() as reply:
        reader.tap('#reply')
    r=reply.value
    expect(r.locator('#write-title')).to_have_text('Reply')
    expect(r.locator('#to')).to_have_value('Sahabat')
    r.close()
    reader.tap('#close-letter')
    reader.tap('#wish-star')
    expect(reader.locator('#wish-hint')).to_have_text('Two more taps.')
    reader.tap('#wish-star')
    expect(reader.locator('#wish-hint')).to_have_text('One more tap.')
    reader.tap('#wish-star')
    expect(reader.locator('#hidden-wish')).to_have_text('Ketuk pohon untuk baca ulang.')
    expect(reader.locator('#save-stars')).to_have_text('Save constellation')
    ctx.close()
    ctx=setup(browser,'fr-FR',errors)
    ctx.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})")
    p=ctx.new_page()
    p.goto(BASE+'#k1.WyJBbmEiLCJIaSIsIiJd')
    expect(p.locator('html')).to_have_attribute('lang','en')
    expect(p.locator('#recipient-preview')).to_have_text('Ana')
    expect(p.locator('#hidden-wish')).to_contain_text('proud of you')
    expect(p.locator('.site-header')).to_have_count(0)
    for url, lang, title in [(other,'id','Selamat Natal!'),(link,'en','Merry Christmas!')]:
        page = ctx.new_page()
        page.goto(url)
        expect(page.locator('html')).to_have_attribute('lang',lang)
        expect(page.locator('#letter-title')).to_have_text(title)
        expect(page.locator('#letter-message')).to_have_text('Selamat Natal!')
        expect(page.locator('.site-header')).to_have_count(0)
    ctx.close()
    ctx=setup(browser,'id-ID',errors)
    p=ctx.new_page()
    p.goto(link)
    expect(p.locator('html')).to_have_attribute('lang','en')
    assert p.evaluate("localStorage.getItem('christmas-card-language')===null")
    p.goto(BASE)
    expect(p.locator('html')).to_have_attribute('lang','id')
    ctx.close()
    assert not errors, errors
    print('PASS',engine,'ID/EN, auto, drafts, QR, shared tab, gifts, reply, wish, blocked storage, legacy link')


with sync_playwright() as p:
    for engine in ['chrome','webkit']:
        b=p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        check(b,engine)
        b.close()
