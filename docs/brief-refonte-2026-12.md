# Refonte du site SSD Sirius — brief

Rédigé les 3 et 4 décembre 2026 avec Mohamed Lamine. Ce document fixe le fond (psychologie, parcours, contenus) **avant** le code. Il remplace les choix du site actuel.

## 1. Le but

Le site est la porte d'entrée de la prospection. Nous écrivons à des pharmacies, des écoles, des commerces, des ONG, des ministères, **dans toute l'Afrique de l'Ouest francophone** : Mali, Sénégal, Côte d'Ivoire, Guinée, Burkina Faso, Niger. L'e-mail contient un lien vers le site. La personne fait défiler quelques écrans, souvent sur son téléphone, puis décide de nous répondre ou non.

Le site doit produire trois émotions, dans cet ordre :

1. **« Ils en sont capables. »** Le visiteur voit son propre projet, pas notre catalogue.
2. **« C'est maîtrisé au pixel près. »** La qualité se ressent dans le site lui-même, elle ne se déclare pas.
3. **« Je suis rassuré. »** Des réalisations réelles, des visages, des preuves vérifiables.

## 2. Le positionnement

- **Une entreprise technologique basée au Mali, au service de l'Afrique de l'Ouest.** Pas une agence « malienne pour le Mali ».
- Arguments régionaux : le franc CFA commun à l'UEMOA, les paiements mobiles de la région (Orange Money, Wave, Moov, MTN MoMo), des produits pensés pour les connexions instables.
- L'identité malienne reste une origine, discrète. **Pas de mise en avant du pays dogon**, pas de décor « Mali ».
- Équipe : deux cofondateurs, ingénieurs formés en cybersécurité, entre Bamako et Paris.

## 3. L'idée centrale : des démonstrations vivantes

Au lieu de captures, **le site contient trois démonstrations que le visiteur peut utiliser lui-même**, avec des données fictives clairement signalées (« Démonstration »).

| Pour qui | Démonstration | Ce qu'on peut y faire |
|---|---|---|
| Pharmacies, écoles, PME | **Outil de gestion** | Tableau de bord, stocks et alertes de péremption (pharmacie) ou élèves et paiements de scolarité (école), recherche, filtres |
| Cafés, restaurants, boutiques | **Boutique en ligne** | Parcourir le menu ou le catalogue, ajouter au panier, voir l'étape de paiement mobile |
| Institutions, ONG, ministères | **Plateforme web** | Exemple : portail emploi-jeunesse. Offres, candidats, tableau de bord par région, statistiques |

- Le visiteur choisit son profil en haut du site (« Vous êtes : institution, entreprise, commerce »). L'expérience met sa démonstration en avant, **mais il peut toujours voir les autres**.
- Les liens des e-mails peuvent pointer directement vers son profil, par exemple `/pour/pharmacie` ou `/pour/institution`.
- Les démonstrations sont aussi les images du site : pas de photos de rue ou de marché, pas de captures juxtaposées.

## 4. Le parcours (une histoire par écran)

1. **L'arrivée** : une phrase claire, le choix du profil, une ambiance nette (blanc, bleu profond, lumière). Aucun texte en trop.
2. **La projection** : la démonstration de son profil, utilisable.
3. **La preuve** : Flash Market raconté de bout en bout (recherche, annonce, paiement mobile, confirmation), avec le QR code pour l'installer. « Ne nous croyez pas sur parole : installez-la. »
4. **Le savoir-faire** : gros plans sur les détails (paiement, hors-ligne, sécurité des accès, traçabilité).
5. **La réassurance** : réalisations réelles, nos deux visages, informations légales (RCCM MA.BKO.2025.A.5032, adresse à Bamako), méthode.
6. **L'échange** : on invite à **discuter du projet**. Nous prenons le temps de l'étudier. WhatsApp en premier, e-mail et visio ensuite.

## 5. Ce qu'on retire

- Fausses discussions, faux tickets, étiquettes « FIG », maquettes inventées présentées comme réelles.
- **Toute promesse de délai** (« livré en moins d'un mois », « résultats dès la 1re semaine », « démo en 7 jours »). Un projet sérieux ne se fait pas à la va-vite : on invite à en parler.
- Les 6 services qui se chevauchent : on parle de trois métiers (applications mobiles, plateformes web, outils de gestion).
- Les captures de produits différents superposées (elles font croire à un seul produit).

## 6. Direction visuelle

- **Couleur** : blanc dominant, noir profond pour les moments forts, **un seul accent bleu** (confiance, secteur public).
- **Typographie** : sobre, façon Apple (pile système / Inter), très gros titres, peu de mots.
- **Images** : nos démonstrations, nos vraies applications, nos photos d'équipe (celles déjà sur le site). Jamais d'image qui donne une mauvaise image du terrain.
- **Animations** : seulement celles qui racontent quelque chose (la démonstration qui s'anime, le parcours Flash Market qui défile au scroll). Fluides et ambitieuses : nos visiteurs (ministères, ONG, entreprises) ont la 4G ou la 5G, la connexion n'est pas une contrainte. On ne se bride pas. Seule règle : les couper si l'appareil demande moins d'animations.
- **Composants** : chercher sur 21st.dev les composants qui servent ces émotions (le site est en Next.js, ils s'intègrent directement). Vérifier la licence de chacun.

## 7. Réalisations

On garde les 11 fiches, classées :

1. **En ligne** : Flash Market, BAMA, MaliLink, Picasso Resolve, MK Auto.
2. **Solutions par secteur, à l'étude** : ImpotMali, PharmaStock, AgriCollect, TransitTrack, SiraSecure, Kora, chacune avec son état réel.

## 8. Contacts et preuves

- **Pas de témoignages clients** pour l'instant : la réassurance repose sur les réalisations en ligne, nos visages et les informations légales. Aucune citation inventée.
- **Numéro malien** : +223 72 96 65 46, affiché en premier (les numéros français restent en second).
- **Pays visés** : Mali, Sénégal, Côte d'Ivoire, Guinée, Burkina Faso, Niger.
