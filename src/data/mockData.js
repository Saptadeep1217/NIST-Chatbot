// ─────────────────────────────────────────────────────────────
//  NIST University — Student & Operator Database
//  Uses localStorage so new accounts persist across sessions
// ─────────────────────────────────────────────────────────────

// Default students (always present)
const DEFAULT_STUDENTS = [
  {
    id: "2101CS001", password: "nist@2024",
    name: "Rahul Mohapatra", branch: "Computer Science & Engineering",
    year: "3rd Year", semester: "6th Semester", section: "A",
    rollNo: "2101CS001", email: "rahul.mohapatra@nist.edu",
    phone: "9876543210", dob: "15/08/2003", address: "Berhampur, Odisha",
    bloodGroup: "O+", fatherName: "Mr. Suresh Mohapatra",
    motherName: "Mrs. Priya Mohapatra", cgpa: 8.74, avatar: "RM", color: "#1a3fc4",
    attendance: [
      { subject: "Data Structures",     attended: 42, total: 48, code: "CS301" },
      { subject: "Operating Systems",   attended: 38, total: 45, code: "CS302" },
      { subject: "Computer Networks",   attended: 40, total: 46, code: "CS303" },
      { subject: "Database Management", attended: 44, total: 48, code: "CS304" },
      { subject: "Software Engineering",attended: 35, total: 42, code: "CS305" },
      { subject: "Machine Learning",    attended: 41, total: 44, code: "CS306" },
    ],
    marks: [
      { subject: "Data Structures",     mid: 28, end: 68, total: 96,  max: 110, grade: "O"  },
      { subject: "Operating Systems",   mid: 24, end: 59, total: 83,  max: 110, grade: "A+" },
      { subject: "Computer Networks",   mid: 26, end: 62, total: 88,  max: 110, grade: "A+" },
      { subject: "Database Management", mid: 30, end: 70, total: 100, max: 110, grade: "O"  },
      { subject: "Software Engg.",      mid: 22, end: 55, total: 77,  max: 110, grade: "A"  },
      { subject: "Machine Learning",    mid: 29, end: 65, total: 94,  max: 110, grade: "O"  },
    ],
    notifications: [
      { id:1, type:"exam",   title:"End Semester Exam Schedule Released", msg:"Exams start from 15th April 2026.",     time:"2 hours ago", read:false },
      { id:2, type:"fee",    title:"Fee Payment Reminder",                msg:"Last date: 31st March 2026.",           time:"1 day ago",   read:false },
      { id:3, type:"notice", title:"Project Submission Extended",         msg:"CS305 extended to 28th March 2026.",    time:"2 days ago",  read:true  },
    ],
  },
  {
    id: "2201EC042", password: "nist@2024",
    name: "Priya Panda", branch: "Electronics & Communication Engineering",
    year: "2nd Year", semester: "4th Semester", section: "B",
    rollNo: "2201EC042", email: "priya.panda@nist.edu",
    phone: "9876543211", dob: "22/03/2004", address: "Bhubaneswar, Odisha",
    bloodGroup: "A+", fatherName: "Mr. Ramesh Panda",
    motherName: "Mrs. Sunita Panda", cgpa: 9.12, avatar: "PP", color: "#b8860b",
    attendance: [
      { subject: "Analog Electronics",   attended: 44, total: 46, code: "EC201" },
      { subject: "Digital Circuits",     attended: 40, total: 44, code: "EC202" },
      { subject: "Signals & Systems",    attended: 38, total: 44, code: "EC203" },
      { subject: "Electromagnetics",     attended: 42, total: 46, code: "EC204" },
      { subject: "Communication Theory", attended: 43, total: 46, code: "EC205" },
    ],
    marks: [
      { subject: "Analog Electronics",   mid: 29, end: 70, total: 99, max: 110, grade: "O"  },
      { subject: "Digital Circuits",     mid: 30, end: 69, total: 99, max: 110, grade: "O"  },
      { subject: "Signals & Systems",    mid: 27, end: 64, total: 91, max: 110, grade: "O"  },
      { subject: "Electromagnetics",     mid: 25, end: 60, total: 85, max: 110, grade: "A+" },
      { subject: "Communication Theory", mid: 28, end: 67, total: 95, max: 110, grade: "O"  },
    ],
    notifications: [
      { id:1, type:"exam",   title:"Internal Assessment Schedule", msg:"Starts 20th March 2026.", time:"1 hour ago",  read:false },
      { id:2, type:"event",  title:"Workshop on VLSI Design",      msg:"25-26 March by ECE Dept.",time:"5 hours ago", read:false },
    ],
  },
];

// Operator account (fixed, cannot be changed)
export const OPERATOR = {
  id:       "ADMIN001",
  password: "nistadmin@2024",
  name:     "NIST Operator",
  role:     "operator",
};

// ── Storage helpers ──
function loadStudents() {
  try {
    const saved = localStorage.getItem("nist_students");
    if (saved) return JSON.parse(saved);
  } catch {}
  return [...DEFAULT_STUDENTS];
}

function saveStudents(list) {
  try {
    localStorage.setItem("nist_students", JSON.stringify(list));
  } catch {}
}

// ── Auth ──
export function authenticateUser(id, password) {
  if (!id || !password) return null;
  const uid  = id.trim().toUpperCase();
  const pass = password.trim();

  // Check operator first
  if (uid === OPERATOR.id.toUpperCase() && pass === OPERATOR.password) {
    return { ...OPERATOR };
  }

  // Check students
  const students = loadStudents();
  const found    = students.find(
    s => s.id.toUpperCase() === uid && s.password === pass
  );
  return found ? { ...found } : null;
}

// ── Student CRUD ──
export function getAllStudents() {
  return loadStudents();
}

export function createStudent(data) {
  const students = loadStudents();
  // Check duplicate
  if (students.find(s => s.id.toUpperCase() === data.rollNo.toUpperCase())) {
    return { success: false, error: "Roll number already exists!" };
  }

  const initials = data.name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
  const colors   = ["#1a3fc4","#b8860b","#15803d","#7e22ce","#c2410c","#0369a1"];
  const color    = colors[students.length % colors.length];

  const newStudent = {
    id:         data.rollNo.toUpperCase(),
    password:   data.password,
    name:       data.name,
    branch:     data.branch,
    year:       data.year,
    semester:   data.semester,
    section:    data.section || "A",
    rollNo:     data.rollNo.toUpperCase(),
    email:      data.email,
    phone:      data.phone || "",
    dob:        data.dob   || "",
    address:    data.address || "",
    bloodGroup: data.bloodGroup || "",
    fatherName: data.fatherName || "",
    motherName: data.motherName || "",
    cgpa:       parseFloat(data.cgpa) || 0.0,
    avatar:     initials,
    color:      color,
    attendance: [],
    marks:      [],
    notifications: [
      { id:1, type:"notice", title:"Welcome to NIST University Portal!",
        msg:`Welcome ${data.name}! Your account has been created successfully.`,
        time:"Just now", read:false },
    ],
  };

  students.push(newStudent);
  saveStudents(students);
  return { success: true, student: newStudent };
}

export function deleteStudent(rollNo) {
  const students = loadStudents();
  const filtered = students.filter(s => s.id.toUpperCase() !== rollNo.toUpperCase());
  saveStudents(filtered);
  return { success: true };
}