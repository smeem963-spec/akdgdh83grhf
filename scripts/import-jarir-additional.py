"""Manual public-content import, never run by the application or during deployment.
Reads every known Jarir product source, follows published additional-information
frames, and extracts manufacturer links and product artwork. No invented URLs,
model aliases, gallery fallbacks, video embeds, or customer data.
"""
import base64
import html
import datetime
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import time
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
# Explicitly confirmed by the store owner for this presentation section only.
# Catalog names and specification/identifier matching remain unchanged.
APPROVED_PRESENTATION_MODELS = {'iPhone 17 Air': 'iPhone Air'}
CACHE = Path('/tmp/jarir-additional-research')
CACHE.mkdir(exist_ok=True)

def fetch(url):
 path = CACHE / (hashlib.sha256(url.encode()).hexdigest()+'.html')
 if path.exists(): return path.read_text()
 time.sleep(3.5)
 request = urllib.request.Request('https://r.jina.ai/'+url, headers={'X-Return-Format':'html'})
 with urllib.request.urlopen(request, timeout=55) as response: raw = response.read().decode('utf-8')
 path.write_text(raw)
 return raw

class Markup(HTMLParser):
 def __init__(self, raw):
  super().__init__(convert_charrefs=True)
  self.images=[]; self.links=[]; self.frames=[]; self.picture_sources=[]; self.background="#fff"
  self.feed(raw)
 def handle_starttag(self, tag, attrs):
  attrs=dict(attrs)
  classes=attrs.get('class','').split()
  if 'theme-dark' in classes: self.background='#000'
  elif 'theme-light' in classes: self.background='#fff'
  if tag=='picture': self.picture_sources=[]
  if tag=='source' and attrs.get('srcset'): self.picture_sources.append(attrs['srcset'])
  if tag=='img':
   attrs['published_sources']=list(self.picture_sources)
   attrs['background']=self.background
   self.images.append(attrs)
  if tag=='a' and attrs.get('href'): self.links.append(attrs['href'])
  if tag=='iframe' and attrs.get('src'): self.frames.append(attrs['src'])
 def handle_endtag(self,tag):
  if tag=='picture': self.picture_sources=[]

def norm(value): return re.sub(r'[^a-z0-9]', '', value.lower())
def public_url(url, domains):
 p=urllib.parse.urlparse(url)
 return p.scheme=='https' and any(p.hostname==d or (p.hostname or '').endswith('.'+d) for d in domains)

def read_source(url):
 try:
  raw=fetch(url)
  match=re.search(r'<script[^>]+id="__NUXT_DATA__"[^>]*>(.*?)</script>',raw,re.S)
  if not match: raise ValueError('Published product payload missing')
  nodes=json.loads(match[1]); records=[]
  for i,node in enumerate(nodes):
   if not isinstance(node,dict) or not all(k in node for k in ['sku','model']): continue
   values={k:nodes[v] for k,v in node.items() if isinstance(v,int) and 0<=v<len(nodes) and isinstance(nodes[v],str)}
   if not values.get('model') or not re.fullmatch(r'\d{6}',values.get('sku','')): continue
   records.append({k:values.get(k,'') for k in ['sku','mpn','model','jarir_colo','jarir_capa','additional_information']})
  return {'url':url,'sha256':hashlib.sha256(raw.encode()).hexdigest(),'records':records}
 except Exception as error: return {'url':url,'error':str(error),'records':[]}

def read_landing(url):
 try:
  if not public_url(url,['jarir.com']): raise ValueError('Unexpected landing host')
  raw=fetch(url); markup=Markup(raw)
  links=list(dict.fromkeys(urllib.parse.urljoin(url,u) for u in markup.links if public_url(urllib.parse.urljoin(url,u),['apple.com','samsung.com'])))
  images=[]
  for image in markup.images:
   src=image.get('src') or image.get('data-src','')
   if not src or re.search(r'logo|icon|sprite|badge|youtube|video|play.button',src,re.I): continue
   if not re.search(r'\.(?:png|jpe?g|webp|avif)(?:\?|$)',src,re.I): continue
   candidates=','.join(image.get('published_sources',[])+[image.get('srcset','')]).split(',')
   # Select the highest published rendition, never synthesize an asset path.
   renditions=[]
   for candidate in candidates:
    parts=candidate.strip().split()
    if len(parts)==2 and re.fullmatch(r'[\d.]+[wx]',parts[1]):
     size=float(parts[1][:-1])*(1000 if parts[1][-1]=='x' else 1)
     renditions.append((size,parts[0]))
   if renditions: src=max(renditions)[1]
   src=urllib.parse.urljoin(url,src)
   if public_url(src,['jarir.com']): images.append({'url':src,'alt':image.get('alt',''),'class':image.get('class',''),'background':image['background']})
  return {'url':url,'sha256':hashlib.sha256(raw.encode()).hexdigest(),'links':links,'images':images}
 except Exception as error: return {'url':url,'error':str(error),'links':[],'images':[]}

def main():
 products=json.loads((ROOT/'docs/jarir-identifier-audit.json').read_text())['products']
 urls=list(dict.fromkeys(u for p in products for u in ([p['jarir']['sourceUrl']] if p.get('jarir') else p.get('relatedSourceUrls',[]))))
 sources=[]
 seen=set()
 for url in urls:
  expected=[p['jarir']['sku'] for p in products if p.get('jarir') and p['jarir']['sourceUrl']==url]
  if expected and all(sku in seen for sku in expected): continue
  result=read_source(url)
  sources.append(result)
  seen.update(r['sku'] for r in result['records'])
  print('Product source',len(sources),'/',len(urls),result.get('error',str(len(result['records']))+' records'),flush=True)
  if '429' in result.get('error',''):
   print('Rate limited; pausing public research for 65 seconds',flush=True)
   time.sleep(65)
 (CACHE/'sources.json').write_text(json.dumps(sources,ensure_ascii=False))
 frames=list(dict.fromkeys(urllib.parse.urljoin(s['url'],f) for s in sources for r in s['records'] for f in Markup(r['additional_information']).frames))
 landings=[]
 for frame in frames:
  result=read_landing(frame)
  landings.append(result);print('Additional source',len(landings),'/',len(frames),len(result['images']),'images',len(result['links']),'official links',result.get('error',''),flush=True)
 (CACHE/'landings.json').write_text(json.dumps(landings,ensure_ascii=False,indent=2))


# Publication is separate from research. All evidence is public product content;
# the importer never modifies customer state or applied database migrations.
def direct_page(url):
 path=CACHE/(hashlib.sha256(url.encode()).hexdigest()+'.official.html')
 if path.exists(): return json.loads(path.read_text())
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=35) as response:
  raw=response.read().decode('utf-8'); final=response.url
 result={'requestedUrl':url,'url':final,'raw':raw,'sha256':hashlib.sha256(raw.encode()).hexdigest()}
 path.write_text(json.dumps(result))
 return result

def official_discovery():
 # Manufacturer navigation and the manufacturer's own model index provide
 # real links for discontinued devices too; no model URL is constructed.
 homepage=direct_page('https://www.apple.com/sa/iphone/')
 candidates=[urllib.parse.urljoin(homepage['url'],u) for u in Markup(homepage['raw']).links]
 result={}
 for u in dict.fromkeys(candidates):
  if re.fullmatch(r'https://www.apple.com/sa/iphone-[a-z0-9-]+/(?:specs/)?',u):
   result.setdefault(norm(urllib.parse.urlparse(u).path.split('/')[2]),{'url':u,'discoveredFrom':homepage['url']})
 index=direct_page('https://support.apple.com/en-sa/108044')
 sections=re.split(r'<h2\b[^>]*>',index['raw'])[1:]
 for section in sections:
  name=norm(re.sub('<[^>]+>','',section.split('</h2>',1)[0]))
  if not name.startswith('iphone'):continue
  for url,label in re.findall(r'<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>',section,re.S):
   if 'tech specs' in re.sub('<[^>]+>','',label).lower():
    result.setdefault(name,{'url':url,'discoveredFrom':index['url']});break
 result.update(discover_samsung())
 return result

def save_image(url):
 if not public_url(url,['jarir.com','flixcar.com']):raise ValueError('Unapproved artwork source')
 folder=ROOT/'public/images/jarir/additional';folder.mkdir(parents=True,exist_ok=True)
 stem=hashlib.sha256(url.encode()).hexdigest()[:24]
 existing=list(folder.glob(stem+'.*'))
 if existing:return '/images/jarir/additional/'+existing[0].name
 with urllib.request.urlopen(url,timeout=40) as response:raw=response.read()
 if raw.startswith(b'\x89PNG\r\n\x1a\n'):extension='png'
 elif raw.startswith(b'\xff\xd8\xff'):extension='jpg'
 elif raw.startswith(b'RIFF') and raw[8:12]==b'WEBP':extension='webp'
 else:raise ValueError('Artwork response is not a supported raster image')
 (folder/(stem+'.'+extension)).write_bytes(raw)
 return '/images/jarir/additional/'+stem+'.'+extension

def publish():
 products=json.loads((ROOT/'docs/jarir-identifier-audit.json').read_text())['products']
 sources=json.loads((CACHE/'sources.json').read_text())
 landing_urls=json.loads((CACHE/'landings.json').read_text())
 landings={r['url']:read_landing(r['url']) for r in landing_urls}
 official=official_discovery()
 output={};outcomes=[];official_evidence={}
 for product in products:
  model=APPROVED_PRESENTATION_MODELS.get(product['model'],product['model']);expected=product.get('jarir');candidates=[]
  for source in sources:
   for record in source['records']:
    if record['model']==model and record['additional_information']:
     exact=bool(expected and record['sku']==expected['sku'] and record['mpn']==expected['manufacturerNumber'])
     candidates.append((not exact,source,record))
  entry={'productName':product['name'],'status':'unverified'}
  reason='No additional-information artwork was published in the retrieved Jarir records for this exact model.'
  for _,source,record in sorted(candidates,key=lambda c:c[0]):
   for frame in Markup(record['additional_information']).frames:
    landing=landings.get(urllib.parse.urljoin(source['url'],frame))
    if not landing or not landing.get('images'):continue
    model_key=norm(model);family_key=model_key.removesuffix('max') if model_key.endswith('promax') else model_key
    links=[u for u in landing['links'] if norm(urllib.parse.urlparse(u).path.rstrip('/').split('/')[-1]) in [model_key,family_key]]
    discovered={'url':links[0],'discoveredFrom':landing['url']} if links else official.get(model_key)
    if not discovered:
     reason='Jarir artwork exists, but an exact official model page has not been verified.';continue
    try:
     page=direct_page(discovered['url'])
     if not public_url(page['url'],['apple.com','samsung.com']):raise ValueError('Unexpected manufacturer redirect')
     title=re.search(r'<title[^>]*>(.*?)</title>',page['raw'],re.S)
     if not title or model_key not in norm(title[1]):raise ValueError('Official page title does not match the model')
     images=landing['images']
     hero=[i for i in images if re.search(r'[/_]hero[_\-.]',i['url'],re.I) and i['alt'].strip()]
     if not hero:hero=[i for i in images if re.search(r'[/_]hero[_\-.]',i['url'],re.I)]
     if not hero:raise ValueError('No published hero image; no gallery fallback')
     # Prefer artwork explicitly naming this model/color among the hero assets.
     image=max(hero,key=lambda i:(model_key in norm(i['alt']), norm(product['color']) in norm(i['alt']), 'large' in i['url']))
     local=save_image(image['url'])
     entry.update(status='verified',model=model,image=local,background=image['background'],
      manufacturerUrl=page['url'],imageSource=image['url'],jarirSource=source['url'],
      additionalSource=landing['url'],sourceSku=record['sku'],sourceMpn=record['mpn'],
      artworkAlt=image['alt'],exactVariant=not _,linkDiscoveredFrom=discovered['discoveredFrom'])
     official_evidence[page['url']]={'sha256':page['sha256'],'title':title[1],'discoveredFrom':discovered['discoveredFrom']}
     reason='Published Jarir model marketing artwork; official page title matched. Shared model artwork is retained exactly as supplied by Jarir.'
     break
    except Exception as error:reason=str(error)
   if entry['status']=='verified':break
  if entry['status']!='verified':
   imported,flix_reason=flix_entry(product,sources,official,official_evidence)
   if imported:entry=imported;reason='Jarir model and requested MPN matched to its published syndicated additional-information response; provider-shared model banners are explicitly recorded.'
   elif flix_reason:reason=flix_reason
  if model != product['model']:
   entry.update(catalogModel=product['model'],modelMapping='Store owner confirmed iPhone 17 Air means iPhone Air for additional information; catalog name retained.')
  output[product['slug']]=entry
  outcomes.append({'id':product['id'],'slug':product['slug'],'model':model,'color':product['color'],'capacity':product['capacity'],**entry,'reason':reason})
  print('Publication',product['id'],entry['status'],reason if entry['status']!='verified' else model,flush=True)
 verified=sum(e['status']=='verified' for e in output.values())
 (ROOT/'content/jarir-additional.mjs').write_text('// Generated immutable public presentation content. See docs/jarir-additional-audit.json.\nexport default '+json.dumps({'products':output},ensure_ascii=False,indent=2)+';\n')
 report={'date':str(datetime.date.today()),'total':len(products),'verified':verified,'unverified':len(products)-verified,
  'ownerConfirmedPresentationModels':APPROVED_PRESENTATION_MODELS,
  'method':'Jarir SKU/MPN records -> published additional-information frames or the Flix request used by Jarir -> published hero artwork or exact-MPN additional-information gallery. Shared model banners are explicit; no model alias is inferred. Manufacturer links come from Jarir when supplied, otherwise manufacturer navigation/model index. Apple final page titles are checked. Samsung blocks direct access with HTTP 403: its exact-model URLs are evidenced by indexed official titles or published original manufacturer microsite links. Missing content is never fabricated.',
  'sources':[{k:v for k,v in s.items() if k!='records'} for s in sources],
  'additionalSources':list(landings.values()),'officialSources':official_evidence,'products':outcomes}
 (ROOT/'docs/jarir-additional-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print('Published',verified,'of',len(products),flush=True)

def discover_samsung():
 result={}
 for model in ['Galaxy S24 Ultra','Galaxy S25 Ultra','Galaxy S26 Ultra']:
  key=norm(model)
  query='site:samsung.com/us/smartphones/galaxy-'+model.split(' ',1)[1].lower().replace(' ','-')+'/ "'+model+'"'
  url='https://www.bing.com/search?q='+urllib.parse.quote(query)
  try:
   page=direct_page(url)
   for block in page['raw'].split('<li class="b_algo"')[1:]:
    heading=re.search(r'<h2[^>]*>(.*?)</h2>',block,re.S)
    if not heading:continue
    title=html.unescape(re.sub('<[^>]+>','',heading[1]))
    for href in Markup(heading[1]).links:
     if 'u=a1' not in href:continue
     encoded=html.unescape(href).split('u=a1',1)[1].split('&')[0]
     try:target=base64.urlsafe_b64decode(encoded+'='*((-len(encoded))%4)).decode().split('?')[0]
     except Exception:continue
     if public_url(target,['samsung.com']) and norm(urllib.parse.urlparse(target).path.rstrip('/').split('/')[-1])==key and key in norm(title):
      result.setdefault(key,{'url':target,'title':title,'discoveredFrom':url,'validation':'Exact model in indexed official product title and URL; direct Samsung access returned HTTP 403.'})
   if key not in result:
    # This public device-series article links to the manufacturer's original
    # product microsites, including discontinued models absent from navigation.
    index='https://en.wikipedia.org/wiki/Samsung_Galaxy_S24'
    raw=fetch(index)
    for target in Markup(raw).links:
     if public_url(target,['samsung.com']) and norm(urllib.parse.urlparse(target).path.rstrip('/').split('/')[-1])==key:
      result[key]={'url':target,'title':model,'discoveredFrom':index,'validation':'Published exact-model manufacturer microsite link; direct Samsung access returned HTTP 403.'};break
  except Exception as error: print('Manufacturer discovery',model,str(error),flush=True)
 return result

def flix_entry(product,sources,official,evidence):
 model=APPROVED_PRESENTATION_MODELS.get(product['model'],product['model']);discovered=official.get(norm(model))
 if not discovered:return None,'No published exact-model manufacturer link was found; model aliases are not inferred.'
 expected=product.get('jarir');records=[];seen=set()
 for source in sources:
  for record in source['records']:
   if record['model']!=model or not record['mpn'] or record['mpn'] in seen:continue
   seen.add(record['mpn']);exact=bool(expected and expected['sku']==record['sku'] and expected['manufacturerNumber']==record['mpn'])
   records.append((not exact,source,record))
 reason='No additional-information image was returned by Jarir’s published content provider for this model.'
 # Prefer the exact variant; a shared model banner is the only permitted fallback.
 for shared,source,record in sorted(records,key=lambda r:r[0]):
  try:
   mpn=record['mpn'];domain=base64.b64encode(b'www.jarir.com').decode()
   cache_key=re.sub('[^a-zA-Z0-9]+','-',mpn+domain).strip('-')
   # Public loader.js/service.js request format used by Jarir. These are public
   # content selectors, not credentials. No tracking script is executed or copied.
   url='https://media.flixcar.com/modular/web-api/d2/12399/'+cache_key+'/t.json?'+urllib.parse.urlencode({'mpn':mpn,'ean':'','distId':'12399','iso':'d2','flIso':'u1'})
   page=direct_page(url);payload=json.loads(page['raw'])
   if not isinstance(payload,list):continue
   def matches_response(record):
    meta=record.get('product_meta',{})
    features=record.get('modules',{}).get('features',[])
    titled_banner=isinstance(features,list) and any(norm(f.get('title',''))==norm(model) for f in features)
    same_model=norm(meta.get('product_title',''))==norm(model) or titled_banner
    return same_model and norm(meta.get('requested_mpn',''))==norm(mpn)
   match=next((r for r in payload if matches_response(r)),None)
   if not match:continue
   modules=match.get('modules',{});image=None
   provider_shared=norm(match['product_meta'].get('product_mpn',''))!=norm(mpn)
   # The gallery here belongs to the additional-information provider and exact
   # MPN, not to the storefront's main gallery or another product variant.
   if not shared and not provider_shared:
    gallery=modules.get('image_gallery',{})
    if isinstance(gallery,dict):
     images=gallery.get('feature_images',[])
     if images:
      candidate=images[0];asset=candidate.get('img_1000_url') or candidate.get('image_url')
      if asset:image={'url':asset,'alt':candidate.get('image_text',''),'background':'#fff'}
   if not image:
    features=modules.get('features',[])
    if isinstance(features,list):
     for feature in features:
      if provider_shared and norm(feature.get('title',''))!=norm(model):continue
      for candidate in feature.get('background_image',[]):
       asset=candidate.get('image_url') or candidate.get('img_1000_url')
       if asset:
        image={'url':asset,'alt':candidate.get('image_text',''),'background':'#000' if 'black' in feature.get('class_name','') else '#fff'};break
      if image:break
   if not image:continue
   if public_url(discovered['url'],['samsung.com']):
    # Direct fetching is blocked by Samsung; keep the independently published
    # exact-model link and record that limitation explicitly in the audit.
    manufacturer=discovered['url'];evidence[manufacturer]=discovered
   else:
    official_page=direct_page(discovered['url']);title=re.search(r'<title[^>]*>(.*?)</title>',official_page['raw'],re.S)
    if not title or norm(model) not in norm(title[1]):continue
    manufacturer=official_page['url'];evidence[manufacturer]={'title':title[1],'sha256':official_page['sha256'],'discoveredFrom':discovered['discoveredFrom']}
   return {'productName':product['name'],'status':'verified','model':model,'image':save_image(image['url']),
    'background':image['background'],'manufacturerUrl':manufacturer,'imageSource':image['url'],
    'jarirSource':source['url'],'additionalSource':url,'additionalSourceSha256':page['sha256'],
    'sourceSku':record['sku'],'sourceMpn':mpn,'exactVariant':not shared,'artworkAlt':image['alt'],
    'linkDiscoveredFrom':discovered['discoveredFrom'],'contentProvider':'Jarir Flix additional information','providerSharedModel':provider_shared,
    'providerMpn':match['product_meta'].get('product_mpn'),'providerTitle':match['product_meta'].get('product_title')},None
  except Exception as error:reason=str(error)
 return None,reason

if __name__=='__main__':
 import argparse
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--publish-only',action='store_true',help='Publish from the public source research cache')
 args=parser.parse_args()
 if not args.publish_only:main()
 publish()
