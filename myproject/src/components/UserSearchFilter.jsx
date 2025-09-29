import React, { useState, useEffect, useMemo, useRef } from "react";

export default function UserSearchFilter() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    setLoading(true);

    fetch("https://jsonplaceholder.typicode.com/users")
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        if (mountedRef.current) {
          setUsers(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (mountedRef.current) setError(err.message || "Failed to fetch users");
      })
      .finally(() => {
        if (mountedRef.current) setLoading(false);
      });

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      u.name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  }, [users, query]);

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h2 className="text-xl font-semibold mb-3">User Search & Filter</h2>

      <div className="flex gap-2 mb-4">
        <input
          aria-label="Search users"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, username or email..."
          className="flex-1 border rounded px-3 py-2 focus:outline-none focus:ring"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="px-3 py-2 bg-gray-200 rounded"
            aria-label="Clear search"
          >
            Clear
          </button>
        )}
      </div>

      <div className="mb-3 text-sm text-gray-600">
        {loading
          ? "Loading users..."
          : error
          ? `Error: ${error}`
          : `${filtered.length} result(s)`}
      </div>

      <ul className="space-y-3">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
            ))
          : error
          ? <li className="text-red-600">Failed to load users.</li>
          : filtered.length === 0
          ? <li className="text-gray-600">No users match your search.</li>
          : filtered.map((u) => (
              <li key={u.id} className="p-3 border rounded flex justify-between items-center">
                <div>
                  <div className="font-medium">
                    {u.name}{" "}
                    <span className="text-sm text-gray-500">({u.username})</span>
                  </div>
                  <div className="text-sm text-gray-600">{u.email}</div>
                </div>
                <div className="text-sm text-gray-500">{u.website}</div>
              </li>
            ))}
      </ul>
    </div>
  );
}
