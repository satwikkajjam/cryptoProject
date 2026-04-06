import bcrypt from "bcryptjs";

export const users = [
  {
    id: "u1",
    username: "collector1",
    password: bcrypt.hashSync("password123", 10),
    role: "COLLECTOR"
  },
  {
    id: "u2",
    username: "lab1",
    password: bcrypt.hashSync("password123", 10),
    role: "LAB"
  },
  {
    id: "u3",
    username: "manufacturer1",
    password: bcrypt.hashSync("password123", 10),
    role: "MANUFACTURER"
  }
];
