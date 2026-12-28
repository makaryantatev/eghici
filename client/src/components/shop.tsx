import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import type { Product } from "../../types.ts";
import "../App.css";
import { Link, useNavigate } from "react-router-dom";
import { VscHeart, VscHeartFilled } from "react-icons/vsc";
import { PiShoppingCartSimpleThin } from "react-icons/pi";


import { getUser ,getFavourites, addFavourite, removeFavourite, addToCart } from "../../lib/api.ts";

function App() {
    const navigate = useNavigate();

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Հավանած ապրանքների id-ները։ Set-ը թույլ է տալիս արագ ստուգել՝ favourites.has(id)
    const [favourites, setFavourites] = useState<Set<number>>(new Set());
    // Կարճ հաղորդագրություն («Ավելացվեց զամբյուղում»)
    const [toast, setToast] = useState("");

    // 1) Ապրանքների բեռնում
    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL ?? "http://localhost:4000"}/api/products`)
            .then((res) => {
                if (!res.ok) throw new Error("Չհաջողվեց բեռնել");
                return res.json();
            })
            .then((data: Product[]) => setProducts(data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    // 2) Հավանածների բեռնում՝ ՄԵԿ հարցում ողջ էջի համար (ոչ թե 20 հատ, ամեն կոճակի համար)
    useEffect(() => {
        if (!getUser()) return; // մուտք չգործած օգտատիրոջ հավանածներ չկան
        getFavourites()
            .then((items) => setFavourites(new Set(items.map((f) => f.productId))))
            .catch(() => {
                // լռում ենք՝ հավանածների բացակայությունը չպետք է կոտրի խանութը
            });
    }, []);

    function showToast(text: string) {
        setToast(text);
        setTimeout(() => setToast(""), 2000);
    }

    // Սիրտը սեղմելիս
    async function handleFavourite(e: MouseEvent, productId: number) {
        // Կոճակը գտնվում է <Link>-ի ներսում։ Առանց սրա սեղմելիս կբացվեր ապրանքի էջը։
        e.preventDefault();

        if (!getUser()) {
            navigate("/login");
            return;
        }

        const wasFavourite = favourites.has(productId);

        // Սիրտը անմիջապես թարմացնում ենք (սերվերի պատասխանին չսպասելով)
        setFavourites((prev) => {
            const next = new Set(prev);
            if (wasFavourite) next.delete(productId);
            else next.add(productId);
            return next;
        });

        try {
            if (wasFavourite) await removeFavourite(productId);
            else await addFavourite(productId);
        } catch (err) {
            // Սերվերը չհաջողվեց. վերադարձնում ենք սիրտը նախկին վիճակին
            setFavourites((prev) => {
                const next = new Set(prev);
                if (wasFavourite) next.add(productId);
                else next.delete(productId);
                return next;
            });
            showToast((err as Error).message);
        }
    }

    // Զամբյուղի պատկերակը սեղմելիս
    async function handleCart(e: MouseEvent, p: Product) {
        e.preventDefault();

        if (!getUser()) {
            navigate("/login");
            return;
        }

        // Զամբյուղին պետք է կոնկրետ ՏԱՐԲԵՐԱԿ (գույն/չափ)։
        // Եթե ապրանքը մեկից ավելի տարբերակ ունի, օգտատերը պետք է ընտրի՝ ուղարկում ենք ապրանքի էջ։
        if (p.variants.length !== 1) {
            navigate(`/product/${p.id}`);
            return;
        }

        try {
            await addToCart(p.variants[0].id, 1);
            showToast("Ավելացվեց զամբյուղում");
        } catch (err) {
            showToast((err as Error).message);
        }
    }

    if (loading) return <p className="status">Բեռնվում է...</p>;
    if (error) return <p className="status">Սխալ՝ {error}</p>;

    return (
        <div className="shop">
            {toast && <p className="toast">{toast}</p>}

            <div className="grid">
                {products.map((p) => {
                    const price = Number(p.price);
                    const hasDiscount = p.showDiscount && p.discountPercent;
                    const finalPrice = hasDiscount
                        ? price - (price * (p.discountPercent as number)) / 100
                        : price;
                    const isFavourite = favourites.has(p.id);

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
                                        onClick={(e) => handleFavourite(e, p.id)}
                                    >
                                        {isFavourite ? <VscHeartFilled /> : <VscHeart />}
                                    </button>
                                    <button
                                        type="button"
                                        className="icon-btn"
                                        onClick={(e) => handleCart(e, p)}
                                    >
                                        <PiShoppingCartSimpleThin />
                                    </button>
                                </div>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}

export default App;
