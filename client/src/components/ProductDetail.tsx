import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import type { Product } from "../../types";
import { IoIosArrowRoundBack } from "react-icons/io";
import "../assets/css/productDetail.css";

function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [mainImage, setMainImage] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL ?? "http://localhost:4000"}/api/products/${id}`)
      .then((res) => res.json())
      .then((data: Product) => {
        setProduct(data);
        setMainImage(data.imageUrl ?? "");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="status">Բեռնվում է...</p>;
  if (!product) return <p className="status">Ապրանքը չգտնվեց</p>;

  const price = Number(product.price);
  const hasDiscount = product.showDiscount && product.discountPercent;
  const finalPrice = hasDiscount
    ? price - (price * (product.discountPercent as number)) / 100
    : price;

  // Բոլոր նկարները՝ գլխավորը + լրացուցիչները
  const allImages = [
    product.imageUrl,
    ...product.images.map((img) => img.url),
  ].filter(Boolean) as string[];

  return (
    <div className="detail">
      <Link to="/" className="back"> <span><IoIosArrowRoundBack /></span> </Link>

      <div className="detail-top">
        <div className="gallery">
          <img className="main-img" src={mainImage} alt={product.name} />
          <div className="thumbs">
            {allImages.map((url, i) => (
              <img key={i} src={url}
                 alt=""
                className={url === mainImage ? "thumb active" : "thumb"}
                onClick={() => setMainImage(url)}
              />
            ))}
          </div>
        </div>

        <div className="info">
          <h1 className="name-prod">{product.name}</h1>
          <p className="full-desc">{product.description}</p>
          {product.category && <p className="cat">{product.category.name}</p>}

          <div className="price">
            {hasDiscount && <span className="old">{price.toLocaleString()} ֏</span>}
            <span className="now">{finalPrice.toLocaleString()} ֏</span>
            {hasDiscount && <span className="badge">-{product.discountPercent}%</span>}
          </div>


          {product.showColor && (
            <p><b>Գույներ:</b> {[...new Set(product.variants.map((v) => v.color).filter(Boolean))].join(", ")}</p>
          )}
          {product.showSize && (
            <p><b>Չափեր:</b> {[...new Set(product.variants.map((v) => v.size).filter(Boolean))].join(", ")}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;