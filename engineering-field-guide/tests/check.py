import pathlib,sys,json,sqlite3,copy
R=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'practice'))
import solutions
payload=json.loads((R/'content/library.json').read_text()); items=payload['items']; ids={i['id'] for i in items}
assert len(ids)==len(items)
count=sql_count=0
for i in items:
    assert set(i['links'])<=ids,i['id']
    for args,expected in i.get('cases',[]):
        got=getattr(solutions,i['function'])(*copy.deepcopy(args)); assert got==expected,(i['id'],got,expected);count+=1
    if i.get('language')=='sql':
        with sqlite3.connect(':memory:') as conn:
            conn.executescript((R/'practice/fixture.sql').read_text())
            got=[list(r) for r in conn.execute(i['code'])]
            assert got==i['expected'],(i['id'],got,i['expected']); sql_count+=1
print(f'PASS: {len(items)} unique linked entries; {count} Python examples; {sql_count} SQL queries.')
