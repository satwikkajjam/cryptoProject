import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET;

export function generateToken(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET, {
    expiresIn: "2h",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET);
}
