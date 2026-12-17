import {
  configureStore,
  createAsyncThunk,
  createSelector,
  createSlice,
  type Middleware,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";

export type AttendanceStatus = "P" | "A" | "PL" | "E";

export interface Student {
  id: string;
  name: string;
  department: string;
  semester: string;
  section: string;
  email: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  subject: string;
  date: string;
  semester: string;
  section: string;
  status: AttendanceStatus;
}

const sampleStudents: Student[] = [
  {
    id: "ST001",
    name: "Aarav Sharma",
    department: "BCA",
    semester: "6",
    section: "A",
    email: "aarav@example.com",
  },
  {
    id: "ST002",
    name: "Diya Das",
    department: "BCA",
    semester: "6",
    section: "A",
    email: "diya@example.com",
  },
  {
    id: "ST003",
    name: "Ishaan Roy",
    department: "BCA",
    semester: "6",
    section: "A",
    email: "ishaan@example.com",
  },
  {
    id: "ST004",
    name: "Mira Sen",
    department: "BBA",
    semester: "4",
    section: "B",
    email: "mira@example.com",
  },
  {
    id: "ST005",
    name: "Kabir Ghosh",
    department: "BCA",
    semester: "4",
    section: "B",
    email: "kabir@example.com",
  },
];

const saved = (() => {
  try {
    return JSON.parse(
      localStorage.getItem("assignment13-data") || "{}"
    );
  } catch {
    return {};
  }
})();

export const saveAttendanceAsync = createAsyncThunk<
  AttendanceRecord[],
  AttendanceRecord[]
>(
  "attendance/save",
  async records => {
    await new Promise(resolve => setTimeout(resolve, 350));
    return records;
  }
);

const studentsSlice = createSlice({
  name: "students",
  initialState: {
    items: (saved.students || sampleStudents) as Student[],
  },
  reducers: {
    addStudent(state, action: PayloadAction<Student>) {
      state.items.push(action.payload);
    },

    updateStudent(state, action: PayloadAction<Student>) {
      const index = state.items.findIndex(
        s => s.id === action.payload.id
      );

      if (index >= 0) {
        state.items[index] = action.payload;
      }
    },

    deleteStudent(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        s => s.id !== action.payload
      );
    },
  },
});

const attendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    records: (saved.records || []) as AttendanceRecord[],
    status: "idle" as "idle" | "loading" | "succeeded" | "failed",
    error: null as string | null,
  },
  reducers: {
    setAttendance(state, action: PayloadAction<AttendanceRecord>) {
      const index = state.records.findIndex(
        r =>
          r.studentId === action.payload.studentId &&
          r.subject === action.payload.subject &&
          r.date === action.payload.date
      );

      if (index >= 0) {
        state.records[index] = action.payload;
      } else {
        state.records.push(action.payload);
      }
    },

    deleteAttendance(state, action: PayloadAction<string>) {
      state.records = state.records.filter(
        r => r.id !== action.payload
      );
    },

    removeStudentAttendance(state, action: PayloadAction<string>) {
      state.records = state.records.filter(
        r => r.studentId !== action.payload
      );
    },
  },

  extraReducers: builder => {
    builder
      .addCase(saveAttendanceAsync.pending, state => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(saveAttendanceAsync.fulfilled, (state, action) => {
        for (const record of action.payload) {
          const index = state.records.findIndex(
            r =>
              r.studentId === record.studentId &&
              r.subject === record.subject &&
              r.date === record.date
          );

          if (index >= 0) {
            state.records[index] = record;
          } else {
            state.records.push(record);
          }
        }

        state.status = "succeeded";
      })
      .addCase(saveAttendanceAsync.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Save failed";
      });
  },
});

const filtersSlice = createSlice({
  name: "filters",
  initialState: {
    search: "",
    department: "All",
    semester: "All",
    section: "All",
    date: new Date().toISOString().slice(0, 10),
    subject: "Web Technology",
    reportStudent: "All",
    reportSubject: "All",
    reportSemester: "All",
    fromDate: "",
    toDate: "",
    threshold: 45,
  },
  reducers: {
    setFilter(
      state,
      action: PayloadAction<{
        key: string;
        value: string | number;
      }>
    ) {
      (state as any)[action.payload.key] = action.payload.value;
    },
  },
});

export const {
  addStudent,
  updateStudent,
  deleteStudent,
} = studentsSlice.actions;

export const {
  setAttendance,
  deleteAttendance,
  removeStudentAttendance,
} = attendanceSlice.actions;

export const { setFilter } = filtersSlice.actions;

const logger: Middleware = () => next => action => {
  console.log("[Assignment 13]", action);
  return next(action);
};

export const store = configureStore({
  reducer: {
    students: studentsSlice.reducer,
    attendance: attendanceSlice.reducer,
    filters: filtersSlice.reducer,
  },
  middleware: getDefault => getDefault().concat(logger),
});

store.subscribe(() => {
  const s = store.getState();

  localStorage.setItem(
    "assignment13-data",
    JSON.stringify({
      students: s.students.items,
      records: s.attendance.records,
    })
  );
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();

export const useAppSelector: TypedUseSelectorHook<RootState> =
  useSelector;

export const selectStudents = (s: RootState) => s.students.items;

export const selectRecords = (s: RootState) =>
  s.attendance.records;

export const selectFilteredStudents = createSelector(
  [selectStudents, (s: RootState) => s.filters],
  (students, filters) =>
    students.filter(
      student =>
        (
          student.id
            .toLowerCase()
            .includes(filters.search.toLowerCase()) ||
          student.name
            .toLowerCase()
            .includes(filters.search.toLowerCase())
        ) &&
        (filters.department === "All" ||
          student.department === filters.department) &&
        (filters.semester === "All" ||
          student.semester === filters.semester) &&
        (filters.section === "All" ||
          student.section === filters.section)
    )
);