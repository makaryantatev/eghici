import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { VscHeartFilled } from "react-icons/vsc";
import { getUser, getFavourites, removeFavourite } from "../../lib/api.ts";
import type { FavouriteItem } from "../../lib/api.ts";
import "../App.css";

export default function FavouritesPage() {
    const navigate = useNavigate();
    const [items, setItems] = useState<FavouriteItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        // Մուտք չգործածը հավանածներ չունի՝ ուղարկում ենք մուտքի էջ
        if (!getUser()) {
            navigate("/login");
            return;
        }
        getFavourites()
            .then(setItems)
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    // Սիրտը սեղմելիս՝ հանել հավանածներից
    async function handleRemove(e: MouseEvent, productId: number) {
        // Քարտը <Link> է, առանց սրա սեղմելիս կբացվեր ապրանքի էջը
        e.preventDefault();
        setError("");
        try {
            await removeFavourite(productId);
            // Ցանկից հանում ենք տեղում՝ առանց նորից բեռնելու
            setItems((prev) => prev.filter((item) => item.productId !== productId));
        } catch (err) {
            setError((err as Error).message);
        }
    }

    if (loading) return <p className="status">Բեռնվում է...</p>;

    return (
        <div className="shop">
            <h1>Հավանածներ</h1>

            {error && <p className="status">Սխալ՝ {error}</p>}

            {items.length === 0 ? (
                <p>
                    Դեռ ոչինչ չեք հավանել։ <Link to="/">Անցնել խանութ</Link>
                </p>
            ) : (
                <div className="grid">
                    {items.map(({ product: p }) => {
                        const price = Number(p.price);
                        const hasDiscount = p.showDiscount && p.discountPercent;
                        const finalPrice = hasDiscount
                            ? price - (price * (p.discountPercent as number)) / 100
                            : price;

                        return (
                            <Link key={p.id} to={`/product/${p.id}`} className="card">
                                <img src={p.imageUrl ?? ""} alt={p.name} />
                                <h2>{p.name}</h2>

                                <div className="price">
                                    {hasDiscount && (
                                        <span className="old">{price.toLocaleString()} ֏</span>
                                    )}
                                    <span className="now">{finalPrice.toLocaleString()} ֏</span>
                                    {hasDiscount && (
                                        <span className="badge">-{p.discountPercent}%</span>
                                    )}
                                    <div>
                                        <button
                                            type="button"
                                            className="icon-btn"
                                            onClick={(e) => handleRemove(e, p.id)}
                                        >
                                            <VscHeartFilled />
                                        </button>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}