import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':640,'height':360})
 errors=[]
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
 p.goto(os.getenv('URL','http://127.0.0.1:3000/'))
 p.wait_for_function('window.drawn',timeout=120000)
 def shot():
  p.wait_for_timeout(470)
  return p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',0.6)")
 a=shot()
 p.mouse.move(310,140)
 p.mouse.down()
 p.mouse.move(399,205)
 p.mouse.up()
 b1=shot()
 p.keyboard.down("w")
 p.wait_for_timeout(380)
 p.keyboard.up("w")
 c=shot()
 print("Initial, drag, fly image sizes",len(a),len(b1),len(c))
 print('errors',errors)
 assert a!=b1 and b1!=c and min(len(a),len(b1),len(c))>5000 and not errors
 b.close()
