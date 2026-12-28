import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";
import { prisma } from "../prisma.js"; 
 
declare global {
  namespace Express {
    interface Request {
      user?: { userId: number; role: string };
    }
  }
}
 
// 1) Ստուգում է՝ token կա՞ և վավե՞ր է
export function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization; // "Bearer eyJhbGci..."
 
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Մուտքը արգելված է. token չկա" });
    return;
  }
 
  const token = header.slice(7);
 
  try {
    // algorithms-ը սահմանափակում է թույլատրելի ալգորիթմը
    const payload = jwt.verify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    }) as { userId: number; role: string };
 
    req.user = { userId: payload.userId, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: "Անվավեր կամ ժամկետանց token" });
  }
}
 
// 2) Ստուգում է՝ օգտատերը ADMIN է՞։ Դերը վերցվում է բազայից,
// ոչ թե token-ից, որպեսզի դերի փոփոխությունը/ջնջումը անմիջապես գործի։
export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.user) {
    res.status(401).json({ error: "Մուտքը արգելված է" });
    return;
  }
 
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { role: true },
    });
 
    if (!user || user.role !== "ADMIN") {
      res.status(403).json({ error: "Այս գործողությունը միայն ադմինի համար է" });
      return;
    }
    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Սերվերի սխալ" });
  }
}