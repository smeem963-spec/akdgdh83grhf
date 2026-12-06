export function prepareStoreLoading($){
 $('head').append('<link rel="stylesheet" href="/store-loading.css">');
 $('head').prepend('<script src="/js/store-loading.js" defer></script>');
}
