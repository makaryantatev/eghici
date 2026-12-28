import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../../types.ts";
import "../assets/css/homePage.css";
import landscape from "../assets/logo/IMG_9684.jpg";
import heroImage from "../assets/logo/IMG_9683.jpg";
import greenTexture from "../assets/logo/IMG_9684.jpg";
import slateTexture from "../assets/logo/IMG_9681.jpg";
// Բոլոր տեքստերը և նկարների ճանապարհները մեկ տեղում են՝ հեշտ փոխելու համար։
// Նկարները դրեք client/public/home/ թղթապանակում.
// public-ի ֆայլերը հասանելի են /home/... հասցեով (օր. /home/hero.jpg)։
// Տեքստերը իմ նմուշներն են՝ փոխեք ձերով։
const CONTENT = {
    brand: "ԵՂԵՑԻ",

    // Տող 1՝ ներածական վահանակ (ծաղկային եզրագծով) + նկար
    introLabel: "Խնամքով ընտրված\nհագուստ ձեր ընտանիքի համար",
    introText: "Մենք ընտրում ենք իրեր, որոնք հարմար են, գեղեցիկ են և երկար են ծառայում։",
    landscapeImage: landscape,

    // Տող 2՝ մեծ հերո կամարով
    heroLabel: "Նոր հավաքածու",
    heroTitle: "Գեղեցիկ հագուստ՝ ամբողջ ընտանիքի համար",
    heroSubtitle: "Մանկական և մեծական հավաքածուներ՝ խնամքով ընտրված",
    heroImage: heroImage,

    // Տող 3՝ կրեմագույն վահանակ (մեջբերում + հավաքածու + նկար)
    quote:
        "Յուրաքանչյուր իր ընտրվում է խնամքով, որպեսզի երկար մնա ձեզ և ձեր երեխաների հետ։",
    quoteAuthor: "ԵՂԵՑԻ",
    featureTitle: "Մանկական հավաքածու",
    featureSubtitle: "Փոքրիկների համար",
    featureText:
        "Փափուկ, հարմար և գեղեցիկ հագուստ երեխաների համար՝ խաղի, դպրոցի և տոների օրերին։",
    featureImage: landscape,

    // Տող 3՝ կապույտ-մոխրագույն վահանակ
    slateLabel: "Սկսենք այստեղից",
    slateText: "Նոր ժամանումներ՝ ձեր հաջորդ սիրելի իրի համար",
    slateTexture: slateTexture, // ցանկության դեպքում (առանց դրա՝ պարզ կապույտ ֆոն)
    // Տող 3՝ կանաչ վահանակ
    greenLabel: "Նոր հավաքածու",
    greenTitle: "Գեղեցիկ հագուստ, որ ձեզ հետ է մեծանում",
    greenLines: ["հարմար", "գեղեցիկ", "երկար ծառայող"],
    greenTexture: greenTexture, // ցանկության դեպքում (առանց դրա՝ պարզ կանաչ ֆոն)
};

// Գինը՝ զեղչը հաշվի առած (նույն տրամաբանությունը, ինչ խանութի էջում)
// function finalPrice(p: Product): number {
//     const price = Number(p.price);
//     if (p.showDiscount && p.discountPercent) {
//         return price - (price * Number(p.discountPercent)) / 100;
//     }
//     return price;
// }

export default function HomePage() {
    const [newest, setNewest] = useState<Product | null>(null);

    // Կապույտ վահանակի նկարը՝ ամենանոր ապրանքն է (բազայից)։
    // Ադմինը նոր ապրանք ավելացնելիս այն ինքնուրույն փոխվում է։
    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_URL ?? "http://localhost:4000"}/api/products`)
            .then((res) => res.json())
            .then((data: Product[]) => {
                if (data.length === 0) return;
                // ամենամեծ id-ն = ամենանորը
                setNewest([...data].sort((a, b) => b.id - a.id)[0]);
            })
            .catch(() => {
                // եթե սերվերը չաշխատի, էջի մնացած մասը շարունակում է երևալ
            });
    }, []);

    return (
        <div className="home">
            {/* ՏՈՂ 1. ներածական վահանակ (2/3) + նկար (1/3) */}
            <div className="home__row home__row--top">

                <div
                    className="home__tile-image"
                    style={{ backgroundImage: `url(${CONTENT.landscapeImage})` }}
                />
                <section className="home__intro"></section>
            </div>

            {/* ՏՈՂ 2. մեծ հերո՝ կամարաձև նկարով */}
            <section className="home__hero">
                {/* <span className="home__logo">{CONTENT.brand}</span>

                <div
                    className="home__arch"
                    style={{ backgroundImage: `url(${CONTENT.heroImage})` }}
                >
                    <div className="home__arch-top" />
                    <div className="home__arch-center">
                        <span className="home__label">{CONTENT.heroLabel}</span>
                        <h1>{CONTENT.heroTitle}</h1>
                    </div>
                    <div className="home__arch-bottom">
                        <p>{CONTENT.heroSubtitle}</p>
                    </div>
                </div> */}
            </section>

            {/* ՏՈՂ 3. ձախ՝ կրեմագույն վահանակ, աջ՝ երկու վահանակ իրար տակ */}
            <div className="home__row home__row--bottom">
                {/* Կրեմագույն վահանակ */}
                <section className="home__cream">
                    <div className="home__cream-text">
                        <blockquote>“{CONTENT.quote}”</blockquote>
                        <span className="home__author">{CONTENT.quoteAuthor}</span>

                        <div className="home__feature">
                            <h2>{CONTENT.featureTitle}</h2>
                            <em>{CONTENT.featureSubtitle}</em>
                            <p>{CONTENT.featureText}</p>
                            <div className="home__links">
                                <Link to={`/shop?category=${encodeURIComponent("Մանկական")}`}>
                                    Մանկական →
                                </Link>
                                <Link to={`/shop?category=${encodeURIComponent("Մեծական")}`}>
                                    Մեծական →
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div
                        className="home__cream-image"
                        style={{ backgroundImage: `url(${CONTENT.featureImage})` }}
                    />
                </section>

                {/* Աջ սյուն */}
                <div className="home__col">
                    {/* Կապույտ-մոխրագույն վահանակ */}
                    <section className="home__slate" style={{ backgroundImage: `url(${CONTENT.slateTexture})` }}>
                        {/* <span className="home__slate-label">{CONTENT.slateLabel}</span> */}

                        <div className="home__slate-body">
                            <div className="home__slate-text">
                                {/* <svg
                                    className="home__spiral"
                                    viewBox="0 0 48 48"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M24 24 m0 0 a2 2 0 1 1 3 2 a5 5 0 1 1 -7 -5 a9 9 0 1 1 12 11 a13 13 0 1 1 -17 -17"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    />
                                </svg> */}
                                {/* <p>{CONTENT.slateText}</p> */}
                                {/* {newest && (
                                    <Link to="/shop" className="home__small-link">
                                        Տեսնել բոլոր ապրանքները →
                                    </Link>
                                )} */}
                            </div>

                            {newest ? (
                                <Link to={`/product/${newest.id}`} className="home__frame">
                                    <img src={newest.imageUrl ?? ""} alt={newest.name} />
                                    {/* <span>
                                        {newest.name} · {finalPrice(newest).toLocaleString()} ֏
                                    </span> */}
                                </Link>
                            ) : (
                                <div className="home__frame home__frame--empty" />
                            )}
                        </div>
                    </section>

                    {/* Կանաչ վահանակ */}
                    <section
                        className="home__green"
                        style={{ backgroundImage: `url(${CONTENT.greenTexture})` }}
                    >
                        <span className="home__label">{CONTENT.greenLabel}</span>
                        <h2>{CONTENT.greenTitle}</h2>
                        <p className="home__green-lines">
                            {CONTENT.greenLines.map((line) => (
                                <span key={line}>{line}</span>
                            ))}
                        </p>
                        <Link to="/shop" className="home__btn">
                            Անցնել խանութ
                        </Link>
                    </section>
                </div>
            </div>
        </div>
    );
}
