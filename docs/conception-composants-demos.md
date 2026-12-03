# Refonte Sirius : composants et démonstrations

Rédigé le 4 décembre 2026. Ce document suit le [brief](brief-refonte-2026-12.md). Il fixe, écran par écran, ce que le visiteur voit, ce qu'il ressent et le composant qui le produit. Il décrit ensuite les trois démonstrations dans le détail.

---

## 1. Le parcours, écran par écran

| # | Écran | Émotion visée | Ce que le visiteur voit | Composant (21st.dev) |
|---|---|---|---|---|
| 1 | **Arrivée** | Clarté | Une phrase géante, puis « Vous êtes : » et trois choix dans une pilule qui glisse | **Slide Tabs** (@minhxthanh) pour le choix du profil. Titre animé mot par mot, fait maison avec `motion` |
| 2 | **Projection** | « Ils en sont capables » | Un cadre d'ordinateur contenant **sa** démonstration. Au défilement, le cadre grandit jusqu'à remplir l'écran, puis devient utilisable | **Scroll Media Expansion Hero** (@arunachalam), adapté : l'image de départ devient la démo elle-même |
| 3 | **Les autres démos** | Liberté | « Voir aussi : » et les deux autres démonstrations en petites fenêtres, qu'on ouvre d'un clic | **Card Tabs** (@uiable) ou la même pilule que l'écran 1 |
| 4 | **La preuve : Flash Market** | « C'est réel » | À gauche, le téléphone (vraies captures) qui change d'écran. À droite, 4 étapes qui se révèlent au défilement : chercher, voir l'annonce, payer par mobile, recevoir la confirmation. Puis le QR code | **Sticky Scroll Reveal** (@manuarora700), avec les vraies captures |
| 5 | **Le savoir-faire** | « Maîtrisé au pixel près » | Une grille de 5 cases animées : paiement mobile, hors connexion, accès sécurisés, traçabilité, rapidité | **Features 8** (@meschacirung, Tailark) comme base de la grille (bento) |
| 6 | **La région** | « Ils travaillent chez nous » | Une carte de l'Afrique de l'Ouest en points ; des arcs lumineux partent de Bamako vers Dakar, Abidjan, Conakry, Ouagadougou et Niamey | **World Map** (@manuarora700), recadrée sur l'Afrique de l'Ouest |
| 7 | **Réalisations** | « Je suis rassuré » | Les 5 projets en ligne en grandes cartes (vraies captures, lien « Voir en ligne »), puis les 6 solutions sectorielles avec leur état réel | **Spotlight Card** (@jahed) : un halo bleu suit la souris |
| 8 | **Nous** | Confiance humaine | Les deux photos, les noms, « ingénieurs formés en cybersécurité, entre Bamako et Paris », le RCCM et l'adresse | **Team 2** (@shaban), simplifiée |
| 9 | **L'échange** | Passage à l'action | « Parlons de votre projet. Nous prenons le temps de l'étudier. » Bouton WhatsApp (+223 72 96 65 46), puis e-mail et visio | Fait maison, comme la fin du site Flash Market |

Phrases fortes entre les écrans (une seule ligne qui se révèle au défilement) : **Text Scroll Reveal** (@abushaidislam7). Exemple : « Nous ne vendons pas des sites. Nous construisons des outils qui travaillent pour vous. »

### Règles communes
- Fond blanc, noir profond pour les écrans 4 et 6, **un seul bleu** pour l'accent (boutons, halo, arcs de la carte).
- Typographie : pile système Apple / Inter, titres de 56 à 120 px, 12 mots au plus par écran hors démonstrations.
- Toutes les animations sont coupées si l'appareil demande moins de mouvement.
- Pas de limite liée à la connexion : nos visiteurs ont la 4G ou la 5G.

---

## 2. Les trois démonstrations

Principes communs :
- Un bandeau discret **« Démonstration : données fictives »** en haut de chaque démo.
- Tout fonctionne dans le navigateur : pas de compte, pas de serveur, rien n'est enregistré.
- Le montant est toujours en **FCFA**. Les noms de produits et de personnes sont réalistes mais inventés.
- Sur téléphone, chaque démo passe en version mobile (menu en bas). C'est elle-même une preuve de savoir-faire.
- À la fin de chaque démo, une seule phrase : « Votre outil, à votre image. Parlons-en. » et le bouton WhatsApp.

### Démo A : outil de gestion (pharmacies, écoles, PME)

Un interrupteur en haut : **Pharmacie | École**.

**Pharmacie**
1. **Tableau de bord** : 4 chiffres (ventes du jour, produits en rupture, péremptions sous 30 jours, valeur du stock), une courbe des ventes sur 7 jours qui se dessine.
2. **Stock** : un tableau d'environ 20 médicaments (paracétamol 500 mg, amoxicilline 1 g, Coartem, SRO…), avec recherche instantanée et filtres « En rupture », « Bientôt périmé ». Les lignes à risque sont signalées en rouge ou en ambre.
3. **Action visible** : le visiteur clique sur « Vendre » sur un produit. Le stock baisse, le chiffre du jour monte et une alerte apparaît si on passe sous le seuil. C'est le moment « wow » : l'outil réagit.

**École**
1. **Tableau de bord** : effectif, taux de scolarité payée, impayés, une barre par classe.
2. **Élèves** : liste avec recherche, classe, statut de paiement (Payé, Partiel, En retard).
3. **Action visible** : « Enregistrer un paiement » (Orange Money, Wave, espèces). La barre de la classe progresse et le reçu s'affiche.

### Démo B : boutique en ligne (cafés, restaurants, boutiques)

Un interrupteur : **Café-restaurant | Boutique**.

1. **Vitrine** : grandes photos carrées et appétissantes (plats, jus, pâtisseries ou articles), avec des catégories en pilules.
2. **Fiche produit** : choix (taille, accompagnement), quantité, « Ajouter ». Le panier flottant rebondit et son total se met à jour.
3. **Panier puis paiement** : choix du mode (Orange Money, Wave, Moov, MTN MoMo), numéro pré-rempli en démo, puis une animation de confirmation et un numéro de commande.
4. **Côté commerçant** : un bouton « Voir ce que reçoit le commerçant » bascule sur la commande qui arrive dans son tableau de bord. Le visiteur comprend tout le circuit.

Photos : de vraies photos libres de droits (plats ouest-africains et café), jamais de photos de marché. Elles sont à sélectionner à la construction.

### Démo C : plateforme web (institutions, ONG, ministères)

Exemple : **portail emploi-jeunesse**.

1. **Accueil public** : recherche d'offres par métier et par région, avec des offres en cartes.
2. **Tableau de bord de l'institution** :
   - un sélecteur de pays (Mali, Sénégal, Côte d'Ivoire, Guinée, Burkina Faso, Niger), qui charge les vraies régions de ce pays ;
   - des chiffres clés (inscrits, offres actives, placements) ;
   - une carte des régions colorée selon les inscrits ;
   - des graphiques par tranche d'âge et par secteur.
3. **Fiche candidat** : parcours, compétences, historique des candidatures, avec un journal des actions (« Qui a consulté, quand »). Il montre la traçabilité qu'attend une institution.
4. **Export** : un bouton « Exporter le rapport » qui télécharge un vrai PDF ou CSV de démonstration.

Le sélecteur de pays est la pièce maîtresse : un ministère sénégalais voit **ses** régions. C'est l'émotion 1 au plus haut.

---

## 3. Les liens personnalisés

- `sirius-mali.tech/pour/pharmacie`, `/pour/ecole`, `/pour/restaurant`, `/pour/boutique`, `/pour/institution`, `/pour/ong`
- Chaque lien présélectionne le profil, la démonstration et le titre. Les autres restent accessibles.
- Option possible plus tard : `/pour/institution?pays=sn` pour ouvrir directement le Sénégal.

---

## 4. Ce que ça demande techniquement

Le site est en Next.js 16 / React 19, en JavaScript, avec du CSS écrit à la main. Pour intégrer les composants 21st proprement :

1. Ajouter **Tailwind v4** et **`motion`** ; passer en **TypeScript** (les composants 21st le sont presque tous).
2. Récupérer le code source de chaque composant. Il faut un compte 21st gratuit, ou le connecteur 21st dans une session Claude.
3. **Vérifier la licence** de chaque composant avant la mise en ligne. Ceux d'Aceternity (Manu Arora) et de Tailark sont gratuits pour un usage commercial ; à reconfirmer au moment de l'intégration.
4. Construire les démos en composants autonomes avec données locales, chargés seulement quand le visiteur arrive dessus.
5. L'administration et l'API `leads` existantes restent en place.
6. Chaque push sur `main` met le site en ligne : tout est construit et relu avant un seul push final.

---

## 5. Ordre de construction proposé

1. Socle : Tailwind, motion, TypeScript, typographie, couleurs.
2. Démo B (boutique), la plus visuelle, pour valider le niveau de finition.
3. Démo A (gestion), puis démo C (institution).
4. Les écrans du parcours autour des démos.
5. Liens `/pour/...`, version mobile, accessibilité, relecture complète.
6. Relecture par Mohamed Lamine et Sidi, puis push.
