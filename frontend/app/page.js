"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

function StatCard({ label, value }) {
  return (
    <div className="stat-box">
      <div className="muted">{label}</div>
      <h2>{value}</h2>
    </div>
  );
}

export default function HomePage() {
  const [mode, setMode] = useState("login");
  const [auth, setAuth] = useState({ name: "", email: "", password: "" });
  const [user, setUser] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    difficulty: "3",
    weeklyHours: "6",
  });
  const [assignmentForm, setAssignmentForm] = useState({
    title: "",
    subjectId: "",
    dueDate: "",
    estimatedHours: "3",
    difficulty: "3",
  });
  const [examForm, setExamForm] = useState({
    title: "",
    subjectId: "",
    examDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const clearSession = () => {
    window.localStorage.removeItem("smartstudy_token");
    window.localStorage.removeItem("smartstudy_user");
    setUser(null);
    setSubjects([]);
    setAssignments([]);
    setExams([]);
    setSchedule([]);
  };

  const loadData = async (token) => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [subjectsRes, assignmentsRes, examsRes, scheduleRes] =
        await Promise.all([
          fetch(`${API_URL}/api/subjects`, { headers }),
          fetch(`${API_URL}/api/assignments`, { headers }),
          fetch(`${API_URL}/api/exams`, { headers }),
          fetch(`${API_URL}/api/schedules`, { headers }),
        ]);

      if (
        [subjectsRes, assignmentsRes, examsRes, scheduleRes].some(
          (response) => response.status === 401,
        )
      ) {
        clearSession();
        setMessage("Session expired. Please log in again.");
        return;
      }

      if (subjectsRes.ok) setSubjects(await subjectsRes.json());
      if (assignmentsRes.ok) setAssignments(await assignmentsRes.json());
      if (examsRes.ok) setExams(await examsRes.json());
      if (scheduleRes.ok) {
        const data = await scheduleRes.json();
        setSchedule(data.schedules || []);
      }
    } catch (error) {
      setMessage(
        "Cannot reach the backend. Make sure it is running (cd backend-java && mvn spring-boot:run).",
      );
    }
  };

  useEffect(() => {
    const savedToken = window.localStorage.getItem("smartstudy_token");
    const savedUser = window.localStorage.getItem("smartstudy_user");
    if (savedToken && savedUser) {
      setUser(JSON.parse(savedUser));
      loadData(savedToken);
    }
  }, []);

  const handleAuth = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(auth),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Authentication failed");
      const user = data.user || {
        id: data.id,
        name: data.name,
        email: data.email,
      };
      window.localStorage.setItem("smartstudy_token", data.token);
      window.localStorage.setItem("smartstudy_user", JSON.stringify(user));
      setUser(user);
      await loadData(data.token);
      setMessage(
        mode === "login" ? "Welcome back!" : "Account created successfully.",
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectCreate = async (event) => {
    event.preventDefault();
    const token = window.localStorage.getItem("smartstudy_token");
    try {
      const response = await fetch(`${API_URL}/api/subjects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...subjectForm,
          difficulty: Number(subjectForm.difficulty),
          weeklyHours: Number(subjectForm.weeklyHours),
        }),
      });
      if (response.status === 401) {
        clearSession();
        setMessage("Session expired. Please log in again.");
        return;
      }
      const data = await response.json();
      if (response.ok) {
        setSubjects((prev) => [data.subject, ...prev]);
        setSubjectForm({ name: "", difficulty: "3", weeklyHours: "6" });
        setMessage("Subject saved.");
      } else {
        setMessage(data.error || "Unable to save subject.");
      }
    } catch (error) {
      setMessage(
        "Cannot reach the backend. Make sure it is running (cd backend-java && mvn spring-boot:run).",
      );
    }
  };

  const handleAssignmentCreate = async (event) => {
    event.preventDefault();
    const token = window.localStorage.getItem("smartstudy_token");
    try {
      const response = await fetch(`${API_URL}/api/assignments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...assignmentForm,
          difficulty: Number(assignmentForm.difficulty),
          estimatedHours: Number(assignmentForm.estimatedHours),
        }),
      });
      if (response.status === 401) {
        clearSession();
        setMessage("Session expired. Please log in again.");
        return;
      }
      const data = await response.json();
      if (response.ok) {
        setAssignments((prev) => [data.assignment, ...prev]);
        setAssignmentForm({
          title: "",
          subjectId: "",
          dueDate: "",
          estimatedHours: "3",
          difficulty: "3",
        });
        setMessage("Assignment added.");
      } else {
        setMessage(data.error || "Unable to add assignment.");
      }
    } catch (error) {
      setMessage(
        "Cannot reach the backend. Make sure it is running (cd backend-java && mvn spring-boot:run).",
      );
    }
  };

  const handleExamCreate = async (event) => {
    event.preventDefault();
    const token = window.localStorage.getItem("smartstudy_token");
    try {
      const response = await fetch(`${API_URL}/api/exams`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(examForm),
      });
      if (response.status === 401) {
        clearSession();
        setMessage("Session expired. Please log in again.");
        return;
      }
      const data = await response.json();
      if (response.ok) {
        setExams((prev) => [data.exam, ...prev]);
        setExamForm({ title: "", subjectId: "", examDate: "" });
        setMessage("Exam added.");
      } else {
        setMessage(data.error || "Unable to add exam.");
      }
    } catch (error) {
      setMessage(
        "Cannot reach the backend. Make sure it is running (cd backend-java && mvn spring-boot:run).",
      );
    }
  };

  const generateSchedule = async () => {
    const token = window.localStorage.getItem("smartstudy_token");
    try {
      const response = await fetch(`${API_URL}/api/schedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.status === 401) {
        clearSession();
        setMessage("Session expired. Please log in again.");
        return;
      }
      const data = await response.json();
      if (response.ok) {
        setSchedule(data.schedule || []);
        setMessage("Schedule generated successfully.");
      } else {
        setMessage(data.error || "Unable to create schedule.");
      }
    } catch (error) {
      setMessage(
        "Cannot reach the backend. Make sure it is running (cd backend-java && mvn spring-boot:run).",
      );
    }
  };

  const logout = () => {
    clearSession();
  };

  return (
    <main>
      <div className="container">
        <div
          className="row"
          style={{ justifyContent: "space-between", marginBottom: 18 }}
        >
          <div>
            <h1>SmartStudy</h1>
            <p className="muted">
              AI study scheduler for smarter academic planning
            </p>
          </div>
          {user ? (
            <button className="secondary" onClick={logout}>
              Logout
            </button>
          ) : null}
        </div>

        {message ? (
          <div className="card" style={{ marginBottom: 16 }}>
            {message}
          </div>
        ) : null}

        {!user ? (
          <div className="card" style={{ maxWidth: 480 }}>
            <div className="row" style={{ marginBottom: 16 }}>
              <button
                className={mode === "login" ? "" : "secondary"}
                onClick={() => setMode("login")}
              >
                Login
              </button>
              <button
                className={mode === "register" ? "" : "secondary"}
                onClick={() => setMode("register")}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleAuth} className="grid">
              {mode === "register" ? (
                <input
                  placeholder="Full name"
                  value={auth.name}
                  onChange={(event) =>
                    setAuth((prev) => ({ ...prev, name: event.target.value }))
                  }
                  required
                />
              ) : null}
              <input
                type="email"
                placeholder="Email"
                value={auth.email}
                onChange={(event) =>
                  setAuth((prev) => ({ ...prev, email: event.target.value }))
                }
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={auth.password}
                onChange={(event) =>
                  setAuth((prev) => ({ ...prev, password: event.target.value }))
                }
                required
              />
              <button type="submit" disabled={loading}>
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Login"
                    : "Create account"}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="stats" style={{ marginBottom: 18 }}>
              <StatCard label="Subjects" value={subjects.length} />
              <StatCard label="Assignments" value={assignments.length} />
              <StatCard label="Exams" value={exams.length} />
              <StatCard label="Schedule Entries" value={schedule.length} />
            </div>

            <div className="grid grid-2" style={{ marginBottom: 18 }}>
              <div className="card">
                <h3 className="section-title">Add Subject</h3>
                <form onSubmit={handleSubjectCreate} className="grid">
                  <input
                    placeholder="Subject name"
                    value={subjectForm.name}
                    onChange={(event) =>
                      setSubjectForm((prev) => ({
                        ...prev,
                        name: event.target.value,
                      }))
                    }
                    required
                  />
                  <div className="grid grid-2">
                    <select
                      value={subjectForm.difficulty}
                      onChange={(event) =>
                        setSubjectForm((prev) => ({
                          ...prev,
                          difficulty: event.target.value,
                        }))
                      }
                    >
                      <option value="1">Easy</option>
                      <option value="2">Moderate</option>
                      <option value="3">Challenging</option>
                      <option value="4">Hard</option>
                      <option value="5">Very hard</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Weekly hours"
                      value={subjectForm.weeklyHours}
                      onChange={(event) =>
                        setSubjectForm((prev) => ({
                          ...prev,
                          weeklyHours: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                  <button type="submit">Save Subject</button>
                </form>
              </div>

              <div className="card">
                <h3 className="section-title">Add Assignment</h3>
                <form onSubmit={handleAssignmentCreate} className="grid">
                  <input
                    placeholder="Assignment title"
                    value={assignmentForm.title}
                    onChange={(event) =>
                      setAssignmentForm((prev) => ({
                        ...prev,
                        title: event.target.value,
                      }))
                    }
                    required
                  />
                  <select
                    value={assignmentForm.subjectId}
                    onChange={(event) =>
                      setAssignmentForm((prev) => ({
                        ...prev,
                        subjectId: event.target.value,
                      }))
                    }
                    required
                  >
                    <option value="">Select subject</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={assignmentForm.dueDate}
                    onChange={(event) =>
                      setAssignmentForm((prev) => ({
                        ...prev,
                        dueDate: event.target.value,
                      }))
                    }
                    required
                  />
                  <div className="grid grid-2">
                    <input
                      type="number"
                      placeholder="Estimated hours"
                      value={assignmentForm.estimatedHours}
                      onChange={(event) =>
                        setAssignmentForm((prev) => ({
                          ...prev,
                          estimatedHours: event.target.value,
                        }))
                      }
                      required
                    />
                    <select
                      value={assignmentForm.difficulty}
                      onChange={(event) =>
                        setAssignmentForm((prev) => ({
                          ...prev,
                          difficulty: event.target.value,
                        }))
                      }
                    >
                      <option value="1">Easy</option>
                      <option value="2">Moderate</option>
                      <option value="3">Challenging</option>
                      <option value="4">Hard</option>
                      <option value="5">Very hard</option>
                    </select>
                  </div>
                  <button type="submit">Save Assignment</button>
                </form>
              </div>
            </div>

            <div className="card" style={{ marginBottom: 18 }}>
              <h3 className="section-title">Add Exam</h3>
              <form onSubmit={handleExamCreate} className="grid grid-2">
                <input
                  placeholder="Exam title"
                  value={examForm.title}
                  onChange={(event) =>
                    setExamForm((prev) => ({
                      ...prev,
                      title: event.target.value,
                    }))
                  }
                  required
                />
                <select
                  value={examForm.subjectId}
                  onChange={(event) =>
                    setExamForm((prev) => ({
                      ...prev,
                      subjectId: event.target.value,
                    }))
                  }
                  required
                >
                  <option value="">Select subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={examForm.examDate}
                  onChange={(event) =>
                    setExamForm((prev) => ({
                      ...prev,
                      examDate: event.target.value,
                    }))
                  }
                  required
                />
                <button type="submit">Save Exam</button>
              </form>
            </div>

            <div className="card" style={{ marginBottom: 18 }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <h3 className="section-title">Generated study plan</h3>
                <button onClick={generateSchedule}>Generate schedule</button>
              </div>
              {schedule.length === 0 ? (
                <p className="muted">
                  No study plan yet. Create a few subjects, assignments, or
                  exams and generate one.
                </p>
              ) : (
                <ul>
                  {schedule.map((item) => (
                    <li key={item.id}>
                      <strong>{item.title}</strong> — {item.type} •{" "}
                      {item.suggestedDay} • {item.recommendedHours}h • Priority{" "}
                      {item.priorityScore.toFixed(1)}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid grid-2">
              <div className="card">
                <h3 className="section-title">Your subjects</h3>
                {subjects.length === 0 ? (
                  <p className="muted">No subjects yet.</p>
                ) : (
                  <ul>
                    {subjects.map((subject) => (
                      <li key={subject.id}>
                        {subject.name} • Difficulty {subject.difficulty}/5 •{" "}
                        {subject.weeklyHours}h/week
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="card">
                <h3 className="section-title">Upcoming tasks</h3>
                {assignments.length === 0 && exams.length === 0 ? (
                  <p className="muted">No assignments or exams yet.</p>
                ) : (
                  <ul>
                    {[
                      ...assignments.map((assignment) => ({
                        ...assignment,
                        kind: "Assignment",
                      })),
                      ...exams.map((exam) => ({ ...exam, kind: "Exam" })),
                    ].map((item) => (
                      <li key={item.id}>
                        {item.kind}: {item.title} •{" "}
                        {item.dueDate || item.examDate}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
