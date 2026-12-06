/* غيّر روابط صفحات المتجر هنا إذا كانت أسماؤها مختلفة في موقعك. */
const storeLinks = Object.freeze({
  home: '/index.php',
  devices: '/index.php'
});
document.querySelectorAll('[data-store-link]').forEach(function (link) {
  const destination = storeLinks[link.dataset.storeLink];
  if (destination) link.href = destination;
});
