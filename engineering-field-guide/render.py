from pathlib import Path
import json
R=Path(__file__).parent
payload=json.loads((R/'content/library.json').read_text())
# Escape opening angle brackets so embedded data cannot close the script element.
data=json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
(R/'index.html').write_text((R/'interface.html').read_text().replace('__LIBRARY_JSON__',data))
print('Built index.html')
