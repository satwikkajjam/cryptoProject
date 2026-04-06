"use client";

import { motion, cubicBezier } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { jwtDecode } from "jwt-decode";

type TokenPayload = {
  id: string;
  role: string;
  name?: string;
  image?: string;
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: cubicBezier(0.22, 1, 0.36, 1) },
  },
};

const stagger = {
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

// Stat Card Component
const StatCard = ({ icon, label, value, trend = undefined }) => (
  <motion.div
    variants={fadeUp}
    whileHover={{ y: -4 }}
    className="p-6 rounded-2xl bg-white border border-[#A7D7C5]/40 shadow-md hover:shadow-lg hover:border-[#1F7A63]/40 transition-all duration-300"
  >
    <div className="flex items-start justify-between mb-4">
      <div className="w-12 h-12 rounded-xl bg-[#1F7A63]/10 flex items-center justify-center">
        {icon}
      </div>
      {trend && (
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full ${
            trend > 0
              ? "bg-[#A7D7C5]/30 text-[#1F7A63]"
              : "bg-red-100 text-red-700"
          }`}
        >
          {trend > 0 ? "+" : ""}
          {trend}%
        </span>
      )}
    </div>
    <p className="text-sm text-[#64748b] mb-1">{label}</p>
    <p className="text-3xl font-semibold text-[#0F172A]">{value}</p>
  </motion.div>
);

// Batch Card Component - Updated to link to /timeline
const BatchCard = ({ batch }) => (
  <Link href={`/trace/${batch.batchId}`}>
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -2, boxShadow: "0 10px 40px rgba(31, 122, 99, 0.15)" }}
      className="p-6 rounded-2xl bg-white border border-[#A7D7C5]/40 hover:border-[#1F7A63]/60 transition-all duration-300 cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-medium text-[#0F172A] mb-1 group-hover:text-[#1F7A63] transition-colors">
            {batch.collectionData?.batchDetails?.claimedSpecies ||
              "Unknown Species"}
          </h3>
          <p className="text-sm text-[#64748b] font-mono">{batch.batchId}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            batch.status === "VERIFIED"
              ? "bg-[#A7D7C5]/30 text-[#1F7A63] border border-[#1F7A63]/20"
              : batch.status === "COLLECTED"
                ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                : "bg-red-100 text-red-700 border border-red-200"
          }`}
        >
          {batch.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm mb-4">
        <div className="flex items-center gap-2 text-[#64748b]">
          <svg
            className="w-4 h-4 text-[#1F7A63]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
          </svg>
          {batch.location?.lat?.toFixed(2)}, {batch.location?.lng?.toFixed(2)}
        </div>
        <div className="flex items-center gap-2 text-[#64748b]">
          <svg
            className="w-4 h-4 text-[#1F7A63]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {new Date(batch.createdAt).toLocaleDateString()}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-[#A7D7C5]/30">
        <span className="text-sm text-[#64748b]">
          {batch.collectionData?.batchDetails?.quantityKg} kg
        </span>
        <span className="text-[#1F7A63] text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
          View Timeline
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </span>
      </div>
    </motion.div>
  </Link>
);

export default function DashboardPage() {
  const router = useRouter();
  // const [userRole, setUserRole] = useState("CUSTOMER");
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [batches, setBatches] = useState([]);

  const stats = {
    total: batches.length,
    verified: batches.filter((b) => b.status === "VERIFIED").length,
    pending: batches.filter((b) => b.status === "COLLECTED").length,
    processing: batches.filter(
      (b) => b.status === "PACKAGED" || b.status === "IPFS_UPLOADED",
    ).length,
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const decoded = jwtDecode<TokenPayload>(token);
      setUserName(decoded.name ?? null);
      setUserImage(decoded.image ?? null);
      setUserRole(decoded.role);
    } catch {
      console.error("Invalid token");
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    const fetchBatches = async () => {
      try {
        setDataLoading(true);

        // Check if batches are already cached in localStorage
        const cachedBatches = localStorage.getItem("batchesCache");
        if (cachedBatches) {
          setBatches(JSON.parse(cachedBatches));
          setDataLoading(false);
          return;
        }

        const token = localStorage.getItem("token");

        const res = await fetch("/api/batches", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error("Failed to fetch batches");
        }

        const data = await res.json();
        setBatches(data);

        // Store batches in localStorage for the session
        localStorage.setItem("batchesCache", JSON.stringify(data));
      } catch (e) {
        console.error("Batch fetch failed:", e);
        setBatches([]);
      } finally {
        setDataLoading(false);
      }
    };

    fetchBatches();
  }, [authLoading]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token) {
      router.push("/login");
      return;
    }

    setUserRole(role || "CUSTOMER");
    setAuthLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("batchesCache");
    router.push("/");
  };

  const getRoleConfig = (role) => {
    const configs = {
      CUSTOMER: {
        title: "Customer Dashboard",
        icon: (
          <div className="flex items-center gap-3">
            {userImage ? (
              <Image
                src={userImage}
                alt={userName ?? "User"}
                className="w-10 h-10 rounded-full object-cover border border-[#A7D7C5]/40"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#A7D7C5]/30 flex items-center justify-center text-lg">
                👤
              </div>
            )}
          </div>
        ),
      },
      COLLECTOR: { title: "Collector Dashboard", icon: "🌿" },
      LAB: { title: "Laboratory Dashboard", icon: "🔬" },
      MANUFACTURER: { title: "Manufacturer Dashboard", icon: "🏭" },
      ADMIN: { title: "Admin Dashboard", icon: "⚙️" },
    };
    return configs[role] || configs.CUSTOMER;
  };

  const roleConfig = getRoleConfig(userRole);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F7F9F8] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-[#A7D7C5] border-t-[#1F7A63] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#475569]">Loading dashboard...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#0F172A] relative">
      {/* Subtle background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.03, 0.05, 0.03] }}
          transition={{ duration: 20, repeat: Infinity }}
          className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 rounded-full bg-[#A7D7C5] blur-[100px]"
        />
        <motion.div
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.02, 0.04, 0.02] }}
          transition={{ duration: 25, repeat: Infinity }}
          className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 rounded-full bg-[#1F7A63] blur-[120px]"
        />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-[#A7D7C5]/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Left Placeholder (Ensures Center stays Center) */}
            <div className="flex-1 hidden md:block" />

            {/* Center: Logo */}
            <div className="flex-1 flex justify-center">
              <Link href="/" className="flex items-baseline group">
                <span className="font-serif italic text-xl md:text-2xl text-[#1F7A63] group-hover:text-[#175c4d] transition-colors">
                  ProofLeaf
                </span>
                <span className="ml-1 h-1.5 w-1.5 rounded-full bg-[#A7D7C5]" />
              </Link>
            </div>

            {/* Right: Role and Logout */}
            <div className="flex-1 flex items-center justify-end gap-4">
              <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-xl bg-[#F7F9F8] border border-[#A7D7C5]/30">
                <span className="text-2xl">{roleConfig.icon}</span>
                <div className="text-left">
                  <p className="text-xs text-[#64748b]">Logged in as</p>
                  <p className="text-sm font-medium text-[#1F7A63]">
                    {userName || "Customer"}
                  </p>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Role: {userRole}
                  </p>
                </div>
              </div>

              <motion.button
                onClick={handleLogout}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="px-4 py-2 rounded-xl border border-[#A7D7C5]/40 text-[#475569] text-sm
                           hover:bg-[#F7F9F8] hover:border-[#1F7A63]/40 transition-all duration-200 flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                <span className="hidden sm:inline">Logout</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12 relative">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          {/* Page Header */}
          <motion.div variants={fadeUp} className="mb-12">
            <h1 className="text-3xl md:text-4xl font-medium mb-2">
              {roleConfig.title}
            </h1>
            <p className="text-[#64748b]">
              {userRole === "COLLECTOR" &&
                "Manage your herbal batches and track their journey"}
              {userRole === "LAB" &&
                "Verify and certify herbal batches for quality"}
              {userRole === "MANUFACTURER" &&
                "Process and package verified herbal batches"}
              {userRole === "CUSTOMER" &&
                "Track and verify herbal product authenticity"}
              {userRole === "ADMIN" && "Oversee the entire supply chain"}
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              {userRole === "COLLECTOR" && (
                <Link
                  href="/collector"
                  className="px-6 py-3 rounded-xl bg-[#1F7A63] text-white text-sm hover:bg-[#175c4d] transition"
                >
                  + Collect New Batch
                </Link>
              )}

              {userRole === "LAB" && (
                <Link
                  href="/verify"
                  className="px-6 py-3 rounded-xl bg-[#1F7A63] text-white text-sm hover:bg-[#175c4d] transition"
                >
                  Verify Batches
                </Link>
              )}

              {userRole === "MANUFACTURER" && (
                <Link
                  href="/manufacturer"
                  className="px-6 py-3 rounded-xl bg-[#1F7A63] text-white text-sm hover:bg-[#175c4d] transition"
                >
                  Package & Anchor
                </Link>
              )}

              {userRole === "ADMIN" && (
                <Link
                  href="/admin"
                  className="px-6 py-3 rounded-xl bg-[#1F7A63] text-white text-sm hover:bg-[#175c4d] transition"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          >
            <StatCard
              icon={
                <svg
                  className="w-6 h-6 text-[#1F7A63]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              }
              label="Total Batches"
              value={stats.total}
              trend={12}
            />
            <StatCard
              icon={
                <svg
                  className="w-6 h-6 text-[#1F7A63]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
              label="Verified"
              value={stats.verified}
              trend={8}
            />
            <StatCard
              icon={
                <svg
                  className="w-6 h-6 text-[#1F7A63]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
              label="Pending"
              value={stats.pending}
            />
            <StatCard
              icon={
                <svg
                  className="w-6 h-6 text-[#1F7A63]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              }
              label="This Month"
              value={stats.total}
              trend={15}
            />
          </motion.div>

          {/* Batches List */}
          <motion.div variants={fadeUp}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-medium">
                {userRole === "COLLECTOR" ? "My Batches" : "Recent Batches"}
              </h2>
              <select
                className="px-4 py-2 rounded-xl border border-[#A7D7C5]/40 bg-white text-sm text-[#475569]
                               focus:outline-none focus:ring-2 focus:ring-[#1F7A63]/30 focus:border-[#1F7A63]"
              >
                <option>All Status</option>
                <option>Verified</option>
                <option>Pending</option>
                <option>Processing</option>
              </select>
            </div>

            <motion.div
              variants={stagger}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {batches.map((batch) => (
                <BatchCard key={batch.batchId} batch={batch} />
              ))}
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
