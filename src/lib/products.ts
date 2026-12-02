export type ProductId = "orange" | "red" | "green" | "sky" | "blue";

export type Product = {
  id: ProductId;
  name: string;
  tagline: string;
  flavour: string;
  description: string;
  price: number;
  image: string;
  accent: string;
  glow: string;
};

export const products: Product[] = [
  {
    id: "orange",
    name: "Nitro Orange",
    tagline: "High intensity",
    flavour: "Blood orange & mango",
    description:
      "A sun-soaked hit of blood orange with a mango finish that keeps the pace up long after the first sip.",
    price: 10.58,
    image: "/images/cans/orange.webp",
    accent: "#ffa424",
    glow: "rgb(255 164 36 / 45%)",
  },
  {
    id: "red",
    name: "Nitro Red",
    tagline: "High intensity",
    flavour: "Wild cherry & berry",
    description:
      "Dark cherry and wild berries for the late sessions. Bold, juicy and built for the final push.",
    price: 11,
    image: "/images/cans/red.webp",
    accent: "#ff4b4b",
    glow: "rgb(255 75 75 / 45%)",
  },
  {
    id: "green",
    name: "Nitro Green",
    tagline: "High intensity",
    flavour: "Electric lime",
    description: "The original. Sharp lime and citrus zest with a clean caffeine kick and zero sugar.",
    price: 12,
    image: "/images/cans/green.webp",
    accent: "#e0e600",
    glow: "rgb(224 230 0 / 45%)",
  },
  {
    id: "sky",
    name: "Nitro Sky",
    tagline: "High intensity",
    flavour: "Glacier ice & citrus",
    description: "Ice-cold citrus with a crisp, glacier-fresh finish. The coolest way to stay switched on.",
    price: 11,
    image: "/images/cans/sky.webp",
    accent: "#3fd6ff",
    glow: "rgb(63 214 255 / 45%)",
  },
  {
    id: "blue",
    name: "Nitro Blue",
    tagline: "High intensity",
    flavour: "Blue raspberry",
    description:
      "Tangy blue raspberry with an electric edge. Smooth enough for every day, loud enough for game day.",
    price: 10.58,
    image: "/images/cans/blue.webp",
    accent: "#6a6cff",
    glow: "rgb(106 108 255 / 45%)",
  },
];

export const FEATURED_ID: ProductId = "green";

export const nutrition = [
  { label: "Caffeine", value: 160, unit: "mg" },
  { label: "Sugar", value: 0, unit: "g" },
  { label: "Calories", value: 10, unit: "kcal" },
  { label: "Taurine", value: 1000, unit: "mg" },
] as const;

export function getProduct(id: ProductId) {
  const product = products.find((item) => item.id === id);
  if (!product) throw new Error(`Unknown product: ${id}`);
  return product;
}

/** Product names styled like the can print: "NiTRO RED". */
export function brandName(name: string) {
  return name.replace(/^Nitro/i, "NiTRO").replace(/ (.+)$/, (_, rest: string) => ` ${rest.toUpperCase()}`);
}

export function formatPrice(value: number) {
  return `${value.toFixed(2)} $`;
}
