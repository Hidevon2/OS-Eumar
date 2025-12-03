"use client";

import React, { useRef, useState } from "react";
import initialData from "./initialData";

type EditableFieldProps = {
  as?: "input" | "textarea";
  value: string;
  onChange: (value: string) => void;
  isEditing: boolean;
  className?: string;
  children?: React.ReactNode;
};

const EditableField: React.FC<EditableFieldProps> = ({
  as = "input",
  value,
  onChange,
  isEditing,
  className,
  children,
}) => {
  if (!isEditing) {
    return children ? <>{children}</> : <span className={className}>{value}</span>;
  }

  const InputTag = as;
  return (
    <InputTag
      className={className}
      value={value}
      onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        onChange(e.target.value)
      }
    />
  );
};

export default function Home() {
  const [isEditing, setIsEditing] = useState(false);
  const [data, setData] = useState(initialData);

  type ProcessInput = {
    id: number;
    label: string;
    arrival: string;
    burst: string;
  };

  type SimulationRow = {
    id: number;
    label: string;
    arrival: number;
    burst: number;
    start: number;
    finish: number;
    waiting: number;
    turnaround: number;
  };

  const initialProcesses: ProcessInput[] = [
    { id: 1, label: "P1", arrival: "0", burst: "5" },
    { id: 2, label: "P2", arrival: "1", burst: "3" },
    { id: 3, label: "P3", arrival: "2", burst: "8" },
  ];

  const [processes, setProcesses] = useState<ProcessInput[]>(initialProcesses);
  const [simulation, setSimulation] = useState<SimulationRow[] | null>(null);
  const [averages, setAverages] = useState<{ waiting: number; turnaround: number } | null>(null);
  const nextProcessId = useRef(4);

  const updateField = (path: string, newValue: string) => {
    setData((prevData) => {
      const newData: any = { ...prevData };
      let current: any = newData;
      const keys = path.split(".");
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = newValue;
      return newData;
    });
  };

  const updateArrayItem = (
    arrayPath: string,
    id: number,
    field: string,
    newValue: string
  ) => {
    setData((prevData) => {
      const newData: any = { ...prevData };
      const keys = arrayPath.split(".");
      let targetArray: any = newData;
      for (const key of keys) {
        targetArray = targetArray[key];
      }

      const index = targetArray.findIndex((item: any) => item.id === id);
      if (index !== -1) {
        targetArray[index] = { ...targetArray[index], [field]: newValue };
      }
      return newData;
    });
  };

  const educationData = data.education ?? [];
  const skillsData = data.skills?.tags ?? [];
  const projectData = data.projects ?? [];

  const handleProcessChange = (
    id: number,
    field: "arrival" | "burst",
    value: string
  ) => {
    setProcesses((prev) =>
      prev.map((proc) =>
        proc.id === id ? { ...proc, [field]: value } : proc
      )
    );
  };

  const addProcess = () => {
    const newId = nextProcessId.current++;
    setProcesses((prev) => [
      ...prev,
      { id: newId, label: `P${newId}`, arrival: "0", burst: "0" },
    ]);
  };

  const removeProcess = (id: number) => {
    setProcesses((prev) => prev.filter((proc) => proc.id !== id));
  };

  const resetProcesses = () => {
    setProcesses(initialProcesses);
    setSimulation(null);
    setAverages(null);
    nextProcessId.current = initialProcesses.length + 1;
  };

  const simulateFCFS = () => {
    const parsed = processes
      .map((proc) => ({
        ...proc,
        arrival: Number(proc.arrival),
        burst: Number(proc.burst),
      }))
      .filter(
        (proc) =>
          Number.isFinite(proc.arrival) &&
          Number.isFinite(proc.burst) &&
          proc.burst >= 0
      );

    if (!parsed.length) {
      setSimulation(null);
      setAverages(null);
      return;
    }

    const ordered = [...parsed].sort(
      (a, b) => a.arrival - b.arrival || a.id - b.id
    );

    let clock = 0;
    const timeline: SimulationRow[] = ordered.map((proc) => {
      if (clock < proc.arrival) clock = proc.arrival;
      const start = clock;
      const finish = start + proc.burst;
      const waiting = start - proc.arrival;
      const turnaround = finish - proc.arrival;
      clock = finish;
      return {
        ...proc,
        start,
        finish,
        waiting,
        turnaround,
      };
    });

    const waitingAvg =
      timeline.reduce((sum, item) => sum + item.waiting, 0) / timeline.length;
    const turnaroundAvg =
      timeline.reduce((sum, item) => sum + item.turnaround, 0) /
      timeline.length;

    setSimulation(timeline);
    setAverages({
      waiting: Number(waitingAvg.toFixed(2)),
      turnaround: Number(turnaroundAvg.toFixed(2)),
    });
  };

  return (
    <div className="App">

      <div className="container">
        <header className="header-grid">
          <div className="header-content">
            <h1>
              <EditableField
                isEditing={isEditing}
                value={data.personalInfo.name}
                onChange={(val) => updateField("personalInfo.name", val)}
              />
          </h1>
            <h3>
              <EditableField
                isEditing={isEditing}
                value={data.personalInfo.title}
                onChange={(val) => updateField("personalInfo.title", val)}
              />
            </h3>
            <br />
            <EditableField
              as="textarea"
              isEditing={isEditing}
              value={data.personalInfo.about}
              onChange={(val) => updateField("personalInfo.about", val)}
            >
              <p>{data.personalInfo.about}</p>
            </EditableField>

            <ul className="contact-list">
              <li>
                <span className="icon-placeholder">📞</span>
                <EditableField
                  isEditing={isEditing}
                  value={data.personalInfo.phone}
                  onChange={(val) => updateField("personalInfo.phone", val)}
                />
             
                <span className="icon-placeholder">✉️</span>
                <EditableField
                  isEditing={isEditing}
                  value={data.personalInfo.email}
                  onChange={(val) => updateField("personalInfo.email", val)}
                />
              </li>
            </ul>
          </div>

          <div className="profile-image-container">
            {isEditing && (
              <input
                type="text"
                placeholder="Image URL"
                value={data.personalInfo.image}
                onChange={(e) =>
                  updateField("personalInfo.image", e.target.value)
                }
                style={{ marginBottom: "10px" }}
              />
            )}
            <img
              src={data.personalInfo.image}
              alt="Profile"
              className="profile-image"
            />
          </div>
        </header>

        <div className="top-split-grid">
          <section className="section-box">
            <h2>Education.</h2>
            {educationData.map((edu) => (
              <div key={edu.id} className="timeline-item">
                <small className="timeline-date">
                  <EditableField
                    isEditing={isEditing}
                    value={edu.date}
                    onChange={(val) =>
                      updateArrayItem("education", edu.id, "date", val)
                    }
                  />
                </small>
                <h3>
                  <EditableField
                    isEditing={isEditing}
                    value={edu.school}
                    onChange={(val) =>
                      updateArrayItem("education", edu.id, "school", val)
                    }
                  />
                </h3>
                <p>
                  <EditableField
                    isEditing={isEditing}
                    value={edu.major}
                    onChange={(val) =>
                      updateArrayItem("education", edu.id, "major", val)
                    }
                  />
                </p>
              </div>
            ))}
          </section>

          <section
            className="section-box"
            style={{ background: "#56c596", color: "#1a1a1d" }}
          >
            <h2 style={{ color: "#1a1a1d" }}>Skills.</h2>
            <div className="skill-tags">
                {skillsData.map((tag, index) => (
                <span
                  key={index}
                  className="tag"
                  style={{ background: "rgba(0,0,0,0.1)" }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <br />
            <h4>Software Mastery:</h4>
            <div className="software-icons">
              <div className="sw-icon pr">Pr</div>
              <div className="sw-icon ae">Ae</div>
              <div className="sw-icon" style={{ color: "#56c596" }}>
                Is
              </div>
              <div className="sw-icon ai">Ai</div>
              <div className="sw-icon ps">Ps</div>
            </div>
          </section>
        </div>

        <div className="bottom-split-grid">
          <main style={{ gridColumn: "1 / -1" }}>
            <section className="fcfs-section">
              <div className="fcfs-header">
                <div>
                  <p className="fcfs-tagline">FCFS Scheduling Simulator</p>
                  <h2 className="fcfs-title">FCFS.</h2>
                </div>
              </div>

              <div className="fcfs-window">
                <div className="fcfs-window-bar">
                  <span className="dot red" />
                  <span className="dot yellow" />
                  <span className="dot green" />
                </div>

                <div className="fcfs-window-body">
                  <div className="fcfs-info-panel">
                    <p>
                      <strong>Algorithm:</strong> First Come, First Served (FCFS)
                    </p>
                    <p>Max Time Unit: 500ms</p>
                    <p>FCFS is inherently non-preemptive.</p>
                  </div>

                  <div className="fcfs-table">
                    <div className="fcfs-row fcfs-head">
                      <span>P</span>
                      <span>Arrival Time (ms)</span>
                      <span>Burst Time (ms)</span>
                      <span>Action</span>
                    </div>
                    {processes.map((proc) => (
                      <div className="fcfs-row" key={proc.id}>
                        <span>{proc.label}</span>
                        <input
                          type="number"
                          min="0"
                          value={proc.arrival}
                          onChange={(e) =>
                            handleProcessChange(proc.id, "arrival", e.target.value)
                          }
                        />
                        <input
                          type="number"
                          min="0"
                          value={proc.burst}
                          onChange={(e) =>
                            handleProcessChange(proc.id, "burst", e.target.value)
                          }
                        />
                        <button
                          type="button"
                          className="fcfs-remove-btn"
                          onClick={() => removeProcess(proc.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="fcfs-actions">
                    <button type="button" className="fcfs-btn primary" onClick={simulateFCFS}>
                      ▶ Simulate FCFS
                    </button>
                    <button type="button" className="fcfs-btn secondary" onClick={addProcess}>
                      ＋ Add Process
                    </button>
                    <button type="button" className="fcfs-btn reset" onClick={resetProcesses}>
                      ↻ Reset
                    </button>
                  </div>

                  {simulation && (
                    <div className="fcfs-results">
                      <h4>Simulation Timeline</h4>
                      <div className="fcfs-results-grid">
                        {simulation.map((row) => (
                          <div key={row.id} className="fcfs-result-card">
                            <h5>{row.label}</h5>
                            <p>
                              Start: <span>{row.start}</span> — Finish: <span>{row.finish}</span>
                            </p>
                            <p>
                              Waiting: <span>{row.waiting}</span>ms
                            </p>
                            <p>
                              Turnaround: <span>{row.turnaround}</span>ms
                            </p>
                          </div>
                        ))}
                      </div>
                      {averages && (
                        <div className="fcfs-averages">
                          <p>Avg Waiting Time: {averages.waiting} ms</p>
                          <p>Avg Turnaround Time: {averages.turnaround} ms</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section>
              <h2>Project.</h2>
              <p className="mb-4">Projects with images and links.</p>
              <div className="project-grid">
                {projectData.map((proj) => (
                  <div key={proj.id} className="project-card">
                    {isEditing && (
                      <input
                        type="text"
                        placeholder="Image URL"
                        value={proj.image}
                        onChange={(e) =>
                          updateArrayItem(
                            "projects",
                            proj.id,
                            "image",
                            e.target.value
                          )
                        }
                      />
                    )}
                    <img
                      src={proj.image}
                      alt={proj.title}
                      className="project-img"
                    />
                    <div className="project-info">
                      {isEditing && (
                        <input
                          type="text"
                          placeholder="Link URL"
                          value={proj.link}
                          onChange={(e) =>
                            updateArrayItem(
                              "projects",
                              proj.id,
                              "link",
                              e.target.value
                            )
                          }
                        />
                      )}
                      <a
                        href={proj.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-link"
                      >
                        <EditableField
                          isEditing={isEditing}
                          value={proj.title}
                          onChange={(val) =>
                            updateArrayItem(
                              "projects",
                              proj.id,
                              "title",
                              val
                            )
                          }
                        />{" "}
                        ↗
                      </a>
                      <EditableField
                        as="textarea"
                        isEditing={isEditing}
                        value={proj.description}
                        onChange={(val) =>
                          updateArrayItem(
                            "projects",
                            proj.id,
                            "description",
                            val
                          )
                        }
                      >
                        <p style={{ fontSize: "0.9rem" }}>{proj.description}</p>
                      </EditableField>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>

        <footer className="footer">
          <h2 className="footer-title">
            Portfolio & <span>Social Media</span>
          </h2>
          <div className="social-links">
            <a
              href={`https://${data.social.facebook}`}
              className="social-text-link"
            target="_blank"
            rel="noopener noreferrer"
          >
              Fb {data.social.facebook}
          </a>
          <a
              href={`https://instagram.com/${data.social.instagram}`}
              className="social-btn ig"
            target="_blank"
            rel="noopener noreferrer"
          >
              📷 {data.social.instagram}
          </a>
        </div>
        </footer>
      </div>
    </div>
  );
}

