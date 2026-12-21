export const SUGGESTED_TAGS = [
  'Recomendado',
  'Sin TACC',
  'Vegetariano',
  'Vegano',
  'Picante',
  'De estación',
]

export const DEFAULT_MENU = {
  slug: 'almacen-y-fuego',
  restaurantName: 'Almacén & Fuego',
  subtitle: 'Cocina de estación, brasa lenta y productos de cercanía',
  footerNote: 'Precios expresados en pesos argentinos · Consultar por opciones sin trazas',
  locale: 'es-AR',
  currency: 'ARS',
  showDecimals: false,
  theme: {},
  categories: [
    {
      id: 'cat-entradas',
      name: 'Entradas',
      description: 'Para abrir el apetito y compartir al centro de la mesa',
      items: [
        {
          id: 'dish-burrata',
          name: 'Burrata tibia con tomates reliquia',
          description:
            'Aceite de albahaca fresca, duraznos asados a la chapa, escamas de sal marina y pimienta negra recién molida.',
          price: 11800,
          tags: ['Recomendado', 'Sin TACC', 'Vegetariano'],
        },
        {
          id: 'dish-empanadas',
          name: 'Empanadas de carne cortada a cuchillo',
          description:
            'Dúo horneado en horno de barro con cebolla caramelizada, comino y llajua fresca de tomate.',
          price: 7400,
          tags: ['Recomendado'],
        },
        {
          id: 'dish-coliflor',
          name: 'Coliflor rostizada sobre crema de tahini',
          description:
            'Limón confitado, almendras tostadas, granada y hojas de cilantro fresco.',
          price: 9200,
          tags: ['Vegano', 'Sin TACC'],
        },
        {
          id: 'dish-provoleta',
          name: 'Provoleta estacionada al hierro',
          description:
            'Miel de caña especiada, orégano fresco de huerta y peras grilladas.',
          price: 10500,
          tags: ['Sin TACC', 'Vegetariano'],
        },
      ],
    },
    {
      id: 'cat-principales',
      name: 'Principales',
      description: 'Fuegos, pastas artesanales y pesca del día',
      items: [
        {
          id: 'dish-ojo-bife',
          name: 'Ojo de bife madurado 35 días',
          description:
            'A la parrilla con manteca de hierbas, milhojas de papa crocante y chimichurri ahumado.',
          price: 26500,
          tags: ['Recomendado', 'Sin TACC'],
        },
        {
          id: 'dish-gnocchi',
          name: 'Gnocchi de boniato asado',
          description:
            'Manteca noisette de salvia, avellanas tostadas y lascas de queso parmesano estacionado 18 meses.',
          price: 17900,
          tags: ['Vegetariano', 'De estación'],
        },
        {
          id: 'dish-pesca',
          name: 'Pesca blanca del día en salsa verde',
          description:
            'Sobre puré sedoso de coliflor, alcaparras crocantes, hinojo braseado y aceite de limón.',
          price: 22400,
          tags: ['Sin TACC'],
        },
        {
          id: 'dish-arroz',
          name: 'Arroz meloso de hongos silvestres',
          description:
            'Gírgolas y portobellos grillados, aceite de trufa blanca, tomillo y caldo de vegetales asados.',
          price: 18600,
          tags: ['Vegano', 'Sin TACC', 'Recomendado'],
        },
      ],
    },
    {
      id: 'cat-bebidas',
      name: 'Bebidas',
      description: 'Coctelería de autor, fermentos naturales y copas',
      items: [
        {
          id: 'dish-negroni-higo',
          name: 'Negroni de higos y romero',
          description:
            'Gin artesanal macerado, vermut rosso, bitter italiano y perfume de romero quemado.',
          price: 8900,
          tags: ['Recomendado'],
        },
        {
          id: 'dish-limonada',
          name: 'Limonada de sauco y jengibre',
          description:
            'Jugo de limón exprimido, almíbar floral de sauco, jengibre fresco y soda bien fría.',
          price: 4900,
          tags: ['Sin TACC', 'Vegano'],
        },
        {
          id: 'dish-malbec',
          name: 'Copa Malbec de altura · Valle de Uco',
          description:
            'Cosecha de viñedos a 1.300 msnm, notas de fruta negra, violetas y paso equilibrado por roble.',
          price: 7600,
          tags: ['Sin TACC'],
        },
        {
          id: 'dish-kombucha',
          name: 'Kombucha artesanal de hibiscus',
          description:
            'Fermentación natural en pequeños lotes con pétalos de hibiscus y cáscara de naranja.',
          price: 5400,
          tags: ['Vegano', 'Sin TACC'],
        },
      ],
    },
    {
      id: 'cat-postres',
      name: 'Postres',
      description: 'Cierre dulce elaborado en nuestra pastelería',
      items: [
        {
          id: 'dish-flan',
          name: 'Flan cremoso de dulce de leche',
          description:
            'Huevos de campo, caramelo oscuro artesanal, crema batida sin azúcar y crocante de nuez.',
          price: 7800,
          tags: ['Recomendado', 'Sin TACC'],
        },
        {
          id: 'dish-tarta-chocolate',
          name: 'Marquise tibia de chocolate 70%',
          description:
            'Centro fundente, aceite de oliva extra virgen, sal en escamas y sorbete de frambuesa.',
          price: 8600,
          tags: ['Sin TACC', 'Vegetariano'],
        },
        {
          id: 'dish-peras',
          name: 'Peras pochadas en té chai y cardamomo',
          description:
            'Servidas con crema montada de coco y crumble tibio de avena y almendras.',
          price: 7500,
          tags: ['Vegano', 'De estación'],
        },
      ],
    },
  ],
}
