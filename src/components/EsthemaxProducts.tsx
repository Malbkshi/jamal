import Image from "next/image";

const products = [
  { name: "Collagen Massage Cream", image: "/images/esthemax/Collagen-Massage-Cream-570x684.png" },
  {
    name: "Lemon Soft Peeling Gel",
    image: "/images/esthemax/Lemon-Soft-peeling-Gel-from-esthemax-canada-370x444.jpg",
  },
  { name: "Skin Warrior", image: "/images/esthemax/skin-warrior.jpg" },
  { name: "Gold Mask", image: "/images/esthemax/gold-mask.jpg" },
  { name: "Egyptian Rose", image: "/images/esthemax/egyptiam-rose.jpg" },
  { name: "Charcoal Mask", image: "/images/esthemax/charcoal-mask.jpg" },
  { name: "Blue Glacier", image: "/images/esthemax/blue-glacier.jpg" },
  { name: "Antioxidant Goji", image: "/images/esthemax/antioxidant-goji.jpg" },
];

export default function EsthemaxProducts() {
  return (
    <div>
      <div className="mb-14 flex justify-center">
        <div className="relative h-24 w-56">
          <Image
            src="/images/esthemax/esthemax_logo.png"
            alt="Esthemax"
            fill
            className="object-contain dark:brightness-0 dark:invert"
            priority
            sizes="224px"
          />
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {products.map((product) => (
          <li key={product.name} className="card group overflow-hidden p-5 text-center">
            <div className="relative mb-4 aspect-square">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-contain transition-transform duration-700 ease-smooth group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 25vw"
              />
            </div>
            <h3 className="text-sm font-semibold">{product.name}</h3>
          </li>
        ))}
      </ul>
    </div>
  );
}
