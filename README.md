# Ayeka · application du CA

Application installable (PWA) du conseil d'administration d'Ayeka. Le serveur est une application web Google Apps Script qui lit et écrit dans le sheet planning ; ce dépôt ne contient que l'écran.

- `index.html` : l'application.
- `config.js` : adresse `/exec` de l'application Apps Script.
- `manifest.webmanifest`, `sw.js`, `icons/` : installation sur le téléphone.

Aucune donnée personnelle n'est stockée ici. Chaque membre s'identifie par le code de son lien personnel, vérifié par le serveur.
