// Données fictives de la démonstration « Boutique en ligne ».
// Photos : Unsplash (licence Unsplash, usage commercial autorisé), sans marque visible.

export type Option = { nom: string; choix: { label: string; supplement: number }[] };
export type Produit = {
  id: string;
  nom: string;
  categorie: string;
  prix: number;
  photo: string;
  description: string;
  options?: Option[];
  populaire?: boolean;
};

const img = (id: string, w = 640) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${w}&fit=crop&auto=format&q=72`;
export const photo = img;

export const CAFE = {
  nom: "Le Comptoir",
  accroche: "Café, jus frais et cuisine du jour",
  marque: { couleur: "#8a4b2a", fonce: "#6b3a20", pale: "#f7ede6", couverture: "1512568400610-62da28bc8a13", horaires: "Ouvert · jusqu'à 23 h", delai: "Livré en 25-35 min", lieu: "Retrait sur place possible" },
  categories: ["Cafés", "Jus frais", "Plats", "Douceurs"],
  produits: [
    { id: "c1", nom: "Café au lait", categorie: "Cafés", prix: 1500, photo: "1512568400610-62da28bc8a13", description: "Espresso et lait mousseux, servi chaud.", options: [{ nom: "Taille", choix: [{ label: "Normal", supplement: 0 }, { label: "Grand", supplement: 500 }] }], populaire: true },
    { id: "c2", nom: "Café glacé", categorie: "Cafés", prix: 2000, photo: "1461023058943-07fcbe16d735", description: "Café froid, lait et glaçons.", options: [{ nom: "Sucre", choix: [{ label: "Sucré", supplement: 0 }, { label: "Sans sucre", supplement: 0 }] }] },
    { id: "c3", nom: "Duo café et grains", categorie: "Cafés", prix: 2500, photo: "1511920170033-f8396924c348", description: "Deux cafés crème à partager." },
    { id: "j1", nom: "Bissap glacé", categorie: "Jus frais", prix: 1000, photo: "1654922704274-cd34f165c5e7", description: "Fleurs d'hibiscus infusées, menthe fraîche.", options: [{ nom: "Format", choix: [{ label: "Verre", supplement: 0 }, { label: "Bouteille 1 L", supplement: 1500 }] }], populaire: true },
    { id: "j2", nom: "Jus d'orange pressé", categorie: "Jus frais", prix: 1500, photo: "1600271886742-f049cd451bba", description: "Oranges pressées à la commande." },
    { id: "j3", nom: "Infusion de bissap", categorie: "Jus frais", prix: 1000, photo: "1563636680-28d36aeb83a4", description: "Servie chaude, légèrement sucrée." },
    { id: "j4", nom: "Cocktail de fruits", categorie: "Jus frais", prix: 2000, photo: "1566823422707-7813dab8eca9", description: "Fruits rouges, citron et glace pilée." },
    { id: "p1", nom: "Riz au gras et poisson", categorie: "Plats", prix: 3500, photo: "1665332195309-9d75071138f0", description: "Riz à la tomate, poisson braisé, légumes.", options: [{ nom: "Accompagnement", choix: [{ label: "Salade", supplement: 0 }, { label: "Alloco", supplement: 500 }] }], populaire: true },
    { id: "p2", nom: "Brochettes grillées", categorie: "Plats", prix: 4000, photo: "1555939594-58d7cb561ad1", description: "Bœuf et poulet marinés, sauce maison.", options: [{ nom: "Piment", choix: [{ label: "Doux", supplement: 0 }, { label: "Fort", supplement: 0 }] }] },
    { id: "p3", nom: "Poisson et alloco", categorie: "Plats", prix: 4500, photo: "1783408356251-f4953f943bb2", description: "Poisson grillé, bananes plantains frites, oignons." },
    { id: "p4", nom: "Poisson grillé, légumes", categorie: "Plats", prix: 5000, photo: "1519708227418-c8fd9a32b7a2", description: "Filet grillé, légumes sautés, citron vert." },
    { id: "p5", nom: "Bol fraîcheur", categorie: "Plats", prix: 3000, photo: "1512621776951-a57141f2eefd", description: "Avocat, pois chiches, crudités." },
    { id: "p6", nom: "Burger maison", categorie: "Plats", prix: 3500, photo: "1568901346375-23c9450c58cd", description: "Pain brioché, bœuf, cheddar, frites.", options: [{ nom: "Cuisson", choix: [{ label: "À point", supplement: 0 }, { label: "Bien cuit", supplement: 0 }] }] },
    { id: "d1", nom: "Croissant", categorie: "Douceurs", prix: 700, photo: "1623334044303-241021148842", description: "Pur beurre, cuit le matin." },
    { id: "d2", nom: "Gâteau au chocolat", categorie: "Douceurs", prix: 2000, photo: "1768260732302-12822bd6427b", description: "Une part généreuse, crème fouettée." },
  ] as Produit[],
};

export const BOUTIQUE = {
  nom: "Maison Awa",
  accroche: "Maroquinerie, accessoires et tissus",
  marque: { couleur: "#8c2f5a", fonce: "#6e2347", pale: "#f8eaf0", couverture: "1605733513597-a8f8341084e6", horaires: "Ouvert · jusqu'à 20 h", delai: "Livré sous 24 h", lieu: "Essayage en boutique" },
  categories: ["Sacs", "Accessoires", "Tissus", "Chaussures"],
  produits: [
    { id: "b1", nom: "Cartable en cuir gris", categorie: "Sacs", prix: 35000, photo: "1605733513597-a8f8341084e6", description: "Cuir pleine fleur, boucles dorées.", populaire: true },
    { id: "b2", nom: "Sac à dos bordeaux", categorie: "Sacs", prix: 28000, photo: "1622560480654-d96214fdc887", description: "Cuir souple, poche ordinateur 14 pouces." },
    { id: "b3", nom: "Montre cadran blanc", categorie: "Accessoires", prix: 22000, photo: "1617317376997-8748e6862c01", description: "Bracelet cuir, verre minéral.", options: [{ nom: "Bracelet", choix: [{ label: "Brun", supplement: 0 }, { label: "Noir", supplement: 0 }] }] },
    { id: "b4", nom: "Casque sans fil", categorie: "Accessoires", prix: 18000, photo: "1505740420928-5e560c06d30e", description: "30 heures d'autonomie, réduction de bruit." },
    { id: "b5", nom: "Lunettes de soleil", categorie: "Accessoires", prix: 9500, photo: "1577803645773-f96470509666", description: "Monture claire, verres polarisés." },
    { id: "b6", nom: "Pagne wax, 6 yards", categorie: "Tissus", prix: 15000, photo: "1768212565424-efa3a3852b81", description: "Coton imprimé, couleurs grand teint.", options: [{ nom: "Longueur", choix: [{ label: "6 yards", supplement: 0 }, { label: "12 yards", supplement: 13000 }] }], populaire: true },
    { id: "b7", nom: "Sandales en cuir", categorie: "Chaussures", prix: 12000, photo: "1585120824848-8a5cd41493d2", description: "Cuir tressé, semelle confort.", options: [{ nom: "Pointure", choix: [{ label: "41", supplement: 0 }, { label: "42", supplement: 0 }, { label: "43", supplement: 0 }, { label: "44", supplement: 0 }] }] },
  ] as Produit[],
};

export const COMMANDES_PASSEES = [
  { numero: "A-1042", client: "Fatoumata C.", articles: 3, montant: 7500, statut: "Remise", heure: "11:42" },
  { numero: "A-1041", client: "Ibrahim S.", articles: 1, montant: 3500, statut: "Remise", heure: "11:18" },
  { numero: "A-1040", client: "Awa N.", articles: 2, montant: 5000, statut: "Remise", heure: "10:55" },
];
