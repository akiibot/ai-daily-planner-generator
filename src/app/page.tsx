"use client";

import { useState, useRef, useEffect } from "react";
import {
  Download,
  Sparkles,
  Image as ImageIcon,
  Loader2,
  Layout as LayoutIcon,
  Settings2,
  Palette,
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

type LayoutType = "daily" | "weekly" | "student" | "minimalist";
type PageSize = "A4" | "A5" | "US Letter" | "iPad";
type Theme = "minimalist" | "dark" | "cute" | "pastel" | "modern";

const PAGE_DIMS: Record<PageSize, { width: number; height: number }> = {
  A4: { width: 794, height: 1123 },
  A5: { width: 559, height: 794 },
  "US Letter": { width: 816, height: 1056 },
  iPad: { width: 820, height: 1180 },
};

export default function PlannerGenerator() {
  const [layoutType, setLayoutType] = useState<LayoutType>("daily");
  const [pageSize, setPageSize] = useState<PageSize>("A4");
  const [theme, setTheme] = useState<Theme>("minimalist");
  const [aiPrompt, setAiPrompt] = useState("watercolor spring flowers, soft edges");
  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [sections, setSections] = useState({
    schedule: true,
    todo: true,
    priorities: true,
    habits: true,
    water: true,
    notes: true,
    gratitude: false,
  });

  const plannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggle = (key: keyof typeof sections) =>
    setSections((p) => ({ ...p, [key]: !p[key] }));

  /* ---------- AI ---------- */
  const handleGenerateArt = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    setElapsedSec(0);
    timerRef.current = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    try {
      const res = await fetch("/api/generate-art", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt, theme }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setBgImage(data.imageUrl);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error generating art");
    } finally {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsGenerating(false);
    }
  };

  /* ---------- Export ---------- */
  const handleExportPNG = async () => {
    if (!plannerRef.current) return;
    const canvas = await html2canvas(plannerRef.current, { scale: 2, useCORS: true });
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `planner-${layoutType}-${Date.now()}.png`;
    a.click();
  };

  const handleExportPDF = async () => {
    if (!plannerRef.current) return;
    const canvas = await html2canvas(plannerRef.current, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/jpeg", 0.95);
    let format: [number, number] | string = "a4";
    if (pageSize === "A5") format = "a5";
    if (pageSize === "US Letter") format = "letter";
    if (pageSize === "iPad") format = [820, 1180];
    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format });
    const w = pdf.internal.pageSize.getWidth();
    const h = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, "JPEG", 0, 0, w, h);
    pdf.save(`planner-${layoutType}.pdf`);
  };

  const dims = PAGE_DIMS[pageSize];
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  /* ===================== RENDER ===================== */
  return (
    <div className="app-layout">
      {/* -------- Sidebar -------- */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>
            <Sparkles size={18} color="var(--accent-color)" />
            AI Planner Generator
          </h1>
          <p>Design beautiful planners with AI-powered decorations.</p>
        </div>

        <div className="sidebar-section">
          {/* Layout */}
          <div className="form-group">
            <label className="form-label">
              <LayoutIcon size={13} /> Layout
            </label>
            <select
              className="form-select"
              value={layoutType}
              onChange={(e) => setLayoutType(e.target.value as LayoutType)}
            >
              <option value="daily">Daily Planner</option>
              <option value="weekly">Weekly Planner</option>
              <option value="student">Student Planner</option>
              <option value="minimalist">Minimalist</option>
            </select>
          </div>

          {/* Page Size */}
          <div className="form-group">
            <label className="form-label">
              <Settings2 size={13} /> Page Size
            </label>
            <select
              className="form-select"
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value as PageSize)}
            >
              <option value="A4">A4 Print</option>
              <option value="A5">A5 Print</option>
              <option value="US Letter">US Letter</option>
              <option value="iPad">iPad Digital</option>
            </select>
          </div>

          {/* Theme */}
          <div className="form-group">
            <label className="form-label">
              <Palette size={13} /> Theme Style
            </label>
            <div className="theme-grid">
              {(["minimalist", "dark", "cute", "pastel", "modern"] as Theme[]).map(
                (t) => (
                  <button
                    key={t}
                    className={`theme-btn ${theme === t ? "active" : ""}`}
                    onClick={() => setTheme(t)}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </div>

          <hr className="sidebar-divider" />

          {/* Sections */}
          <div className="form-group">
            <label className="form-label">Sections</label>
            <div className="checkbox-grid">
              {Object.entries(sections).map(([key, val]) => (
                <label key={key} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={val}
                    onChange={() => toggle(key as keyof typeof sections)}
                  />
                  {key === "todo" ? "To-Do List" : key.charAt(0).toUpperCase() + key.slice(1)}
                </label>
              ))}
            </div>
          </div>

          <hr className="sidebar-divider" />

          {/* AI Prompt */}
          <div className="form-group">
            <label className="form-label">
              <ImageIcon size={13} /> AI Decoration
            </label>
            <p className="form-hint">
              Describe border/background art. Planner sections stay clear.
            </p>
            <textarea
              className="form-textarea"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. watercolor spring flowers"
            />
            <button
              className="btn btn-primary btn-full"
              onClick={handleGenerateArt}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <Loader2 size={14} className="spin" />
              ) : (
                <Sparkles size={14} />
              )}
              {isGenerating ? `Generating… ${elapsedSec}s` : "Generate AI Art"}
            </button>
            {isGenerating && (
              <div className="gen-progress">
                <div
                  className="gen-progress-bar"
                  style={{ width: `${Math.min((elapsedSec / 15) * 100, 95)}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Export Buttons */}
        <div className="sidebar-footer">
          <button className="btn btn-outline btn-flex" onClick={handleExportPNG}>
            Export PNG
          </button>
          <button className="btn btn-primary btn-flex" onClick={handleExportPDF}>
            <Download size={14} /> Export PDF
          </button>
        </div>
      </aside>

      {/* -------- Preview -------- */}
      <main className="preview-area">
        <div
          className={`planner-page ${bgImage ? 'has-bg' : ''}`}
          ref={plannerRef}
          style={{
            width: dims.width,
            height: dims.height,
            transform: "scale(0.75)",
          }}
        >
          {/* AI Background */}
          {bgImage && (
            <div
              className="planner-bg-layer"
              style={{
                backgroundImage: `url(${bgImage})`,
              }}
            />
          )}

          {/* Content */}
          <div className="planner-content">
            {/* Header */}
            <div className="planner-header">
              <h2 className="planner-title">
                {layoutType === "daily" && "Daily Planner"}
                {layoutType === "weekly" && "Weekly Planner"}
                {layoutType === "student" && "Student Planner"}
                {layoutType === "minimalist" && "Minimalist Planner"}
              </h2>
              <div className="planner-subtitle">
                <span className="planner-date">{today}</span>
                <div className="day-circles">
                  {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                    <span key={i} className="day-circle">{d}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* ====== DAILY LAYOUT ====== */}
            {layoutType === "daily" && (
              <div className={`planner-grid ${sections.schedule ? "with-schedule" : "no-schedule"}`}>
                {sections.schedule && (
                  <div className="section-box schedule-column">
                    <div className="section-title">Schedule</div>
                    <div className="schedule-list">
                      {[6,7,8,9,10,11,12,1,2,3,4,5,6,7,8,9].map((h, i) => (
                        <div key={i} className="schedule-row">
                          <span className="schedule-hour">{h}:00</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="right-column">
                  {(sections.priorities || sections.habits) && (
                    <div className="row-split">
                      {sections.priorities && (
                        <div className="section-box">
                          <div className="section-title">Top Priorities</div>
                          {[1,2,3].map((n) => (
                            <div key={n} className="checklist-item">
                              <div className="checklist-box" />
                              <div className="checklist-line" />
                            </div>
                          ))}
                        </div>
                      )}
                      {sections.habits && (
                        <div className="section-box">
                          <div className="section-title">Habits</div>
                          {[1,2,3].map((n) => (
                            <div key={n} className="habit-row">
                              <div className="habit-line" />
                              <div className="habit-dots">
                                {["M","T","W","T","F","S","S"].map((d, i) => (
                                  <span key={i} className="habit-dot">{d}</span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {sections.todo && (
                    <div className="section-box" style={{ flex: 2 }}>
                      <div className="section-title">To-Do List</div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 20px" }}>
                        {Array.from({ length: 14 }).map((_, i) => (
                          <div key={i} className="checklist-item">
                            <div className="checklist-box" />
                            <div className="checklist-line" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="row-split" style={{ flex: 1 }}>
                    {sections.notes && (
                      <div className="section-box" style={{ flex: 2 }}>
                        <div className="section-title">Notes &amp; Thoughts</div>
                        {Array.from({ length: 6 }).map((_, i) => (
                          <div key={i} className="notes-line" />
                        ))}
                      </div>
                    )}
                    <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
                      {sections.water && (
                        <div className="section-box">
                          <div className="section-title">Hydration</div>
                          <div className="water-grid">
                            {Array.from({ length: 8 }).map((_, i) => (
                              <div key={i} className="water-glass" />
                            ))}
                          </div>
                        </div>
                      )}
                      {sections.gratitude && (
                        <div className="section-box">
                          <div className="section-title">Gratitude</div>
                          {[1,2,3].map((n) => (
                            <div key={n} className="gratitude-item">
                              <span className="gratitude-num">{n}.</span>
                              <div className="gratitude-line" />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ====== WEEKLY LAYOUT ====== */}
            {layoutType === "weekly" && (
              <div className="weekly-grid">
                {["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map((day) => (
                  <div key={day} className="section-box weekly-day">
                    <div className="section-title">{day}</div>
                    <div className="weekly-day-content">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="checklist-item">
                          <div className="checklist-box" />
                          <div className="checklist-line" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {/* Weekly bottom row */}
                <div className="weekly-bottom">
                  {sections.priorities && (
                    <div className="section-box" style={{ flex: 1 }}>
                      <div className="section-title">Weekly Goals</div>
                      {[1,2,3,4,5].map((n) => (
                        <div key={n} className="checklist-item">
                          <div className="checklist-box" />
                          <div className="checklist-line" />
                        </div>
                      ))}
                    </div>
                  )}
                  {sections.notes && (
                    <div className="section-box" style={{ flex: 1 }}>
                      <div className="section-title">Notes</div>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="notes-line" />
                      ))}
                    </div>
                  )}
                  {sections.habits && (
                    <div className="section-box" style={{ flex: 1 }}>
                      <div className="section-title">Habit Tracker</div>
                      {[1,2,3].map((n) => (
                        <div key={n} className="habit-row">
                          <div className="habit-line" />
                          <div className="habit-dots">
                            {["M","T","W","T","F","S","S"].map((d, i) => (
                              <span key={i} className="habit-dot">{d}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ====== STUDENT LAYOUT ====== */}
            {layoutType === "student" && (
              <div className="student-grid">
                {/* Class Schedule */}
                {sections.schedule && (
                  <div className="section-box student-schedule">
                    <div className="section-title">Class Schedule</div>
                    <div className="student-table">
                      <div className="student-table-header">
                        <span>Time</span><span>Subject</span><span>Room</span>
                      </div>
                      {["8:00","9:00","10:00","11:00","12:00","1:00","2:00","3:00"].map((t, i) => (
                        <div key={i} className="student-table-row">
                          <span className="schedule-hour">{t}</span>
                          <span className="checklist-line" />
                          <span className="checklist-line" style={{ maxWidth: 60 }} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Right side */}
                <div className="student-right">
                  {sections.todo && (
                    <div className="section-box">
                      <div className="section-title">Assignments Due</div>
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="checklist-item">
                          <div className="checklist-box" />
                          <div className="checklist-line" />
                        </div>
                      ))}
                    </div>
                  )}
                  {sections.priorities && (
                    <div className="section-box">
                      <div className="section-title">Study Goals</div>
                      {[1,2,3,4].map((n) => (
                        <div key={n} className="checklist-item">
                          <div className="checklist-box" />
                          <div className="checklist-line" />
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="row-split">
                    {sections.notes && (
                      <div className="section-box" style={{ flex: 1 }}>
                        <div className="section-title">Lecture Notes</div>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="notes-line" />
                        ))}
                      </div>
                    )}
                    {sections.water && (
                      <div className="section-box" style={{ flex: 1 }}>
                        <div className="section-title">Exam Prep</div>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="checklist-item">
                            <div className="checklist-box" />
                            <div className="checklist-line" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ====== MINIMALIST LAYOUT ====== */}
            {layoutType === "minimalist" && (
              <div className="minimalist-grid">
                <div className="section-box" style={{ flex: 1 }}>
                  <div className="section-title">Focus</div>
                  {[1,2,3].map((n) => (
                    <div key={n} style={{ marginBottom: 16 }}>
                      <div className="checklist-item" style={{ marginBottom: 4 }}>
                        <div className="checklist-box" />
                        <div className="checklist-line" />
                      </div>
                      {Array.from({ length: 2 }).map((_, i) => (
                        <div key={i} className="notes-line" style={{ marginLeft: 22 }} />
                      ))}
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
                  <div className="section-box" style={{ flex: 1 }}>
                    <div className="section-title">Tasks</div>
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div key={i} className="checklist-item">
                        <div className="checklist-box" />
                        <div className="checklist-line" />
                      </div>
                    ))}
                  </div>
                  {sections.gratitude && (
                    <div className="section-box">
                      <div className="section-title">Grateful For</div>
                      {[1,2,3].map((n) => (
                        <div key={n} className="gratitude-item">
                          <span className="gratitude-num">{n}.</span>
                          <div className="gratitude-line" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="section-box" style={{ flex: 1 }}>
                  <div className="section-title">Notes</div>
                  {Array.from({ length: 16 }).map((_, i) => (
                    <div key={i} className="notes-line" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
