import Link from "next/link";

const categories = [
  {
    name: "Cars & Vehicles",
    value: "Cars & Vehicles",
    description: "Explore cars and other vehicles.",
    image:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=700",
  },
  {
    name: "Fashion & Dress",
    value: "Fashion & Dress",
    description: "Discover clothing and fashion items.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
  },
  {
    name: "Electronics",
    value: "Electronics",
    description: "Find electronic devices and accessories.",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700",
  },
  {
    name: "Mobile Phones",
    value: "Electronics",
    description: "Explore mobile phones and related products.",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700",
  },
  {
    name: "Furniture",
    value: "Home & Living",
    description: "Find furniture for your home.",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=700",
  },
  {
    name: "Home & Living",
    value: "Home & Living",
    description: "Explore useful home and living products.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700",
  },
  {
    name: "Books",
    value: "Books",
    description: "Discover books and educational materials.",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700",
  },
];

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-[#102a43] px-5 py-16 text-center text-white">
        <p className="font-bold tracking-widest text-emerald-400">
          EXPLORE BECHEDAW
        </p>

        <h1 className="mt-4 text-4xl font-black sm:text-5xl">
          Browse Categories
        </h1>

        <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-300">
          Explore different categories and discover products that match
          your needs.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-8">
          <h2 className="text-2xl font-extrabold text-[#102a43]">
            All Categories
          </h2>
          <p className="mt-2 text-slate-500">
            Select a category to explore available products.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/product?category=${encodeURIComponent(category.value)}`}
              className="group relative h-64 overflow-hidden rounded-2xl bg-slate-200 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-110"
                style={{
                  backgroundImage: `url("${category.image}")`,
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-0 left-0 p-6">
                <h3 className="text-2xl font-extrabold text-white">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm text-emerald-300">
                  {category.description}
                </p>

                <span className="mt-4 inline-block font-bold text-white">
                  Explore Products →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}