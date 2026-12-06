export default `
html body:has(.home-bottom-nav) {
 --store-nav-row:59px;
 --store-nav-height:calc(var(--store-nav-row) + env(safe-area-inset-bottom, 0px));
}
html body .home-bottom-nav {display:none}
@media (max-width:768px) {
 html body .home-bottom-nav {
  display:grid;
 }
 html:has(.home-bottom-nav),
 html body:has(.home-bottom-nav):not(.sbc-modal-open) {
  overflow-x:clip;
  overflow-y:visible;
 }
 html:has(.home-bottom-nav),
 html body:has(.home-bottom-nav) {
  transform:none;
  translate:none;
  rotate:none;
  scale:none;
  filter:none;
  perspective:none;
  contain:none;
  content-visibility:visible;
  will-change:auto;
 }
}
/* Scoped to the mobile storefront navigation; preserve its visibility breakpoint. */
html body .home-bottom-nav {
 --store-nav-ink:#222;
 --store-nav-red:#d4070e;
 position:fixed;
 inset:auto 0 0;
 z-index:9998;
 transform:none;
 translate:none;
 animation:none;
 transition:none;
 will-change:auto;
 box-sizing:border-box;
 grid-template-columns:repeat(5,minmax(0,1fr));
 grid-template-rows:var(--store-nav-row);
 width:auto;
 max-width:none;
 height:var(--store-nav-height);
 padding:0 max(5px, env(safe-area-inset-right, 0px)) env(safe-area-inset-bottom, 0px) max(5px, env(safe-area-inset-left, 0px));
 margin:0;
 overflow:visible;
 background:#fff;
 border:0;
 box-shadow:inset 0 1px 0 #f0f0f0, 0 -1px 3px rgb(0 0 0 / 3%), 0 -3px 10px rgb(0 0 0 / 4%);
 -webkit-backdrop-filter:none;
 backdrop-filter:none;
}
/* Keep all five tabs together, outside scroll/reveal motion. The selected
   indicator keeps its own centering transform on ::before. */
html body .home-bottom-nav .home-bottom-nav__item,
html body .home-bottom-nav .home-bottom-nav__icon,
html body .home-bottom-nav .home-bottom-nav__item > span {
 transform:none;
 translate:none;
 animation:none;
 transition:none;
 will-change:auto;
}
/* Match the existing mobile breakpoint and retain the content's end clearance,
   including the device safe area, without adding space on desktop. */
@media (max-width:768px) {
 html body:has(.home-bottom-nav) {
  padding-bottom:var(--store-nav-height);
 }
}
html body .home-bottom-nav .home-bottom-nav__item {
 box-sizing:border-box;
 position:relative;
 display:flex;
 flex-direction:column;
 align-items:center;
 justify-content:center;
 min-width:0;
 min-height:44px;
 overflow:visible;
 border:0;
 background:transparent;
 cursor:pointer;
 color:var(--store-nav-ink);
 padding:4px 0 0;
 gap:4px;
 font-size:12px;
 font-weight:500;
 line-height:18px;
 text-decoration:none;
}
html body .home-bottom-nav .home-bottom-nav__item > span:last-child {
 flex:none;
 white-space:nowrap;
 color:inherit;
 font-family:'Tajawal',sans-serif!important;
}
html body .home-bottom-nav .home-bottom-nav__icon {
 position:relative;
 isolation:isolate;
 width:26px;
 height:26px;
 flex:none;
}
html body .home-bottom-nav .store-nav-glyph {
 display:block;
 width:100%;
 height:100%;
 stroke-width:1.55;
}
html body .home-bottom-nav .home-bottom-nav__item::before {
 content:"";
 position:absolute;
 top:2px;
 left:50%;
 right:auto;
 width:min(65%, 46px);
 height:2px;
 border-radius:999px;
 transform:translateX(-50%);
 background:transparent;
}
html body .home-bottom-nav .home-bottom-nav__item.is-active {
 color:var(--store-nav-red);
 isolation:isolate;
}
html body .home-bottom-nav .home-bottom-nav__item.is-active::before {
 background:currentColor;
}
html body .home-bottom-nav .home-bottom-nav__item.is-active::after {
 content:"";
 position:absolute;
 inset:5px 0 1px;
 width:min(64px, 100%);
 margin-inline:auto;
 z-index:-1;
 border-radius:8px;
 background:transparent;
 pointer-events:none;
}
html body .home-bottom-nav .home-bottom-nav__badge {
 position:absolute;
 top:-5px;
 left:calc(50% + 15.25px);
 right:auto;
 bottom:auto;
 transform:translateX(-50%);
 box-sizing:border-box;
 width:max-content;
 min-width:16px;
 height:16px;
 padding:3px 1.5px 0;
 margin:0;
 display:flex;
 align-items:center;
 justify-content:center;
 border:0;
 border-radius:999px;
 box-shadow:0 0 0 1.5px #fff;
 background:var(--store-nav-red)!important;
 color:#fff!important;
 font-family:Arial,sans-serif!important;
 font-size:11px;
 font-weight:400;
 line-height:1;
 font-variant-numeric:tabular-nums;
 letter-spacing:0;
 direction:ltr;
 white-space:nowrap;
 pointer-events:none;
}
html body .home-bottom-nav .home-bottom-nav__item:focus-visible {
 outline:2px solid var(--store-nav-red);
 outline-offset:-3px;
}
`;
