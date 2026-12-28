import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import type { User } from "../../../lib/api.ts";
import "../../assets/css/navbar.css";
import logo from "../../assets/logo/EGHICI logo (1).png";
import logoIcon from "../../assets/logo/0e30a0b8-9537-4035-b18d-98a80e6eff21.png"
import { CiShoppingCart, CiHeart } from "react-icons/ci";

type NavbarProps = {
    user: User | null;
    onLogout: () => void;
};

export default function Navbar({ user, onLogout }: NavbarProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [windowWidth, setWindowWidth] = useState(false);

    const navRef = useRef<HTMLElement>(null);
const panelRef = useRef<HTMLDivElement>(null);

const closeMenu = () => {
    setMenuOpen(false);
    setWindowWidth(false);
};

useEffect(() => {
    if (!windowWidth) return;

    const handleOutside = (e: PointerEvent) => {
        const target = e.target as Node;
        const insideNav = navRef.current?.contains(target);
        const insidePanel = panelRef.current?.contains(target);

        if (!insideNav && !insidePanel) closeMenu();
    };

    const handleEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape") closeMenu();
    };

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleEsc);

    return () => {
        document.removeEventListener("pointerdown", handleOutside);
        document.removeEventListener("keydown", handleEsc);
    };
}, [windowWidth]);

    const handleLogout = () => {
        closeMenu();
        onLogout();
    };
    useEffect(() => {
        document.body.style.overflow = menuOpen ? "hidden" : "unset";

        return () => {
            document.body.style.overflow = "unset";
        };
    }, [menuOpen]);

    return (
        <>
        <nav ref={navRef}>
            <div className="logoDiv">
                <Link to="/" onClick={closeMenu}>
                    <img src={logo} alt="Logo" />
                </Link>
            </div>

            <div className={`nav-links ${menuOpen ? "open" : "closed"}`}>
                <img src={logoIcon} alt="Logo Icon" onClick={() => setWindowWidth(!windowWidth)} />
            </div>
        </nav>  
     <div className={`side-panel ${windowWidth ? "open" : ""}`} ref={panelRef}>
    <div className={`secDiv ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={closeMenu}><p>Գլխավոր</p></Link>
        <Link to="/aboutUs" onClick={closeMenu}><p>Մեր մասին</p></Link>
        <Link to="/" onClick={closeMenu}><p>Պրոդուկտներ</p></Link>
        <Link to="/" onClick={closeMenu}><p>Կապ մեզ հետ</p></Link>
        <Link to="/shop" onClick={closeMenu}><p>Խանութ</p></Link>
        {user?.role === "ADMIN" && (
            <Link to="/admin" onClick={closeMenu}><p>Admin</p></Link>
        )}
    </div>

    <div className="btnDiv">
        <div className="iconsDivNav">
            <Link to="/favourites" onClick={closeMenu} aria-label="Հավանածներ">
                <CiHeart size={24} />
            </Link>
            <Link to="/cart" onClick={closeMenu} aria-label="Զամբյուղ">
                <CiShoppingCart size={24} />
            </Link>
        </div>

        {user ? (
            <>
                <span>{user.name || user.email}</span>
                <button type="button" onClick={handleLogout}>Ելք</button>
            </>
        ) : (
            <>
                <Link to="/login" className="navBtn" onClick={closeMenu}>Մուտք</Link>
                <Link to="/register" className="navBtn" onClick={closeMenu}>Գրանցում</Link>
            </>
        )}
    </div>
</div>
        </>
    );
}