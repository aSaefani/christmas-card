from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

live = '--live' in sys.argv
site = 'https://christmas-card-ark.pages.dev/' if live else 'https://card.test/'
html = Path('dist/index.html').read_bytes()
link = site+'#k3.WyJOYWRpYSIsIlNlbGFtYXQgTmF0YWwhIiwiIiwiIiwiZW4iLCJtdXNpYyIsImF1dG8iXQ'

def check(browser, engine, width, height, motion):
    page = browser.new_page(viewport={'width':width,'height':height},has_touch=True,
                            is_mobile=True,reduced_motion=motion)
    if not live:
        page.route(site+'**',lambda r:r.fulfill(body=html,content_type='text/html'))
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    assert page.goto(link).body()==html
    page.wait_for_selector('#tree-hint')
    # Drive just the scene clock through a complete pass, including the off-screen interval.
    result=page.evaluate('''() => {
      const layer = document.querySelector('.flight-layer').getBoundingClientRect();
      const santa = document.querySelector('#santa-flight');
      const original=cardMotion.request;
      let tick;
      cardMotion.request=cb=>{tick=cb;return {}};
      window.dispatchEvent(new Event('focus'));
      let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity,exit=-1,entry=-1,rejoined=false;
      for(let i=0;i<620;i++){
        tick(1000+50*i);
        const {m41:x,m42:y}=new DOMMatrix(santa.style.transform);
        if(i<400){
          x0=Math.min(x0,x);x1=Math.max(x1,x);
          y0=Math.min(y0,y);y1=Math.max(y1,y);
        }
        if(x>=layer.width-1 && exit<0)exit=i;
        if(exit>0 && x+santa.offsetWidth<14 && entry<0)entry=i;
        if(entry>exit && x+santa.offsetWidth>0.95*santa.offsetWidth)rejoined=true;
      }
      cardMotion.request=original;
      return {width:layer.width,dx:x1-x0,dy:y1-y0,exit,entry,rejoined};
    }''')
    assert not errors,errors
    assert result['dx']>result['width']*.25 and result['dy']>60,result
    assert 350<result['exit']<500 and result['entry']>result['exit'] and result['rejoined'],result
    print('PASS',engine,width,height,motion,result)
    page.close()

with sync_playwright() as p:
    for engine in ['chrome','webkit']:
        b=p.chromium.launch(channel='chrome') if engine=='chrome' else p.webkit.launch()
        for size in [(320,568,'reduce'),(390,844,'no-preference'),(844,390,'reduce')]:
            check(b,engine,*size)
        b.close()
