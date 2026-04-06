"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, cubicBezier } from "framer-motion";
import Link from "next/link";
import BackToDashboard from "@/components/BackToDashboard";

type User = {
  _id: string;
  email: string;
  role: string;
  verificationStatus: "PENDING" | "VERIFIED";
  createdAt?: string;
};

const fadeUpSoft = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: cubicBezier(0.22, 1, 0.36, 1) },
  },
};

export default function AdminPage() {
  const router = useRouter();

  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    Promise.all([
      fetch("/api/admin/pending-users", {
        headers: { Authorization: `Bearer ${token}` },
      }),
      fetch("/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ])
      .then(async ([pendingRes, usersRes]) => {
        if (!pendingRes.ok || !usersRes.ok)
          throw new Error("Failed to load admin data");

        const pending = await pendingRes.json();
        const users = await usersRes.json();

        setPendingUsers(pending);
        setAllUsers(users);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [router]);

  const verifyUser = async (userId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setVerifyingId(userId);

    try {
      const res = await fetch("/api/admin/verify-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      if (!res.ok) throw new Error("Verification failed");

      setPendingUsers((prev) => prev.filter((u) => u._id !== userId));
      setAllUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, verificationStatus: "VERIFIED" } : u,
        ),
      );
    } catch (err: any) {
      alert(err.message);
    } finally {
      setVerifyingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#0F172A] overflow-hidden">
      {/* Brand */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 flex items-baseline">
        <Link href="/">
          <span className="font-serif italic text-2xl text-[#1F7A63]">
            ProofLeaf
          </span>
        </Link>
        <span className="ml-1 h-1 w-1 rounded-full bg-[#A7D7C5]" />
      </div>

      {/* Soft background */}
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.25 }}
        transition={{ duration: 2 }}
        className="absolute -top-24 left-10 w-72 h-72 rounded-full bg-[#A7D7C5] blur-3xl"
      />
      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.2 }}
        transition={{ duration: 2.5 }}
        className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-[#1F7A63] blur-[120px]"
      />

      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-40 pb-32">
        <div className="mb-8">
          <BackToDashboard />
        </div>

        <motion.h1
          variants={fadeUpSoft}
          initial="hidden"
          animate="visible"
          className="text-3xl md:text-4xl font-medium mb-16"
        >
          Admin <span className="font-serif italic text-[#1F7A63]">Panel</span>
        </motion.h1>

        {loading && (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-white/70 border border-[#A7D7C5]/40 animate-pulse"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="mb-8 rounded-xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Pending Users */}
        <motion.section
          variants={fadeUpSoft}
          initial="hidden"
          animate="visible"
          className="mb-20"
        >
          <h2 className="text-xl font-medium mb-6">
            Pending{" "}
            <span className="italic font-serif text-[#1F7A63]">
              Verification
            </span>
          </h2>

          {pendingUsers.length === 0 ? (
            <p className="text-[#475569] text-sm">
              No users awaiting verification.
            </p>
          ) : (
            <div className="space-y-4">
              {pendingUsers.map((user) => (
                <div
                  key={user._id}
                  className="rounded-2xl bg-white/80 backdrop-blur-sm border border-[#A7D7C5]/50 p-6 flex justify-between items-center"
                >
                  <div>
                    <p className="font-medium">{user.email}</p>
                    <p className="text-sm text-[#475569]">Role: {user.role}</p>
                  </div>

                  <motion.button
                    whileHover={{
                      y: -2,
                      boxShadow: "0px 8px 30px rgba(31, 122, 99, 0.25)",
                    }}
                    whileTap={{ scale: 0.97 }}
                    disabled={verifyingId === user._id}
                    onClick={() => verifyUser(user._id)}
                    className="px-6 py-2.5 rounded-full bg-[#1F7A63] text-white text-sm disabled:opacity-50"
                  >
                    {verifyingId === user._id ? "Verifying…" : "Verify"}
                  </motion.button>
                </div>
              ))}
            </div>
          )}
        </motion.section>

        {/* All Users */}
        <motion.section
          variants={fadeUpSoft}
          initial="hidden"
          animate="visible"
        >
          <h2 className="text-xl font-medium mb-6">
            User{" "}
            <span className="italic font-serif text-[#1F7A63]">Registry</span>
          </h2>

          <div className="rounded-2xl border border-[#A7D7C5]/40 overflow-hidden bg-white/70">
            <table className="w-full text-sm">
              <thead className="bg-[#F7F9F8] text-left">
                <tr>
                  <th className="px-6 py-4 font-medium">Email</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((u) => (
                  <tr key={u._id} className="border-t border-[#A7D7C5]/30">
                    <td className="px-6 py-4">{u.email}</td>
                    <td className="px-6 py-4 capitalize">{u.role}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          u.verificationStatus === "VERIFIED"
                            ? "bg-[#A7D7C5]/40 text-[#1F7A63]"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {u.verificationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>
      </section>
    </main>
  );
}
