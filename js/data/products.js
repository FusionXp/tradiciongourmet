// Product catalog. Names and descriptions are shown to customers, so they stay in Spanish.
//
// availability: null            -> always available
// availability: { from, until } -> available every year from `from` to `until` (both days included)
// placement: "grid" shows the product in the main list, "offer" in the Christmas section.

export const PRODUCTS = [
  {
    id: "banana-cupcake",
    name: "Cupcakes de Banana",
    description: "Con chispas de chocolate. ¡A solo $1 cada uno!",
    price: 1,
    image: "img/cupcake-banana.jpg",
    isNew: true,
    placement: "grid",
    availability: null,
  },
  {
    id: "simple-cake",
    name: "Cake Sencillo",
    description: "Banana tradicional con chips de chocolate",
    price: 5,
    image: "img/cake-simple.jpg",
    isNew: false,
    placement: "grid",
    availability: null,
  },
  {
    id: "complete-cake",
    name: "Cake Completo",
    description: "Banana con manjar y crema de avellanas. ¡Doble sabor!",
    price: 7,
    image: "img/cake-complete.jpg",
    isNew: false,
    placement: "grid",
    availability: null,
  },
  {
    id: "special-cake",
    name: "Cake Especial",
    description: "Banana con frutos secos, arándanos, nueces y ciruelas pasas",
    price: 8,
    image: "img/cake-special.jpg",
    isNew: false,
    placement: "grid",
    availability: null,
  },
  {
    id: "christmas-filling",
    name: "Relleno Navideño",
    description: "Para tu cena de Navidad",
    price: 12,
    image: "img/christmas-filling.jpg",
    isNew: false,
    placement: "offer",
    availability: { from: { month: 12, day: 14 }, until: { month: 12, day: 31 } },
  },
];
