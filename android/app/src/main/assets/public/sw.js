/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-5ccb27be'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "index.html",
    "revision": "d42ae9dad7b0f1278d1564191631a186"
  }, {
    "url": "habe.html",
    "revision": "a944db63b03dc123bbd055e2ff61b8c3"
  }, {
    "url": "manifest.webmanifest",
    "revision": "c7bbd351cd04b1d2d3b6d88a44775acb"
  }, {
    "url": "manifest-habe.webmanifest",
    "revision": "1e6b7677fec5458361a0d02f3e3f1779"
  }, {
    "url": "favicon.ico",
    "revision": "00e67b405d3bca59e0a76bc8a054cdf3"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "500e2c0ac00cb07babf80644855f90a8"
  }, {
    "url": "pwa-512x512.png",
    "revision": "a7bfe77b8cb4b559b23df7b83f8352fd"
  }, {
    "url": "pwa-192x192.png",
    "revision": "65c9c2e70c8b5fd769bb512fb8312280"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "c39f6d0dd107cab5fc667cf7ebc13ec4"
  }, {
    "url": "assets/main-DyVUVshM.js",
    "revision": null
  }, {
    "url": "assets/habe-DOUT_8rg.js",
    "revision": null
  }, {
    "url": "assets/vendor-react-BXS2HfIm.js",
    "revision": null
  }, {
    "url": "assets/rolldown-runtime-XKyaHtl9.js",
    "revision": null
  }, {
    "url": "assets/src-CESM9_7_.css",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "c39f6d0dd107cab5fc667cf7ebc13ec4"
  }, {
    "url": "basit-official-logo.png",
    "revision": "a7bfe77b8cb4b559b23df7b83f8352fd"
  }, {
    "url": "favicon.ico",
    "revision": "00e67b405d3bca59e0a76bc8a054cdf3"
  }, {
    "url": "pwa-192x192.png",
    "revision": "65c9c2e70c8b5fd769bb512fb8312280"
  }, {
    "url": "pwa-512x512.png",
    "revision": "a7bfe77b8cb4b559b23df7b83f8352fd"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "500e2c0ac00cb07babf80644855f90a8"
  }, {
    "url": "manifest.webmanifest",
    "revision": "c7bbd351cd04b1d2d3b6d88a44775acb"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html"), {
    denylist: [/^\/habe/]
  }));
  workbox.registerRoute(/\/assets\/.*\.js$/i, new workbox.StaleWhileRevalidate({
    "cacheName": "basit-lazy-chunks",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 50,
      maxAgeSeconds: 604800
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/\.(?:woff2?|ttf|otf)$/i, new workbox.CacheFirst({
    "cacheName": "basit-local-fonts",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 24,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/\.(?:png|jpg|jpeg|webp|svg|ico)$/i, new workbox.CacheFirst({
    "cacheName": "catering-images-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 50,
      maxAgeSeconds: 2592000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
