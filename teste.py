from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 for w in [320,390,1366]:
  t=b.new_page(viewport={'width':w,'height':850})
  t.set_default_timeout(2500)
  data=[]
  def respond(r):
   if r.request.url.endswith('/confirmar'):
    data.append(r.request.post_data_json)
    r.fulfill(json=True)
   else:r.fulfill(json=[dict(pessoas=data[-1]['pessoas'],data='2026-12-21')])
  t.route('**/rpc/*',respond)
  t.goto('http://localhost:8091/')
  t.fill('input:first-child','Maria')
  t.click('#mais')
  t.locator('.linha > input').last.fill('Pedro')
  t.locator('label').last.click()
  if w==390:t.screenshot(path='/tmp/m.png',full_page=True)
  assert t.evaluate('document.body.scrollWidth')<=w
  t.click('#enviar')
  t.click('#editar')
  t.click('#enviar')
  t.wait_for_selector('#editar')
  assert data[0]==data[1]
  t.goto('http://localhost:8091/admin/')
  t.fill('input[type=password]','fake')
  t.click('.cta')
  t.wait_for_selector('.stats b')
  assert t.locator('b').all_text_contents()==['2','1','1']
  print(w,'OK')
