import { z } from "zod";

// Մեկ variant-ի (գույն/չափ/քանակ) կանոնները
const variantSchema = z.object({
  color: z.string().trim().nullish(),   // ոչ պարտադիր
  size: z.string().trim().nullish(),     // ոչ պարտադիր
  stock: z.coerce
    .number()
    .int("Քանակը պիտի ամբողջ թիվ լինի")
    .min(0, "Քանակը չի կարող բացասական լինի"),
});

// Ապրանք ստեղծելու/խմբագրելու կանոնները
export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Անունը պարտադիր է")
    .max(200, "Անունը չափազանց երկար է"),

  description: z.string().trim().max(5000).nullish(),

  price: z.coerce
    .number()
    .positive("Գինը պիտի 0-ից մեծ լինի"),

  imageUrl: z.string().trim().nullish(),

  categoryName: z.string().trim().nullish(),

  discountPercent: z.coerce
    .number()
    .min(0, "Զեղչը չի կարող բացասական լինի")
    .max(100, "Զեղչը չի կարող 100%-ից մեծ լինի")
    .optional(),

  showDiscount: z.boolean().optional(),
  showColor: z.boolean().optional(),
  showSize: z.boolean().optional(),

  variants: z.array(variantSchema).optional(),

  images: z.array(z.string().trim().min(1, "Նկարի հասցեն դատարկ է")).optional(),
});