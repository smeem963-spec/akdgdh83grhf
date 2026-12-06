import argparse
import base64
import hashlib
import html
import io
import json
import re
import struct
import xml.etree.ElementTree as xml
import zlib
from collections import Counter
from copy import deepcopy
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

try:
    from fontTools.ttLib import TTFont
except ImportError:
    TTFont = None


MAX_RESOURCE = 4 * 1024 * 1024
MAX_SPLIT = 300 * 1024 * 1024
IMAGES = {'.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
          '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif'}
FONTS = {'.ttf': 'font/ttf', '.otf': 'font/otf', '.woff': 'font/woff', '.woff2': 'font/woff2'}
SECTIONS = {
    'account': ('account', 'profile', 'login', 'sign_in', 'logout', 'guest', 'person', 'حساب', 'الدخول'),
    'orders': ('myorders', 'orderdetails', 'orderstatus', 'order', 'طلباتي', 'الطلب'),
    'addresses': ('myaddresses', 'addaddress', 'editaddress', 'address', 'location', 'عنوان', 'الموقع'),
    'reviews': ('myreviews', 'review', 'ratings', 'rating', 'تقييم'),
    'support': ('support', 'helpcenter', 'contactus', 'help', 'headset', 'headphone', 'الدعم', 'تواصل'),
    'language': ('language', 'locale', 'اللغة', 'العربية'),
    'appearance': ('theme', 'appearance', 'darkmode', 'lightmode', 'moon', 'sun', 'المظهر', 'الوضع الليلي'),
    'navigation': ('arrow', 'chevron', 'emptystate', 'bottomsheet', 'dialog', 'sheet_handle', 'رجوع', 'إغلاق')
}
NORMALIZE = str.maketrans('', '', '_- .')


def sections(value):
    normalized = value.casefold().translate(NORMALIZE)
    return [key for key, terms in SECTIONS.items() if any(term.translate(NORMALIZE) in normalized for term in terms)]


def json_strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for key, child in value.items():
            yield key
            yield from json_strings(child)
    elif isinstance(value, list):
        for child in value:
            yield from json_strings(child)


def local_name(name):
    return name.rsplit('}', 1)[-1]


def android_xml(data):
    if data[:2] != b'\x03\x00':
        return xml.fromstring(data)
    strings, stack, root = [], [], None
    position = 8
    while position + 8 <= len(data):
        kind, header, size = struct.unpack_from('<HHI', data, position)
        if not 8 <= header <= size <= len(data) - position:
            break
        if kind == 1:
            count, _, flags, start = struct.unpack_from('<4I', data, position + 8)
            if count > (size - header) // 4:
                break
            for index in range(count):
                offset, = struct.unpack_from('<I', data, position + header + 4 * index)
                address = position + start + offset
                end = position + size
                if address >= end:
                    raise ValueError('Invalid string offset')
                if flags & 0x100:
                    address += 2 if data[address] & 0x80 else 1
                    address += 2 if data[address] & 0x80 else 1
                    stop = data.index(b'\0', address, end)
                    strings.append(data[address:stop].decode('utf-8', errors='replace'))
                else:
                    length, = struct.unpack_from('<H', data, address)
                    if length & 0x8000:
                        tail, = struct.unpack_from('<H', data, address + 2)
                        length = ((length & 0x7fff) << 16) | tail
                        address += 2
                    strings.append(data[address + 2:min(end, address + 2 + 2 * length)].decode('utf-16le', errors='replace'))
        elif kind == 0x102:
            index, offset, length, count = struct.unpack_from('<I3H', data, position + header + 4)
            start = position + header + offset
            if length < 20 or start + length * count > position + size:
                raise ValueError('Invalid attribute range')
            element = xml.Element(strings[index])
            for attribute in range(start, start + length * count, length):
                name, raw, value_type, value = struct.unpack_from('<II3xBI', data, attribute + 4)
                if raw < len(strings) or value_type == 3 and value < len(strings):
                    element.set(strings[name], strings[raw if raw < len(strings) else value])
                elif value_type == 4:
                    element.set(strings[name], str(struct.unpack('<f', struct.pack('<I', value))[0]))
                elif value_type == 0x10:
                    element.set(strings[name], str(value))
                elif value_type in {1, 2}:
                    element.set(strings[name], '@' + str(value))
                elif value_type in {0x1c, 0x1d, 0x1e, 0x1f}:
                    argb = f'{value:08x}'
                    element.set(strings[name], '#' + argb[2:] + argb[:2])
            if stack:
                stack[-1].append(element)
            else:
                root = element
            stack.append(element)
        elif kind == 0x103 and stack:
            stack.pop()
        position += size
    return root


def vector_preview(root):
    attributes = {local_name(key): value for key, value in root.attrib.items()}
    width, height = attributes.get('viewportWidth'), attributes.get('viewportHeight')
    if not width or not height:
        return None
    svg = xml.Element('svg', {'xmlns': 'http://www.w3.org/2000/svg', 'viewBox': f'0 0 {width} {height}'})
    for part in root:
        if local_name(part.tag) != 'path':
            return None
        attrs = {local_name(key): value for key, value in part.attrib.items()}
        if not attrs.get('pathData') or any(value.startswith(('@', '?')) for value in attrs.values()):
            return None
        path = xml.SubElement(svg, 'path', {'d': attrs['pathData'], 'fill': attrs.get('fillColor', 'none')})
        for android, svg_key in (('strokeColor', 'stroke'), ('strokeWidth', 'stroke-width'),
                                 ('fillAlpha', 'fill-opacity'), ('strokeAlpha', 'stroke-opacity')):
            if android in attrs:
                path.set(svg_key, attrs[android])
    return xml.tostring(svg) if len(svg) else None


def sprite_previews(root):
    for part in root.iter():
        if local_name(part.tag) != 'symbol' or not part.get('id') or not part.get('viewBox'):
            continue
        svg = xml.Element('{http://www.w3.org/2000/svg}svg', {'viewBox': part.get('viewBox')})
        svg.extend(deepcopy(child) for child in part)
        yield part.get('id'), xml.tostring(svg)


def image_preview(data, mime):
    encoded = base64.b64encode(data).decode('ascii')
    return f'<img src="data:{mime};base64,{encoded}" alt="" loading="lazy">'


def classify(name):
    path = PurePosixPath(name)
    suffix = path.suffix.lower()
    if suffix == '.json' or path.name == 'AssetManifest.bin':
        return 'manifest or JSON'
    if re.match(r'^(?:notices?|licenses?|copying)(?:[._-]|$)', path.name, re.I):
        return 'notice'
    if suffix in FONTS:
        return 'font'
    if suffix in IMAGES:
        return 'graphic'
    if suffix == '.xml' and any(part.startswith('drawable') for part in path.parts[:-1]):
        return 'Android drawable XML'
    if suffix == '.xml' and any(part.startswith(('layout', 'values')) for part in path.parts[:-1]):
        return 'Android interface XML'
    if path.name == 'libapp.so' and path.parts[0] == 'lib':
        return 'Flutter app library'
    return None


def inspect(archive, name, package, entries, previews, depth=0):
    for member in sorted(archive.infolist(), key=lambda entry: entry.filename):
        path = member.filename
        suffix = PurePosixPath(path).suffix.lower()
        if depth == 0 and suffix == '.apk' and member.file_size <= MAX_SPLIT:
            with ZipFile(io.BytesIO(archive.read(member))) as split:
                inspect(split, path, package, entries, previews, depth + 1)
            continue
        kind = classify(path)
        if not kind or member.is_dir():
            continue
        matched = sections(PurePosixPath(path).name)
        record = {'package': package, 'archive': name, 'path': path, 'kind': kind,
                  'bytes': member.file_size, 'sections': matched, 'accountCandidate': bool(matched)}
        entries.append(record)
        if kind == 'Flutter app library':
            if member.file_size <= 100 * 1024 * 1024:
                data = archive.read(member).lower()
                terms = {'MyOrders', 'OrderDetails', 'OrderStatus', 'MyAddresses', 'AddAddress', 'EditAddress', 'MyReviews',
                         'HelpCenter', 'ContactUs', 'DarkMode', 'EmptyState', 'BottomSheet', 'طلباتي', 'تقييماتي', 'عنواني', 'اختر اللغة', 'اختر المظهر'}
                record['literalHits'] = sorted(term for term in terms if any(term.lower().encode(encoding) in data for encoding in ('utf-8', 'utf-16le')))
            continue
        if member.file_size > MAX_RESOURCE:
            record['note'] = 'Resource exceeds per-entry limit'
            continue
        data = archive.read(member)
        record['sha256'] = hashlib.sha256(data).hexdigest()
        if PurePosixPath(path).name == 'AssetManifest.bin':
            record['listedAssetCount'] = sum(item.startswith('assets/flutter_assets/') and item.removeprefix('assets/flutter_assets/').encode() in data for item in archive.namelist())
        if PurePosixPath(path).name == 'NOTICES.Z':
            try:
                notices = zlib.decompressobj(zlib.MAX_WBITS | 32).decompress(data, 10 * MAX_RESOURCE).lower()
                record['noticeMarkers'] = [term for term in ('sil open font license', 'apache license', 'font awesome', 'cupertino_icons', 'flutter', 'mit license') if term.encode() in notices]
            except zlib.error:
                record['note'] = 'Could not decompress notices'
        if suffix == '.svg':
            try:
                root = xml.fromstring(data)
                record.update({attr: root.get(attr) for attr in ('width', 'height', 'viewBox') if root.get(attr)})
                record['symbols'] = sorted({part.get('id') for part in root.iter()
                                            if local_name(part.tag) == 'symbol' and part.get('id')})
                if record['symbols']:
                    record['kind'] = 'SVG sprite'
                record['strokeWidths'] = sorted({part.get('stroke-width') for part in root.iter() if part.get('stroke-width')})
                record['colors'] = sorted({value for part in root.iter() for attr in ('stroke', 'fill', 'stop-color')
                                           if (value := part.get(attr)) and re.fullmatch(r'#[0-9a-fA-F]{3,8}', value)})
                paths = [' '.join(part.get('d').split()) for part in root.iter() if local_name(part.tag) == 'path' and part.get('d')]
                record['pathCount'] = len(paths)
                record['pathSha256'] = hashlib.sha256('\n'.join(paths).encode()).hexdigest() if paths else None
                if record['accountCandidate']:
                    record['vectorPaths'] = [path for path in paths if re.fullmatch(r'[\d .,+eEMmLlHhVvCcSsQqTtAaZz-]+', path)]
                record['sections'] = sorted(set(matched).union(*(sections(symbol) for symbol in record['symbols'])))
                record['accountCandidate'] = bool(record['sections'])
            except xml.ParseError:
                record['note'] = 'Could not parse SVG metadata'
        elif kind == 'Android drawable XML':
            try:
                root = android_xml(data)
                tag = local_name(root.tag) if root is not None else None
                if tag in {'vector', 'animated-vector'}:
                    record['kind'] = 'Android Vector Drawable'
                if tag:
                    record['rootTag'] = tag
                if tag == 'vector':
                    record.update({local_name(key): value for key, value in root.attrib.items()
                                   if local_name(key) in {'viewportWidth', 'viewportHeight'}})
                    if preview := vector_preview(root):
                        previews[record['sha256']] = preview
            except (ValueError, IndexError, struct.error, xml.ParseError):
                record['note'] = 'Could not parse drawable metadata'
        elif suffix == '.json':
            try:
                payload = json.loads(data)
                record['jsonType'] = type(payload).__name__
                if isinstance(payload, (dict, list)):
                    record['jsonItems'] = len(payload)
                record['sections'] = sorted(set(matched) | set(sections(' '.join(json_strings(payload)))))
                record['accountCandidate'] = bool(record['sections'])
                if PurePosixPath(path).name == 'FontManifest.json' and isinstance(payload, list):
                    record['fontFamilies'] = [item['family'] for item in payload if isinstance(item, dict) and isinstance(item.get('family'), str)]
            except (ValueError, RecursionError):
                record['note'] = 'Could not parse JSON metadata'
        if suffix in FONTS and TTFont is not None:
            try:
                with TTFont(io.BytesIO(data), lazy=True) as font:
                    cmap = font.getBestCmap() or {}
                    private = [point for point in cmap if 0xe000 <= point <= 0xf8ff or 0xf0000 <= point <= 0x10fffd]
                    record['glyphCount'] = len(cmap)
                    record['privateGlyphs'] = [f'{point:X}' for point in sorted(private)]
            except (ValueError, KeyError, struct.error, OSError):
                record['note'] = 'Could not parse font glyph map'
        flutter_images = path.startswith('assets/flutter_assets/assets/images/')
        if suffix in FONTS or suffix == '.svg' or (suffix in IMAGES and (matched or flutter_images or '/icons/' in path or path.startswith('icons/'))):
            previews.setdefault(record['sha256'], data)


def gallery(entries, previews):
    cards, rules, seen = [], [], set()
    for entry in sorted(entries, key=lambda item: (not item['accountCandidate'], item['path'], item['package'])):
        digest = entry.get('sha256')
        if digest and digest in seen:
            continue
        path = entry['path']
        suffix = PurePosixPath(path).suffix.lower()
        data = previews.get(digest)
        if not data and not entry['accountCandidate']:
            continue
        seen.add(digest)
        preview = '<span>Indexed; no image preview</span>'
        if data and suffix in IMAGES:
            preview = image_preview(data, IMAGES[suffix])
            if entry.get('symbols'):
                preview = ''.join(image_preview(symbol, IMAGES[suffix]) + '<small>' + html.escape(name) + '</small>'
                                  for name, symbol in sprite_previews(xml.fromstring(data))) or preview
        elif data and entry['kind'] == 'Android Vector Drawable':
            preview = image_preview(data, IMAGES['.svg'])
        elif data and suffix in FONTS:
            family = 'asset-' + digest
            source = f'data:{FONTS[suffix]};base64,{base64.b64encode(data).decode("ascii")}'
            rules.append(f'@font-face{{font-family:{family};src:url({source})}} .{family}{{font:20px {family},sans-serif}}')
            glyphs = entry.get('privateGlyphs')
            points = [int(point,16) for point in glyphs] if glyphs is not None else (*range(0xe000, 0xe020), 0xf007, 0xf015, 0xf023, 0xf041, 0xf07a)
            preview = f'<div class="{family} font-preview">Aa أب ' + ''.join(f'<span title="U+{point:X}">{chr(point)}</span>' for point in points) + '</div>'
        if symbols := entry.get('symbols'):
            preview += '<small>Symbols: ' + html.escape(', '.join(symbols)) + '</small>'
        cards.append(f'<figure>{preview}<figcaption>{html.escape(path)}<br>{html.escape(entry["package"])} · {html.escape(entry["kind"])}</figcaption></figure>')
    return ('<!doctype html><meta charset="utf-8">'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; font-src data:; style-src \'unsafe-inline\'">'
            '<title>Account reference assets (local audit)</title><style>body{font:16px system-ui;margin:2rem;background:#f5f6f8}'
            'main{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}figure{margin:0;padding:14px;display:grid;justify-items:center;gap:8px;background:white;border-radius:8px}'
            'img{width:64px;height:64px;object-fit:contain}.font-preview{max-height:200px;overflow:auto}.font-preview span{display:inline-block;padding:3px}figcaption,small{overflow-wrap:anywhere;font-size:12px}'
            + ''.join(rules) + '</style><h1>Account reference assets</h1><p>Local research only. Identical files are shown once. Font samples are not complete glyph maps.</p><main>'
            + ''.join(cards) + '</main>')


def main():
    parser = argparse.ArgumentParser(description='Index local APK/XAPK archives without running the application.')
    parser.add_argument('archives', type=Path, nargs='+')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if args.output.resolve().is_relative_to(Path(__file__).resolve().parents[1]):
        parser.error('Choose an output directory outside the storefront repository.')
    entries, previews = [], {}
    for path in args.archives:
        with ZipFile(path) as archive:
            inspect(archive, path.name, path.name, entries, previews)
    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / 'inventory.json').write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding='utf-8')
    (args.output / 'preview.html').write_text(gallery(entries, previews), encoding='utf-8')
    print(json.dumps(Counter(entry['kind'] for entry in entries), sort_keys=True))


if __name__ == '__main__':
    main()
