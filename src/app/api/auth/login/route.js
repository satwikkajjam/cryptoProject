import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { generateToken } from "@/lib/auth";

export async function POST(req) {
  const { email, password } = await req.json();

  await connectDB();

  const user = await User.findOne({
    email,
    authProvider: "EMAIL",
  });

  if (!user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const ok = bcrypt.compareSync(password, user.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  if (user.verificationStatus !== "VERIFIED") {
    return NextResponse.json(
      { error: "Account pending verification" },
      { status: 403 }
    );
  }

  const token = generateToken(user);

  return NextResponse.json({
    token,
    role: user.role,
  });
}
