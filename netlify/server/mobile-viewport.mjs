export function prepareMobileViewport($,asset=path=>path){
 const viewports=$('meta[name]').filter((_,node)=>$(node).attr('name').toLowerCase()==='viewport');
 const fit=viewports.first().attr('content')?.match(/(?:^|,)\s*(viewport-fit\s*=\s*(?:cover|contain|auto))\b/i)?.[1];
 const content=['width=device-width','initial-scale=1',fit,'interactive-widget=resizes-visual'].filter(Boolean).join(', ');
 viewports.remove();
 const viewport=$('<meta name="viewport">').attr('content',content);
 const charset=$('head meta[charset]').first();
 if(charset.length)charset.after(viewport);else $('head').prepend(viewport);
 if(!$('head [data-store-mobile-viewport]').length){
  $('head').append(`<link rel="stylesheet" href="${asset('/store-mobile.css')}" data-store-mobile-viewport><script src="${asset('/js/store-mobile.js')}" defer></script>`);
 }
}
