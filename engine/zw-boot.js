/* ZsRoom Reimagined · engine/zw-boot.js — loads the registry last, once every module is installed. */
(function(){
  'use strict';
  const ZW = window.ZW;
  ZW.maps.loadAll().then(() => {
    document.documentElement.dataset.zw = 'ready';
    if (ZW.flags.dev) ZW.toast('Mode pengembang: tujuan "DEV · Dunia uji kamera" ada di menu perjalanan. F2 = debug.', 4200);
  });
})();
