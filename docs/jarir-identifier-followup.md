# استكمال بيانات جرير للمنتجات الـ139 المتبقية

تاريخ المراجعة: 2026-11-21. روجعت الحالات الـ139 المتبقية من الجولة السابقة. أُضيفت بيانات **91 منتجًا**، وبقي **48 منتجًا** دون أرقام مؤكدة. أصبح إجمالي المنتجات ذات بيانات جرير **222 من 270**، مقابل 131 قبل الاستكمال.

## مصادر المطابقة وحدودها

قُرئت صفحات جرير السعودية وJSON الكامل داخل `__NUXT_DATA__`، بما فيها صفحات قديمة لا تظهر في الخرائط أو نتائج البحث الحالية. استُخدمت سجلات `alternative_item` لاكتشاف روابط إضافية، ثم قُرئ سجل كل منتج ولم تُعتبر إحالة المنتج البديل إثبات تطابق. قُرئت خرائط المنتجات السعودية العربية، واستُخدمت فهرسة Brave وروابط الصفحات القديمة ونتائج البحث العامة. لم تُعتمد نتائج محركات البحث وحدها مصدرًا للأرقام.

حُسمت بعض أسماء الألوان المختصرة بمقارنة فعلية لصور المتجر وصور جرير. سُجلت روابط الصور وبصماتها في الملف التفصيلي، وأُثبت تطابق صور المتجر المتكررة عبر السعات بالبصمة؛ بقي إثبات السعة وSKU وMPN من سجل المتغير المحدد. لم يُفترض أن iPhone 17 Air هو iPhone Air، ولم تُحذف صفة Titanium من ألوان iPhone 16 Plus لفرض المطابقة. لم تُستخدم أرقام جهاز مجدد أو منطقة أخرى. الأرقام تخص متغير جرير السعودي الموثق، ولا تثبت رقمًا مستقلًا لكل خيار نسخة دولية في المتجر.

واجهت بعض القراءات حد HTTP 429 مؤقتًا؛ خُفض تواتر الطلبات وأُعيدت قراءة مرشحات محددة. بعض الروابط انتهت بصفحة عامة أو دون بيانات المنتج. هذه القيود لا تثبت عدم بيع جرير للمنتج. السجل التفصيلي يميز بين الرابط المرشح وبين السجل المعتمد.

[سجل الأدلة والبحث لكل منتج](jarir-identifier-followup.json) · [المراجعة المحدثة لجميع المنتجات](jarir-identifier-audit.json) · [قائمة CSV](jarir-product-inventory.csv) · [التقرير المنفصل للمنتجات غير المؤكدة](jarir-unverified-products.md)

## الحصيلة حسب الموديل

| الموديل | الحالات المتبقية سابقًا | أضيفت الآن | لم تُتحقق |
| --- | ---: | ---: | ---: |
| iPhone 17 Air | 12 | 0 | 12 |
| Galaxy S24 Ultra | 12 | 8 | 4 |
| iPhone 16 Pro Max | 3 | 3 | 0 |
| iPhone 16 Pro | 3 | 3 | 0 |
| iPhone 16 | 3 | 3 | 0 |
| iPhone 16 Plus | 14 | 0 | 14 |
| iPhone 15 Pro Max | 12 | 9 | 3 |
| iPhone 15 Pro | 16 | 10 | 6 |
| iPhone 15 | 8 | 5 | 3 |
| iPhone 15 Plus | 15 | 15 | 0 |
| iPhone 14 Pro Max | 12 | 10 | 2 |
| iPhone 14 Pro | 8 | 8 | 0 |
| iPhone 14 | 9 | 8 | 1 |
| iPhone 14 Plus | 12 | 9 | 3 |

## المنتجات المضافة

| معرّف المتجر | المنتج | رقم الصنف | رقم المنتج / MPN | الشركة | مصدر السجل السعودي |
| --- | --- | --- | --- | --- | --- |
| 184 | سامسونج جلاكسي إس 24 الترا 256. جيجا. رمادي | 629685 | SMS928BZTCMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629685.html) |
| 183 | سامسونج جلاكسي إس 24 الترا 256. جيجا. أسود | 629684 | SMS928BZKCMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629684.html) |
| 182 | سامسونج جلاكسي إس 24 الترا 256. جيجا. بنفسجي | 629686 | SMS928BZVCMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629686.html) |
| 181 | سامسونج جلاكسي إس 24 الترا 256. جيجا. أصفر | 629687 | SMS928BZYCMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629684.html) |
| 180 | سامسونج جلاكسي إس 24 الترا 512. جيجا. رمادي | 629809 | SMS928BZTQMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629809.html) |
| 179 | سامسونج جلاكسي إس 24 الترا 512. جيجا. أسود | 629693 | SMS928BZKQMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629693.html) |
| 178 | سامسونج جلاكسي إس 24 الترا 512. جيجا. بنفسجي | 629810 | SMS928BZVQMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629684.html) |
| 177 | سامسونج جلاكسي إس 24 الترا 512. جيجا. أصفر | 629811 | SMS928BZYQMEA | Samsung | [JSON المنتج](https://www.jarir.com/sa-en/samsung-galaxy-s24-ultra-smartphones-629684.html) |
| 170 | ‎‎ابل‎‎ ‎‎ايفون 16 برو ماكس، 512 جيجا، تيتانيوم أبيض | 642613 | MYWM3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642613.html) |
| 167 | ‎‎ابل‎‎ ‎‎ايفون 16 برو ماكس، 1 تيرا، تيتانيوم طبيعي | 642694 | MYWU3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642694.html) |
| 166 | ‎‎ابل‎‎ ‎‎ايفون 16 برو ماكس، 1 تيرا، تيتانيوم أبيض | 642678 | MYWR3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642678.html) |
| 160 | ‎‎ابل‎‎ ‎‎ايفون 16 برو ، 256 جيجا، تيتانيوم أسود | 642622 | MYN03AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642622.html) |
| 156 | ‎‎ابل‎‎ ‎‎ايفون 16 برو ، 512 جيجا، تيتانيوم أسود | 642653 | MYN43AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642653.html) |
| 152 | ‎‎ابل‎‎ ‎‎ايفون 16 برو ، 1 تيرا، تيتانيوم أسود | 642681 | MYN83AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642681.html) |
| 142 | ‎‎ايفون 16 عادي، 256 جيجا، الأخضر | 642539 | MYE13AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642539.html) |
| 138 | ‎‎ايفون 16 عادي، 512 جيجا، ازرق | 642553 | MYE53AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642553.html) |
| 136 | ‎‎ايفون 16 عادي، 512 جيجا، الأبيض | 642546 | MYE33AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-642546.html) |
| 117 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس ، 256 جيجا، تيتانيوم اسود | 623606 | MU6P3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623606.html) |
| 115 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس ، 256 جيجا، تيتانيوم ابيض | 623649 | MU6Q3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623649.html) |
| 114 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 256 جيجا، تيتانيوم طبيعي | 623657 | MU6R3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623657.html) |
| 112 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 512 جيجا، تيتانيوم اسود | 623604 | MU6U3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623604.html) |
| 111 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 512 جيجا، تيتانيوم ابيض | 623614 | MU6V3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623614.html) |
| 110 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 512 جيجا، تيتانيوم طبيعي | 623632 | MU6W3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623606.html) |
| 108 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 1 تيرا، تيتانيوم اسود | 623642 | MU6Y3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623642.html) |
| 107 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 1 تيرا ، تيتانيوم ابيض | 623643 | MU703AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623643.html) |
| 106 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 1 تيرا، تيتانيوم طبيعي | 623650 | MU713AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-max-smartphones-623650.html) |
| 105 | ابل‎‎ ‎‎ايفون 15 برو ، 128 جيجا، تيتانيوم اسود | 623503 | MTU73AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623503.html) |
| 104 | ابل‎‎ ‎‎ايفون 15 برو ، 128 جيجا، تيتانيوم ابيض | 623513 | MTU83AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623513.html) |
| 102 | ابل‎‎ ‎‎ايفون 15 برو ، 128 جيجا، تيتانيوم طبيعي | 623518 | MTU93AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623518.html) |
| 100 | ابل‎‎ ‎‎ايفون 15 برو ، 256 جيجا، تيتانيوم ابيض | 623531 | MTUD3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623531.html) |
| 99 | ابل‎‎ ‎‎ايفون 15 برو ، 256 جيجا، تيتانيوم اسود | 623525 | MTUC3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623525.html) |
| 98 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ، 256 جيجا، تيتانيوم طبيعي | 623535 | MTUF3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623535.html) |
| 94 | ابل‎‎ ‎‎ايفون 15 برو ، 512 جيجا، تيتانيوم طبيعي | 623562 | MTUK3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623562.html) |
| 93 | ابل‎‎ ‎‎ايفون 15 برو ، 1 تيرا ، تيتانيوم اسود | 623574 | MTUQ3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623574.html) |
| 92 | ابل‎‎ ‎‎ايفون 15 برو ، 1 تيرا ، تيتانيوم ابيض | 623580 | MTUR3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623580.html) |
| 90 | ابل‎‎ ‎‎ايفون 15 برو ، 1 تيرا ، تيتانيوم طبيعي | 623592 | MTUT3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-pro-smartphones-623592.html) |
| 86 | ابل‎‎ ‎‎ايفون 15 عادي ، 128 جيجا، اخضر | 623514 | MTMM3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-smartphones-623514.html) |
| 82 | ابل‎‎ ‎‎ايفون 15 عادي ، 256 جيجا، اصفر | 623527 | MTMQ3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-smartphones-623527.html) |
| 79 | ابل‎‎ ‎‎ايفون 15 عادي ، 512 جيجا، وردي | 623552 | MTMV3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-smartphones-623552.html) |
| 77 | ابل‎‎ ‎‎ايفون 15 عادي ، 512 جيجا، اصفر | 623561 | MTMW3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-smartphones-623561.html) |
| 75 | ابل‎‎ ‎‎ايفون 15 عادي ، 512 جيجا، اسود | 623548 | MTMU3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-smartphones-623548.html) |
| 74 | ابل‎‎ ‎‎ايفون 15 بلس ، 128 جيجا، وردي | 623593 | MU093AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-623593.html) |
| 73 | ابل‎‎ ‎‎ايفون 15 بلس ، 128 جيجا، ازرق | 623627 | MU0D3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-623627.html) |
| 72 | ابل‎‎ ‎‎ايفون 15 بلس ، 128 جيجا، اصفر | 623618 | MU0A3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623618.html) |
| 71 | ابل‎‎ ‎‎ايفون 15 بلس ، 128 جيجا، اخضر | 623634 | MU0E3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623634.html) |
| 70 | ابل‎‎ ‎‎ايفون 15 بلس ، 128 جيجا، اسود | 623582 | MU083AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623582.html) |
| 69 | ابل‎‎ ‎‎ايفون 15 بلس ، 256 جيجا، وردي | 623641 | MU0H3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-623641.html) |
| 68 | ابل‎‎ ‎‎ايفون 15 بلس ، 256 جيجا، ازرق | 623651 | MU0N3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-623651.html) |
| 67 | ابل‎‎ ‎‎ايفون 15 بلس ، 256 جيجا، اصفر | 623646 | MU0J3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623646.html) |
| 66 | ابل‎‎ ‎‎ايفون 15 بلس ، 256 جيجا، اخضر | 623654 | MU0Q3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-623654.html) |
| 65 | ابل‎‎ ‎‎ايفون 15 بلس ، 256 جيجا، اسود | 623637 | MU0F3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-623637.html) |
| 64 | ابل‎‎ ‎‎ايفون 15 بلس ، 512 جيجا، وردي | 623661 | MU0U3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623661.html) |
| 63 | ابل‎‎ ‎‎ايفون 15 بلس ، 512 جيجا، ازرق | 623671 | MU0W3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623671.html) |
| 62 | ابل‎‎ ‎‎ايفون 15 بلس ، 512 جيجا، اصفر | 623666 | MU0V3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623666.html) |
| 61 | ابل‎‎ ‎‎ايفون 15 بلس ، 512 جيجا، اخضر | 623676 | MU0X3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623676.html) |
| 60 | ابل‎‎ ‎‎ايفون 15 بلس ، 512 جيجا، اسود | 623659 | MU0T3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-15-plus-smartphones-623659.html) |
| 58 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 128جيجا، اسود | 619671 | MQ8N3LLA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-619671.html) |
| 57 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 128جيجا،ذهبي | 595127 | MQ983AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595127.html) |
| 56 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 128جيجا،بنفسجي | 595136 | MQ993AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595136.html) |
| 55 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 256 جيجا، ابيض | 595149 | MQ9C3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595149.html) |
| 54 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 256 جيجا، اسود | 595142 | MQ9A3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595142.html) |
| 53 | أيفون14برو ماكس،5جي،256 جيجا،ذهبي | 595156 | MQ9D3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595156.html) |
| 52 | أيفون14برو ماكس،5جي،256 جيجا،بنفسجي | 595162 | MQ9E3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595162.html) |
| 51 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 512 جيجا،ابيض | 595170 | MQ9G3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595170.html) |
| 49 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 512 جيجا،ذهبي | 595175 | MQ9H3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595175.html) |
| 48 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 512 جيجا،بنفسجي | 595182 | MQ9J3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-max-smartphones-595182.html) |
| 47 | ابل‎‎ ‎‎ايفون 14 برو ، 128 جيجا، ابيض | 595116 | MQ013AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595116.html) |
| 46 | ابل‎‎ ‎‎ايفون 14 برو ، 128 جيجا، اسود | 595113 | MPXU3AH/A | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595113.html) |
| 45 | ابل‎‎ ‎‎ايفون 14 برو ، 128 جيجا، ذهبي | 595121 | MQ073AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595121.html) |
| 44 | ابل‎‎ ‎‎ايفون 14 برو ، 128جيجا، بنفجسي | 595129 | MQ0F3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595129.html) |
| 43 | ابل‎‎ ‎‎ايفون 14 برو ، 256 جيجا، ابيض | 595145 | MQ0Y3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595145.html) |
| 42 | ابل‎‎ ‎‎ايفون 14 برو ، 256 جيجا، اسود | 595140 | MQ0Q3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595140.html) |
| 41 | ابل‎‎ ‎‎ايفون 14 برو ، 256 جيجا، ذهبي | 595153 | MQ173AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595153.html) |
| 40 | ابل ‎‎ ايفون 14 برو، 256 جيجا، بنفسجي | 595174 | MQ1E3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-pro-smartphones-595174.html) |
| 39 | ايفون 14 , 128 جيجا ، ابل اصفر اللون المميز والجديد | 612474 | MR3Q3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-smartphones-612474.html) |
| 38 | ايفون 14، 256 جيجا، ابل اصفر اللون المميز والجديد | 612475 | MR3R3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-smartphones-612475.html) |
| 37 | ايفون 14 ،128جيجا،ازرق | 595133 | MPVJ3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-595133.html) |
| 36 | ايفون 14 ،128جيجا،اسود | 595114 | MPUD3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-595119.html) |
| 35 | ايفون 14 ،128جيجا، احمر | 595126 | MPV93AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-smartphones-595126.html) |
| 34 | ‎‎ابل‎‎ ‎‎ايفون 14 ،256 جيجا ،اسود | 595137 | MPVW3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-595137.html) |
| 33 | ‎‎ابل‎‎ ‎‎ايفون 14 ،256جيجا ، ازرق | 595163 | MPWN3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-smartphones-595163.html) |
| 32 | ‎‎ابل‎‎ ‎‎ايفون 14، 256 جيجا، احمر | 595160 | MPWG3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-smartphones-595160.html) |
| 30 | ايفون 14 بلس ،128جيجا ابيض | 595122 | MQ4D3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-595122.html) |
| 29 | ايفون 14 بلس ،128 جيجا بنفسجي | 595125 | MQ4E3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-595125.html) |
| 28 | ايفون 14 بلس, 128 جيجا ازرق | 601339 | MQ5232BG | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-601339.html) |
| 27 | ايفون 14 بلس ،128 جيجا احمر | 595128 | MQ4F3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-595128.html) |
| 26 | ايفون 14 بلس ,128 جيجا اسود | 595117 | MQ4A3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-595117.html) |
| 25 | ايفون 14 بلس ،128 جيجا اللون الاصفر والمميز | 612477 | MR603AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-612477.html) |
| 22 | ايفون 14 بلس ، 256 ازرق | 595144 | MQ4Q3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-595144.html) |
| 20 | ايفون 14 بلس، 256 جيجا اللون الاصفر المميز | 612478 | MR633AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-612478.html) |
| 19 | ايفون 14 بلس، 256جيجا اسود | 595132 | MQ4J3AHA | Apple | [JSON المنتج](https://www.jarir.com/sa-en/apple-iphone-14-plus-smartphones-595132.html) |

## المنتجات التي تعذّر التحقق منها

| معرّف المتجر | المنتج | السبب |
| --- | --- | --- |
| 208 | ايفون 17 إير ،ابل 256 جيجا، اسود | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 207 | ايفون 17 إير ،ابل 256 جيجا، ابيض | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 206 | ايفون 17 إير ،ابل 256 جيجا، ذهبي | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 205 | ايفون 17 إير ،ابل 256 جيجا، ازرق | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 204 | ايفون 17 إير ،ابل 512 جيجا، اسود | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 203 | ايفون 17 إير ،ابل 512 جيجا، ابيض | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 202 | ايفون 17 إير ،ابل 512 جيجا، ذهبي | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 201 | ايفون 17 إير ،ابل 512 جيجا، ازرق | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 200 | ايفون 17 إير ،ابل 1 تيرا، اسود | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 199 | ايفون 17 إير ،ابل 1 تيرا، ابيض | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 198 | ايفون 17 إير ،ابل 1 تيرا، ذهبي | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 197 | ايفون 17 إير ،ابل 1 تيرا، ازرق | اسم المتجر iPhone 17 Air؛ بيانات جرير تسمي الجهاز iPhone Air بألوان Space Black/Cloud White/Light Gold/Sky Blue. لم تُفترض مطابقة الموديل والألوان المبسطة. استُكمل الفحص في الفهرسة الخارجية والخرائط العربية وروابط السجلات القديمة دون ثبوت سجل سعودي مطابق. |
| 188 | سامسونج جلاكسي إس 24 الترا 128. جيجا. رمادي | سجلات S24 Ultra السعودية التي قُرئت تعرض سعات 256 GB و512 GB و1 TB؛ لم يُعثر على سجل للجهاز بسعة 128 GB. لم تُنقل أرقام سعة أخرى. |
| 187 | سامسونج جلاكسي إس 24 الترا 128. جيجا. أسود | سجلات S24 Ultra السعودية التي قُرئت تعرض سعات 256 GB و512 GB و1 TB؛ لم يُعثر على سجل للجهاز بسعة 128 GB. لم تُنقل أرقام سعة أخرى. |
| 186 | سامسونج جلاكسي إس 24 الترا 128. جيجا. بنفسجي | سجلات S24 Ultra السعودية التي قُرئت تعرض سعات 256 GB و512 GB و1 TB؛ لم يُعثر على سجل للجهاز بسعة 128 GB. لم تُنقل أرقام سعة أخرى. |
| 185 | سامسونج جلاكسي إس 24 الترا 128. جيجا. أصفر | سجلات S24 Ultra السعودية التي قُرئت تعرض سعات 256 GB و512 GB و1 TB؛ لم يُعثر على سجل للجهاز بسعة 128 GB. لم تُنقل أرقام سعة أخرى. |
| 131 | ‎‎ايفون 16 بلس، 128 جيجا، تيتانيوم الأسود | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Black Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 130 | ‎‎ايفون 16 بلس، 128 جيجا، تيتانيوم الأبيض | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «White Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 129 | ‎‎ايفون 16 بلس، 128 جيجا، تيتانيوم الأخضر | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Green Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 128 | ‎‎ايفون 16 بلس، 128 جيجا، تيتانيوم ازرق | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Blue Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 127 | ‎‎ايفون 16 بلس، 256 جيجا، تيتانيوم ازرق | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Blue Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 126 | ‎‎ايفون 16 بلس، 256 جيجا، تيتانيوم الأخضر | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Green Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 125 | ‎‎ايفون 16 بلس، 256 جيجا، تيتانيوم الأبيض | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «White Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 124 | ‎‎ايفون 16 بلس، 256 جيجا، تيتانيوم الأسود | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Black Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 123 | ‎‎ايفون 16 بلس، 256 جيجا، تيتانيوم الوردي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Pink Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Teal, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 122 | ‎‎ايفون 16 بلس، 512 جيجا، تيتانيوم ازرق | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Blue Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 121 | ‎‎ايفون 16 بلس، 512 جيجا، تيتانيوم الأخضر | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Green Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 120 | ‎‎ايفون 16 بلس، 512 جيجا، تيتانيوم الأبيض | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «White Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 119 | ‎‎ايفون 16 بلس، 512 جيجا، تيتانيوم الأسود | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Black Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 118 | ‎‎ايفون 16 بلس، 512 جيجا، تيتانيوم الوردي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Pink Titanium». الألوان المقروءة لهذه السعة: Black, Pink, Ultramarine, White؛ لم تُفرض مطابقة لون مختلف. |
| 116 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس ، 256 جيجا، تيتانيوم رمادي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Gray Titanium». الألوان المقروءة لهذه السعة: Black Titanium, Blue Titanium, Natural Titanium, White Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 113 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 512 جيجا، تيتانيوم رمادي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Gray Titanium». الألوان المقروءة لهذه السعة: Black Titanium, Blue Titanium, Natural Titanium, White Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 109 | ‎‎ابل‎‎ ‎‎ايفون 15 برو ماكس، 1 تيرا، تيتانيوم رمادي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Gray Titanium». الألوان المقروءة لهذه السعة: Black Titanium, Blue Titanium, Natural Titanium, White Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 103 | ابل‎‎ ‎‎ايفون 15 برو ، 128 جيجا، تيتانيوم رمادي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Gray Titanium». الألوان المقروءة لهذه السعة: Black Titanium, Natural Titanium, White Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 101 | ابل‎‎ ‎‎ايفون 15 برو ، 256 جيجا، تيتانيوم رمادي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Gray Titanium». الألوان المقروءة لهذه السعة: Black Titanium, Blue Titanium, Natural Titanium, White Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 97 | ابل‎‎ ‎‎ايفون 15 برو ، 512 جيجا، تيتانيوم اسود | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Black Titanium». الألوان المقروءة لهذه السعة: Blue Titanium, Natural Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 96 | ابل‎‎ ‎‎ايفون 15 برو ، 512 جيجا، تيتانيوم ابيض | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «White Titanium». الألوان المقروءة لهذه السعة: Blue Titanium, Natural Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 95 | ابل‎‎ ‎‎ايفون 15 برو ، 512 جيجا، تيتانيوم رمادي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Gray Titanium». الألوان المقروءة لهذه السعة: Blue Titanium, Natural Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 91 | ابل‎‎ ‎‎ايفون 15 برو ، 1 تيرا ، تيتانيوم رمادي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Gray Titanium». الألوان المقروءة لهذه السعة: Black Titanium, Natural Titanium, White Titanium؛ لم تُفرض مطابقة لون مختلف. |
| 87 | ابل‎‎ ‎‎ايفون 15 عادي ، 128 جيجا، اصفر | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Yellow». الألوان المقروءة لهذه السعة: Black, Blue, Green, Pink؛ لم تُفرض مطابقة لون مختلف. |
| 78 | ابل‎‎ ‎‎ايفون 15 عادي ، 512 جيجا، ازرق | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Blue». الألوان المقروءة لهذه السعة: Black, Pink, Yellow؛ لم تُفرض مطابقة لون مختلف. |
| 76 | ابل‎‎ ‎‎ايفون 15 عادي ، 512 جيجا، اخضر | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Green». الألوان المقروءة لهذه السعة: Black, Pink, Yellow؛ لم تُفرض مطابقة لون مختلف. |
| 59 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 128جيجا،ابيض | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «White». الألوان المقروءة لهذه السعة: Deep Purple, Gold, Space Black؛ لم تُفرض مطابقة لون مختلف. |
| 50 | ابل‎‎ ‎‎ ايفون 14 برو ماكس، 5 جي، 512 جيجا،اسود | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Black». الألوان المقروءة لهذه السعة: Deep Purple, Gold, Silver؛ لم تُفرض مطابقة لون مختلف. |
| 31 | ‎‎ابل‎‎ ‎‎ايفون 14 ، 256 جيجا، بنفجسي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Purple». الألوان المقروءة لهذه السعة: (Product) Red, Blue, Midnight, Starlight, Yellow؛ لم تُفرض مطابقة لون مختلف. |
| 24 | ايفون 14 بلس ،256 ابيض | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «White». الألوان المقروءة لهذه السعة: Blue, Midnight, Yellow؛ لم تُفرض مطابقة لون مختلف. |
| 23 | ايفون 14 بلس ،256 بنفسجي | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Purple». الألوان المقروءة لهذه السعة: Blue, Midnight, Yellow؛ لم تُفرض مطابقة لون مختلف. |
| 21 | ايفون 14 بلس ،256 احمر | وُجد الموديل والسعة في صفحات جرير السعودية، لكن لم يُثبت اللون المطلوب «Red». الألوان المقروءة لهذه السعة: Blue, Midnight, Yellow؛ لم تُفرض مطابقة لون مختلف. |

## الحفاظ على المتجر والمراجعة

أُلحقت بيانات المنتجات الموثقة بملف العرض المستخدم أصلًا؛ لذلك تظهر الحقول في الموضع والتنسيق الحاليين أسفل الاسم والمواصفات، وتبقى قيمها نفسها عند تبديل اللغة. لم تتغير صور المتجر أو الأسعار أو الخيارات أو CSS أو منطق الشراء أو بيانات العملاء.

رُوجعت الملفات والفروق وحقول المصادر بالقراءة. اقتصرت المقارنة البصرية على صور المنتجات المذكورة في سجل الأدلة؛ لم تُشغّل أوامر بناء أو تشغيل أو فحص أنواع أو اختبارات، ولم يُختبر العرض أو التفاعل في متصفح.
