from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL = 'https://card.test/sepucuk-natal.html?to=Nadia'
CARD = (Path(__file__).parent.resolve() / 'dist/sepucuk-natal.html').read_text(encoding='utf-8')
AUDIO_PROBE = """
const NativeAudio = window.AudioContext;
window.cardAudio = null;
window.playedNotes = [];
window.AudioContext = class extends NativeAudio {
  constructor(...args) {
    super(...args);
    window.cardAudio = this;
    const original = this.createOscillator.bind(this);
    this.createOscillator = () => {
      const oscillator = original();
      const start = oscillator.start.bind(oscillator);
      oscillator.start = (...times) => {
        if (!window.playedNotes.length) window.activatedAtFirstNote = navigator.userActivation.hasBeenActive;
        window.playedNotes.push(oscillator.frequency.value);
        return start(...times);
      };
      return oscillator;
    };
  }
};
"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=document-user-activation-required'])
    context = browser.new_context(locale='id-ID')
    context.route('https://card.test/**', lambda route: route.fulfill(body=CARD, content_type='text/html'))
    context.add_init_script(AUDIO_PROBE)
    context.add_init_script("Object.defineProperty(navigator,'maxTouchPoints',{get:()=>0})")
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL)
    assert page.locator('#open-letter,#motion-toggle,#edit-letter,#edit-dialog').count() == 0
    assert page.evaluate('cardAudio?.state === "suspended" && playedNotes.length === 0')
    expect(page.locator('#music-note')).to_have_count(0)
    expect(page.locator('#enable-motion')).to_have_count(0)
    expect(page.locator('#motion-dialog')).to_be_hidden()
    expect(page.locator('#save-stars')).to_be_hidden()
    print('PASS: initial desktop view has only the tree instruction')
    page.locator('h1').click()
    page.wait_for_function('cardAudio.state === "running" && playedNotes.length >= 18')
    fundamentals = page.evaluate('playedNotes.filter((note, index) => index % 3 === 0 && note >= 523).slice(0,5)')
    assert len(fundamentals) == 5 and all(abs(note - 659.25) < 1 for note in fundamentals), fundamentals
    print('PASS: first touch starts real Web Audio with Jingle Bells opening notes')
    for width in [320,390,768,1440]:
        page.set_viewport_size({'width':width,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    print('PASS: no horizontal overflow at 320/390/768/1440 px')
    expect(page.locator('#ascii-tree')).to_have_attribute('role', 'button')
    expect(page.locator('#tree-hint')).to_contain_text('Klik pohon Natal')
    assert page.evaluate("getComputedStyle(document.getElementById('ascii-tree')).cursor") == 'pointer'
    assert page.evaluate("document.getElementById('ascii-tree').getAttribute('role')") == 'button'
    page.locator('#ascii-tree').click()
    expect(page.locator('#letter-dialog')).to_be_visible()
    page.locator('#close-letter').click()
    expect(page.locator('#constellation')).to_be_visible()
    page.locator('#return-to-tree').click()
    expect(page.locator('#tree-hint')).to_contain_text('Klik pohon lagi')
    expect(page.locator('#ascii-tree')).to_be_focused()
    assert page.evaluate("getComputedStyle(document.getElementById('ascii-tree')).outlineStyle") == 'none'
    page.keyboard.press('Enter')
    expect(page.locator('#letter-dialog')).to_be_hidden()
    assert page.evaluate("document.body.dataset.reveal === 'idle'")
    page.keyboard.press('Tab')
    expect(page.locator('[data-gift=wish]')).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('#gift-dialog')).to_be_visible()
    page.keyboard.press('Escape')
    expect(page.locator('#gift-dialog')).to_be_hidden()
    page.locator('#ascii-tree').click()
    expect(page.locator('#letter-dialog')).to_be_visible()
    page.locator('#close-letter').click()
    page.locator('#return-to-tree').click()
    page.set_viewport_size({'width':320,'height':568})
    page.locator('[data-gift="wish"]').click(force=True)
    expect(page.locator('#gift-dialog')).to_be_visible()
    expect(page.locator('#gift-title')).to_contain_text('Tidak perlu kuat setiap waktu')
    assert page.locator('#gift-art .gift-sparkle').count() > 0
    assert page.evaluate("document.getElementById('gift-art').scrollWidth <= document.getElementById('gift-art').clientWidth")
    page.locator('#close-gift').click()
    page.locator('[data-gift="rudolph"]').click(force=True)
    expect(page.locator('#gift-title')).to_contain_text('Rudolf')
    assert page.locator('#gift-art .rudolph-nose').count() == 1
    assert page.locator('#gift-art .rudolph-nose').evaluate("node => getComputedStyle(node).color") == 'rgb(255, 98, 95)'
    page.locator('#close-gift').click()
    page.locator('[data-gift="star"]').click(force=True)
    expect(page.locator('#gift-title')).to_contain_text('Satu cahaya')
    assert page.locator('#gift-art .gift-sparkle').count() > 0
    assert page.locator('#gift-art .gift-bauble').count() >= 6
    assert page.locator('#gift-art').inner_text().rstrip().endswith('_|___|_')
    page.locator('#close-gift').click()
    print('PASS: gift cards show a readable sparkling tree, snow globe, and Rudolph with a red nose at 320 px')
    print('PASS: desktop tree click opens letter; Enter does not trigger it or draw a border')

    touch_pc = browser.new_context(locale='id-ID')
    touch_pc.route('https://card.test/**', lambda route: route.fulfill(body=CARD, content_type='text/html'))
    touch_pc.add_init_script("""Object.defineProperty(navigator,'maxTouchPoints',{get:()=>10});
    const nativeMatchMedia=window.matchMedia.bind(window);
    window.matchMedia=query=>query==='(pointer: fine)' || query==='(pointer: coarse)'
      ? {matches:true,media:query,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){},dispatchEvent(){return false}}
      : nativeMatchMedia(query);""")
    touch_pc_page = touch_pc.new_page()
    touch_pc_page.goto(URL)
    expect(touch_pc_page.locator('#ascii-tree')).to_have_attribute('role', 'button')
    touch_pc_page.locator('#ascii-tree').click()
    expect(touch_pc_page.locator('#letter-dialog')).to_be_visible()
    touch_pc.close()
    print('PASS: mixed-pointer touchscreen PC opens letter on click without a motion permission prompt')
    mobile = browser.new_context(locale='id-ID', has_touch=True,viewport={'width':390,'height':844})
    mobile.route('https://card.test/**', lambda route: route.fulfill(body=CARD, content_type='text/html'))
    granted = mobile.new_page()
    granted.add_init_script("DeviceMotionEvent.requestPermission = async () => 'granted'")
    granted.goto(URL)
    expect(granted.locator('#tree-hint')).to_contain_text('Goyangkan HP')
    expect(granted.locator('#ascii-tree')).to_have_attribute('role','img')
    granted.set_viewport_size({'width':320,'height':568})
    granted.on('pageerror', lambda error: errors.append(str(error)))
    granted.add_init_script(AUDIO_PROBE)
    granted.reload()
    sound = granted.locator('#sound-toggle')
    gift_sound = granted.locator('#gift-dialog .dialog-sound')
    expect(sound).to_have_text('Putar musik')
    sound.tap()
    granted.wait_for_function('cardAudio?.state === "running" && playedNotes.length > 0')
    expect(sound).to_have_text('Suara aktif')
    granted.locator('[data-gift=wish]').tap()
    expect(gift_sound).to_have_text('Bisukan')
    gift_sound.tap()
    expect(sound).to_have_text('Dibisukan')
    granted.reload()
    expect(sound).to_have_text('Dibisukan')
    granted.locator('[data-gift=star]').tap()
    expect(gift_sound).to_have_text('Bunyikan')
    assert granted.evaluate('cardAudio === null')
    gift_sound.tap()
    granted.wait_for_function('cardAudio?.state === "running" && playedNotes.length > 0')
    expect(sound).to_have_text('Suara aktif')
    print('PASS: first tap plays music, gift mute persists and unmute resumes at 320 px')
    granted.close()
    motion = mobile.new_page()
    motion.add_init_script("DeviceMotionEvent.requestPermission = async () => navigator.userActivation.isActive ? 'granted' : 'denied'")
    motion.goto(URL)
    motion.locator('#ascii-tree').tap()
    expect(motion.locator('#ascii-tree')).to_have_attribute('role','img')
    expect(motion.locator('#motion-dialog')).to_have_count(0)
    motion.evaluate("""async () => {
      for(let index=0; index<100; index++) {
        const x=18*Math.sin(index/60*Math.PI*2*2.5);
        dispatchEvent(new DeviceMotionEvent('devicemotion', {acceleration:{x,y:0,z:0},interval:1000/60}));
        await new Promise(resolve=>setTimeout(resolve,17));
      }
    }""")
    expect(motion.locator('#letter-dialog')).to_be_visible()
    print('PASS: simulated phone shaking still opens letter')
    letter_sound = motion.locator('#letter-dialog .dialog-sound')
    expect(letter_sound).to_have_text('Bisukan')
    letter_sound.tap()
    expect(motion.locator('#sound-toggle')).to_have_text('Dibisukan')
    letter_sound.tap()
    expect(letter_sound).to_have_text('Bisukan')
    motion.locator('#close-letter').click()
    expect(motion.locator('#sound-toggle')).to_have_text('Suara aktif')
    star = motion.locator('#wish-star')
    initial_box = star.bounding_box()
    for _ in range(3):
        star.tap()
    expect(motion.locator('#hidden-wish')).to_be_visible()
    assert initial_box == star.bounding_box()
    star.tap()
    expect(motion.locator('#hidden-wish')).to_be_hidden()
    with motion.expect_download() as download:
        motion.get_by_role('button',name='Simpan rasi').click()
    assert download.value.suggested_filename == 'Rasi-Nadia.png'
    png = download.value.path().read_bytes()
    assert png[:8] == bytes.fromhex('89504e470d0a1a0a')
    assert int.from_bytes(png[16:20],'big') == 900 and int.from_bytes(png[20:24],'big') == 1200
    motion.locator('#return-to-tree').tap()
    assert motion.locator('.flight-layer').evaluate("el=>getComputedStyle(el).clipPath.startsWith('polygon')")
    print('PASS: stable star target, secret message, PNG download and restored tree mask')
    denied = mobile.new_page()
    denied.add_init_script("DeviceMotionEvent.requestPermission = async () => 'denied'")
    denied.goto(URL)
    denied.locator('#ascii-tree').tap()
    expect(denied.locator('#status-note')).to_contain_text('Izin gerak belum diberikan')
    denied.locator('#ascii-tree').tap(timeout=3000)
    expect(denied.locator('#letter-dialog')).to_be_hidden()
    assert not errors, errors
    browser.close()
    allowed = p.chromium.launch(channel='chrome', headless=True, args=['--autoplay-policy=no-user-gesture-required'])
    automatic = allowed.new_page(locale='id-ID', is_mobile=True, has_touch=True, viewport={'width':320,'height':568})
    automatic.route('https://card.test/**', lambda route: route.fulfill(body=CARD, content_type='text/html'))
    automatic.add_init_script(AUDIO_PROBE)
    automatic.goto(URL)
    automatic.wait_for_function('cardAudio?.state === "running" && playedNotes.length > 0', timeout=5000)
    assert automatic.evaluate('activatedAtFirstNote === false && playedNotes[0] === 659.25')
    auto_sound = automatic.locator('#sound-toggle')
    expect(auto_sound).to_have_text('Suara aktif')
    auto_sound.tap()
    expect(auto_sound).to_have_text('Dibisukan')
    automatic.reload()
    expect(auto_sound).to_have_text('Dibisukan')
    automatic.locator('h1').tap()
    assert automatic.evaluate('cardAudio === null && playedNotes.length === 0')
    print('PASS: music starts without interaction when allowed and respects saved mute')
    allowed.close()
