import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";

// Վերաօգտագործվող «պահակ»՝ ստուգում է req.body-ն ցանկացած schema-ով
export function validate(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    // Եթե տվյալը չի անցնում կանոնները՝
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),   // ո՞ր դաշտում է սխալը
        message: issue.message,         // ի՞նչ է սխալը
      }));

      res.status(400).json({
        error: "Տվյալները սխալ են",
        details: errors,
      });
      return; // բազային ձեռք չենք տալիս
    }

    // Եթե ամեն ինչ կարգին է՝ մաքրված տվյալը դնում ենք req.body-ում
    req.body = result.data;
    next(); // անցնում ենք route-ին
  };
}