import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { getProducts } from "../services/productService";

import type { Category, Product } from "../types/product";

import "./Home.css";

const priceFormat = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

// EscuelaJS renvoie les noms de catégories en anglais
const categoryLabels: Record<string, string> = {
  Clothes: "Vêtements",
  Electronics: "Électronique",
  Furniture: "Maison",
  Shoes: "Chaussures",
  Miscellaneous: "Divers",
};

const categoryLabel = (category: Category) =>
  categoryLabels[category.name] ?? category.name;

const perks = [
  {
    title: "Livraison offerte",
    text: "Dès 50 € d'achat",
    icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  },
  {
    title: "Retours gratuits",
    text: "Sous 30 jours",
    icon: "M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4",
  },
  {
    title: "Paiement sécurisé",
    text: "Carte bancaire et PayPal",
    icon: "M6 10V8a6 6 0 0 1 12 0v2M5 10h14v10H5zM12 14v2",
  },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [slowStart, setSlowStart] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // l'hébergement gratuit met le back en veille : le réveil peut prendre ~1 min
    const timer = setTimeout(() => setSlowStart(true), 4000);

    getProducts()
      .then(setProducts)
      .catch(() => setError("Impossible de charger les produits"))
      .finally(() => {
        clearTimeout(timer);
        setLoading(false);
      });

    return () => clearTimeout(timer);
  }, []);

  const scrollProducts = (direction: "left" | "right") => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    carousel.scrollBy({
      left: (direction === "left" ? -1 : 1) * carousel.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  const heroProducts = products.slice(0, 4);

  // une catégorie par id, dans l'ordre d'apparition des produits
  const categories = [
    ...new Map(products.map((p) => [p.category.id, p.category])).values(),
  ].slice(0, 5);

  return (
    <>
      <header className="site-header">
        <div className="container site-header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              M
            </span>
            MyShop
          </Link>
          <nav className="site-nav">
            <Link to="/">Accueil</Link>
            <Link to="/products">Produits</Link>
            <Link to="/panier">Panier</Link>

          </nav>
        </div>
      </header>

      <main className="container home">
        <section className="hero">
          <div className="hero-copy">
            <p className="hero-eyebrow">Nouvelle collection</p>
            <h1>Bienvenue sur MyShop</h1>
            <p className="hero-text">
              Vêtements, électronique, maison : découvrez notre sélection et
              trouvez ce qu'il vous faut en quelques clics.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="button">
                Voir tous les produits
              </Link>
              {products.length > 0 && (
                <span className="hero-count">
                  {products.length} articles disponibles
                </span>
              )}
            </div>
          </div>

          <div className="hero-mosaic" aria-hidden="true">
            {heroProducts.length > 0
              ? heroProducts.map((product) => (
                  <img key={product.id} src={product.images[0]} alt="" />
                ))
              : [0, 1, 2, 3].map((i) => (
                  <div key={i} className="skeleton hero-tile" />
                ))}
          </div>
        </section>

        <ul className="perks">
          {perks.map((perk) => (
            <li key={perk.title} className="perk">
              <svg
                viewBox="0 0 24 24"
                className="perk-icon"
                aria-hidden="true"
              >
                <path d={perk.icon} />
              </svg>
              <div>
                <p className="perk-title">{perk.title}</p>
                <p className="perk-text">{perk.text}</p>
              </div>
            </li>
          ))}
        </ul>

        {categories.length > 0 && (
          <section className="section">
            <div className="section-header">
              <h2>Parcourir par catégorie</h2>
            </div>
            <div className="categories">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to="/products"
                  className="category-tile"
                >
                  <img src={category.image} alt="" />
                  <span>{categoryLabel(category)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="section">
          <div className="section-header">
            <h2>Nos produits</h2>

            <div className="carousel-buttons">
              <button
                type="button"
                aria-label="Produits précédents"
                onClick={() => scrollProducts("left")}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Produits suivants"
                onClick={() => scrollProducts("right")}
              >
                →
              </button>
            </div>
          </div>

          {loading && slowStart && (
            <p className="status-hint">
              Le serveur se réveille, le premier chargement peut prendre
              jusqu'à une minute…
            </p>
          )}

          {error ? (
            <p className="status status-error">{error}</p>
          ) : (
            <div className="products-carousel" ref={carouselRef}>
              {loading
                ? [0, 1, 2, 3].map((i) => (
                    <div key={i} className="product-card" aria-hidden="true">
                      <div className="skeleton product-image" />
                      <div className="product-info">
                        <div className="skeleton skeleton-line short" />
                        <div className="skeleton skeleton-line" />
                        <div className="skeleton skeleton-line short" />
                      </div>
                    </div>
                  ))
                : products.slice(0, 48).map((product) => (
                    <article className="product-card" key={product.id}>
                      <div className="product-image">
                        <img src={product.images[0]} alt={product.title} />
                      </div>

                      <div className="product-info">
                        <p className="product-category">
                          {categoryLabel(product.category)}
                        </p>
                        <h3>
                          <Link
                            to={`/products/${product.id}`}
                            className="product-link"
                          >
                            {product.title}
                          </Link>
                        </h3>
                        <p className="product-price">
                          {priceFormat.format(product.price)}
                        </p>
                      </div>
                    </article>
                  ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer-inner">
          <p className="brand">
            <span className="brand-mark" aria-hidden="true">
              M
            </span>
            MyShop
          </p>
          <p>© {new Date().getFullYear()} MyShop · Projet d'apprentissage</p>
        </div>
      </footer>
    </>
  );
}
