const secret = process.env.JWT_SECRET;
 
if (!secret || secret.length < 32) {
  throw new Error(
    "JWT_SECRET environment variable is required and must be at least 32 characters"
  );
}
 
export const JWT_SECRET: string = secret;
export const JWT_EXPIRES_IN = "7d";
 