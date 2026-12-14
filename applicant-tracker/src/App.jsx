import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Trash2,
  BriefcaseBusiness,
  Wallet,
  CalendarCheck,
  UserCheck,
  X,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/applicants";

const statuses = ["new", "interview", "hired", "rejected"];

const statusStyles = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  interview: "bg-purple-50 text-purple-700 border-purple-200",
  hired: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const initialForm = {
  name: "",
  position: "",
  expectedSalary: "",
  status: "new",
};

function App() {
  const [applicants, setApplicants] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch applicants from backend
  const fetchApplicants = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/get`);

      if (!response.ok) {
        throw new Error("Failed to fetch applicants");
      }

      const data = await response.json();
      setApplicants(Array.isArray(data) ? data : data.applicants || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Add applicant
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          expectedSalary: Number(form.expectedSalary),
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to add applicant");
      }

      const newApplicant = await response.json();

      setApplicants((prev) => [
        newApplicant.applicant || newApplicant,
        ...prev,
      ]);

      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Update applicant status
  const handleStatusChange = async (id, status) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Unable to update status");
      }

      setApplicants((prev) =>
        prev.map((applicant) =>
          (applicant._id || applicant.id) === id
            ? { ...applicant, status }
            : applicant,
        ),
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete applicant
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this applicant?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete applicant");
      }

      setApplicants((prev) =>
        prev.filter((applicant) => (applicant._id || applicant.id) !== id),
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Search and filter
  const filteredApplicants = useMemo(() => {
    return applicants.filter((applicant) => {
      const matchesStatus = filter === "all" || applicant.status === filter;

      const matchesSearch =
        applicant.name.toLowerCase().includes(search.toLowerCase()) ||
        applicant.position.toLowerCase().includes(search.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [applicants, filter, search]);

  const countByStatus = (status) =>
    applicants.filter((a) => a.status === status).length;

  const stats = [
    {
      title: "Total Applicants",
      count: applicants.length,
      icon: Users,
      color: "text-blue-600 bg-blue-50",
    },
    {
      title: "Interviews",
      count: countByStatus("interview"),
      icon: CalendarCheck,
      color: "text-purple-600 bg-purple-50",
    },
    {
      title: "Hired",
      count: countByStatus("hired"),
      icon: UserCheck,
      color: "text-green-600 bg-green-50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white">
              <BriefcaseBusiness size={23} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Applicant Tracker
              </h1>
              <p className="text-xs text-slate-500">
                Recruitment Management Dashboard
              </p>
            </div>
          </div>

          <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
            HR Dashboard
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-7 px-5 py-8">
        {/* Welcome */}
        <section>
          <h2 className="text-2xl font-bold">Dashboard Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage your applicants and track their recruitment progress.
          </p>
        </section>

        {/* Error */}
        {error && (
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
            <button onClick={() => setError("")}>
              <X size={18} />
            </button>
          </div>
        )}

        {/* Stats */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map(({ title, count, icon: Icon, color }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{title}</p>
                  <h3 className="mt-2 text-3xl font-bold">{count}</h3>
                </div>
                <div className={`rounded-xl p-3 ${color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Add Applicant */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <UserPlus size={21} />
            </div>
            <div>
              <h3 className="font-bold">Add New Applicant</h3>
              <p className="text-xs text-slate-500">
                Enter candidate information below.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Full Name
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. John Smith"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Position
                </label>
                <input
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  placeholder="e.g. MERN Developer"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Expected Salary
                </label>
                <input
                  type="number"
                  min="0"
                  name="expectedSalary"
                  value={form.expectedSalary}
                  onChange={handleChange}
                  placeholder="e.g. 80000"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Initial Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus size={17} />
              {saving ? "Adding..." : "Add Applicant"}
            </button>
          </form>
        </section>

        {/* Applicants Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-6 md:flex-row md:items-center">
            <div>
              <h3 className="font-bold">All Applicants</h3>
              <p className="mt-1 text-xs text-slate-500">
                View and manage your candidates.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Search */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search applicants..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-52"
                />
              </div>

              {/* Filter */}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Applicant</th>
                  <th className="px-6 py-4 font-semibold">Position</th>
                  <th className="px-6 py-4 font-semibold">Expected Salary</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-center font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="py-12 text-center text-slate-500"
                    >
                      Loading applicants...
                    </td>
                  </tr>
                ) : filteredApplicants.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center">
                      <Users
                        className="mx-auto mb-2 text-slate-300"
                        size={32}
                      />
                      <p className="font-medium text-slate-600">
                        No applicants found
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Add an applicant or change your filters.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredApplicants.map((applicant) => {
                    const id = applicant._id || applicant.id;

                    return (
                      <tr key={id} className="transition hover:bg-slate-50/70">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-600">
                              {applicant.name?.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold">
                              {applicant.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {applicant.position}
                        </td>

                        <td className="px-6 py-4 text-sm font-medium">
                          Rs.{" "}
                          {Number(applicant.expectedSalary).toLocaleString(
                            "en-PK",
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <select
                            value={applicant.status}
                            onChange={(e) =>
                              handleStatusChange(id, e.target.value)
                            }
                            className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize outline-none ${statusStyles[applicant.status] || ""}`}
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => handleDelete(id)}
                            title="Delete applicant"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-6 py-4 text-xs text-slate-500">
            Showing {filteredApplicants.length} of {applicants.length}{" "}
            applicants
          </div>
        </section>
      </main>

      <footer className="py-6 text-center text-xs text-slate-400">
        Applicant Tracker © 2026 | Recruitment Management System
      </footer>
    </div>
  );
}

export default App;
