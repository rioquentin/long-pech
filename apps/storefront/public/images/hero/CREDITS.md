# Photos provisoires

Photos de démonstration, à remplacer par les photos du domaine.

| Fichier | Source | Auteur | Licence |
| --- | --- | --- | --- |
| `vignes-rangs-automne.webp` | https://unsplash.com/photos/vyOpe3tvwxU | Lukáš Kulla (@lukajzz) | Licence Unsplash (usage commercial gratuit, crédit facultatif) |
| `hirondelle-en-vol.webp` | https://commons.wikimedia.org/wiki/File:1-_Hirundo_domestica_Aldr_-_Hirondelle_2-_Hirundo_rustica_-_Martinet_de_Belon,_Velin_MNHN.jpg (oiseau du haut ; utilisé en silhouette noire dans la volée du hero) | Nicolas Robert (1614-1685), Vélins du Muséum national d'histoire naturelle | Œuvre du domaine public ; numérisation MNHN sous CC BY-SA 4.0 : créditer « Nicolas Robert, Muséum national d'histoire naturelle », et partager l'image détourée sous la même licence |

L'hirondelle est détourée par `scripts/cutout-swallows.py` (Python, Pillow, NumPy, SciPy) à partir de l'original Commons : `py scripts/cutout-swallows.py <dossier source> <dossier de sortie>`, avec `robert.jpg` (l'original) dans le dossier source.

La même hirondelle, en crème sur fond encre, sert d'icône au site (`src/app/icon.png`, `apple-icon.png`, `public/favicon.ico`) ; la photo des vignes illustre l'image de partage (`src/app/opengraph-image.jpg`, `twitter-image.jpg`). Ces fichiers se régénèrent en rendant une page HTML avec les polices du site (Playwright), à refaire quand les photos du domaine arriveront.
