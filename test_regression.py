"""Check mobile UI, animation and audio transitions against the build or the live site."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

BASE = 'https://christmas-card-ark.pages.dev/' if '--live' in sys.argv else 'https://card.test/'
bundle = (Path(__file__).resolve().parent / 'dist/index.html').read_bytes()
errors = []

def run(browser, engine):
    ctx = browser.new_context(locale='id-ID', is_mobile=True, has_touch=True, viewport={'width':320,'height':568})
    if BASE == 'https://card.test/':
        ctx.route(BASE+'**', lambda r:r.fulfill(body=bundle,content_type='text/html'))
    ctx.set_default_timeout(5500)
    ctx.add_init_script("""
      const Original = window.AudioContext || window.webkitAudioContext;
      window.notesStarted=0;
      localStorage.setItem('sepucuk-natal-muted','true');
      localStorage.setItem('christmas-card-allow-motion','false');
      if (Original) window.AudioContext=class extends Original {
        constructor(...args){ super(...args); window.currentAudio=this; }
        createOscillator(){ window.notesStarted++; return super.createOscillator(); }
      };
    """)
    def visit(target):
        page = ctx.new_page()
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        response=page.goto(target)
        assert response.ok
        return page

    editor=visit(BASE)
    audio = engine=='chrome'
    expect(editor.locator('#sound-toggle,#enable-animation')).to_have_count(0)
    expect(editor.locator('.site-header button')).to_have_text(['ID','EN','日本語','中文','한국어'])
    assert editor.evaluate('!cardMotion.matches')
    if audio:
        editor.tap('#to')
        editor.wait_for_function('window.currentAudio?.state==="running" && notesStarted>0')
    editor.fill('#to','W'*60)
    editor.fill('#message','Semoga bahagia.\n'*240)
    editor.click('[value=preview]')
    editor.eval_on_selector('#letter-dialog','d=>d.scrollTop=d.scrollHeight')
    if audio:
        preview_sound = editor.locator('#letter-dialog .dialog-sound')
        expect(preview_sound).to_have_text('Bisukan')
        preview_sound.tap()
        expect(preview_sound).to_have_text('Bunyikan')
    editor.tap('#close-letter')
    editor.click('[value=create]')
    url=editor.input_value('#share-url')
    editor.click('#back-to-edit')
    assert not editor.evaluate("document.querySelector('#santa-flight').width > 0 && document.querySelector('#santa-flight').style.transform !== ''")
    page=visit(url)
    assert page.evaluate("cardSettings.audio==='music' && cardSettings.motion==='auto' && !cardMotion.matches")
    if audio:
        expect(page.locator('#sound-toggle')).to_have_count(0)
        page.tap('[data-gift="wish"]')
        sound = page.locator('#gift-dialog .dialog-sound')
        page.wait_for_function('currentAudio.state==="running" && notesStarted>0')
        expect(sound).to_have_text('Bisukan')
        sound.tap()
        expect(sound).to_have_text('Bunyikan')
        page.tap('#close-gift')
        before=page.evaluate('notesStarted')
        editor.click('[value=preview]')
        expect(preview_sound).to_have_text('Bunyikan')
        preview_sound.tap()
        expect(preview_sound).to_have_text('Bisukan')
        editor.tap('#close-letter')
        page.tap('[data-gift="wish"]')
        expect(sound).to_have_text('Bunyikan')
        assert page.evaluate('notesStarted')==before
        sound.tap()
        expect(sound).to_have_text('Bisukan')
        page.tap('#close-gift')
    for gift in ('wish','star','rudolph'):
        page.tap('[data-gift="'+gift+'"]')
        expect(page.locator('#gift-dialog')).to_be_visible()
        page.tap('#close-gift')
    for w,h in ((844,390),(320,568)):
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(150)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if w > h:
            assert page.evaluate('''() => document.querySelector('.flight-layer').getBoundingClientRect().left
                >= document.querySelector('.greeting').getBoundingClientRect().right-1''')
        target='#read-direct' if page.is_visible('#read-direct') else '#ascii-tree'
        page.tap(target)
        page.wait_for_selector('#letter-dialog[open]')
        page.eval_on_selector('#letter-dialog','d=>d.scrollTop=d.scrollHeight')
        assert page.evaluate("""()=>{
          const btn=document.querySelector('#close-letter').getBoundingClientRect();
          const dialog=document.querySelector('#letter-dialog').getBoundingClientRect();
          return btn.top>=dialog.top-1 && btn.bottom<=dialog.bottom+1
        }"""), 'Close control scrolled outside letter'
        page.tap('#close-letter')
        expect(page.locator('#constellation')).to_be_visible()
        expect(page.locator('#read-direct')).to_be_hidden()
        expect(page.locator('#status-note')).to_be_empty()
        if w == 320:
            page.wait_for_timeout(1850)
            height=page.eval_on_selector('#name-stars',"""c=>{
              const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
              let y0=c.height,y1=0;
              for(let i=3;i<pixels.length;i+=4) if(pixels[i]>50){
                const y=Math.floor(i/4/c.width);y0=Math.min(y0,y);y1=Math.max(y1,y);
              }
              return (y1-y0)*c.clientHeight/c.height;
            }""")
            assert height>22, ('Constellation text too small',height)
            for _ in range(3): page.tap('#wish-star')
            expect(page.locator('#hidden-wish')).to_be_visible()
        page.tap('#return-to-tree')
        expect(page.locator('#tree-hint')).to_be_visible()
    ctx.close()
    assert not errors,errors
    print('PASS',engine,'editor, gifts, long letter, rotation, constellation, return', 'and audio' if audio else '')

with sync_playwright() as p:
    for engine in ('chrome','webkit'):
        browser=p.chromium.launch(channel='chrome',args=['--autoplay-policy=document-user-activation-required']) if engine=='chrome' else p.webkit.launch()
        run(browser,engine)
        browser.close()
