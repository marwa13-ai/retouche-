/* ATHAR · catalogue
   ► Chaque pièce a : une photo, des photos de fabrication (et une vidéo si vous en ajoutez une), des étapes, des caractéristiques et des avis.
   ► Chaque pièce : desc = le texte affiché, image = la photo du vrai produit (img/products/<id>.jpg).
   ► prep = jours ouvrés de préparation avant expédition. Dimensions/poids : À VÉRIFIER avec vos vraies pièces. */

const R = (name, stars, text, date, photos = []) => ({ name, stars, text, date, photos, demo: true }); // demo:true = avis d'exemple

const PRODUCTS = [
  { id: 'assiette-octogonale', desc: "Une assiette à huit pans, ornée d’arabesques peintes en bleu, rouge, jaune et turquoise. Modelée et décorée à la main.", name: 'Assiette octogonale', category: 'Assiettes', price: 90, prep: 1,
    story: 'Une pièce délicate, inspirée des motifs traditionnels de Fès, pour sublimer votre table.',
    image: 'img/products/assiette-octogonale.jpg', poster: 'img/making/assiette-octogonale-1.jpg',
    specs: [['Matière', 'Argile de Fès, émail brillant'], ['Dimensions', 'Ø 28 cm'], ['Poids', '0,7 kg'], ['Décor', 'Peint à la main, motifs géométriques'], ['Usage', 'Service et décoration'], ['Entretien', 'Lavage à la main, éviter les chocs thermiques']],
    steps: [['Façonnage', 'L’argile est pressée et découpée en huit pans.'], ['Décoration', 'Les motifs sont tracés au pinceau, un à un.'], ['Émaillage', 'Une fine couche d’émail donne l’éclat.'], ['Cuisson', 'Le four fixe les couleurs à haute température.']],
    reviews: [R('Salma', 5, 'Les couleurs sont encore plus belles en vrai. Chaque détail est tracé à la main, on le voit.', '2026-11-14', ['img/reviews/assiette-octogonale-1.jpg']), R('Julien', 4, 'Très belle assiette, bien protégée pour le transport. Parfaite en décoration murale.', '2026-10-02')] },

  { id: 'bougeoir-tafsut', desc: "Une silhouette torsadée ajourée, deux coupelles pour les bougies et un pied peint de motifs bleus. Modelé et décoré à la main.", name: 'Bougeoir Tafsut', category: 'Bougeoirs', price: 300, prep: 2,
    story: 'Un bougeoir au charme authentique, alliant tradition et élégance.',
    image: 'img/products/bougeoir-tafsut.jpg', poster: 'img/atelier/ambiance-tour.jpg',
    specs: [['Matière', 'Argile de Fès, émail bleu cobalt'], ['Dimensions', 'H 32 cm · base Ø 11 cm'], ['Poids', '0,9 kg'], ['Décor', 'Bleu et blanc peint à la main'], ['Usage', 'Bougie chandelle standard'], ['Entretien', 'Essuyer avec un chiffon doux']],
    steps: [['Tournage', 'Le fût est monté au tour, d’un seul geste.'], ['Séchage', 'La pièce repose plusieurs jours à l’air libre.'], ['Peinture', 'Le bleu est appliqué au pinceau fin.'], ['Cuisson', 'Une cuisson révèle le bleu profond.']],
    reviews: [R('Imane', 5, 'Une élégance folle sur ma table de fête. Il ressemble à une vraie pièce de musée.', '2026-12-01', ['img/reviews/bougeoir-tafsut-1.jpg']), R('Karim', 5, 'Livré soigneusement, aucune égratignure. Je recommande.', '2026-11-09')] },

  { id: 'bougeoir-trois-branches', desc: "Un chandelier à trois branches en terre émaillée vert émeraude, aux motifs géométriques en relief. Modelé et décoré à la main.", name: 'Bougeoir trois branches', category: 'Bougeoirs', price: 420, prep: 3,
    story: 'Une pièce unique, symbole de convivialité et d’artisanat marocain.',
    image: 'img/products/bougeoir-trois-branches.jpg', poster: 'img/making/bougeoir-trois-branches-1.jpg',
    specs: [['Matière', 'Argile de Fès, émail vert émeraude'], ['Dimensions', 'H 30 cm · L 28 cm'], ['Poids', '1,6 kg'], ['Décor', 'Motifs géométriques en relief'], ['Usage', '3 bougies chandelle'], ['Entretien', 'Essuyer avec un chiffon doux']],
    steps: [['Modelage', 'Les trois branches sont assemblées à la main.'], ['Gravure', 'Les motifs sont incisés avant séchage.'], ['Émaillage', 'Le vert émeraude est appliqué en deux passes.'], ['Cuisson', 'Chaque pièce est cuite et contrôlée une à une.']],
    reviews: [R('Nadia', 5, 'Magnifique vert, il fait toute l’ambiance du salon. Très stable.', '2026-11-22', ['img/reviews/bougeoir-trois-branches-1.jpg']), R('Thomas', 5, 'Un cadeau très apprécié, la finition est impeccable.', '2026-10-18')] },

  { id: 'tajine-fassi', desc: "Un tajine au couvercle conique, émaillé blanc et peint de motifs bleus inspirés de Fès. Tourné et décoré à la main.", name: 'Tajine Fassi', category: 'Tajines', price: 450, prep: 2,
    story: 'Un incontournable de la cuisine marocaine, réalisé avec passion.',
    image: 'img/products/tajine-fassi.jpg', poster: 'img/making/tajine-fassi-1.jpg',
    specs: [['Matière', 'Argile de Fès, émail bleu et blanc'], ['Dimensions', 'Ø 30 cm · H 26 cm'], ['Poids', '2,8 kg'], ['Décor', 'Motifs fassis peints à la main'], ['Usage', 'Service à table et décoration'], ['Entretien', 'Lavage à la main, séchage complet']],
    steps: [['Façonnage', 'Le plat et son couvercle sont tournés séparément.'], ['Dessin', 'Les motifs de Fès sont tracés au pinceau.'], ['Émaillage', 'L’émail protège et fait ressortir le bleu.'], ['Cuisson', 'La pièce est cuite lentement pour sa solidité.']],
    reviews: [R('Houda', 5, 'Superbe sur ma table, tout le monde me demande où je l’ai trouvé.', '2026-11-30', ['img/reviews/tajine-fassi-1.jpg']), R('Paul', 4, 'Très beau tajine, un peu lourd mais c’est le signe d’une belle pièce.', '2026-09-25')] },

  { id: 'service-the-plateau-rond', desc: "Un plateau, une théière, un sucrier et des verres décorés de motifs orange et bleus. Peints à la main, un à un.", name: 'Service à thé plateau rond', category: 'Service à thé', price: 1500, prep: 3,
    story: 'Un service élégant pour des moments de partage inoubliables.',
    image: 'img/products/service-the.jpg', poster: 'img/making/service-the-plateau-rond-1.jpg',
    specs: [['Composition', 'Plateau rond, théière, verres décorés'], ['Dimensions', 'Plateau Ø 40 cm'], ['Poids', '2,4 kg'], ['Décor', 'Verres peints à la main'], ['Usage', 'Thé à la menthe, service de réception'], ['Entretien', 'Lavage à la main, polir le métal à sec']],
    steps: [['Sélection', 'Chaque élément est choisi pour son harmonie.'], ['Décoration', 'Les verres sont peints à la main.'], ['Finition', 'Le plateau et la théière sont polis.'], ['Emballage', 'Chaque pièce est calée une à une.']],
    reviews: [R('Meryem', 5, 'Un service de toute beauté, le plateau est lourd et très bien fini.', '2026-11-05', ['img/reviews/service-the-plateau-rond-1.jpg']), R('Antoine', 5, 'Arrivé intact et parfaitement emballé. Le thé n’a jamais été aussi beau.', '2026-10-12')] },

  { id: 'jarre-rouge', desc: "Une jarre à couvercle émaillée rouge, ornée de losanges jaunes, verts et noirs. Modelée et décorée à la main.", name: 'Jarre rouge', category: 'Jarres & vases', price: 2500, prep: 5,
    story: 'Une pièce d’exception, symbole de tradition et de savoir-faire.',
    image: 'img/products/jarre-rouge.jpg', poster: 'img/making/jarre-rouge-1.jpg',
    specs: [['Matière', 'Argile de Fès, émail rouge'], ['Dimensions', 'H 38 cm · Ø 32 cm'], ['Poids', '4,5 kg'], ['Décor', 'Losanges peints à la main'], ['Usage', 'Décoration'], ['Entretien', 'Essuyer avec un chiffon doux']],
    steps: [['Montage', 'La panse est montée en colombins puis lissée.'], ['Engobe', 'Une couche de fond prépare le rouge.'], ['Peinture', 'Chaque losange est peint à la main.'], ['Cuisson', 'Le feu donne au rouge sa profondeur.']],
    reviews: [R('Soukaina', 5, 'Une vraie pièce maîtresse, elle attire tous les regards à l’entrée.', '2026-12-08', ['img/reviews/jarre-rouge-1.jpg']), R('Marc', 5, 'Je l’ai vue se fabriquer en vidéo, et elle est à la hauteur.', '2026-11-17')] },

  { id: 'vase-zitoun', desc: "Une grande jarre à l’émail vert profond, rehaussée d’ornements argentés et de deux anses. Modelée à la main.", name: 'Vase Zitoun', category: 'Jarres & vases', price: 15000, prep: 7,
    story: 'Une œuvre raffinée, inspirée de la nature marocaine et de ses oliviers.',
    image: 'img/products/vase-zitoun.jpg', poster: 'img/making/vase-zitoun-1.jpg',
    specs: [['Matière', 'Argile de Fès, émail ivoire et vert'], ['Dimensions', 'H 60 cm'], ['Poids', '6 kg'], ['Décor', 'Feuilles d’olivier peintes à la main'], ['Usage', 'Décoration'], ['Entretien', 'Essuyer avec un chiffon doux']],
    steps: [['Tournage', 'Le grand col est monté en plusieurs fois.'], ['Séchage', 'La pièce sèche lentement pour éviter les fissures.'], ['Peinture', 'Les feuilles d’olivier sont peintes une à une.'], ['Cuisson', 'Une cuisson longue fixe chaque détail.']],
    reviews: [R('Leïla', 5, 'Un chef-d’œuvre. Les feuilles d’olivier sont d’une finesse incroyable.', '2026-11-27', ['img/reviews/vase-zitoun-1.jpg']), R('Olivier', 5, 'Une pièce de collection, parfaitement emballée pour un long voyage.', '2026-10-30')] },
];
