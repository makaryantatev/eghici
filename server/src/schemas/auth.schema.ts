import { z } from "zod";

// Գրանցվելու կանոնները
export const registerSchema = z.object({
  name: z.string().trim().max(100).nullish(),
  email: z.string().trim().email("Էլ. փոստը սխալ ձևաչափով է"),
  password: z.string().min(6, "Գաղտնաբառը պիտի լինի գոնե 6 նիշ"),
});

// Մուտք գործելու կանոնները
export const loginSchema = z.object({
  email: z.string().trim().email("Էլ. փոստը սխալ ձևաչափով է"),
  password: z.string().min(1, "Գաղտնաբառը պարտադիր է"),
});