from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 for w in [320,360,390,1366]:
  t=b.new_context(viewport={'width':w,'height':850}).new_page()
  t.set_default_timeout(2500)
  data=[]
  acessos=[]
  removals=[]
  def respond(r):
   if r.request.url.endswith('/confirmar'):
    group=r.request.post_data_json
    assert 'idade' not in group['pessoas'][0]
    for x in group['pessoas']:x['bebe']=x.get('idade',99)<4
    data.append(group)
    r.fulfill(json=True)
   elif r.request.url.endswith('/remover_presenca'):
    removals.append(r.request.post_data_json)
    if len(removals)==1:r.fulfill(status=503)
    else:r.fulfill(json=True)
   else:
    acao=r.request.post_data_json['acao']
    acessos.append(acao)
    assert 'chave-teste' not in r.request.post_data
    if len(acessos)==1:r.fulfill(body='null',content_type='application/json')
    else:r.fulfill(json=[dict(pessoas=data[-1]['pessoas'],data='2026-12-21')] if data else [])
  t.route('**/rpc/*',respond)
  t.goto('http://localhost:8091/')
  assert not t.is_visible('#painel')
  t.fill('input[type=password]','errada')
  t.click('.cta')
  t.wait_for_selector('text=Acesso inválido',state='visible')
  assert not t.is_visible('#painel')
  t.fill('input[type=password]','chave-teste')
  t.click('.cta')
  t.wait_for_selector('#painel')
  t.reload()
  t.wait_for_selector('#painel')
  assert acessos==['entrar','entrar','ler']
  assert t.locator('.album button').count()==18
  for idade in range(2,19):
   casa=t.locator('.album button').nth(idade-1)
   casa.evaluate('el=>el.scrollIntoView({block:"center"})')
   casa.click()
   assert t.inner_text('#bilhete h1')==f'{idade} anos'
   assert str(2026+idade) in t.inner_text('#bilhete p')
   assert not t.is_visible('nav')
  assert t.inner_text('#bilhete h1')=='18 anos' and '2044' in t.inner_text('#bilhete p')
  assert not t.is_visible('nav')
  t.click('#voltar')
  t.evaluate("window.scrollTo(0,120); window.mesmoDocumento=true")
  t.click('#abrirLista')
  t.wait_for_selector('#lista')
  assert t.url.endswith('/admin/?idade=1')
  assert t.locator('#retorno').bounding_box()['height']>=44
  assert t.locator('#retorno').evaluate('el=>el.getBoundingClientRect().bottom<=el.nextElementSibling.getBoundingClientRect().top')
  assert t.evaluate('document.body.scrollWidth')<=w
  t.go_back()
  t.wait_for_selector('#trilha')
  assert t.evaluate('window.scrollY')==120
  t.go_forward()
  t.wait_for_selector('#lista')
  t.click('#retorno')
  t.wait_for_selector('#trilha')
  assert t.evaluate('window.mesmoDocumento') and len(acessos)==3
  pendentes=[]
  t.route('**/rpc/painel',lambda r:pendentes.append(r),times=1)
  t.evaluate('atualizado=Date.now()-31000')
  with t.expect_request('**/rpc/painel'):
   t.click('#abrirLista')
  t.wait_for_selector('#lista')
  t.click('#retorno')
  t.wait_for_selector('#trilha')
  assert t.is_enabled('#voltar')
  pendentes[0].fulfill(json=[])
  t.wait_for_selector('#sair:enabled')
  assert t.is_visible('#trilha')
  t.click('nav a:first-child')
  assert t.url.endswith('/1-ano/')
  assert t.is_visible('form #evento') and t.locator('#evento .rotas a').count()==2
  assert not t.is_visible('.opcoes')
  t.fill('input:first-child','Maria')
  t.click('#adulto')
  assert t.locator('select').count()==0
  t.locator('.linha button').last.click()
  t.click('#crianca')
  t.locator('.linha > input').last.fill('Pedro')
  t.click('#enviar')
  assert not data
  t.select_option('select','0')
  t.click('#crianca')
  t.locator('.linha > input').last.fill('Ana')
  t.locator('select').last.select_option('4')
  if w==390:t.screenshot(path='/tmp/m.png',full_page=True)
  assert t.evaluate('document.body.scrollWidth')<=w
  t.click('#enviar')
  t.wait_for_selector('.opcoes a:first-child')
  assert '20270130T140000Z/20270130T180000Z' in t.locator('.opcoes a').first.get_attribute('href')
  calendar=t.request.get(t.locator('.opcoes a').last.evaluate('a=>a.href'))
  assert calendar.ok and 'DTSTART:20270130T140000Z' in calendar.text() and 'DTEND:20270130T180000Z' in calendar.text()
  assert t.inner_text('#total')=='3 convidados confirmados'
  assert not t.is_visible('#resumo')
  t.click('#total')
  assert 'Menos de 1 ano' in t.inner_text('#resumo')
  assert t.evaluate('document.body.scrollWidth')<=w
  assert t.is_visible('article #evento') and t.locator('#evento').count()==1
  t.click('#editar')
  assert t.is_visible('form #evento')
  t.click('#enviar')
  t.wait_for_selector('#editar')
  assert data[0]==data[1]
  t.click('#remover')
  t.click('#manter')
  assert not removals
  t.click('#remover')
  t.click('#excluir')
  t.wait_for_selector('#falha')
  assert t.evaluate("localStorage.getItem('gm2027')") is not None
  t.click('#excluir')
  t.wait_for_selector('#removida')
  assert removals==[{'grupo':data[0]['grupo']}]*2
  assert t.evaluate("localStorage.getItem('gm2027')") is None
  t.reload()
  assert t.is_visible('form') and t.locator('.linha').count()==1
  t.goto('http://localhost:8091/admin/')
  t.wait_for_selector('#painel')
  assert acessos[-1]=='ler'
  t.wait_for_selector('.stats b')
  assert t.locator('b').all_text_contents()==['3','1','2']
  assert 'Menos de 1 ano: 1' in t.inner_text('#idades') and '4 anos: 1' in t.inner_text('#idades')
  t.click('#sairLista')
  t.wait_for_selector('form')
  t.fill('input[type=password]','chave-teste')
  t.click('.cta')
  t.wait_for_selector('#painel')
  t.click('#retorno')
  t.wait_for_selector('#trilha')
  assert acessos[-1]=='entrar'
  t.click('#abrirLista')
  t.click('#atualizar')
  t.wait_for_selector('#atualizar:enabled')
  assert acessos[-1]=='ler'
  t.click('#retorno')
  t.wait_for_selector('#trilha')
  aba=t.context.new_page()
  aba.set_default_timeout(3500)
  aba.route('**/rpc/*',respond)
  aba.goto('http://localhost:8091/admin/')
  aba.wait_for_selector('#painel')
  t.click('#sair')
  t.wait_for_selector('form')
  aba.wait_for_selector('form')
  assert not aba.is_visible('#painel')
  aba.close()
  t.reload()
  t.wait_for_selector('form')
  assert not t.is_visible('#painel') and acessos[-1]=='sair'
  t.goto('http://localhost:8091/1-ano/')
  assert t.is_visible('form #evento')
  print(w,'OK')



