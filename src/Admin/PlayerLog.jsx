import React, { useEffect, useMemo, useState } from "react";

export default function PlayerLog({ API_URL }) {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/api/auth/login-history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load login history");
      }

      setLogs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) =>
      (log.playerName || "").toLowerCase().includes(search.toLowerCase()),
    );
  }, [logs, search]);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      timeZone: "Europe/Istanbul",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-GB", {
      timeZone: "Europe/Istanbul",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-black">
            Player Login History
          </h2>
          <p className="text-sm text-black-400 mt-1">
            Monitor when players access their accounts.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="rounded-xl border border-gray-700 bg-gradient-to-r from-blue-400 to-blue-300 p-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-black">Total login records</p>
            <p className="mt-1 text-2xl font-bold text-black">{logs.length}</p>
          </div>

          <div>
            <p className="text-sm text-black">Matching records</p>
            <p className="mt-1 text-2xl font-bold text-black">
              {filteredLogs.length}
            </p>
          </div>
        </div>
      </div>

      <input
        type="text"
        placeholder="Search player name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full rounded-lg border border-gray-700 bg-gray-900 px-4 py-3 text-white outline-none focus:border-blue-500"
      />

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-gray-400">
          Loading login history...
        </p>
      ) : !error && filteredLogs.length === 0 ? (
        <div className="rounded-xl border border-gray-700 bg-gray-900 p-8 text-center">
          <p className="font-semibold text-white">No login records found.</p>
          <p className="mt-2 text-sm text-gray-400">
            Successful player logins will appear here.
          </p>
        </div>
      ) : !error ? (
        <div className="overflow-x-auto rounded-xl border border-gray-700">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-gray-800 text-gray-300">
              <tr>
                <th className="px-5 py-4">#</th>
                <th className="px-5 py-4">Player Name</th>
                <th className="px-5 py-4">Login Date</th>
                <th className="px-5 py-4">Login Time</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-800 bg-gray-900">
              {filteredLogs.map((log, index) => (
                <tr key={log._id || index} className="text-gray-300">
                  <td className="px-5 py-4">{index + 1}</td>

                  <td className="px-5 py-4 font-semibold text-white">
                    {log.playerName}
                  </td>

                  <td className="px-5 py-4">{formatDate(log.loginAt)}</td>

                  <td className="px-5 py-4">{formatTime(log.loginAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <p className="text-xs text-black">
        Times are displayed in Türkiye time (Europe/Istanbul). The latest 500
        records are retrieved.
      </p>
    </div>
  );
}
