"""Inline engine.js into index.html -> dist/index.html"""
import pathlib
d=pathlib.Path(__file__).parent
h=(d/'index.html').read_text(); e=(d/'engine.js').read_text()
tag='<script src="engine.js"></script>'; assert tag in h
(d/'dist').mkdir(exist_ok=True)
(d/'dist/index.html').write_text(h.replace(tag,'<script>\n'+e+'\n</script>'))
