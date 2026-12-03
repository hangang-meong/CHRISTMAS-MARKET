import asyncio, json
from playwright.async_api import async_playwright
BASE='http://localhost:8090/'
HELP=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'helpers.js')).read()
async def mk(b, name, look, w=1280, h=800, mobile=False):
    kw = dict(viewport={'width':w,'height':h}, accept_downloads=True)
    if mobile: kw.update(is_mobile=True, has_touch=True, device_scale_factor=2)
    ctx = await b.new_context(**kw)
    await ctx.add_init_script(f"localStorage.setItem('dn_profile', JSON.stringify({{name:'{name}', look:{json.dumps(look)}}}))")
    await ctx.add_init_script(HELP)
    pg = await ctx.new_page(); logs=[]
    pg.on('console', lambda m: logs.append(name+' '+m.type+': '+m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: logs.append(name+' PAGEERR: '+str(e)))
    return pg, logs
def ok(c, msg): print(('PASS ' if c else 'FAIL ')+msg)
AUTO_SHOOT = """(async()=>{ const {shootPos, SHOOT} = await import('/shared/minigames.js'); const g=__domnacht; const a=g.ui.mg.active; let n=0;
  while(a.st.state!=='done' && n<400){ n++; await new Promise(r=>setTimeout(r,230)); if(a.st.state!=='play') continue;
   const gt=a.gt()+170; let best=null; for(const tg of a.pattern){ if(a.hits.has(tg.id)) continue; const p=shootPos(tg,gt); if(p&&p.s>0.8){ best=p; break; } }
   if(!best) continue; const r=a.cv.getBoundingClientRect(); const k=Math.min(r.width/SHOOT.W, r.height/(SHOOT.H+80)); const ox=(r.width-SHOOT.W*k)/2, oy=(r.height-(SHOOT.H+80)*k)/2;
   a.cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:r.left+ox+best.x*k, clientY:r.top+oy+best.y*k, bubbles:true})); }
  return a.myScore; })()"""
AUTO_MEM = """(async()=>{ const g=__domnacht; let a=g.ui.mg.active, mem=null, n=0;
  while(n++<900){ await new Promise(r=>setTimeout(r,150)); a=g.ui.mg.active; if(!a) break; const st=a.st; if(st.state==='done') break;
    if(st.items) mem=st.items;
    if(st.state==='ask' && st.myPick==null && mem){ const i=mem.indexOf(st.ask[0]); g.net.send({t:'mg',g:'memory',a:'pick',box:i}); }
    if(st.state==='coopAsk' && mem){ const left=st.coop.targets.filter(x=>!st.coop.found.includes(x)); if(left.length && !st.coop.opened.some(o=>o[1]===left[0])) g.net.send({t:'mg',g:'memory',a:'pick',box:mem.indexOf(left[0])}); }
    if(st.state==='reveal' && st.round===3 && !window.__shot){ window.__shot=1; }
  } return a && a.st.results; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        A, la = await mk(b, 'Lena', {'hair':5,'hairColor':3,'skin':0,'face':1,'coat':0,'scarf':0,'hat':4})
        await A.goto(BASE); await A.wait_for_function("window.__domnacht && __domnacht.scene.ready", timeout=20000)
        await A.evaluate("__domnacht.createRoom()"); await A.wait_for_function("__domnacht.code"); code = await A.evaluate("__domnacht.code")
        B, lb = await mk(b, 'Minho', {'hair':4,'hairColor':0,'skin':2,'face':0,'coat':2,'scarf':3,'hat':1}, 844, 390, True)
        await B.goto(BASE+'?room='+code); await B.wait_for_function("window.__domnacht && __domnacht.scene.ready", timeout=20000)
        await B.evaluate(f"__domnacht.joinRoom('{code}')"); await B.wait_for_function("__domnacht.mode==='game'")
        await A.wait_for_timeout(1300)
        for P in (A,B): await P.evaluate("__domnacht.ui.closeModal()")
        # mobile joystick drive
        x0 = await B.evaluate("__domnacht.local.x")
        jb = await B.evaluate("(()=>{const r=document.querySelector('.joy').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]})()")
        await B.dispatch_event('.joy', 'pointerdown', {'clientX': jb[0], 'clientY': jb[1], 'pointerId': 1, 'isPrimary': True})
        await B.dispatch_event('.joy', 'pointermove', {'clientX': jb[0]-40, 'clientY': jb[1], 'pointerId': 1, 'isPrimary': True})
        await B.wait_for_timeout(900)
        await B.screenshot(path='/tmp/domnacht-m_mobile.png')
        await B.dispatch_event('.joy', 'pointerup', {'clientX': jb[0]-40, 'clientY': jb[1], 'pointerId': 1})
        x1 = await B.evaluate("__domnacht.local.x"); ok(x1 < x0 - 30, f'mobile joystick moves character ({x0:.0f} -> {x1:.0f})')
        # --- shooting gallery with two players
        await A.evaluate("walkTo(720, 1700)"); await B.evaluate("walkTo(760, 1700)")
        await A.evaluate("__domnacht.interact()"); await A.wait_for_timeout(300); await A.screenshot(path='/tmp/domnacht-m_lobby.png')
        await A.click('.lobby .btn.primary'); await B.evaluate("__domnacht.net.send({t:'mg',g:'shoot',a:'join'})"); await A.wait_for_timeout(400)
        await A.click('.lobby .btn.primary')  # start
        await A.wait_for_function("__domnacht.ui.mg.active && __domnacht.ui.mg.active.st.state==='play'", timeout=8000)
        await B.wait_for_function("__domnacht.ui.mg.active", timeout=3000)
        sa = asyncio.create_task(A.evaluate(AUTO_SHOOT)); sb = asyncio.create_task(B.evaluate(AUTO_SHOOT))
        await A.wait_for_timeout(20000); await A.screenshot(path='/tmp/domnacht-m_shoot.png')
        ra, rb = await asyncio.gather(sa, sb)
        await A.wait_for_timeout(800); await A.screenshot(path='/tmp/domnacht-m_shoot_res.png')
        res = await A.evaluate("__domnacht.ui.mg.active.st.results"); print('shoot results', res, 'local scores', ra, rb)
        ok(res and len(res)==2 and res[0][2]==1000 and res[1][2]==700, 'shoot gallery finished with rewards €10/€7')
        for P in (A,B): await P.evaluate("__domnacht.ui.mg.close()")
        # --- memory solo-ish with both
        await A.evaluate("walkTo(1680, 1700)"); await B.evaluate("walkTo(1720, 1700)")
        await A.evaluate("__domnacht.net.send({t:'mg',g:'memory',a:'join'})"); await B.evaluate("__domnacht.net.send({t:'mg',g:'memory',a:'join'})"); await A.wait_for_timeout(300)
        await A.evaluate("__domnacht.net.send({t:'mg',g:'memory',a:'start'})")
        await A.wait_for_function("__domnacht.ui.mg.active", timeout=5000)
        ma = asyncio.create_task(A.evaluate(AUTO_MEM)); mb = asyncio.create_task(B.evaluate(AUTO_MEM))
        await A.wait_for_function("__domnacht.ui.mg.active && __domnacht.ui.mg.active.st.state==='reveal' && __domnacht.ui.mg.active.st.round===3", timeout=60000)
        await A.wait_for_timeout(900); await A.screenshot(path='/tmp/domnacht-m_mem.png')
        await A.wait_for_function("__domnacht.ui.mg.active && __domnacht.ui.mg.active.st.state==='coopAsk'", timeout=60000)
        await A.wait_for_timeout(1500); await A.screenshot(path='/tmp/domnacht-m_coop.png')
        r1, r2 = await asyncio.gather(ma, mb)
        await A.wait_for_timeout(500); await A.screenshot(path='/tmp/domnacht-m_mem_res.png')
        print('memory results', r1); ok(r1 and all(r[3]==500 for r in r1), 'memory completed, co-op bonus €5 for all')
        for P in (A,B): await P.evaluate("__domnacht.ui.mg.close()")
        # --- group photo
        await A.evaluate("walkTo(1180, 640)"); await B.evaluate("walkTo(1225, 640)")
        await A.evaluate("__domnacht.togglePhoto ? 0 : __domnacht.ui.togglePhoto()"); await A.wait_for_timeout(300)
        await A.click(".photo-panel .chip >> nth=2")  # peace
        await A.screenshot(path='/tmp/domnacht-m_photomode.png')
        await A.click(".ph-actions .btn:nth-child(2)")  # group photo
        await A.wait_for_selector('.ph-img', timeout=6000); await B.wait_for_selector('.ph-img', timeout=6000)
        async with A.expect_download() as dl:
            await A.click(".ph-card .btn.primary")
        d = await dl.value; path = await d.path(); import os
        print('download', d.suggested_filename, os.path.getsize(path)); ok(d.suggested_filename.endswith('.png') and os.path.getsize(path) > 100000, 'group photo saved as real PNG')
        import shutil; shutil.copy(path, '/tmp/domnacht-m_photo.png')
        await B.screenshot(path='/tmp/domnacht-m_photo_b.png')
        print('\n'.join(la+lb))
        await b.close()
asyncio.run(main())
