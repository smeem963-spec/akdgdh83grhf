(() => {
 const names=Object.freeze({ar:'برق',en:'Barq'});
 const logo='/images/barq-logo.png';
 const legacyArabic=/(?<![\p{L}\p{M}])(?:(?:واجهة|مؤسسة)\s+)?ميسّ?را?(?:\s+للتسويق\s+ال[إا]لكتروني)?(?![\p{L}\p{M}])/gu;
 const legacyEnglish=/(?<![\p{L}\p{M}])(?:Mayasra?|Moyasar)(?:\s+(?:online\s+)?store)?(?![\p{L}\p{M}@-]|\.[a-z])/giu;
 const legalName=/^(?:ميسرا للتسويق|Mayasra Marketing)\s*\|/;
 const resolveCopy=value=>value.replace(/%brand\.(ar|en)%/g,(_,language)=>names[language]);
 const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const currentName=Object.fromEntries(Object.entries(names).map(([language,name])=>[language,new RegExp(`(?<![\\p{L}\\p{M}])${escape(name)}(?![\\p{L}\\p{M}])`,'gu')]));
 const brandTokens=value=>legalName.test(value)?value:value.replace(legacyArabic,'%brand.ar%').replace(legacyEnglish,'%brand.en%')
  .replace(currentName.ar,'%brand.ar%').replace(currentName.en,'%brand.en%');
 const replaceLegacyCopy=value=>legalName.test(value)?value:value.replace(legacyArabic,names.ar).replace(legacyEnglish,names.en);
 globalThis.storeBrand=Object.freeze({names,logo,brandTokens,resolveCopy,replaceLegacyCopy,
  image:width=>`/.netlify/images?url=${encodeURIComponent(logo)}&w=${width}&fm=png`
 });
})();
