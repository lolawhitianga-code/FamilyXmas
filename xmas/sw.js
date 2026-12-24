/* Christmas at Bateau Bay — offline shell.
   Bump CACHE when you change a page and want everyone to pick it up. */

const CACHE = "xmas-x137";

const SHELL = [
  "./", "./index.html", "./home.html", "./fun.html", "./crew.html", "./planner.html", "./places.html", "./food.html", "./shopping.html",
  "./chat.html", "./santa.html", "./awards.html", "./outfits.html", "./stars.html", "./games.html", "./fishing.html", "./signup.html",
  "./photos.html", "./casino.html", "./help.html", "./kristy.html", "./trauma.html", "./babies.html", "./trivia.html", "./tree.html", "./where.html", "./tribal.html", "./music.html", "./traffic.html", "./camp.html", "./camp3d.js", "./campworld.js", "./camprooms.js", "./campmap.js", "./camppool.js", "./camprecipes.js", "./three.min.js", "./app.js", "./farmdogs.js", "./storm.js", "./app.css", "./people.js", "./places.js", "./itinerary.js", "./manifest.json", "./sally.jpg", "./half-cabin-boat.jpg", "./xmastree.webp",
  "./icon-192.png", "./icon-512.png", "./logo-clear.webp",
  "./header-beach.jpg", "./header-sunset.jpg", "./header-bush.jpg", "./header-night.jpg",
  "./icons/home.webp", "./icons/chat.webp", "./icons/plan.webp", "./icons/food.webp", "./icons/games.webp", "./icons/photos.webp",
  "./sounds/chime.mp3", "./sounds/sparkle.mp3", "./sounds/levelup.mp3", "./sounds/sleigh.mp3", "./sounds/bell.mp3", "./sounds/coin1.mp3",
  "./sounds/coin2.mp3", "./sounds/pop.mp3", "./sounds/baby.mp3", "./sounds/kaching.mp3", "./sounds/megafanfare.mp3", "./sounds/fw1.mp3",
  "./sounds/farm_bark1.mp3", "./sounds/farm_bark2.mp3", "./sounds/farm_bark3.mp3", "./sounds/farm_snort1.mp3", "./sounds/farm_snort2.mp3", "./sounds/farm_snort3.mp3"
];

// live data must never be served from cache
const LIVE = ["firestore.googleapis.com", "firebaseinstallations.googleapis.com", "identitytoolkit.googleapis.com",
              "securetoken.googleapis.com", "firebase", "country.is", "ipapi.co"];

self.addEventListener("install", e => {
  // six at a time, so a weak signal isn't swamped, and one missing file doesn't stop the rest being cached
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (let i = 0; i < SHELL.length; i += 6) await Promise.all(SHELL.slice(i, i + 6).map(u => c.add(u).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  // only tidy up our own old caches — the other trips share this domain
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("xmas-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

let slowUntil = 0;
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (LIVE.some(h => url.hostname.includes(h))) return;

  // pages, scripts and styles: fresh when online, the saved copy when offline or the signal takes over 5 seconds
  const fresh = req.mode === "navigate" || (url.origin === location.origin && /\.(html|js|css|json)$|\/$/.test(url.pathname));
  if (fresh) {
    e.respondWith((async () => {
      const net = fetch(req).then(async res => {
        if (res.ok) (await caches.open(CACHE)).put(req, res.clone());
        return res;
      });
      try {
        const quick = await Promise.race([net, new Promise(r => setTimeout(r, Date.now() < slowUntil ? 300 : 5000))]);
        if (quick) return quick;
        slowUntil = Date.now() + 60000;
        return (await caches.match(req)) || (await net);
      } catch (err) {
        return (await caches.match(req)) || (req.mode === "navigate" ? caches.match("./index.html") : Response.error());
      }
    })());
    return;
  }

  // photos, fonts, icons: cached if we have it
  e.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    try {
      const res = await fetch(req);
      const keep = url.origin === location.origin || url.hostname.endsWith("gstatic.com") || url.hostname === "fonts.googleapis.com";
      if (res.ok && keep) (await caches.open(CACHE)).put(req, res.clone());
      return res;
    } catch (err) { return Response.error(); }
  })());
});


// tap a "✉️ Sam" message notification: open that chat (in the app if it's already open)
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "chat.html", self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const w = wins.find(c => c.url.startsWith(self.registration.scope));
    if (w) { try { await w.navigate(url); } catch (err) {} return w.focus(); }
    return self.clients.openWindow(url);
  })());
});
