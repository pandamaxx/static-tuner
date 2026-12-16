import sys, time, json, os
from playwright.sync_api import sync_playwright
base = sys.argv[1].rstrip('/'); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, accept_downloads=True)
    pg = ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type=='error' and errs.append(m.text))
    r = pg.goto(base + '/'); res['status']=r.status; res['finalUrl']=pg.url; res['title']=pg.title()
    time.sleep(1.2)
    a = pg.evaluate("document.getElementById('sky').toDataURL()"); time.sleep(0.3)
    bb = pg.evaluate("document.getElementById('sky').toDataURL()")
    res['canvasAnimates'] = a != bb
    pg.screenshot(path=out+'/phone-power.png')
    pg.click('#poweron'); time.sleep(0.6)
    res['idle'] = pg.evaluate("staticTuner.state")
    pg.screenshot(path=out+'/phone-idle.png')
    # drag around the ring clockwise ~42deg: should land on / near 33.3 MHz (first signal)
    kb = pg.locator('#dial').bounding_box(); cx=kb['x']+kb['width']/2; cy=kb['y']+kb['height']/2; rr=kb['width']*0.45
    import math
    def arc(deg, steps=12, start=-90):
        pg.mouse.move(cx+rr*math.cos(math.radians(start)), cy+rr*math.sin(math.radians(start))); pg.mouse.down()
        for k in range(1,steps+1):
            ang=math.radians(start+deg*k/steps); pg.mouse.move(cx+rr*math.cos(ang), cy+rr*math.sin(ang))
        pg.mouse.up(); time.sleep(0.9)
    f0 = pg.evaluate("staticTuner.state.label")
    arc(20); f1 = pg.evaluate("staticTuner.state.label"); res['dragSmall']=[f0,f1]
    arc(20); res['firstSignal']=pg.evaluate("staticTuner.state")
    pg.screenshot(path=out+'/phone-locked-33.3.png')
    # every signal reachable by snapping
    reach=[]
    for lab in pg.evaluate("staticTuner.signals.map(s=>s.label)"):
        pg.evaluate("l=>staticTuner.tuneTo(l)", lab); st=pg.evaluate("staticTuner.state"); reach.append(st['locked']==lab)
    res['allReachable']=f"{sum(reach)}/{len(reach)}"
    # small arc steps from 33.3 -> 33.33 (close pair)
    pg.evaluate("staticTuner.tuneTo('33.3 MHz')"); arc(60, 14); res['nextAfter33.3']=pg.evaluate("staticTuner.state.locked")
    pg.evaluate("staticTuner.tuneTo('3.33 kHz')"); time.sleep(0.8); res['khz']=pg.evaluate("staticTuner.state")
    pg.screenshot(path=out+'/phone-locked-khz.png')
    pg.evaluate("staticTuner.tuneTo('240.0 MHz')"); time.sleep(2.0); res['track']=pg.evaluate("staticTuner.state")
    pg.screenshot(path=out+'/phone-locked-track.png')
    pg.evaluate("staticTuner.tuneTo('222.2 MHz')"); time.sleep(1.0)
    pg.screenshot(path=out+'/phone-locked-vision.png')
    with pg.expect_download() as dl: pg.click('#download')
    dl.value.save_as(out+'/card-vision-222.2.png')
    pg.evaluate("staticTuner.tuneTo('33.33 MHz')"); time.sleep(0.8)
    with pg.expect_download() as dl: pg.click('#download')
    dl.value.save_as(out+'/card-lore-33.33.png'); res['cardName']=dl.value.suggested_filename
    pg.evaluate("staticTuner.tuneTo('333.0 MHz')"); time.sleep(0.25)
    pg.screenshot(path=out+'/phone-finale-flash.png'); time.sleep(1.6)
    res['finale']=pg.evaluate("staticTuner.state"); res['finaleUrl']=pg.url
    pg.screenshot(path=out+'/phone-finale.png')
    with pg.expect_download() as dl: pg.click('#download')
    dl.value.save_as(out+'/card-finale-333.0.png')
    res['errors']=errs
    pg2 = ctx.new_page(); pg2.goto(base+'/?f=0.00333'); time.sleep(1)
    res['deepLinkKhz'] = pg2.evaluate("staticTuner.state.locked"); res['deepPower']=pg2.inner_text('#powertext')
    pg3 = ctx.new_page(); pg3.goto(base+'/?f=66.9'); time.sleep(0.5); res['deepLink66.9']=pg3.evaluate("staticTuner.state.locked")
    dctx = b.new_context(viewport={'width':1440,'height':900}); dp = dctx.new_page(); dp.goto(base+'/?f=47'); time.sleep(0.5); dp.click('#poweron'); time.sleep(0.5)
    res['desktopDeep']=dp.evaluate("staticTuner.state.locked")
    dp.mouse.move(720,600); dp.mouse.wheel(0,-100); time.sleep(0.3); res['wheel']=dp.evaluate("staticTuner.state.label")
    dp.mouse.wheel(0,100); time.sleep(0.3); res['wheelBack']=dp.evaluate("staticTuner.state.locked")
    dp.keyboard.press('Shift+ArrowRight'); time.sleep(0.3); res['shiftArrow']=dp.evaluate("staticTuner.state.locked")
    dp.mouse.move(200,200); time.sleep(1.2)
    dp.screenshot(path=out+'/desktop-locked.png')
    b.close()
print(json.dumps(res, indent=1, ensure_ascii=False))
