import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import express from "express";
import cors from "cors";
import { prisma } from "./prisma.js";
import multer from "multer";
import { validate } from "./middleware/validate.js";
import { productSchema } from "./schemas/product.schema.js";
import bcrypt from "bcryptjs";
// import { registerSchema, loginSchema } from "./schemas/auth.schema.js";
import jwt from "jsonwebtoken";
import { auth, requireAdmin } from "./middleware/auth.js";

import { authRouter } from "../src/routes/auth.routes.js";

// JWT-ի գաղտնի բանալին (production-ում պիտի .env-ից գա)
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

const app = express();
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME ?? "",
    api_key: process.env.CLOUDINARY_API_KEY ?? "",
    api_secret: process.env.CLOUDINARY_API_SECRET ?? "",
});

// Ֆայլը պահվում է հիշողության մեջ և ուղարկվում Cloudinary
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024 }, // 4MB (Vercel-ը մեծը չի ընդունում)
    fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

// Պահված նկարները հասանելի դարձնել browser-ին


app.use(cors({
  origin: [
    "http://localhost:5173",
    /^https:\/\/eghici-1zyb[a-z0-9-]*\.vercel\.app$/,
  ],
}));
app.use(express.json());
app.use("/api/auth", authRouter);

app.get("/api/products", async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            where: { isActive: true },
            include: {
                category: true,
                variants: true,
                images: true,
            },
        });
        res.json(products);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Ձախողվեց բեռնել ապրանքները" });
    }
});


app.get("/api/products/:id", async (req, res) => {
    const product = await prisma.product.findUnique({
        where: { id: Number(req.params.id) },
        include: { category: true, variants: true, images: true },
    });
    if (!product) return res.status(404).json({ error: "Ապրանքը չգտնվեց" });
    res.json(product);
});

app.post("/api/products", auth, requireAdmin, validate(productSchema), async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            imageUrl,
            categoryName,
            discountPercent,
            showDiscount,
            showColor,
            showSize,
            variants,
            images,
        } = req.body;

        let categoryId: number | null = null;
        if (categoryName) {
            const category = await prisma.category.upsert({
                where: { name: categoryName },
                update: {},
                create: { name: categoryName },
            });
            categoryId = category.id;
        }

        const product = await prisma.product.create({
            data: {
                name,
                description: description || null,
                price,
                imageUrl: imageUrl || null,
                categoryId,
                discountPercent: discountPercent ? Number(discountPercent) : 0,
                showDiscount: !!showDiscount,
                showColor: !!showColor,
                showSize: !!showSize,
                variants: {
                    create: (variants || []).map((v: any) => ({
                        color: v.color || null,
                        size: v.size || null,
                        stock: Number(v.stock) || 0,
                    })),

                },
                images: {
                    create: (images || []).map((url: string) => ({ url })),
                },
            },
            include: { variants: true, category: true, images: true },
        });

        res.status(201).json(product);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Չհաջողվեց ստեղծել ապրանքը" });
    }
});
app.post("/api/upload", auth, requireAdmin, upload.single("image"), (req, res) => {
    if (!req.file) {
        res.status(400).json({ error: "Նկար չկա" });
        return;
    }

    const stream = cloudinary.uploader.upload_stream(
        { folder: "eghici" },
        (error, result) => {
            if (error || !result) {
                console.error(error);
                res.status(500).json({ error: "Նկարը չհաջողվեց վերբեռնել" });
                return;
            }
            res.json({ url: result.secure_url });
        }
    );

    stream.end(req.file.buffer);
});
app.put("/api/products/:id", auth, requireAdmin, validate(productSchema), async (req, res) => {
    try {
        const id = Number(req.params.id);
        const {
            name, description, price, imageUrl, categoryName,
            discountPercent, showDiscount, showColor, showSize,
            variants, images,
        } = req.body;

        let categoryId: number | null = null;
        if (categoryName) {
            const category = await prisma.category.upsert({
                where: { name: categoryName },
                update: {},
                create: { name: categoryName },
            });
            categoryId = category.id;
        }

        // Հին տարբերակներն ու նկարները ջնջել, նորերը ավելացնել
        await prisma.productVariant.deleteMany({ where: { productId: id } });
        await prisma.productImage.deleteMany({ where: { productId: id } });

        const product = await prisma.product.update({
            where: { id },
            data: {
                name,
                description: description || null,
                price,
                imageUrl: imageUrl || null,
                categoryId,
                discountPercent: discountPercent ? Number(discountPercent) : 0,
                showDiscount: !!showDiscount,
                showColor: !!showColor,
                showSize: !!showSize,
                variants: {
                    create: (variants || []).map((v: any) => ({
                        color: v.color || null,
                        size: v.size || null,
                        stock: Number(v.stock) || 0,
                    })),
                },
                images: {
                    create: (images || []).map((url: string) => ({ url })),
                },
            },
            include: { variants: true, images: true, category: true },
        });

        res.json(product);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Չհաջողվեց խմբագրել ապրանքը" });
    }
});
app.delete("/api/products/:id", auth, requireAdmin, async (req, res) => {
    try {
        const id = Number(req.params.id);
        await prisma.product.delete({ where: { id } });
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Չհաջողվեց ջնջել ապրանքը" });
    }
});

app.get("/api/auth/me", auth, async (req, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        select: { id: true, email: true, name: true, role: true },
    });
    if (!user) {
        res.status(404).json({ error: "Օգտատերը չի գտնվել" });
        return;
    }
    res.json(user);
});

// Փորձնական route՝ միայն ադմինի համար (կարող եք հետո ջնջել)
app.get("/api/admin/ping", auth, requireAdmin, (_req, res) => {
    res.json({ ok: true, message: "Դու ադմին ես" });
});
// 1) Իմ հավանածները
app.get("/api/favourites", auth, async (req, res) => {
  try {
    const items = await prisma.favouriteItem.findMany({
      where: { userId: req.user!.userId },
      include: { product: true },
    });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց բեռնել հավանածները" });
  }
});

// 2) Ավելացնել հավանածներում
app.post("/api/favourites/:productId", auth, async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    if (Number.isNaN(productId)) {
      res.status(400).json({ error: "Սխալ ապրանքի համար" });
      return;
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      res.status(404).json({ error: "Ապրանքը չի գտնվել" });
      return;
    }

    const userId = req.user!.userId;
    const item = await prisma.favouriteItem.upsert({
      where: { productId_userId: { productId, userId } },
      update: {},
      create: { productId, userId },
    });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց ավելացնել" });
  }
});

// 3) Հանել հավանածներից
app.delete("/api/favourites/:productId", auth, async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    if (Number.isNaN(productId)) {
      res.status(400).json({ error: "Սխալ ապրանքի համար" });
      return;
    }

    await prisma.favouriteItem.deleteMany({
      where: { productId, userId: req.user!.userId },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց հանել" });
  }
});
// Օգնող ֆունկցիա. գտնել օգտատիրոջ զամբյուղը կամ ստեղծել, եթե չկա
async function getOrCreateCart(userId: number) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

// 1) Իմ զամբյուղը
app.get("/api/cart", auth, async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user!.userId },
      include: {
        items: { include: { product: true, variant: true }, orderBy: { id: "asc" } },
      },
    });
    res.json(cart?.items ?? []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց բեռնել զամբյուղը" });
  }
});

// 2) Ավելացնել զամբյուղում
app.post("/api/cart", auth, async (req, res) => {
  try {
    const variantId = Number(req.body.variantId);
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!Number.isInteger(variantId) || !Number.isInteger(quantity) || quantity < 1) {
      res.status(400).json({ error: "Սխալ տվյալներ" });
      return;
    }

    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) {
      res.status(404).json({ error: "Տարբերակը չի գտնվել" });
      return;
    }

    const cart = await getOrCreateCart(req.user!.userId);

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
    });

    const newQuantity = (existing?.quantity ?? 0) + quantity;
    if (newQuantity > variant.stock) {
      res.status(400).json({ error: "Պահեստում բավարար քանակ չկա" });
      return;
    }

    const item = await prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
      update: { quantity: newQuantity },
      create: {
        cartId: cart.id,
        variantId,
        productId: variant.productId,
        quantity,
      },
    });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց ավելացնել զամբյուղում" });
  }
});

// 3) Փոխել քանակը
app.put("/api/cart/:id", auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(id) || !Number.isInteger(quantity) || quantity < 1) {
      res.status(400).json({ error: "Սխալ տվյալներ" });
      return;
    }

    const item = await prisma.cartItem.findFirst({
      where: { id, cart: { userId: req.user!.userId } },
      include: { variant: true },
    });
    if (!item) {
      res.status(404).json({ error: "Չի գտնվել" });
      return;
    }
    if (quantity > item.variant.stock) {
      res.status(400).json({ error: "Պահեստում բավարար քանակ չկա" });
      return;
    }

    const updated = await prisma.cartItem.update({ where: { id }, data: { quantity } });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց փոխել քանակը" });
  }
});

// 4) Հանել մեկ ապրանք
app.delete("/api/cart/:id", auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "Սխալ համար" });
      return;
    }
    await prisma.cartItem.deleteMany({
      where: { id, cart: { userId: req.user!.userId } },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց հանել" });
  }
});

// 5) Դատարկել ամբողջ զամբյուղը
app.delete("/api/cart", auth, async (req, res) => {
  try {
    await prisma.cartItem.deleteMany({
      where: { cart: { userId: req.user!.userId } },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Չհաջողվեց դատարկել" });
  }
});
// app.post("/api/auth/register", validate(registerSchema), async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     // Ստուգենք՝ արդյոք այս email-ով արդեն կա
//     const existing = await prisma.user.findUnique({ where: { email } });
//     if (existing) {
//       res.status(409).json({ error: "Այս էլ. փոստով օգտատեր արդեն գոյություն ունի" });
//       return;
//     }

//     // Գաղտնաբառը հեշավորում ենք (10 = ուժգնություն)
//     const hashedPassword = await bcrypt.hash(password, 10);

//     const user = await prisma.user.create({
//       data: { name: name ?? null, email, password: hashedPassword },
//       select: { id: true, email: true, name: true, role: true, createdAt: true },
//     });

//     res.status(201).json(user);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Չհաջողվեց գրանցել օգտատիրոջը" });
//   }
// });

// app.post("/api/auth/login", validate(loginSchema), async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const user = await prisma.user.findUnique({ where: { email } });
//     if (!user) {
//       res.status(401).json({ error: "Սխալ էլ. փոստ կամ գաղտնաբառ" });
//       return;
//     }

//     // Համեմատում ենք մուտքագրվածը բազայում պահված հեշի հետ
//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) {
//       res.status(401).json({ error: "Սխալ էլ. փոստ կամ գաղտնաբառ" });
//       return;
//     }

//     // Ստեղծում ենք token-ը (7 օր վավերականության ժամկետով)
//     const token = jwt.sign(
//       { userId: user.id, role: user.role },
//       JWT_SECRET,
//       { expiresIn: "7d" }
//     );

//     res.json({
//       token,
//       user: { id: user.id, email: user.email, name: user.name, role: user.role },
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Չհաջողվեց մուտք գործել" });
//   }
// });

// app.post("/api/cart/add", auth, async (req, res) => {
//     try {
//         const { variantId, quantity = 1 } = req.body;
//         const userId = req.user!.userId;

//         // Ստուգում ենք՝ արդյոք տարբերակը գոյություն ունի
//         const variant = await prisma.productVariant.findUnique({
//             where: { id: Number(variantId) }
//         });

//         if (!variant) {
//             res.status(404).json({ error: "Ապրանքի տարբերակը չի գտնվել" });
//             return;
//         }

//         // Ստուգում ենք քանակը
//         if (!Number.isInteger(quantity) || quantity < 1) {
//             res.status(400).json({ error: "Սխալ քանակ" });
//             return;
//         }

//         // Ստուգում ենք՝ արդյոք օգտատերն արդեն զամբյուղ ունի
//         const cart = await prisma.cart.upsert({
//             where: { userId },
//             update: {},
//             create: { userId }
//         });

//         // Փնտրում ենք՝ արդյոք այս տարբերակն արդեն զամբյուղում կա
//         const existingItem = await prisma.cartItem.findUnique({
//             where: {
//                 cartId_variantId: {
//                     cartId: cart.id,
//                     variantId: variant.id
//                 }
//             }
//         });

//         const newQuantity = (existingItem?.quantity ?? 0) + quantity;

//         // Ստուգում ենք պահեստի քանակը
//         if (newQuantity > variant.stock) {
//             res.status(400).json({ error: "Անբավարար քանակ պահեստում" });
//             return;
//         }

//         // Ավելացնում կամ թարմացնում ենք զամբյուղի ապրանքը
//         const cartItem = await prisma.cartItem.upsert({
//             where: {
//                 cartId_variantId: {
//                     cartId: cart.id,
//                     variantId: variant.id
//                 }
//             },
//             update: {
//                 quantity: { increment: quantity }
//             },
//             create: {
//                 cartId: cart.id,
//                 variantId: variant.id,
//                 quantity
//             }
//         });

//         return res.status(200).json({
//             message: "Ապրանքը հաջողությամբ ավելացվեց զամբյուղում",
//             cartItem
//         });

//     } catch (err) {
//         console.error(err);
//         res.status(500).json({
//             error: "Չհաջողվեց ավելացնել ապրանքը զամբյուղում"
//         });
//     }
// });












const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

