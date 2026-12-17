import { useMemo, useState, type FormEvent } from "react";
import { Provider } from "react-redux";
import {
  store,
  useAppDispatch,
  useAppSelector,
  selectStudents,
  selectRecords,
  selectFilteredStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  removeStudentAttendance,
  saveAttendanceAsync,
  setFilter,
  type Student,
  type AttendanceRecord,
  type AttendanceStatus,
} from "./store";
import "./style.css";

const subjects = [
  "Web Technology",
  "Database Management",
  "Operating Systems",
  "Software Engineering",
];

const blankStudent: Student = {
  id: "",
  name: "",
  department: "BCA",
  semester: "6",
  section: "A",
  email: "",
};

function AttendanceApp() {
  const dispatch = useAppDispatch();

  const students = useAppSelector(selectStudents);
  const records = useAppSelector(selectRecords);
  const filteredStudents = useAppSelector(selectFilteredStudents);
  const filters = useAppSelector(s => s.filters);
  const saveStatus = useAppSelector(s => s.attendance.status);

  const [tab, setTab] = useState<
    "dashboard" | "students" | "attendance" | "reports"
  >("dashboard");

  const [form, setForm] = useState<Student>(blankStudent);
  const [editing, setEditing] = useState(false);

  const [attendanceDraft, setAttendanceDraft] = useState<
    Record<string, AttendanceStatus>
  >({});

  const [notice, setNotice] = useState("");

  const classStudents = students.filter(
    s =>
      s.semester === filters.semester &&
      s.section === filters.section &&
      (filters.department === "All" ||
        s.department === filters.department)
  );

  const selectedDayRecords = records.filter(
    r =>
      r.date === filters.date &&
      r.subject === filters.subject
  );

  const reportRecords = useMemo(
    () =>
      records.filter(
        r =>
          (filters.reportStudent === "All" ||
            r.studentId === filters.reportStudent) &&
          (filters.reportSubject === "All" ||
            r.subject === filters.reportSubject) &&
          (filters.reportSemester === "All" ||
            r.semester === filters.reportSemester) &&
          (!filters.fromDate || r.date >= filters.fromDate) &&
          (!filters.toDate || r.date <= filters.toDate)
      ),
    [records, filters]
  );

  const stats = {
    total: students.length,
    present: reportRecords.filter(r => r.status === "P").length,
    absent: reportRecords.filter(r => r.status === "A").length,
    internship: reportRecords.filter(r => r.status === "PL").length,
    official: reportRecords.filter(r => r.status === "E").length,
  };

  const percentages = students.map(student => {
    const own = reportRecords.filter(
      r => r.studentId === student.id
    );

    const attended = own.filter(
      r => r.status === "P" || r.status === "E"
    ).length;

    return {
      student,
      total: own.length,
      percentage: own.length
        ? Math.round((attended / own.length) * 100)
        : 0,
    };
  });

  const lowAttendance = percentages.filter(
    x => x.total > 0 && x.percentage < filters.threshold
  );

  function changeFilter(key: string, value: string | number) {
    dispatch(setFilter({ key, value }));
  }

  function submitStudent(e: FormEvent) {
    e.preventDefault();

    if (
      !form.id.trim() ||
      !form.name.trim() ||
      !form.email.trim()
    ) {
      setNotice("Please complete all student fields.");
      return;
    }

    if (
      !editing &&
      students.some(
        s => s.id.toLowerCase() === form.id.toLowerCase()
      )
    ) {
      setNotice("Student ID already exists.");
      return;
    }

    dispatch(editing ? updateStudent(form) : addStudent(form));

    setForm(blankStudent);
    setEditing(false);

    setNotice(editing ? "Student updated." : "Student added.");
  }

  function editStudent(student: Student) {
    setForm(student);
    setEditing(true);
    setTab("students");
  }

  function removeStudent(id: string) {
    dispatch(deleteStudent(id));
    dispatch(removeStudentAttendance(id));
    setNotice("Student and related attendance deleted.");
  }

  function saveDay() {
    const batch: AttendanceRecord[] = classStudents.map(student => ({
      id: `${student.id}-${filters.subject}-${filters.date}`,
      studentId: student.id,
      subject: filters.subject,
      date: filters.date,
      semester: student.semester,
      section: student.section,
      status:
        attendanceDraft[student.id] ||
        (selectedDayRecords.find(
          r => r.studentId === student.id
        )?.status ??
          "P"),
    }));

    dispatch(saveAttendanceAsync(batch));
    setNotice("Attendance saved.");
  }

  function exportCSV() {
    const rows = [
      [
        "Date",
        "Student ID",
        "Student Name",
        "Subject",
        "Semester",
        "Section",
        "Status",
      ],
      ...reportRecords.map(r => [
        r.date,
        r.studentId,
        students.find(s => s.id === r.studentId)?.name || "",
        r.subject,
        r.semester,
        r.section,
        r.status,
      ]),
    ];

    const csv = rows
      .map(row =>
        row
          .map(value => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "attendance-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="a13">
      <header className="a13-header">
        <div>
          <h1>Attendify</h1>
          <p>
            Student Attendance Management · Samadrita 2275
          </p>
        </div>

        <nav>
          {(
            ["dashboard", "students", "attendance", "reports"] as const
          ).map(item => (
            <button
              className={tab === item ? "active" : ""}
              key={item}
              onClick={() => setTab(item)}
            >
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </nav>
      </header>

      {notice && <p className="a13-notice">{notice}</p>}

      {tab === "dashboard" && (
        <>
          <section className="a13-welcome">
            <div>
              <span>ATTENDANCE OVERVIEW</span>
              <h2>Manage attendance with confidence.</h2>
              <p>
                Track students, daily attendance and class performance.
              </p>
            </div>
          </section>

          <div className="a13-stats">
            <article>
              <small>Total Students</small>
              <strong>{stats.total}</strong>
            </article>

            <article>
              <small>Present Records</small>
              <strong>{stats.present}</strong>
            </article>

            <article>
              <small>Absent Records</small>
              <strong>{stats.absent}</strong>
            </article>

            <article>
              <small>Internship / Official</small>
              <strong>{stats.internship + stats.official}</strong>
            </article>
          </div>

          <section className="a13-panel">
            <h2>Attendance alerts</h2>

            <label>
              Low attendance threshold (%)
              <input
                type="number"
                min="1"
                max="100"
                value={filters.threshold}
                onChange={e =>
                  changeFilter("threshold", Number(e.target.value))
                }
              />
            </label>

            {lowAttendance.length ? (
              lowAttendance.map(x => (
                <p className="a13-alert" key={x.student.id}>
                  {x.student.name} ({x.student.id}) — {x.percentage}%
                </p>
              ))
            ) : (
              <p>
                No students are below the selected threshold for the
                current report filters.
              </p>
            )}
          </section>
        </>
      )}

      {tab === "students" && (
        <section className="a13-panel">
          <h2>{editing ? "Edit student" : "Add student"}</h2>

          <form className="a13-form" onSubmit={submitStudent}>
            <input
              placeholder="Student ID"
              value={form.id}
              disabled={editing}
              onChange={e =>
                setForm({ ...form, id: e.target.value })
              }
            />

            <input
              placeholder="Full name"
              value={form.name}
              onChange={e =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <select
              value={form.department}
              onChange={e =>
                setForm({ ...form, department: e.target.value })
              }
            >
              <option>BCA</option>
              <option>BBA</option>
              <option>BSc</option>
              <option>MCA</option>
            </select>

            <select
              value={form.semester}
              onChange={e =>
                setForm({ ...form, semester: e.target.value })
              }
            >
              {["1", "2", "3", "4", "5", "6", "7", "8"].map(x => (
                <option key={x} value={x}>
                  Semester {x}
                </option>
              ))}
            </select>

            <select
              value={form.section}
              onChange={e =>
                setForm({ ...form, section: e.target.value })
              }
            >
              <option>A</option>
              <option>B</option>
              <option>C</option>
            </select>

            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={e =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <button type="submit">
              {editing ? "Update student" : "Add student"}
            </button>

            {editing && (
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  setForm(blankStudent);
                  setEditing(false);
                }}
              >
                Cancel
              </button>
            )}
          </form>

          <h2>Student directory</h2>

          <div className="a13-filters">
            <input
              placeholder="Search by ID or name"
              value={filters.search}
              onChange={e =>
                changeFilter("search", e.target.value)
              }
            />

            <select
              value={filters.department}
              onChange={e =>
                changeFilter("department", e.target.value)
              }
            >
              <option>All</option>
              <option>BCA</option>
              <option>BBA</option>
              <option>BSc</option>
              <option>MCA</option>
            </select>

            <select
              value={filters.semester}
              onChange={e =>
                changeFilter("semester", e.target.value)
              }
            >
              <option>All</option>
              {["1", "2", "3", "4", "5", "6", "7", "8"].map(x => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>

            <select
              value={filters.section}
              onChange={e =>
                changeFilter("section", e.target.value)
              }
            >
              <option>All</option>
              <option>A</option>
              <option>B</option>
              <option>C</option>
            </select>
          </div>

          <div className="a13-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th>Section</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map(s => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td>{s.department}</td>
                    <td>{s.semester}</td>
                    <td>{s.section}</td>
                    <td>{s.email}</td>
                    <td>
                      <button onClick={() => editStudent(s)}>
                        Edit
                      </button>{" "}
                      <button
                        className="danger"
                        onClick={() => removeStudent(s.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!filteredStudents.length && <p>No students found.</p>}
        </section>
      )}

      {tab === "attendance" && (
        <section className="a13-panel">
          <h2>Mark attendance</h2>

          <div className="a13-filters">
            <label>
              Date
              <input
                type="date"
                value={filters.date}
                onChange={e =>
                  changeFilter("date", e.target.value)
                }
              />
            </label>

            <label>
              Subject
              <select
                value={filters.subject}
                onChange={e =>
                  changeFilter("subject", e.target.value)
                }
              >
                {subjects.map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>

            <label>
              Semester
              <select
                value={filters.semester === "All" ? "6" : filters.semester}
                onChange={e =>
                  changeFilter("semester", e.target.value)
                }
              >
                {["1", "2", "3", "4", "5", "6", "7", "8"].map(x => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Section
              <select
                value={filters.section === "All" ? "A" : filters.section}
                onChange={e =>
                  changeFilter("section", e.target.value)
                }
              >
                <option>A</option>
                <option>B</option>
                <option>C</option>
              </select>
            </label>
          </div>

          <p className="a13-help">
            P = Present · A = Absent · PL = Internship placed · E =
            Official Engagement
          </p>

          <div className="a13-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Attendance status</th>
                </tr>
              </thead>

              <tbody>
                {classStudents.map(student => {
                  const existing = selectedDayRecords.find(
                    r => r.studentId === student.id
                  );

                  const value =
                    attendanceDraft[student.id] ||
                    existing?.status ||
                    "P";

                  return (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>
                        <div className="a13-statuses">
                          {(
                            ["P", "A", "PL", "E"] as AttendanceStatus[]
                          ).map(status => (
                            <button
                              key={status}
                              className={`${
                                status === value ? "chosen" : ""
                              } status-${status}`}
                              onClick={() =>
                                setAttendanceDraft(old => ({
                                  ...old,
                                  [student.id]: status,
                                }))
                              }
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {!classStudents.length && (
            <p>
              No students registered for this semester and section.
            </p>
          )}

          <button
            className="a13-save"
            disabled={
              !classStudents.length || saveStatus === "loading"
            }
            onClick={saveDay}
          >
            {saveStatus === "loading"
              ? "Saving..."
              : "Save attendance"}
          </button>

          {saveStatus === "succeeded" && (
            <span className="a13-success">
              {" "}
              Saved successfully
            </span>
          )}
        </section>
      )}

      {tab === "reports" && (
        <section className="a13-panel">
          <div className="a13-report-heading">
            <h2>Attendance reports</h2>
            <button onClick={exportCSV}>Export CSV</button>
          </div>

          <div className="a13-filters">
            <label>
              Student
              <select
                value={filters.reportStudent}
                onChange={e =>
                  changeFilter("reportStudent", e.target.value)
                }
              >
                <option>All</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Subject
              <select
                value={filters.reportSubject}
                onChange={e =>
                  changeFilter("reportSubject", e.target.value)
                }
              >
                <option>All</option>
                {subjects.map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>

            <label>
              Semester
              <select
                value={filters.reportSemester}
                onChange={e =>
                  changeFilter("reportSemester", e.target.value)
                }
              >
                <option>All</option>
                {["1", "2", "3", "4", "5", "6", "7", "8"].map(x => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
            </label>

            <label>
              From
              <input
                type="date"
                value={filters.fromDate}
                onChange={e =>
                  changeFilter("fromDate", e.target.value)
                }
              />
            </label>

            <label>
              To
              <input
                type="date"
                value={filters.toDate}
                onChange={e =>
                  changeFilter("toDate", e.target.value)
                }
              />
            </label>
          </div>

          <div className="a13-stats compact">
            <article>
              <small>Records</small>
              <strong>{reportRecords.length}</strong>
            </article>

            <article>
              <small>Present</small>
              <strong>{stats.present}</strong>
            </article>

            <article>
              <small>Absent</small>
              <strong>{stats.absent}</strong>
            </article>

            <article>
              <small>Internship / Official</small>
              <strong>{stats.internship + stats.official}</strong>
            </article>
          </div>

          <h3>Individual attendance percentage</h3>

          {percentages.map(item => (
            <div className="a13-progress" key={item.student.id}>
              <div>
                <span>
                  {item.student.name} ({item.student.id})
                </span>
                <b>
                  {item.total ? `${item.percentage}%` : "No records"}
                </b>
              </div>

              <div className="a13-track">
                <span
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))}

          <h3>Attendance records</h3>

          <div className="a13-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Semester</th>
                  <th>Section</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {reportRecords.map(r => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td>
                      {students.find(s => s.id === r.studentId)?.name ||
                        r.studentId}
                    </td>
                    <td>{r.subject}</td>
                    <td>{r.semester}</td>
                    <td>{r.section}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!reportRecords.length && (
            <p>No attendance records match these filters.</p>
          )}
        </section>
      )}

      <footer>
        Assignment 13 · Student Attendance Management System ·
        Samadrita 2275
      </footer>
    </div>
  );
}

export default function Assignment13() {
  return (
    <Provider store={store}>
      <AttendanceApp />
    </Provider>
  );
}