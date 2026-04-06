import { NextResponse } from "next/server";
import { OAuth2Client } from "google-auth-library";
import { generateToken } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export async function POST(req) {
  try {
    const { credential } = await req.json();
    console.log("BACKEND GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload.email;
    const name = payload.name;
    const picture = payload.picture;

    await connectDB();

    let user = await User.findOne({ email });

    // First-time Google login → create user
    if (!user) {
      user = await User.create({
        email,
        name,
        image: picture,
        role: "CUSTOMER", // default role
        authProvider: "GOOGLE",
        verified: true,
      });
    }

    const token = generateToken(user);

    return NextResponse.json({
      token,
      role: user.role,
    });
  } catch (err) {
    console.error("Google auth error name:", err?.name);
    console.error("Google auth error message:", err?.message);
    console.error("Google auth error:", err);
    return NextResponse.json(
      { message: "Google authentication failed" },
      { status: 401 },
    );
  }
}
