import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';
import { load } from 'cheerio';
import { renderAccountAddresses } from '../../netlify/server/account-page.mjs';
import { renderGuideReview } from './guide.mjs';

const read = (file) => readFileSync(new URL(file, import.meta.url));
const routes = JSON.parse(read('../../content/routes.json'));
const $ = load(brotliDecompressSync(read(`../../content/pages/${routes['addresses.php']}`)).toString());
renderAccountAddresses($);

$('html').attr({lang:'ar',dir:'rtl'});
$('head title').text('معاينة دليل العنوان الوطني المختصر — برق');
$('head').append('<meta name="robots" content="noindex, nofollow"><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'; form-action \'none\'; img-src file: data:">');
$('base, script, header.main-header, .site-toast, #searchOverlay, #toast, link[rel]:not([rel=stylesheet])').remove();
$('link[rel=stylesheet]').each((_, element) => {
 const link=$(element);
 const href=link.attr('href');
 if (href?.startsWith('/') && !href.startsWith('//')) link.attr('href',`../../public${href}`);
 else if (href?.includes('font-awesome')) link.attr('href','../../public/vendor/fontawesome-6.4.0/css/all.min.css');
 else link.remove();
});
$('head').append(`<style>${read('../../public/fonts/tajawal.css').toString().replaceAll('url(/fonts/','url(../../public/fonts/')}</style><link rel="stylesheet" href="guide.css">`);
$('#short-address-guide').addClass('address-guide-review').find('.address-guide-scroll').html(renderGuideReview(ar => ar));
$('#addressListView, #account-address-list-title').attr('hidden','').css('display','none');
$('#addressEditor, #account-address-add-title').removeAttr('hidden');
$('.address-tab').removeClass('is-active').attr('aria-selected','false');
$('.address-tab[data-tab=manual]').addClass('is-active').attr('aria-selected','true');
$('.address-panel').removeClass('is-active');
$('.address-panel[data-panel=manual]').addClass('is-active');
$('body').append('<script src="../../public/js/store-account.js"></script>');

writeFileSync(new URL('index.html', import.meta.url), $.html());
