// Catalogue terminology only. Customer data and canonical variant values are never rewritten.
export const terminology=[
 ['اللون التيتانيوم الأزرق سماوي تيتانيوم','Titanium Silverblue'],['اللون التيتانيوم الفضي الأبيض','Titanium Whitesilver'],['اللون التيتانيوم الأسود','Titanium Black'],['اللون التيتانيوم الرمادي','Titanium Gray'],
 ['اصفر اللون المميز والجديد','Yellow'],['اللون الاصفر والمميز','Yellow'],['اللون الاصفر المميز','Yellow'],['برتقالي كوني','Cosmic Orange'],['ازرق غامق','Deep Blue'],['ازرق ضبابي','Mist Blue'],['بنفسجي كوبالت','Cobalt Violet'],['ازرق سماوي','Sky Blue'],['سماء الليل','Night Sky'],['ابيض النجوم','Starlight'],
 ['تيتانيوم صحراوي','Desert Titanium'],['تيتانيوم طبيعي','Natural Titanium'],['تيتانيوم أسود','Black Titanium'],['تيتانيوم اسود','Black Titanium'],['تيتانيوم أبيض','White Titanium'],['تيتانيوم ابيض','White Titanium'],['تيتانيوم رمادي','Gray Titanium'],['تيتانيوم الأسود','Black Titanium'],['تيتانيوم الأبيض','White Titanium'],['تيتانيوم الأخضر','Green Titanium'],['تيتانيوم الوردي','Pink Titanium'],['تيتانيوم ازرق','Blue Titanium'],
 ['سامسونج جالكسي','Samsung Galaxy'],['سامسونج جلاكسي','Samsung Galaxy'],['برو ماكس','Pro Max'],['إصدار الشرق الأوسط','Middle East Edition'],['جيجا بايت','GB'],['جيجابايت','GB'],['تيرا بايت','TB'],['عادي',''],['ابل','Apple'],['آيفون','iPhone'],['أيفون','iPhone'],['ايفون','iPhone'],['إلترا','Ultra'],['ألترا','Ultra'],['الترا','Ultra'],['إير','Air'],['بلس','Plus'],['برو','Pro'],['إس','S'],['تيرا','TB'],['جيجا','GB'],['5 جي','5G'],['5جي','5G'],
 ['العنابي','Burgundy'],['الجليدي','Ice Blue'],['الفضي','Silver'],['الاسود','Black'],['الأبيض','White'],['الأسود','Black'],['الأخضر','Green'],['الوردي','Pink'],['ابيض','White'],['اسود','Black'],['أسود','Black'],['احمر','Red'],['اصفر','Yellow'],['أصفر','Yellow'],['اخضر','Green'],['ازرق','Blue'],['وردي','Pink'],['ذهبي','Gold'],['فضي','Silver'],['رمادي','Gray'],['بنفسجي','Purple'],['بنفجسي','Purple'],['حكيم','Sage'],['لافندر','Lavender']
];
export const normalizeCopy=s=>String(s).normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
export function productEnglish(source){
 if(!/(?:ايفون|أيفون|آيفون|جالكسي|جلاكسي|iPhone)/.test(source))return null;
 let s=normalizeCopy(source);
 if(s.includes('|'))return null;
 for(const[a,b]of terminology)s=s.replaceAll(a,b);
 s=s.replace(/،/g,', ').replace(/(iPhone|S)(\d)/g,'$1 $2').replace(/\bS (\d)/g,'S$1').replace(/(\d)(Pro|Plus|Air)/g,'$1 $2').replace(/(\d)\.?\s*(GB|TB)\.?/g,'$1 $2').replace(/,\s*Apple\s+(?=\d)/g,', ').replace(/\s+,/g,',').replace(/\s+/g,' ').replace(/\s*([-])\s*/g,' – ').replace(/[.\s]+$/,'').trim();
 // Standardise missing storage units in the imported iPhone 14 Plus titles.
 s=s.replace(/(iPhone 14 Plus,\s*256)\s+(?!(?:GB|TB)\b)(?=[A-Z])/,'$1 GB, ');
 return /[\u0621-\u064a]/.test(s)?null:s;
}
