import { Router } from "express";
import bcrypt from "bcryptjs"; // եթե օգտագործում եք bcryptjs, փոխեք այստեղ
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config.js";
import { prisma } from "../prisma.js"; // ուղղեք ճանապարհը
import { validate } from "../middleware/validate.js"; // ուղղեք ճանապարհը
import { registerSchema, loginSchema } from "../schemas/auth.schema.js"; // ուղղեք ճանապարհը

export const authRouter = Router();

// Կեղծ hash՝ timing-ի տարբերությունը վերացնելու համար (հաշվվում է մեկ անգամ)
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 10);

// Login-ի վրա սահմանափակում. 10 փորձ 15 րոպեում մեկ IP-ից
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Չափազանց շատ փորձեր։ Փորձեք մի քանի րոպեից" },
});

// Գրանցման վրա ավելի թեթև սահմանափակում
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Չափազանց շատ փորձեր։ Փորձեք ավելի ուշ" },
});

authRouter.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  async (req, res) => {
    try {
      const { name, email, password } = req.body;

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        res
          .status(409)
          .json({ error: "Այս էլ. փոստով օգտատեր արդեն գոյություն ունի" });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: { name: name ?? null, email, password: hashedPassword },
        select: { id: true, email: true, name: true, role: true, createdAt: true },
      });

      res.status(201).json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Չհաջողվեց գրանցել օգտատիրոջը" });
    }
  }
);

authRouter.post(
  "/login",
  loginLimiter,
  validate(loginSchema),
  async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await prisma.user.findUnique({ where: { email } });

      // bcrypt.compare-ը կատարվում է միշտ, որպեսզի պատասխանի ժամանակը
      // չբացահայտի՝ արդյոք email-ը գրանցված է
      const isMatch = await bcrypt.compare(
        password,
        user ? user.password : DUMMY_HASH
      );

      if (!user || !isMatch) {
        res.status(401).json({ error: "Սխալ էլ. փոստ կամ գաղտնաբառ" });
        return;
      }

      const token = jwt.sign(
        { userId: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN, algorithm: "HS256" }
      );

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Չհաջողվեց մուտք գործել" });
    }
  }
);