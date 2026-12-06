"""One-time public presentation import. Never called by the app or deployment.
Matches exact published variant records to the reviewed Jarir SKU AND MPN.
No inherited parent attributes, sibling fallback, generated values, or customer storage.
"""
import time
from collections import Counter
import datetime
import hashlib
import html
import json
from pathlib import Path
import re
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
FIELDS = [
 ('sku','رقم الصنف','SKU'), ('mpn','رقم المنتج','Manufacturer number'),
 ('jarir_capa','السعة','Capacity'), ('jarir_scsz','مقاس الشاشة','Display size'),
 ('jarir_cars','دقة وضوح الكاميرا','Camera resolution'), ('cazo','مميزات الكاميرا الخاصة','Camera features'),
 ('apai','الذكاء الاصطناعي','AI'), ('ptyp','نوع المنتج','Product type'),
 ('opsy','نظام التشغيل','Operating system'), ('nesu','شبكات الاتصال المدعومة','Supported networks'),
 ('cote','تقنية التوصيل','Connectivity'), ('seri','سلسلة الموديل','Model series'),
 ('sity','نوع الشريحة','SIM type'), ('nsim','عدد الشرائح المدعومة','Supported SIMs'),
 ('jarir_colo','اللون','Color'), ('port','المنفذ','Port'), ('baty','نوع البطارية','Battery type'),
 ('chme','طريقة الشحن','Charging method'), ('flty','فلاش','Flash'),
 ('vicr','دقة تصوير الفيديو','Video recording resolution'), ('scty','نوع الشاشة','Display type'),
 ('mxrs','دقة الشاشة','Display resolution'), ('dipr','نوع حماية الشاشة','Display protection'),
 ('apst','متجر التطبيقات','App store'), ('feat','مميزات خاصة','Special features'),
 ('widt','العرض','Width'), ('heig','الارتفاع','Height'), ('dept','العمق','Depth'), ('weig','الوزن','Weight')
]

def clean(value):
 if not isinstance(value, str): return ''
 return re.sub(r'\s+', ' ', re.sub('[\u200e\u200f\u202a-\u202e\u2066-\u2069]', '', html.unescape(re.sub('<[^>]*>', ' ', value)))).strip()

def extract(raw, source):
 match = re.search(r'<script[^>]+id="__NUXT_DATA__"[^>]*>(.*?)</script>', raw, re.S)
 if not match: raise ValueError('Published product JSON not found')
 nodes = json.loads(match[1])
 records = {}
 for i, node in enumerate(nodes):
  if not isinstance(node, dict): continue
  if not all(k in node for k in ['sku','mpn','model','jarir_capa','jarir_colo','scty']): continue
  values = {k:clean(nodes[v]) for k,v in node.items() if isinstance(v,int) and v>=0 and v<len(nodes)}
  sku = values.get('sku','')
  if not re.fullmatch(r'\d{6}',sku) or not values.get('mpn'): continue
  if 'configurable_children' in node:
   # Some old pages attach UI configuration to the selected SIMPLE product.
   # Require that selected product to match the actual page SKU; never read
   # jarir_parent_* attributes or copy specifications from a configurable parent.
   page_sku = re.search(r'-(\d{6})\.html$',source)
   if values.get('type_id')!='simple' or not page_sku or page_sku[1]!=sku: continue
  records[sku] = {'node':i, 'values':values}
 return records

def retrieve(url):
 ar = url.replace('/sa-en/', '/')
 attempts = []
 for source in [ar,url]:
  request = urllib.request.Request('https://r.jina.ai/'+source, headers={'X-Return-Format':'html'})
  try:
   with urllib.request.urlopen(request,timeout=55) as response: raw = response.read()
   records = extract(raw.decode('utf-8'),source)
   page_sku = re.search(r'-(\d{6})\.html$',source)
   result = {'url':source,'retrievedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'sha256':hashlib.sha256(raw).hexdigest(),'records':records}
   if records and (not page_sku or page_sku[1] in records): return result
   attempts.append({'url':source,'reason':'Exact page SKU missing from published simple-product records'})
  except Exception as error:
   attempts.append({'url':source,'reason':str(error)})
   if '429' in str(error): break
  time.sleep(3.3)
 return {'url':ar,'error':attempts[-1]['reason'],'attempts':attempts}

def main():
 audit = json.loads((ROOT/'docs/jarir-identifier-audit.json').read_text())['products']
 sources = list(dict.fromkeys(p['jarir']['sourceUrl'] for p in audit if p.get('jarir')))
 records, evidence = {}, []
 # Resume immutable public research without repeating successful requests.
 output = ROOT/'content/jarir-specifications.mjs'
 report_path = ROOT/'docs/jarir-specifications-audit.json'
 if output.exists() and report_path.exists():
  previous = json.loads(output.read_text().split('export default ',1)[1].rsplit(';',1)[0])
  old_report = json.loads(report_path.read_text())
  evidence = [row for row in old_report['sources'] if not row.get('error')]
  old_outcomes = {row['slug']:row for row in old_report['products']}
  for slug,entry in previous['products'].items():
   if entry['status']=='verified' and old_outcomes[slug].get('node') is not None:
    records[entry['sku']] = {'values':dict(entry['values'],model=entry['model']),
     'node':old_outcomes[slug]['node'],'source':entry['source']}
 failures = 0
 for url in sources:
  expected = [p['jarir']['sku'] for p in audit if p.get('jarir') and p['jarir']['sourceUrl']==url]
  if all(sku in records for sku in expected): continue
  result = retrieve(url)
  for sku,record in result.pop('records',{}).items():
   records.setdefault(sku,dict(record,source=result['url'],sha256=result.get('sha256')))
  evidence.append(result)
  print(f"Read public source; exact variant records: {len(records)}; result: {result.get('error','OK')}",flush=True)
  failures = failures+1 if result.get('error') else 0
  if failures>=2: break
  time.sleep(3.3)
 products, outcomes = {}, []
 for p in audit:
  expected=p.get('jarir'); record=records.get(expected['sku']) if expected else None
  entry={'productName':p['name'],'status':'unverified','values':{}}
  reason=p.get('reason','Exact variant not verified')
  if expected and record and record['values'].get('mpn')==expected['manufacturerNumber']:
   vals={k:record['values'][k] for k,_,_ in FIELDS if record['values'].get(k) and record['values'][k].casefold() not in ['لا ينطبق','غير متوفر','n/a','not applicable','none']}
   entry.update(status='verified',sku=expected['sku'],manufacturerNumber=expected['manufacturerNumber'],
    model=expected['model'],capacity=expected['capacity'],color=expected['color'],source=record['source'],values=vals)
   reason='Exact SKU and MPN in a complete simple-product record; model/capacity/color matched by the existing reviewed catalog mapping.'
  elif expected: reason='Published full variant record not retrieved or MPN mismatch; no sibling/parent fallback.'
  products[p['slug']]=entry
  outcomes.append({'id':p['id'],'slug':p['slug'],'status':entry['status'],'fieldCount':len(entry['values']),
   'sku':entry.get('sku'),'manufacturerNumber':entry.get('manufacturerNumber'),
   'model':entry.get('model'),'capacity':entry.get('capacity'),'color':entry.get('color'),
   'reason':reason,'source':entry.get('source'),'node':record['node'] if entry['status']=='verified' else None})
 data={'fields':[{'key':k,'ar':ar,'en':en} for k,ar,en in FIELDS],'products':products}
 (ROOT/'content/jarir-specifications.mjs').write_text('// Generated immutable public product presentation data. See docs/jarir-specifications-audit.json.\nexport default '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
 report={'date':str(datetime.date.today()),'total':len(audit),'verified':sum(p['status']=='verified' for p in outcomes),
  'method':'Jarir published __NUXT_DATA__ (Arabic first, English fallback when the exact Arabic page record is unavailable); full simple record (including exact selected simple-product page records) only, matched by exact SKU and manufacturer number to previously reviewed model/capacity/color mapping. Missing fields omitted, never inherited.',
  'sources':evidence,'products':outcomes,
  'unverified':sum(p['status']!='verified' for p in outcomes),
  'fieldCountDistribution':{str(k):v for k,v in sorted(Counter(p['fieldCount'] for p in outcomes).items())}}
 (ROOT/'docs/jarir-specifications-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print('Imported',report['verified'],'of',report['total'],'products',flush=True)

if __name__=='__main__': main()
