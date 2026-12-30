"""Exercise the local Vite release preview. Never sends a message or follows an external link."""
import json, re, sys, pathlib
from playwright.sync_api import sync_playwright, expect
out=pathlib.Path('.qa-private')
base='http://127.0.0.1:4277/'
info=json.loads((out/'site/contact.json').read_text())
pdf=(out/'site/cv.pdf').read_bytes()
for file in pathlib.Path('dist').rglob('*'):
    if not file.is_file():
        continue
    assert file.suffix in {'.svg','.webp','.css','.js','.html'}, file.name
    data=file.read_bytes()
    assert not any(v.encode() in data for v in info.values()), file.name
    assert b'%PDF-' not in data, file.name
apps=['profil','parcours','resultats','cv','pourquoi-moi','business','formation','contact','international','notes']
items=['formation','marathon','contact','cv','international','parcours','methodes']
routes=['chambre','bureau','express',*apps,'international','marathon','methodes']
languages=sys.argv[1:] or ['fr','en','es']
errors=[]
checks={}
def check(label,test):
    if not test: raise AssertionError(label+' '+p.url)
    checks[label]=checks.get(label,0)+1
def open_page(width=1440,height=900,calm=False,block=False):
    global p
    ctx=b.new_context(viewport={'width':width,'height':height},reduced_motion='reduce' if calm else 'no-preference',is_mobile=width<500,has_touch=width<500)
    def intercept(route):
        # Chromium's native PDF viewer loads its CSS and scripts from internal schemes.
        if route.request.url.startswith((base,'data:','blob:','chrome://resources/','chrome-extension://mhjfbmdgcfjbbpaeojofohoefgiehjai/')): route.continue_()
        else:
            errors.append('unexpected remote request')
            route.abort()
    ctx.route('**/*',intercept)
    p=ctx.new_page()
    p.set_default_timeout(3900)
    if block:p.add_init_script('HTMLCanvasElement.prototype.getContext=()=>null')
    p.on('pageerror',lambda e: errors.append(str(e)[:150]))
    p.on('response',lambda r: errors.append(str(r.status)+' '+r.url.split('/')[-1]) if r.status>=400 else None)
    p.on('console',lambda m: errors.append(m.text[:160]) if m.type=='error' else None)
    return ctx
def select(s):return p.locator(s).first
def click(s):select(s).click()
def goto(id,lang='fr'):
    p.goto(base+'?lang='+lang+'#'+id,wait_until='load')
    expect(p.locator('body')).to_have_attribute('data-view',id.split('/')[0])
    if id in ['express','contact']:select('a[href^="mailto:"]').wait_for()
    if id=='cv':select('a[download]').wait_for()
def snap(label):
    p.screenshot(path=out/(label+'.png'),animations='disabled')
def layout():
    check('width',p.evaluate('document.documentElement.scrollWidth <= innerWidth+1'))
    check('named controls',p.evaluate("""[...document.querySelectorAll('button,a')].filter(e=>e.getClientRects().length).every(e=>e.getAttribute('aria-label')||e.innerText.trim()||e.querySelector('img[alt]'))"""))
    for u in p.locator('a').evaluate_all('(ls)=>[...new Set(ls.map(a=>a.getAttribute("href")))]'):
        if u.startswith('#'):check('route',u[1:].split('/')[0] in routes)
        else:check('target',u in ['/profile/cv.pdf','mailto:'+info['email'],'tel:+33'+info['phone'].replace(' ','')[1:],info['linkedin']])
def view(id):expect(p.locator('body')).to_have_attribute('data-view',id)
def smoke(lang):
    goto('chambre',lang)
    for k in items:
        click('.spot[href="#'+k+'"]');view(k);p.go_back();view('chambre')
        check('object',True)
    click('.enter');view('bureau')
    for k in apps:
        click('.launchers [href="#'+k+'"]');view(k);layout()
        p.keyboard.press('Escape');view('bureau')
        check('app',True)
    for k in routes:
        goto(k,lang)
        layout()
        check('language',p.locator('html').get_attribute('lang')==lang)
        check('rendered',not re.search(r'undefined|\[object Object\]',p.locator('main').inner_text()))
    goto('cv',lang)
    with p.expect_popup() as popup: click('.cv a.secondary')
    popup.value.wait_for_url(base+'profile/cv.pdf')
    check('pdf tab',popup.value.url==base+'profile/cv.pdf')
    popup.value.close()
    with p.expect_download() as downloaded: click('a[download]')
    check('exact PDF',downloaded.value.path().read_bytes()==pdf)
    check('cv rendering',p.locator('img.cv').evaluate('(img)=>img.complete && img.naturalHeight>1000'))
    goto('contact',lang)
    check('contacts',p.locator('.contactlink').count()==3)
    goto('pourquoi-moi',lang)
    heads=[]
    for i in range(5):
        click('[data-job="'+str(i)+'"]')
        heads.append(p.locator('.why article h3').all_text_contents())
        check('role',p.locator('.why details').count()==3)
    check('roles distinct',len(set(map(tuple,heads)))==5)
    goto('business',lang)
    for i in range(3):
        click(f'[data-company="{i}"]')
        click(f'[data-need="{(i+1)%3}"]')
        check('requalify',p.locator('button[data-soon]').count()==0)
        click(f'[data-need="{i}"]')
        seen=set()
        for a in range(2):
            click(f'[data-soon="{a}"]')
            for n in range(2):
                click(f'[data-owner="{n}"]')
                seen.add(p.locator('.answer').inner_text())
                check('scenario',p.locator('.answer .line').count()==3)
        check('distinct outcomes',len(seen)==4)
    if lang=='fr':snap('sales')
    with p.expect_download() as save:click('[data-export]')
    check('CRM download',b'Atelier Rive' in save.value.path().read_bytes())
    click('[data-reset]');check('reset',p.locator('.answer').count()==0)
    goto('express',lang)
    for id in ['formation','parcours','pourquoi-moi','contact']:
        click('.tabs [href="#express/'+id+'"]')
        check('section',p.evaluate("document.activeElement.id")=='part-'+id)
    print(lang, 'routes, objects, roles, download and scenarios OK',flush=True)
with sync_playwright() as pw:
    print('Engines available:',[s.name for s in [pw.chromium,pw.firefox,pw.webkit] if pathlib.Path(s.executable_path).exists()],flush=True)
    b=pw.chromium.launch(channel='chromium',chromium_sandbox=True)
    print('Chromium',b.version,flush=True)
    ctx=open_page(calm=True)
    for lang in languages:smoke(lang)
    goto('chambre')
    check('reduced','calm' in p.locator('body').get_attribute('class'))
    snap('reduced')
    for key in ['lamp','paris','clock','keyboard']:
        click('.spot.'+key)
        check('effect',select('.room-toast').inner_text()!='')
    check('ambience',p.locator('.stage.dim.rain').count()==1)
    click('.spot.lamp');click('.spot.paris')
    click('.spot.mouse');view('bureau')
    loc=select('.bar').bounding_box()
    x=loc['x']+loc['width']/2;y=loc['y']+19
    p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+33,y+15);p.mouse.up()
    check('drag',abs(select('.bar').bounding_box()['x']-loc['x']-33)<2)
    click('[data-expand]');check('expand',p.locator('.window.expanded').count()==1)
    click('.launchers [href="#notes"]')
    p.locator('textarea').fill('note test')
    click('.bar a[href="#bureau"]')
    click('.launchers [href="#notes"]')
    check('notes',p.locator('textarea').input_value()=='note test')
    goto('chambre')
    p.keyboard.press('Tab');check('keyboard entry',p.evaluate("document.activeElement.matches('.enter')"))
    p.keyboard.press('Enter');view('bureau')
    click('button[data-menu]');check('menu open',p.locator('dialog').is_visible())
    p.keyboard.press('Escape');view('bureau');check('menu close',not p.locator('dialog').is_visible())
    click('[data-back]');view('chambre')
    click('[data-help]');check('labels',select('[data-help]').get_attribute('aria-expanded')=='true')
    click('footer a[href="#contact"]')
    for lang in languages:
        click('[data-lang="'+lang+'"]');view('contact');check('locale switch',p.locator('html').get_attribute('lang')==lang)
    p.goto(base+'#missing');view('chambre')
    ctx.close()
    ctx=open_page(block=True)
    goto('chambre');p.wait_for_load_state('networkidle')
    check('no webgl',p.locator('.glass canvas').count()==0)
    click('.enter');view('bureau');p.go_back();view('chambre')
    click('footer .quick');view('express');ctx.close()
    for w,h in [(1440,900),(1280,800),(390,844),(360,800),(320,640),(768,1024),(844,390)]:
        ctx=open_page(w,h)
        goto('chambre')
        if w in [1440,1280]:select('.glass canvas').wait_for()
        snap('room-'+str(w))
        for lang in languages:
            for k in (routes if w in [360,390,1440] else ['chambre','express','bureau','cv','contact','business']):
                goto(k,lang);layout()
                if k=='chambre':
                    check('CRT fit',p.evaluate("""[...document.querySelector('.enter').children].every(e=>e.offsetWidth<document.querySelector('.enter').offsetWidth)"""))
                    if w==390 and lang!='fr':snap('room-'+lang)
                if lang=='fr' and (w,k) in [(390,'express'),(390,'cv'),(390,'contact'),(1280,'bureau'),(1440,'bureau'),(1440,'express'),(1440,'pourquoi-moi'),(390,'bureau')]:snap(k+'-'+str(w))
                if w==1280 and k=='bureau':check('above fold',p.locator('.launchers').bounding_box()['y']+p.locator('.launchers').bounding_box()['height']<=h-68+1)
        if w==390:
            goto('chambre')
            p.locator('[data-pan="-3.2"]').tap()
            p.locator('.spot.lamp').wait_for()
            p.locator('.spot.lamp').tap()
            check('touch lamp',p.locator('.stage.dim').count()==1)
            p.locator('[data-pan="3.2"]').tap()
            p.locator('.spot.parcours').tap()
            view('parcours')
            p.go_back();view('chambre')
            for k in ['parcours','marathon','international','formation','methodes']:
                click('.objects [href="#'+k+'"]');view(k);p.go_back();view('chambre')
            click('.mobile-links .primary');view('cv')
        print(w,h,'OK',flush=True)
        ctx.close()
    b.close()
if errors: raise AssertionError(errors[:8])
print('All checks passed. No page errors, console errors, external requests or HTTP errors.',checks)
(out/'checks.json').write_text(json.dumps(checks))
