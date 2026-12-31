set -eu
cd "$(dirname "$0")/MAS-v3.0-film/v3.4"
mkdir -p runs
for group in full hold; do
python3 batch.py "$group" chosen.json
python3 batch.py "$group" control.json
done
python3 - <<'PY'
import csv,json
for m,hits in [('full',[204,50,43,35]),('hold',[98,15,12,9])]:
 rows=list(csv.DictReader(open(m+'-paired.csv')))
 assert len(rows)==1080
 for key,total in zip(['off','ref','sameCam','price'],hits):
  r=json.load(open('runs/'+m+'-'+key+'.json'))
  assert r['sum']['hits']==total and r['sum']['n']==1080
  if key=='price':
   for row,a in zip(rows,r['out']):
    assert int(row['id'])==a[0]+1
    for field,v in zip(['hit','gap_mm','kg','kPa','kN'],a[1:]):
     assert abs(float(row['price_'+field])-v)<0.001,(field,v,row)
 print(m,'OK')
PY
