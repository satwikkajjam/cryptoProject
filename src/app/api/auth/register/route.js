import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { email, password, role } = await req.json();

    if (!email || !password || !role) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const allowedRoles = ["CUSTOMER", "COLLECTOR", "LAB", "MANUFACTURER"];
    if (!allowedRoles.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    if (String(password).length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    await connectDB();

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      const providerHint =
        exists.authProvider === "GOOGLE"
          ? "Use Continue with Google for this email."
          : "Try signing in instead.";

      return NextResponse.json(
        { error: `Email already registered. ${providerHint}` },
        { status: 409 },
      );
    }

    const user = await User.create({
      email: normalizedEmail,
      passwordHash: bcrypt.hashSync(password, 10),
      authProvider: "EMAIL",
      role,
      verificationStatus: role === "CUSTOMER" ? "VERIFIED" : "PENDING",
    });

    return NextResponse.json({
      message: "Registered successfully",
      verificationStatus: user.verificationStatus,
    });
  } catch (err) {
    console.error("Register API error:", err);
    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 },
    );
  }
}
