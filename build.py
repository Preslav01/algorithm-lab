from pathlib import Path
root=Path(__file__).resolve().parent
read=lambda name:(root/name).read_text(encoding='utf-8')
html=read('index.html').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>').replace('<script src="engine.js"></script><script src="app.js"></script>','<script>'+read('engine.js')+'</script><script>'+read('app.js')+'</script>')
(root/'AlgorithmLab.html').write_text(html,encoding='utf-8')
print('Built AlgorithmLab.html')
