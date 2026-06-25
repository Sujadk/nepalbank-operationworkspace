"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FolderKanban,
  CheckSquare,
  Video,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Users,
  ChevronDown,
  ChevronUp,
  Sparkles,
  X,
  ListChecks,
  Wrench,
  Zap,
} from "lucide-react";
import clsx from "clsx";
import type { Task, Meeting } from "@/lib/types";
import type { ProjectSuggestionResult } from "@/lib/ai";

interface ProjectDef {
  name: string;
  description: string;
  lead: string;
  color: string;
  badge: string;
}

const PROJECT_DEFS: ProjectDef[] = [
  {
    name: "NepalBank Everyday Mobile App",
    description:
      "nepalbank retail banking app and self-service portal exposing core banking APIs as governed tools for account management and customer support",
    lead: "Michael Chen",
    color: "border-violet-300 bg-violet-50",
    badge: "bg-violet-100 text-violet-700",
  },
  {
    name: "NepalBank Business Invoicing",
    description:
      "Automated invoice validation and matching for nepalbank business clients to cut payment delays and manual escalations",
    lead: "Alex Rivera",
    color: "border-blue-300 bg-blue-50",
    badge: "bg-blue-100 text-blue-700",
  },
  {
    name: "NepalBank Lending Lead Scoring",
    description:
      "AI-driven lead scoring and loan opportunity evaluation across the nepalbank lending pipeline",
    lead: "Sam Carter",
    color: "border-emerald-300 bg-emerald-50",
    badge: "bg-emerald-100 text-emerald-700",
  },
  {
    name: "NepalBank QR Payments",
    description:
      "QR-based payment and document generation for nepalbank merchants and branches, with PDF output and cloud storage",
    lead: "Alex Rivera",
    color: "border-amber-300 bg-amber-50",
    badge: "bg-amber-100 text-amber-700",
  },
  {
    name: "NepalBank Flex Loan Risk Scoring",
    description:
      "AI risk scoring for NepalBank Flex Loan applications, assessing borrower risk profiles before approval",
    lead: "Sam Carter",
    color: "border-teal-300 bg-teal-50",
    badge: "bg-teal-100 text-teal-700",
  },
  {
    name: "NepalBank Business Onboarding",
    description:
      "RAG-based onboarding assistant that automates business client KYC, FAQ responses, and account activation",
    lead: "Jordan Lee",
    color: "border-pink-300 bg-pink-50",
    badge: "bg-pink-100 text-pink-700",
  },
  {
    name: "nepalbank Knowledge Base",
    description:
      "Internal AI search and knowledge platform for banking ops, compliance, and product teams - indexing, connectors, and enablement",
    lead: "Alex Rivera",
    color: "border-indigo-300 bg-indigo-50",
    badge: "bg-indigo-100 text-indigo-700",
  },
  {
    name: "NepalBank Collections Automation",
    description:
      "Automated reminders and collections workflows for overdue loan and credit accounts at nepalbank",
    lead: "Alex Rivera",
    color: "border-orange-300 bg-orange-50",
    badge: "bg-orange-100 text-orange-700",
  },
  {
    name: "NepalBank Growth Marketing",
    description:
      "Automated lifecycle marketing, cross-sell, and CRM outreach for nepalbank retail and business customers",
    lead: "Sam Carter",
    color: "border-cyan-300 bg-cyan-50",
    badge: "bg-cyan-100 text-cyan-700",
  },
  {
    name: "Automation Core Team",
    description:
      "Weekly cadence, project alignment, tooling coordination, and process reviews for the nepalbank automation team",
    lead: "Jordan Lee",
    color: "border-slate-300 bg-slate-50",
    badge: "bg-slate-100 text-slate-700",
  },
  {
    name: "AI & Digital Banking Initiatives",
    description:
      "Bank-wide AI adoption, digital banking roadmap, all-hands demos, steering committee, and IT integration at nepalbank",
    lead: "Priya Nair",
    color: "border-rose-300 bg-rose-50",
    badge: "bg-rose-100 text-rose-700",
  },
];

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
};

// ── Project AI Suggestions Modal ─────────────────
function ProjectSuggestionsModal({
  project,
  onClose,
}: {
  project: ProjectDef;
  onClose: () => void;
}) {
  const [suggestions, setSuggestions] =
    useState<ProjectSuggestionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/projects/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName: project.name,
          projectDescription: project.description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setSuggestions(data.suggestions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  // Auto-generate on open
  useEffect(() => {
    void generate();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
          <div
            className={clsx(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
              project.badge,
            )}
          >
            <Sparkles size={15} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-slate-800 text-sm truncate">
              {project.name}
            </h2>
            <p className="text-xs text-slate-400">AI Implementation Roadmap</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 size={24} className="animate-spin text-violet-500" />
              <p className="text-sm text-slate-400">
                Generating AI roadmap for this project…
              </p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-red-50 text-red-700 text-sm">
              <AlertTriangle size={14} />
              {error}
              <button
                onClick={generate}
                className="ml-auto text-xs underline hover:no-underline"
              >
                Retry
              </button>
            </div>
          )}

          {suggestions && (
            <div className="space-y-5">
              {/* Complexity + Tools row */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500">Complexity:</span>
                  <span
                    className={clsx(
                      "text-xs font-semibold px-2 py-0.5 rounded-full capitalize",
                      suggestions.complexity === "low" &&
                        "bg-emerald-100 text-emerald-700",
                      suggestions.complexity === "medium" &&
                        "bg-amber-100 text-amber-700",
                      suggestions.complexity === "high" &&
                        "bg-red-100 text-red-700",
                    )}
                  >
                    {suggestions.complexity}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Wrench size={12} className="text-blue-500 shrink-0" />
                  {suggestions.tools.map((tool, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              {/* Phases */}
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-3">
                  <ListChecks size={13} className="text-violet-500" />{" "}
                  Implementation Phases
                </p>
                <div className="space-y-3">
                  {suggestions.phases.map((phase, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-5 h-5 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          {phase.name}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mb-2">
                        {phase.description}
                      </p>
                      <ul className="space-y-1">
                        {phase.tasks.map((task, j) => (
                          <li
                            key={j}
                            className="flex items-start gap-2 text-xs text-slate-600"
                          >
                            <CheckSquare
                              size={11}
                              className="text-violet-400 shrink-0 mt-0.5"
                            />
                            {task}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next Steps */}
              {suggestions.next_steps.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                    <Zap size={13} className="text-amber-500" /> Do This Week
                  </p>
                  <ul className="space-y-1.5">
                    {suggestions.next_steps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-slate-600 bg-amber-50 px-3 py-2 rounded-lg"
                      >
                        <span className="text-amber-500 font-bold shrink-0">
                          →
                        </span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Risks */}
              {suggestions.risks.length > 0 && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
                    <AlertTriangle size={13} className="text-red-500" /> Key
                    Risks
                  </p>
                  <ul className="space-y-1">
                    {suggestions.risks.map((risk, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <span className="text-red-400 shrink-0">!</span>
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={generate}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold text-violet-700 hover:text-violet-900 transition-colors disabled:opacity-50"
          >
            <Sparkles size={12} />
            Regenerate
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedProjects, setExpandedProjects] = useState<
    Record<string, boolean>
  >({});
  const [showAllTasks, setShowAllTasks] = useState<Record<string, boolean>>({});
  const [suggestProject, setSuggestProject] = useState<ProjectDef | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/tasks").then((response) => response.json()),
      fetch("/api/meetings").then((response) => response.json()),
    ])
      .then(([taskData, meetingData]) => {
        setTasks(taskData.tasks ?? []);
        setMeetings(meetingData.meetings ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function toggleProject(projectName: string) {
    setExpandedProjects((prev) => ({
      ...prev,
      [projectName]: !prev[projectName],
    }));
  }

  function toggleTaskList(projectName: string) {
    setShowAllTasks((prev) => ({
      ...prev,
      [projectName]: !prev[projectName],
    }));
  }

  function goToTasks(params: string) {
    router.push(`/tasks?${params}`);
  }

  function openProject(projectName: string) {
    goToTasks(`project=${encodeURIComponent(projectName)}`);
  }

  function openTask(taskId: string) {
    goToTasks(`task=${encodeURIComponent(taskId)}`);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Suggestions modal */}
      {suggestProject && (
        <ProjectSuggestionsModal
          project={suggestProject}
          onClose={() => setSuggestProject(null)}
        />
      )}

      <div>
        <h2 className="text-lg font-bold text-slate-800">Projects</h2>
        <p className="text-sm text-slate-400 mt-0.5">
          {PROJECT_DEFS.length} active projects · {tasks.length} tasks ·{" "}
          {meetings.length} meetings
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {PROJECT_DEFS.map((project) => {
          const projectTasks = tasks.filter(
            (task) => task.project === project.name,
          );
          const projectMeetings = meetings.filter(
            (meeting) => meeting.project === project.name,
          );
          const urgentCount = projectTasks.filter(
            (task) => task.priority === "urgent",
          ).length;
          const pendingCount = projectTasks.filter(
            (task) => task.status === "pending",
          ).length;
          const doneCount = projectTasks.filter(
            (task) => task.status === "done",
          ).length;
          const isExpanded = Boolean(expandedProjects[project.name]);
          const isShowingAllTasks = Boolean(showAllTasks[project.name]);
          const visibleTasks = isShowingAllTasks
            ? projectTasks
            : projectTasks.slice(0, 3);

          return (
            <div
              key={project.name}
              onClick={() => openProject(project.name)}
              role="link"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") openProject(project.name);
              }}
              className={clsx(
                "rounded-xl border-2 p-5 space-y-4 transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
                project.color,
              )}
            >
              <div
                className="flex items-start justify-between gap-3"
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                onClick={(event) => {
                  event.stopPropagation();
                  toggleProject(project.name);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    toggleProject(project.name);
                  }
                }}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-slate-800 text-sm leading-tight hover:text-blue-700 transition-colors">
                      {project.name}
                    </h3>
                    {urgentCount > 0 && (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold hover:bg-red-200 transition-colors"
                        onClick={(event) => {
                          event.stopPropagation();
                          goToTasks(
                            `project=${encodeURIComponent(project.name)}&priority=urgent`,
                          );
                        }}
                        title="Filter urgent tasks"
                      >
                        <AlertTriangle size={10} />
                        {urgentCount} urgent
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleProject(project.name);
                  }}
                  className="inline-flex items-center gap-1.5 shrink-0 mt-0.5 rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-white/70 hover:text-blue-700 transition-colors"
                  title={isExpanded ? "Hide tasks" : "Show tasks"}
                >
                  <FolderKanban size={16} className="text-slate-400" />
                  {isExpanded ? (
                    <ChevronUp size={14} />
                  ) : (
                    <ChevronDown size={14} />
                  )}
                  <span>{isExpanded ? "Hide Tasks" : "Show Tasks"}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <Users size={12} className="text-slate-400" />
                <span className="text-xs text-slate-500">Lead:</span>
                <button
                  type="button"
                  className={clsx(
                    "text-xs font-semibold px-2 py-0.5 rounded-full hover:opacity-80 transition-opacity",
                    project.badge,
                  )}
                  onClick={(event) => {
                    event.stopPropagation();
                    goToTasks(`assignee=${encodeURIComponent(project.lead)}`);
                  }}
                  title={`View tasks assigned to ${project.lead}`}
                >
                  {project.lead}
                </button>
                <button
                  type="button"
                  className="ml-auto flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/80 hover:bg-violet-50 text-violet-700 border border-violet-200 hover:border-violet-300 transition-colors"
                  onClick={(event) => {
                    event.stopPropagation();
                    setSuggestProject(project);
                  }}
                  title="Get AI implementation roadmap"
                >
                  <Sparkles size={11} />
                  AI Roadmap
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                <button
                  type="button"
                  className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                  onClick={(event) => {
                    event.stopPropagation();
                    goToTasks(`project=${encodeURIComponent(project.name)}`);
                  }}
                  title="View all tasks"
                >
                  <CheckSquare size={12} className="text-slate-400" />
                  <span className="font-semibold">
                    {projectTasks.length}
                  </span>{" "}
                  tasks
                </button>

                <span className="text-slate-300">·</span>

                <button
                  type="button"
                  className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                  onClick={(event) => {
                    event.stopPropagation();
                    router.push(
                      `/meetings?project=${encodeURIComponent(project.name)}`,
                    );
                  }}
                  title="View meetings"
                >
                  <Video size={12} className="text-slate-400" />
                  <span className="font-semibold">
                    {projectMeetings.length}
                  </span>{" "}
                  meetings
                </button>

                {pendingCount > 0 && (
                  <>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      className="flex items-center gap-1 text-amber-600 hover:text-amber-800 transition-colors"
                      onClick={(event) => {
                        event.stopPropagation();
                        goToTasks(
                          `project=${encodeURIComponent(project.name)}&status=pending`,
                        );
                      }}
                      title="View pending tasks"
                    >
                      <Clock size={12} />
                      {pendingCount} pending
                    </button>
                  </>
                )}

                {doneCount > 0 && (
                  <>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      className="flex items-center gap-1 text-emerald-600 hover:text-emerald-800 transition-colors"
                      onClick={(event) => {
                        event.stopPropagation();
                        goToTasks(
                          `project=${encodeURIComponent(project.name)}&status=done`,
                        );
                      }}
                      title="View completed tasks"
                    >
                      <CheckCircle2 size={12} />
                      {doneCount} done
                    </button>
                  </>
                )}
              </div>

              <div
                className={clsx(
                  "overflow-hidden transition-all duration-300 ease-in-out",
                  isExpanded
                    ? "max-h-[1200px] opacity-100"
                    : "max-h-0 opacity-0",
                )}
              >
                {projectTasks.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Tasks
                    </p>

                    {visibleTasks.map((task) => (
                      <div
                        key={task.id}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-white/70 hover:bg-white rounded-lg text-xs hover:shadow-sm transition-all group text-left"
                        onClick={(event) => {
                          event.stopPropagation();
                          openTask(task.id);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            event.stopPropagation();
                            openTask(task.id);
                          }
                        }}
                        title={task.title}
                      >
                        {task.status === "done" ? (
                          <CheckCircle2
                            size={12}
                            className="text-emerald-500 shrink-0"
                          />
                        ) : task.status === "ongoing" ? (
                          <Loader2
                            size={12}
                            className="text-blue-500 shrink-0 animate-spin"
                          />
                        ) : (
                          <Clock
                            size={12}
                            className="text-slate-400 shrink-0"
                          />
                        )}

                        <span className="flex-1 truncate text-slate-700 group-hover:text-slate-900">
                          {task.title}
                        </span>

                        <button
                          type="button"
                          className={clsx(
                            "px-1.5 py-0.5 rounded-full text-xs font-medium capitalize shrink-0 hover:opacity-75 transition-opacity",
                            PRIORITY_COLORS[task.priority],
                          )}
                          onClick={(event) => {
                            event.stopPropagation();
                            goToTasks(`priority=${task.priority}`);
                          }}
                          title={`Filter by ${task.priority} priority`}
                        >
                          {task.priority}
                        </button>
                      </div>
                    ))}

                    {projectTasks.length > 3 && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleTaskList(project.name);
                        }}
                        className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 px-3 py-1 transition-colors w-full"
                      >
                        {isShowingAllTasks
                          ? "Show fewer tasks"
                          : `+${projectTasks.length - 3} more tasks`}
                        <ArrowRight size={11} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 italic px-1 pt-1">
                    No tasks yet for this project.
                  </div>
                )}
              </div>

              {!isExpanded && projectTasks.length > 0 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleProject(project.name);
                  }}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-blue-600 transition-colors -mt-2"
                >
                  <ChevronDown size={12} />
                  Show {projectTasks.length} task
                  {projectTasks.length !== 1 ? "s" : ""}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
