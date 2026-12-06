"""One-time import of immutable public warranty presentation, never customer data.
Use exact reviewed SKU/MPN records and their explicitly linked warranty policy.
No generic brand warranty, inferred duration, or sibling attribute fallback.
"""
import datetime
import hashlib
import json
import re
import time
import sys
import urllib.request
from pathlib import Path
from importlib.util import spec_from_file_location, module_from_spec

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
spec = spec_from_file_location('jarir_specs', ROOT/'scripts/import-jarir-specifications.py')
helper = module_from_spec(spec)
spec.loader.exec_module(helper)
FIELDS = [
 ('months','مدة الضمان (بالأشهر)','Warranty duration (months)'),
 ('accessories','ضمان الملحقات','Accessories warranty'),
 ('code','رمز الضمان','Warranty code'),
 ('url','رابط تفاصيل الضمان','Warranty details link'),
 ('provider','مقدم الضمان','Warranty provider')
]

def extract(raw, source):
 records = helper.extract(raw, source)
 nodes = json.loads(re.search(r'<script[^>]+id="__NUXT_DATA__"[^>]*>(.*?)</script>',raw,re.S)[1])
 policies = {}
 for node in nodes:
  if not isinstance(node,dict) or not all(k in node for k in ['warranted_by','device_prd','item_warranty_code']): continue
  values = {k:helper.clean(nodes[v]) for k,v in node.items() if isinstance(v,int) and 0<=v<len(nodes) and k!='provider_info'}
  code = values.get('item_warranty_code')
  if code: policies[code] = values
 result = {}
 for sku, record in records.items():
  code = record['values'].get('item_warranty_code')
  if not code: continue
  policy = policies.get(code,{})
  values = {'code':code}
  # Jarir renders device_prd as months and remarks as accessories warranty.
  for key,source_key in [('months','device_prd'),('accessories','remarks'),('provider','warranted_by'),('url','warranty_dtls_url')]:
   value = policy.get(source_key,'')
   if value: values[key] = value
  url = values.get('url','')
  if url and not re.match(r'^https?://',url): url = 'https://'+url
  if re.match(r'^https://[^\s/]+\.[^\s/]+(?:/[^\s]*)?$',url): values['url']=url
  else: values.pop('url',None)
  result[sku] = {'mpn':record['values']['mpn'],'values':values,'source':source,'node':record['node']}
 return result

def main():
 audit = json.loads((ROOT/'docs/jarir-identifier-audit.json').read_text())['products']
 sources = list(dict.fromkeys(p['jarir']['sourceUrl'] for p in audit if p.get('jarir')))
 records, evidence = {}, []
 for url in sources:
  expected = [p['jarir'] for p in audit if p.get('jarir') and p['jarir']['sourceUrl']==url]
  if all(p['sku'] in records and records[p['sku']]['mpn']==p['manufacturerNumber'] and len(records[p['sku']]['values'])==5 for p in expected): continue
  source = url.replace('/sa-en/','/')
  for candidate in [source,url]:
   try:
    request=urllib.request.Request('https://r.jina.ai/'+candidate,headers={'X-Return-Format':'html'})
    with urllib.request.urlopen(request,timeout=55) as response: raw=response.read()
    found=extract(raw.decode(),candidate)
    for sku, record in found.items():
     if len(record['values'])>len(records.get(sku,{}).get('values',{})): records[sku]=record
    evidence.append({'url':candidate,'sha256':hashlib.sha256(raw).hexdigest(),'records':len(found)})
    print('Imported public warranty source:',len(found),'variant records; total',len(records),flush=True)
    if all(p['sku'] in records and records[p['sku']]['mpn']==p['manufacturerNumber'] and len(records[p['sku']]['values'])==5 for p in expected): break
   except Exception as error:
    evidence.append({'url':candidate,'error':str(error)})
    print('Public source unavailable:',str(error),flush=True)
   time.sleep(2)
  time.sleep(1)
 products={}
 for p in audit:
  expected=p.get('jarir'); found=records.get(expected['sku']) if expected else None
  entry={'productName':p['name'],'status':'unverified','values':{}}
  if expected and found and found['mpn']==expected['manufacturerNumber']:
   entry.update(status='verified',sku=expected['sku'],manufacturerNumber=expected['manufacturerNumber'],source=found['source'],node=found['node'],values=found['values'])
  products[p['slug']]=entry
 data={'fields':[{'key':k,'ar':ar,'en':en} for k,ar,en in FIELDS],'products':products}
 (ROOT/'content/jarir-warranty.mjs').write_text('// Immutable public warranty presentation; see docs/jarir-warranty-audit.json.\nexport default '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
 report={'retrievedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'total':len(products),'verified':sum(p['status']=='verified' for p in products.values()),'complete':sum(len(p['values'])==5 for p in products.values()),'method':'Exact reviewed SKU and MPN; warranty fields from the published policy explicitly linked by that variant item_warranty_code. Missing values are never inferred. Provider contact/service information excluded.','sources':evidence,'products':products}
 (ROOT/'docs/jarir-warranty-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print('Finished:',report['verified'],'verified;',report['complete'],'complete;',report['total'],'total',flush=True)

if __name__=='__main__': main()
