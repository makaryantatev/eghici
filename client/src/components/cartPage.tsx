import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    getUser,
    getCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
} from "../../lib/api.ts";
import type { CartItem } from "../../lib/api.ts";
import "../assets/css/cart.css";

// Մեկ հատի գինը՝ զեղչը հաշվի առած (նույն տրամաբանությունը, ինչ խանութի էջում)
function unitPrice(item: CartItem): number {
    const p = item.product;
    const price = Number(p.price);
    const hasDiscount = p.showDiscount && p.discountPercent;
    return hasDiscount ? price - (price * (p.discountPercent as number)) / 100 : price;
}

export default function CartPage() {
    const navigate = useNavigate();
    const [items, setItems] = useState<CartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    async function loadCart() {
        try {
            const data = await getCart();
            setItems(data);
        } catch (err) {
            setMessage((err as Error).message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // Մուտք չգործածը զամբյուղ չունի՝ ուղարկում ենք մուտքի էջ
        if (!getUser()) {
            navigate("/login");
            return;
        }
        loadCart();
    }, []);

    async function changeQuantity(item: CartItem, newQuantity: number) {
        if (newQuantity < 1) return;
        setMessage("");
        try {
            await updateCartQuantity(item.id, newQuantity);
            await loadCart();
        } catch (err) {
            setMessage((err as Error).message);
        }
    }

    async function handleRemove(item: CartItem) {
        setMessage("");
        try {
            await removeFromCart(item.id);
            await loadCart();
        } catch (err) {
            setMessage((err as Error).message);
        }
    }

    async function handleClear() {
        if (!confirm("Դատարկե՞լ ամբողջ զամբյուղը")) return;
        setMessage("");
        try {
            await clearCart();
            await loadCart();
        } catch (err) {
            setMessage((err as Error).message);
        }
    }

    if (loading) return <p className="status">Բեռնվում է...</p>;

    const total = items.reduce((sum, item) => sum + unitPrice(item) * item.quantity, 0);

    return (
        <div className="cart">
            <h1>Զամբյուղ</h1>

            {message && <p className="cart__message">{message}</p>}

            {items.length === 0 ? (
                <p>
                    Զամբյուղը դատարկ է։ <Link to="/">Անցնել խանութ</Link>
                </p>
            ) : (
                <>
                    <div className="cart__list">
                        {items.map((item) => (
                            <div key={item.id} className="cart__item">
                                <img
                                    src={item.product.imageUrl ?? ""}
                                    alt={item.product.name}
                                />

                                <div className="cart__info">
                                    <Link to={`/product/${item.productId}`}>
                                        {item.product.name}
                                    </Link>
                                    {item.variant && (
                                        <span className="cart__variant">
                                            {[item.variant.color, item.variant.size]
                                                .filter(Boolean)
                                                .join(" / ")}
                                        </span>
                                    )}
                                    <span>{unitPrice(item).toLocaleString()} ֏</span>
                                </div>

                                <div className="cart__qty">
                                    <button
                                        type="button"
                                        onClick={() => changeQuantity(item, item.quantity - 1)}
                                        disabled={item.quantity <= 1}
                                    >
                                        −
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button
                                        type="button"
                                        onClick={() => changeQuantity(item, item.quantity + 1)}
                                        disabled={
                                            item.variant ? item.quantity >= item.variant.stock : false
                                        }
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="cart__sum">
                                    {(unitPrice(item) * item.quantity).toLocaleString()} ֏
                                </div>

                                <button
                                    type="button"
                                    className="cart__remove"
                                    onClick={() => handleRemove(item)}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="cart__footer">
                        <button type="button" className="cart__clear" onClick={handleClear}>
                            Դատարկել զամբյուղը
                        </button>
                        <div className="cart__total">
                            Ընդամենը՝ <strong>{total.toLocaleString()} ֏</strong>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}