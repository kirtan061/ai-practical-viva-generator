import React, { useState } from "react";
import { Plus, Trash2, Award, BookOpen, Percent, RefreshCw } from "lucide-react";

type Course = {
  id: string;
  name: string;
  credits: number;
  grade: string; // 'S','A','B','C','D','E','F'
};

type Semester = {
  id: string;
  name: string;
  courses: Course[];
};

const GRADE_POINTS: Record<string, number> = {
  "S": 10,
  "A": 9,
  "B": 8,
  "C": 7,
  "D": 6,
  "E": 5,
  "F": 0,
};

export const CgpaCalculator: React.FC = () => {
  const [semesters, setSemesters] = useState<Semester[]>([
    {
      id: "sem-1",
      name: "Semester 1",
      courses: [
        { id: "c-1", name: "Data Structures", credits: 4, grade: "A" },
        { id: "c-2", name: "Operating Systems Lab", credits: 2, grade: "S" },
        { id: "c-3", name: "Mathematics-I", credits: 4, grade: "B" }
      ]
    }
  ]);

  const handleAddSemester = () => {
    const newSemNumber = semesters.length + 1;
    setSemesters(prev => [
      ...prev,
      {
        id: `sem-${Date.now()}`,
        name: `Semester ${newSemNumber}`,
        courses: [{ id: `c-${Date.now()}`, name: "New Course", credits: 3, grade: "A" }]
      }
    ]);
  };

  const handleRemoveSemester = (semId: string) => {
    if (semesters.length === 1) return; // Keep at least one
    setSemesters(prev => prev.filter(s => s.id !== semId));
  };

  const handleAddCourse = (semId: string) => {
    setSemesters(prev => prev.map(s => {
      if (s.id === semId) {
        return {
          ...s,
          courses: [...s.courses, { id: `c-${Date.now()}`, name: "New Course", credits: 3, grade: "A" }]
        };
      }
      return s;
    }));
  };

  const handleRemoveCourse = (semId: string, courseId: string) => {
    setSemesters(prev => prev.map(s => {
      if (s.id === semId) {
        return {
          ...s,
          courses: s.courses.filter(c => c.id !== courseId)
        };
      }
      return s;
    }));
  };

  const handleCourseChange = (semId: string, courseId: string, field: keyof Course, value: any) => {
    setSemesters(prev => prev.map(s => {
      if (s.id === semId) {
        return {
          ...s,
          courses: s.courses.map(c => {
            if (c.id === courseId) {
              return { ...c, [field]: value };
            }
            return c;
          })
        };
      }
      return s;
    }));
  };

  // Compute SGPA for a semester
  const calculateSGPA = (courses: Course[]) => {
    let totalCredits = 0;
    let totalPoints = 0;
    
    courses.forEach(c => {
      const pts = GRADE_POINTS[c.grade] || 0;
      totalCredits += c.credits;
      totalPoints += c.credits * pts;
    });

    if (totalCredits === 0) return 0;
    return totalPoints / totalCredits;
  };

  // Compute Overall CGPA
  const calculateCGPA = () => {
    let totalCredits = 0;
    let totalPoints = 0;

    semesters.forEach(s => {
      s.courses.forEach(c => {
        const pts = GRADE_POINTS[c.grade] || 0;
        totalCredits += c.credits;
        totalPoints += c.credits * pts;
      });
    });

    if (totalCredits === 0) return 0;
    return totalPoints / totalCredits;
  };

  const overallCGPA = calculateCGPA();

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground font-primary">Academic CGPA Engine</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Build your semester profiles, map subject grade credits, and compute cumulative grade performance averages.
          </p>
        </div>
        <button
          onClick={handleAddSemester}
          className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl shadow glow-primary shrink-0 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Semester</span>
        </button>
      </div>

      {/* Main calculation card display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Cumulative Dashboard */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg text-center space-y-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-violet-600/10 to-transparent rounded-bl-full animate-pulse-slow" />
          <Award className="w-12 h-12 text-violet-500 mx-auto" />
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Cumulative CGPA</span>
            <h2 className="text-5xl font-black text-foreground font-primary mt-1">
              {overallCGPA.toFixed(2)}
            </h2>
          </div>
          <div className="space-y-2 text-xs border-t border-border pt-4 text-left">
            <div className="flex justify-between font-semibold">
              <span className="text-muted-foreground">Percentage Equiv</span>
              <span className="text-foreground">{((overallCGPA - 0.75) * 10).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span className="text-muted-foreground">Academic Status</span>
              <span className={`font-bold ${
                overallCGPA >= 8.5 ? "text-emerald-500" : overallCGPA >= 7.5 ? "text-violet-500" : "text-amber-500"
              }`}>
                {overallCGPA >= 8.5 ? "First Class with Distinction" : overallCGPA >= 7.5 ? "First Class" : "Second Class"}
              </span>
            </div>
          </div>
        </div>

        {/* Semesters list */}
        <div className="lg:col-span-2 space-y-6">
          {semesters.map((sem, sIdx) => {
            const sgpa = calculateSGPA(sem.courses);
            return (
              <div key={sem.id} className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
                <div className="flex justify-between items-center border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-violet-500" />
                    <h3 className="text-base font-bold font-primary text-foreground">{sem.name}</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-violet-500 bg-violet-500/10 px-2.5 py-1 rounded-full">
                      SGPA: {sgpa.toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleRemoveSemester(sem.id)}
                      disabled={semesters.length === 1}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors border border-border disabled:opacity-40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Courses block lists */}
                <div className="space-y-3">
                  {sem.courses.map((course) => (
                    <div key={course.id} className="flex flex-col sm:flex-row gap-3 items-center">
                      <input
                        type="text"
                        value={course.name}
                        onChange={(e) => handleCourseChange(sem.id, course.id, "name", e.target.value)}
                        placeholder="Course Title"
                        className="w-full sm:flex-1 px-3 py-2 rounded-xl border border-border bg-slate-950/40 text-foreground text-xs font-semibold focus:outline-none"
                      />
                      <div className="flex gap-2 w-full sm:w-auto shrink-0">
                        <select
                          value={course.credits}
                          onChange={(e) => handleCourseChange(sem.id, course.id, "credits", Number(e.target.value))}
                          className="w-20 px-2 py-2 rounded-xl border border-border bg-slate-950/40 text-foreground text-xs font-semibold"
                        >
                          {[1,2,3,4,5].map(cr => (
                            <option key={cr} value={cr}>{cr} Cr</option>
                          ))}
                        </select>
                        <select
                          value={course.grade}
                          onChange={(e) => handleCourseChange(sem.id, course.id, "grade", e.target.value)}
                          className="w-24 px-2 py-2 rounded-xl border border-border bg-slate-950/40 text-foreground text-xs font-semibold"
                        >
                          {Object.keys(GRADE_POINTS).map(gr => (
                            <option key={gr} value={gr}>Grade {gr}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleRemoveCourse(sem.id, course.id)}
                          disabled={sem.courses.length === 1}
                          className="p-2.5 rounded-xl hover:bg-red-500/10 text-red-500 transition-colors border border-border disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add course button */}
                <button
                  onClick={() => handleAddCourse(sem.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all hover:bg-white/5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Subject course</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
