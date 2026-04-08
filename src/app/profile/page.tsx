"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaUser, FaChartLine, FaTrophy, FaStar, FaCalendarCheck } from "react-icons/fa6";
import LogoutButton from "../components/LogoutButton";
export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return router.push("/login");

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => data?.data?.user && setProfile(data.data.user))
      .catch(() => router.push("/login"));
  }, []);

  if (!profile)
    return (
      <div className="flex justify-center items-center h-screen text-white text-lg">
        Loading...
      </div>
    );

  return (
    <div className="min-h-screen bg-[#0B173A] text-white">

      
      {/* ------------------ PAGE LAYOUT ------------------ */}
      <div className="flex">

        {/* ---------- Sidebar ---------- */}
        <aside className="w-60 bg-[#3a5ba0] border- border-white/10 p-5 space-y-4 min-h-screen text-white-600 hover:text-white px-3 py-2 text-sm font-medium">
          <SidebarItem title="Overview" tab="overview" activeTab={activeTab} setActiveTab={setActiveTab} icon={<FaUser />} />
          <SidebarItem title="Analytics" tab="analytics" activeTab={activeTab} setActiveTab={setActiveTab} icon={<FaChartLine />} />
          <SidebarItem title="Achievements" tab="achievements" activeTab={activeTab} setActiveTab={setActiveTab} icon={<FaTrophy />} />
          <SidebarItem title="Credits" tab="credits" activeTab={activeTab} setActiveTab={setActiveTab} icon={<FaStar />} />
          <SidebarItem title="Events Summary" tab="events" activeTab={activeTab} setActiveTab={setActiveTab} icon={<FaCalendarCheck />} />
        </aside>

        {/* ---------- Content Area ---------- */}
        <main className="flex-1 p-10 ">
          
          {activeTab === "overview" && <Overview profile={profile} router={router} />}
          {activeTab === "analytics" && <AnalyticsView profile={profile} />}
          {activeTab === "achievements" && <Placeholder text="🏆 Achievements feature coming soon!" />}
          {activeTab === "credits" && <Placeholder text="💳 Credits & badges system coming soon!" />}
          {activeTab === "events" && <Placeholder text="📅 Event performance summary coming soon!" />}

        </main>
      </div>
    </div>
  );
}

function SidebarItem({ title, tab, activeTab, setActiveTab, icon }: any) {
  const active = activeTab === tab;
  return (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-3 w-full p-3 rounded-lg transition font-medium
      ${active ? "bg-blue-600" : "hover:bg-white/10"}`}
    >
      {icon} {title}
    </button>
  );
}


/* ------------------ TAB COMPONENTS ------------------ */

function Overview({ profile, router }: any) {
  return (
    <div className="max-w-3xl mx-auto bg-white p-10 rounded-xl border border-black/10">

      <div className="flex justify-center mb-6">
        <div className="w-28 h-28 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-4xl font-bold shadow-md">
          {profile.name[0].toUpperCase()}
        </div>
      </div>

      <h1 className="text-[#253B5B] hover:text-[#3A5BA0] text-center text-3xl font-bold ">{profile.name}</h1>
      <p className="text-center text-[#253B5B] hover:text-[#3A5BA0]  mb-6">{profile.email}</p>

      <div className="text-[#253B5B] hover:text-[#3A5BA0] space-y-4 mb-8">
        <InfoRow label="Username" value={profile.username} />
        <InfoRow label="City" value={profile.city} />
        <InfoRow label="Role" value={profile.userType} />
      </div>

      <div className="flex flex-col gap-3">
        <Btn text="Edit Profile" color="blue" onClick={() => router.push("/profile/edit")} />
        <Btn text="Change Password" color="purple" onClick={() => router.push("/change-password")} />
        <Btn text="Delete Account" color="red" onClick={() => router.push("/delete-account")} />
      </div>
    </div>
  );
}

function AnalyticsView({ profile }: any) {
  return (
    <div className="grid md:grid-cols-3 gap-6">
      <StatCard label="Events Joined" value={profile.eventsCount || 0} />
      <StatCard label="Credits Earned" value={profile.credits || 0} />
      <StatCard label="Achievements" value={profile.wins || 0} />
    </div>
  );
}

function StatCard({ label, value }: any) {
  return (
    <div className="bg-white/10 p-6 rounded-xl border border-white/10 text-center">
      <h3 className="text-gray-300">{label}</h3>
      <p className="text-4xl font-bold mt-2">{value}</p>
    </div>
  );
}

function InfoRow({ label, value }: any) {
  return (
    <div className="bg-white/5 p-4 rounded-lg border border-white/10">
      <p className="text-gray-400 text-sm">{label}</p>
      <p className="font-semibold">{value || "Not set"}</p>
    </div>
  );
}

function Btn({ text, color, onClick }: any) {
  const colors:any = {
    blue: "bg-blue-600 hover:bg-blue-700",
    purple: "bg-purple-600 hover:bg-purple-700",
    red: "bg-red-500 hover:bg-red-600",
    dark: "bg-gray-700 hover:bg-gray-800",
  };
  return (
    <button
      onClick={onClick}
      className={`${colors[color]} px-5 py-2 rounded-lg font-semibold`}
    >
      {text}
    </button>
  );
}

function Placeholder({ text }: any) {
  return <p className="text-gray-300 text-lg">{text}</p>;
}
