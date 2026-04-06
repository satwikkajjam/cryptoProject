import { verifyToken } from "./auth";

export function authorize(req, allowedRoles) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) throw new Error("No token");

  const token = authHeader.split(" ")[1];
  const decoded = verifyToken(token);

  if (!allowedRoles.includes(decoded.role)) {
    throw new Error("Forbidden");
  }

  return decoded;
}
