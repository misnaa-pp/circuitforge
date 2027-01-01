
import { useEffect, useMemo, useState } from "react";
import { Search, Users, UserCheck, UserX, RefreshCw } from "lucide-react";
import api from "../services/api";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
  try {
    const response = await api.get("/api/admin/users");

    setUsers(Array.isArray(response.data) ? response.data : []);
    setError("");
  } catch (err) {
    setError(
      err.response?.data?.message ||
      err.response?.data?.title ||
      "Failed to load users."
    );
  } finally {
    setLoading(false);
  }
};

const handleRefresh = () => {
  setLoading(true);
  fetchUsers();
};

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) =>
      `${user.fullName} ${user.email}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [users, search]);

  const activeUsers = users.filter((user) => user.isActive).length;
  const inactiveUsers = users.length - activeUsers;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            User Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage registered users and their account information.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 text-white hover:bg-slate-700"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Users"
          value={users.length}
          icon={<Users size={22} />}
        />

        <StatCard
          title="Active Users"
          value={activeUsers}
          icon={<UserCheck size={22} />}
        />

        <StatCard
          title="Inactive Users"
          value={inactiveUsers}
          icon={<UserX size={22} />}
        />
      </div>

      {/* Search */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* User Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">
            Registered Users
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {filteredUsers.length} users found
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading users...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-red-600">
            {error}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase text-xs">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Joined</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {user.fullName}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {user.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium">
                        {user.role}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          user.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="text-teal-600">{icon}</div>
      </div>
      <p className="text-2xl font-bold text-slate-800 mt-3">
        {value}
      </p>
    </div>
  );
}

export default UserManagement;
