# Monta o app a partir do protótipo (estilos, exercícios, mapa) + src/app.js
import sys,re
proto=open('/mnt/project-files/prototipo/app-treino.html').read()
app=open('/home/user/ficha/src/app.js').read()
head_end=proto.index('<style>'); 
css=proto[proto.index('<style>')+7:proto.index('</style>')]
markup=proto[proto.index('</style>')+8:proto.index('<script>')]
script=proto[proto.index('<script>')+8:]
part1=script[:script.index('const state={')]
icon=script[script.index('const ICON='):script.index('function ilusSupino')]
imgs=script[re.search(r'\nEX\.\w+\.img=',script).start():script.index('function resumo(')]
body=script[script.index('// Mapa anatômico'):script.index('const V={')].replace('state.lado','ui.lado')
extra_css='''
.app{padding-top:calc(18px + env(safe-area-inset-top,0px))}
.field{background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--fg);padding:9px 10px;font:inherit;min-width:0}
.icon-btn.sm{width:34px;height:34px;border-radius:8px;font-size:1rem}
.edit-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.edit-grid label{min-width:0;display:flex;flex-direction:column;gap:4px;font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.edit-grid input{width:100%;box-sizing:border-box;background:var(--surface-2);border:1px solid var(--line);border-radius:8px;color:var(--fg);padding:8px 10px;font:inherit;font-variant-numeric:tabular-nums;min-width:0;text-transform:none;letter-spacing:0}
ul.histo{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
ul.histo li{display:flex;gap:12px;font-size:.88rem}ul.histo b{color:var(--red);min-width:44px}
.btn[disabled]{opacity:.4}
label.btn{cursor:pointer}
.photo.light img{max-height:340px;width:auto;margin:0 auto}
'''
html=f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Ficha Forte</title>
<meta name="theme-color" content="#0b0a0b">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Ficha Forte">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap">
<style>
html,body{{margin:0}}body{{font-family:system-ui,sans-serif;font-size:14px}}img{{max-width:100%}}[hidden]{{display:none!important}}
{css}
{extra_css}
</style>
</head>
<body>
{markup}
<script>
{part1}
{icon}
{imgs}
{body}
{app}
</script>
</body>
</html>
'''
open('/home/user/ficha/index.html','w').write(html)
print(len(html))
