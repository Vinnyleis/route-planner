import pathlib
R = pathlib.Path(__file__).parent
html = (R/'src/app.html').read_text()
html = html.replace('/*LEAFLET_CSS*/', (R/'node_modules/leaflet/dist/leaflet.css').read_text())
html = html.replace('/*LEAFLET_JS*/', (R/'node_modules/leaflet/dist/leaflet.js').read_text().replace('</script', '<\\/script'))
html = html.replace('/*SOLVER*/', (R/'src/solver.js').read_text())
import base64
html = html.replace('/*ICON*/', 'data:image/png;base64,' + base64.b64encode((R/'assets/icon.png').read_bytes()).decode())
pass
(R/'index.html').write_text(html)
print('built', len(html)//1024, 'KB')
