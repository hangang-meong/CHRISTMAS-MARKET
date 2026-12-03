import asyncio, json
from playwright.async_api import async_playwright
HELP=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'helpers.js')).read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':800})
        await ctx.add_init_script("localStorage.setItem('dn_profile', JSON.stringify({name:'Sophie', look:{hair:1,hairColor:4,skin:1,face:2,coat:3,scarf:5,hat:2}})); localStorage.setItem('dn_lang','en')")
        await ctx.add_init_script(HELP)
        A = await ctx.new_page(); errs=[]
        A.on('pageerror', lambda e: errs.append(str(e))); A.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await A.goto('http://localhost:8090/?local=1'); await A.wait_for_function("window.__domnacht && __domnacht.scene.ready", timeout=20000)
        await A.wait_for_timeout(1500); await A.screenshot(path='/tmp/domnacht-l_title.png')
        print('mode', await A.evaluate("__domnacht.net.mode"))
        await A.evaluate("__domnacht.createRoom()"); await A.wait_for_function("__domnacht.mode==='game'"); await A.wait_for_timeout(1300); await A.evaluate("__domnacht.ui.closeModal()")
        await A.evaluate("walkTo(1990, 1395)"); await A.evaluate("__domnacht.net.send({t:'buy', stall:'baecker', item:'lebkuchenherz'})"); await A.wait_for_timeout(300)
        await A.evaluate("(()=>{const g=__domnacht; const it=g.me.inv.find(i=>i.id==='lebkuchenherz'); g.net.send({t:'equip', slot:'neck', uid:it.uid})})()"); await A.wait_for_timeout(300)
        # client-side preview of exclusive accessories for the screenshot only
        await A.evaluate("walkTo(1250, 1240)")
        await A.evaluate("(()=>{const g=__domnacht, p=g.players.get(g.myId); const orig=g.eqFromMe.bind(g); g.eqFromMe=()=>Object.assign(orig(),{pet:'spirit',pin:'brooch',crown:'antlers'}); p.eq=g.eqFromMe(); p.petX=p.x-30; p.petY=p.y-50; })()")
        await A.evaluate("__domnacht.emote('wave')"); await A.wait_for_timeout(1200)
        await A.screenshot(path='/tmp/domnacht-l_pet.png')
        await A.evaluate("__domnacht.ui.toggleInventory()"); await A.wait_for_timeout(300); await A.screenshot(path='/tmp/domnacht-l_inv_en.png')
        print('errors:', errs[:5])
        await b.close()
asyncio.run(main())
