import time,sys,json,base64,os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 w=int(sys.argv[1])
 p=b.new_page(viewport={'width':w,'height':round(w*9/16)})
 p.on('console',lambda m:print(m.text[:2000],flush=True) if m.type!='warning' or 'GL' not in m.text else None)
 p.on('pageerror',lambda e:print('ERROR',e,flush=True))
 p.on('requestfailed',lambda r:print('failed',r.url[:120],r.failure))
 start=time.time()
 if os.getenv('OFFLINE'):
  p.context.set_offline(True)
  p.set_content(open('../Passo-Alto.html').read())
 else:p.goto(os.getenv('URL','http://127.0.0.1:3000/')+('?fast' if w<1200 else ''))
 p.wait_for_function('window.drawn',timeout=90000)
 for i,a in enumerate(sys.argv[2:]):
  if i or a!='0':p.evaluate('a=>window.view(a)',__import__('ast').literal_eval(a))
  data=p.evaluate('()=>document.querySelector("canvas").toDataURL("image/png").split(",")[1]')
  open('/tmp/p'+str(i)+'.png','wb').write(base64.b64decode(data))
  print(i,round(time.time()-start,2),flush=True)
 b.close()
