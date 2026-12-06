# مراجعة أيقونات الحساب في حزمة جرير للأندرويد

فُحصت حزمة XAPK لتطبيق Jarir Bookstore (`com.jarirbookstore.JBMarketingApp`، الإصدار `10.1.2`، رقم البناء `100000475`) من [أرشيف APKPure](https://apkpure.net/jarir-bookstore/com.jarirbookstore.JBMarketingApp/download)، لا من أصول الموقع الإلكتروني. بصمة SHA-256 لملف APK الأساسي هي `fe63b8a472caf0de498a61a9dc578de197cdace99414d01ba8abde41ebc870e2`. كان الفحص ساكناً، ولم تُشغّل الحزمة أو تُنسخ أصولها إلى المتجر.

شمل الجرد ملفات SVG وPNG وWebP في `assets/flutter_assets/` و`assets/flutter_assets/assets/`، وملفات الرسوم النقطية والمتجهة في `res/drawable` و`res/drawable-*`، وملفات TTF وOTF. استُخدمت `AssetManifest.bin` و`FontManifest.json` و`NativeAssetsManifest.json` وإشعارات `NOTICES.Z` لتمييز موارد التطبيق عن موارد المكتبات. ضم مجلد Flutter خطوط Material Icons وCupertino Icons وFont Awesome 7. وجود خط أو ملف في الحزمة لا يثبت استخدامه في صف بعينه، كما أن ترخيص إحدى المكتبات لا يشمل تلقائياً ملفات SVG الخاصة بالتطبيق.

| خيار الحساب | نتيجة الفحص |
| --- | --- |
| طلباتي | `ic_order_number.svg` مرشح بصري واضح: صندوق بعلامة صح. لم يُثبت له مصدر خارجي قابل لإعادة الاستخدام؛ بقي الرسم الحالي. |
| عنواني | وُجدت أشكال متعددة، منها `ic_location_outlined.svg` و`ic_location.svg` و`ic_address_book.svg`. لم يُحسم الملف المعروض في الصف أو ترخيص إعادة استخدامه؛ بقي الرسم الحالي. |
| تقييماتي | تطابقت رؤوس `ic_customer_ratings.svg` مع [نجمة Feather الأصلية](https://github.com/feathericons/feather/blob/v4.29.2/icons/star.svg)، وظهرت الهندسة نفسها بمقياس آخر في `ic_star_outline_new.svg`. استُخدم مضلّع Feather من المصدر بترخيص [MIT](https://github.com/feathericons/feather/blob/v4.29.2/LICENSE)، مع ضبط اللون وسماكة العرض في CSS. لا يحدد التطابق أيّ ملف ترسمه شاشة جرير مباشرة. |
| اللغة | `ic_new_language.svg` مرشح لهندسة الترجمة المتداخلة، بينما `ic_language.svg` أصل مختلف. لم يُثبت ترخيص لإعادة الاستخدام؛ بقي الرسم الحالي. |
| المظهر | لم يُحدَّد من الموارد الساكنة رسم أو محرف مرتبط تحديداً بصف المظهر. بقي الهلال الحالي. |
| الدعم | `ic_headphone.svg` مرشح بصري، إلى جانب `ic_headphone_menu.png` وأصول مساعدة أخرى. لم يُثبت ترخيص لإعادة الاستخدام؛ بقي الرسم الحالي. |
| طرق الدفع | `ic_new_payment_methods.svg` مرشح للمحفظة، و`ic_wallet.svg` أصل آخر مختلف في أبعاده. لم يُثبت ترخيص لإعادة الاستخدام؛ بقي الرسم الحالي. |
| تابعنا للبقاء على اطلاع | `ic_phone.svg` مرشح للهاتف الصغير، بخلاف `ic_mobile.svg` الأكبر والمركّب. لم يُثبت ترخيص لإعادة الاستخدام؛ بقي الرسم الحالي. |
