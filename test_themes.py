"""Send each Christmas theme through editor, share link, keepsake and reply."""
import base64
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

LIVE = '--live' in sys.argv
HOME = 'https://christmas-card-ark.pages.dev/' if LIVE else 'https://card.test/'
HTML = (Path(__file__).parent / 'dist/index.html').read_bytes()
THEMES = {'midnight':'#080e19', 'golden':'#260e16', 'snow':'#a8bdcf'}


def check(browser, engine):
    ctx = browser.new_context(viewport={'width':320,'height':568}, is_mobile=True,
                              has_touch=True, locale='id-ID', reduced_motion='reduce')
    ctx.set_default_timeout(7000)
    errors = []
    ctx.on('page', lambda pg:pg.on('pageerror',lambda e:errors.append(str(e))))
    ctx.on('console', lambda m:errors.append(m.text) if m.type=='error' else None)
    if not LIVE:
        ctx.route(HOME+'**', lambda r:r.fulfill(body=HTML, content_type='text/html'))
    editor = ctx.new_page()
    assert editor.goto(HOME).ok
    expect(editor.locator('#themes input:checked')).to_have_value('midnight')
    expect(editor.locator('#themes legend')).to_have_text('Tema Natal')
    snow_label = editor.locator('#themes [value=snow]+span')
    expect(snow_label).to_have_text('Biru Salju')
    editor.tap('[data-language=en]')
    expect(snow_label).to_have_text('Frosted Blue')
    expect(editor.locator('#themes legend')).to_have_text('Christmas theme')
    editor.fill('#to','Nadia')
    editor.fill('#from','Ayu')
    editor.fill('#message','Selamat Natal!')
    links, papers, orbits = {}, set(), set()
    for theme, background in THEMES.items():
        editor.tap('#themes [value='+theme+'] + span')
        expect(editor.locator('html')).to_have_attribute('data-theme',theme)
        expect(editor.locator('meta[name=theme-color]')).to_have_attribute('content',background)
        assert editor.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert editor.locator('#themes span').evaluate_all('''els=>els.every(el=>{
          const range = new Range();
          range.selectNodeContents(el);
          return range.getClientRects().length === 1 && el.scrollWidth <= el.clientWidth;
        })''')
        if theme == 'snow':
            assert editor.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--snowfall').trim()") == '#ffffff'
        orbits.add(editor.evaluate("document.querySelector('#orbit-lights').toDataURL()"))
        editor.tap('[value=preview]')
        paper = editor.locator('.letter-paper').evaluate('el=>getComputedStyle(el).backgroundColor')
        papers.add(paper)
        editor.tap('#close-letter')
        editor.tap('[value=create]')
        link=editor.input_value('#share-url')
        assert link.startswith(HOME+('#k3.' if theme=='midnight' else '#k4.'))
        links[theme]=link
        editor.tap('#qr-panel summary')
        expect(editor.locator('#save-qr')).to_be_visible()
        with editor.expect_popup() as opened:
            editor.click('#open-card')
        q=opened.value
        expect(q.locator('html')).to_have_attribute('data-theme',theme)
        expect(q.locator('html')).to_have_attribute('lang','en')
        expect(q.locator('.site-header,#themes')).to_have_count(0)
        assert q.url==link
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth')
        expect(q.locator('meta[name=theme-color]')).to_have_attribute('content',background)
        q.tap('[data-gift=star]')
        expect(q.locator('#gift-dialog')).to_be_visible()
        expect(q.locator('#gift-title')).to_contain_text('light')
        q.tap('#close-gift')
        q.tap('#read-direct' if q.is_visible('#read-direct') else '#ascii-tree')
        expect(q.locator('#letter-message')).to_have_text('Selamat Natal!')
        assert q.locator('.letter-paper').evaluate('el=>getComputedStyle(el).backgroundColor')==paper
        if theme=='snow':
            with q.expect_popup() as popup:
                q.tap('#reply')
            reply=popup.value
            expect(reply.locator('#themes input:checked')).to_have_value('snow')
            expect(reply.locator('#to')).to_have_value('Ayu')
            reply.tap('[data-language=id]')
            reply.tap('#themes [value=golden]+span')
            reply.reload()
            expect(reply.locator('html')).to_have_attribute('lang','id')
            expect(reply.locator('#themes input:checked')).to_have_value('golden')
            reply.close()
            expect(q.locator('html')).to_have_attribute('data-theme','snow')
        q.tap('#close-letter')
        q.evaluate("""() => {
          const save=HTMLCanvasElement.prototype.toBlob;
          HTMLCanvasElement.prototype.toBlob=function(...args){
            const pixel = y => [...this.getContext('2d').getImageData(0,y,1,1).data];
            window.paperPixels=[pixel(0),pixel(this.height-1)];
            return save.apply(this,args);
          };
        }""")
        with q.expect_download() as download:
            q.tap('#save-stars')
        assert download.value.suggested_filename=='Constellation-Nadia.png'
        top, bottom = q.evaluate('paperPixels')
        if theme == 'snow':
            # Browsers may dither a gradient endpoint by one RGB level.
            for pixel, expected in [(top, background), (bottom, '#d1dfe8')]:
                assert pixel[3] == 255
                assert all(abs(a-b) <= 1 for a,b in zip(pixel[:3],bytes.fromhex(expected[1:]))), pixel
        else:
            assert top == bottom == list(bytes.fromhex(background[1:]))+[255]
        q.close()
        editor.tap('#back-to-edit')
    assert len(orbits)==3 and len(papers)==3 and len(set(links.values()))==3
    editor.reload()
    expect(editor.locator('#themes input:checked')).to_have_value('snow')
    expect(editor.locator('#message')).to_have_value('Selamat Natal!')
    editor.tap('#themes [value=midnight]+span')
    reader = ctx.new_page()
    reader.goto(links['golden'])
    expect(reader.locator('html')).to_have_attribute('data-theme','golden')
    # Reject unrecognized theme values instead of inserting them in a style or selector.
    payload=json.loads(base64.urlsafe_b64decode(links['snow'].split('#k4.')[1]+'=='))
    payload[-1]='not-a-theme'
    invalid=base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip('=')
    broken=ctx.new_page()
    broken.goto(HOME+'#k4.'+invalid)
    expect(broken.locator('#invalid-card')).to_be_visible()
    ctx.close()
    assert not errors, errors
    print('PASS',engine,'three palettes, link/QR, preview, gifts, PNG colors, reply, reload and bad theme')


with sync_playwright() as p:
    for engine in ['chrome','webkit']:
        b=p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        check(b,engine)
        b.close()
