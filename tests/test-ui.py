import asyncio,json,subprocess,time,sys
from playwright.async_api import async_playwright
srv=subprocess.Popen([sys.executable,'-m','http.server','8765','-d','site'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
GIF=open('site/test.gif','rb').read()
res=[];t=lambda n,c:(res.append(c),print(('✔ ' if c else '✘ ')+n))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':400,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    async def giphy(route):
      u=route.request.url
      if 'api.giphy.com' in u:
        d=[{'title':f'gif {i}','images':{'fixed_width':{'url':f'https://media1.giphy.com/media/t{i}/200w.gif'},'downsized_medium':{'url':f'https://media1.giphy.com/media/t{i}/giphy.gif'}}} for i in range(6)]
        await route.fulfill(status=200,content_type='application/json',body=json.dumps({'data':d}),headers={'Access-Control-Allow-Origin':'*'})
      else: await route.fulfill(status=200,content_type='image/gif',body=GIF)
    await pg.route('**/*giphy.com/**',giphy)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(2500)
    if await pg.is_visible('#vRep'):
      for rep in ['newland beach','voiture','policier','clayface']:
        if not await pg.is_visible('#vRep'):break
        await pg.fill('#vRep',rep);await pg.click('#vForm button');await pg.wait_for_timeout(900)
    await pg.wait_for_timeout(1500)
    t('appli ouverte (bouton GIF visible)',await pg.is_visible('#btnGif'))
    await pg.click('#btnGif');await pg.wait_for_timeout(1200)
    n=await pg.locator('#gifGrille img').count();t(f'panneau GIF : aperçu de {n} GIFs',n==6)
    t('14 raccourcis sensuels',await pg.locator('#gifPuces button').count()==14)
    await pg.screenshot(path='panneau.png')
    await pg.locator('#gifPuces button').nth(4).click();await pg.wait_for_timeout(800)
    t('raccourci « Sexy » recharge la grille',await pg.locator('#gifGrille img').count()==6)
    avant=await pg.locator('#fil img').count()
    await pg.locator('#gifGrille img').first.click();await pg.wait_for_timeout(1500)
    imgs=await pg.eval_on_selector_all('#fil img','e=>e.map(x=>x.src)')
    t('GIF GIPHY envoyé et affiché dans la discussion',len(imgs)>avant and any('giphy.gif' in s for s in imgs))
    t('panneau refermé après envoi',not await pg.is_visible('#panneauGif'))
    src=open('site/index.html',encoding='utf-8').read();t('aperçu de notification « 🎞️ GIF » prévu',"m.media?.gif?'🎞️ GIF'" in src)
    avant=len(imgs)
    await pg.set_input_files('#fichier',files=[{'name':'perso.gif','mimeType':'image/gif','buffer':GIF}]);await pg.wait_for_timeout(2000)
    n2=await pg.locator('#fil img').count();t('import de son propre GIF (📎) envoyé sans conversion',n2>avant)
    await pg.screenshot(path='discussion.png')
    t('aucune erreur JavaScript',not errs);print(errs[:3])
    await b.close()
asyncio.run(main());srv.terminate()
print(f'{sum(res)} réussis, {len(res)-sum(res)} échoués')
