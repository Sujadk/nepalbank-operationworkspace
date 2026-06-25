"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  Video,
  Clock,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  FolderKanban,
  User,
} from "lucide-react";
import clsx from "clsx";
import type { Task, Meeting } from "@/lib/types";

// ── People definitions ────────────────────────
interface PersonDef {
  name: string;
  role: string;
  initials: string;
  color: string; // avatar bg
  projects: string[];
}

const PEOPLE: PersonDef[] = [
  {
    name: "Alex Rivera",
    role: "Automation Specialist",
    initials: "AR",
    color: "bg-blue-600",
    projects: [
      "NepalBank Business Invoicing",
      "NepalBank QR Payments",
      "nepalbank Knowledge Base",
      "NepalBank Collections Automation",
      "NepalBank Growth Marketing",
      "Automation Core Team",
    ],
  },
  {
    name: "Jordan Lee",
    role: "AI Team Lead",
    initials: "JL",
    color: "bg-violet-600",
    projects: [
      "NepalBank Everyday Mobile App",
      "NepalBank Business Invoicing",
      "NepalBank Business Onboarding",
      "nepalbank Knowledge Base",
      "NepalBank Collections Automation",
      "Automation Core Team",
      "AI & Digital Banking Initiatives",
    ],
  },
  {
    name: "Sam Carter",
    role: "Automation Specialist",
    initials: "SC",
    color: "bg-emerald-600",
    projects: [
      "NepalBank Lending Lead Scoring",
      "NepalBank Flex Loan Risk Scoring",
      "NepalBank Growth Marketing",
      "Automation Core Team",
    ],
  },
  {
    name: "Michael Chen",
    role: "Founder & CEO",
    initials: "MC",
    color: "bg-slate-700",
    projects: [
      "NepalBank Everyday Mobile App",
      "NepalBank Flex Loan Risk Scoring",
    ],
  },
  {
    name: "Priya Nair",
    role: "AI Program Lead",
    initials: "PN",
    color: "bg-rose-600",
    projects: [
      "NepalBank Business Onboarding",
      "AI & Digital Banking Initiatives",
    ],
  },
  {
    name: "David Kim",
    role: "Technical Advisor",
    initials: "DK",
    color: "bg-teal-600",
    projects: ["nepalbank Knowledge Base", "NepalBank Growth Marketing"],
  },
  {
    name: "Carlos Mendez",
    role: "Risk Specialist",
    initials: "CM",
    color: "bg-amber-600",
    projects: ["NepalBank Lending Lead Scoring"],
  },
  {
    name: "Nina Lopez",
    role: "Data Analyst",
    initials: "NL",
    color: "bg-pink-600",
    projects: ["NepalBank Lending Lead Scoring"],
  },
  {
    name: "Tom Bennett",
    role: "Analyst",
    initials: "TB",
    color: "bg-indigo-600",
    projects: ["NepalBank Flex Loan Risk Scoring"],
  },
  {
    name: "Ryan Park",
    role: "Developer",
    initials: "RP",
    color: "bg-cyan-600",
    projects: ["NepalBank Business Onboarding"],
  },
  {
    name: "Sara Ali",
    role: "Operations",
    initials: "SA",
    color: "bg-orange-600",
    projects: ["NepalBank QR Payments"],
  },
];

const PRIORITY_DOT: Record<string, string> = {
  low: "bg-slate-400",
  medium: "bg-blue-500",
  high: "bg-amber-500",
  urgent: "bg-red-500",
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  pending: <Clock size={11} className="text-slate-400" />,
  ongoing: <Loader2 size={11} className="text-blue-500 animate-spin" />,
  done: <CheckCircle2 size={11} className="text-emerald-500" />,
};

// ── Person Detail Modal ───────────────────────
function PersonModal({
  person,
  tasks,
  meetings,
  onClose,
}: {
  person: PersonDef;
  tasks: Task[];
  meetings: Meeting[];
  onClose: () => void;
}) {
  const router = useRouter();

  const personTasks = tasks.filter(
    (t) =>
      t.assignee?.trim().toLowerCase() === person.name.trim().toLowerCase(),
  );
  const personMeetings = meetings.filter((m) =>
    m.participants?.some(
      (p) => p.trim().toLowerCase() === person.name.trim().toLowerCase(),
    ),
  );

  const urgentCount = personTasks.filter((t) => t.priority === "urgent").length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-4 px-6 py-5 border-b border-slate-100">
          <div
            className={clsx(
              "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-base",
              person.color,
            )}
          >
            {person.initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-slate-800 text-base">
              {person.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{person.role}</p>
            <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <CheckSquare size={11} />
                {personTasks.length} tasks
              </span>
              <span className="flex items-center gap-1">
                <Video size={11} />
                {personMeetings.length} meetings
              </span>
              {urgentCount > 0 && (
                <span className="flex items-center gap-1 text-red-600 font-semibold">
                  <AlertTriangle size={11} />
                  {urgentCount} urgent
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-colors shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Projects */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <FolderKanban size={12} /> Projects
            </p>
            <div className="flex flex-wrap gap-1.5">
              {person.projects.map((proj) => (
                <button
                  key={proj}
                  onClick={() => {
                    router.push(`/tasks?project=${encodeURIComponent(proj)}`);
                    onClose();
                  }}
                  className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-blue-100 hover:text-blue-700 transition-colors font-medium"
                >
                  {proj}
                </button>
              ))}
            </div>
          </div>

          {/* Tasks */}
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <CheckSquare size={12} /> Assigned Tasks ({personTasks.length})
            </p>
            {personTasks.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                No tasks assigned yet.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {personTasks.slice(0, 8).map((task) => (
                  <li key={task.id}>
                    <button
                      onClick={() => {
                        router.push(`/tasks?task=${task.id}`);
                        onClose();
                      }}
                      className="w-full flex items-center gap-2 text-xs text-slate-600 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors text-left"
                    >
                      {STATUS_ICON[task.status]}
                      <span
                        className={clsx(
                          "w-1.5 h-1.5 rounded-full shrink-0",
                          PRIORITY_DOT[task.priority],
                        )}
                      />
                      <span className="flex-1 truncate">{task.title}</span>
                      {task.project && (
                        <span className="text-slate-400 truncate max-w-24 shrink-0">
                          {task.project}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
                {personTasks.length > 8 && (
                  <button
                    onClick={() => {
                      router.push(
                        `/tasks?assignee=${encodeURIComponent(person.name)}`,
                      );
                      onClose();
                    }}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline px-3"
                  >
                    +{personTasks.length - 8} more tasks{" "}
                    <ArrowRight size={11} />
                  </button>
                )}
              </ul>
            )}
          </div>

          {/* Meetings */}
          {personMeetings.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Video size={12} /> Meetings ({personMeetings.length})
              </p>
              <ul className="space-y-1.5">
                {personMeetings.slice(0, 5).map((m) => (
                  <li
                    key={m.id}
                    className="flex items-start gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-lg"
                  >
                    <span className="text-violet-500 shrink-0">🎥</span>
                    <span className="flex-1 truncate">{m.title}</span>
                    {m.date && (
                      <span className="text-slate-400 shrink-0">
                        {new Date(m.date).toLocaleDateString("en-PH", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex gap-2">
          <button
            onClick={() => {
              router.push(`/tasks?assignee=${encodeURIComponent(person.name)}`);
              onClose();
            }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            <CheckSquare size={13} /> View All Tasks
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────
export default function PeoplePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PersonDef | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/tasks").then((r) => r.json()),
      fetch("/api/meetings").then((r) => r.json()),
    ])
      .then(([t, m]) => {
        setTasks(t.tasks ?? []);
        setMeetings(m.meetings ?? []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Enrich each person with live counts
  const enriched = useMemo(
    () =>
      PEOPLE.map((person) => {
        const personTasks = tasks.filter(
          (t) =>
            t.assignee?.trim().toLowerCase() ===
            person.name.trim().toLowerCase(),
        );
        const personMeetings = meetings.filter((m) =>
          m.participants?.some(
            (p) => p.trim().toLowerCase() === person.name.trim().toLowerCase(),
          ),
        );
        return {
          ...person,
          taskCount: personTasks.length,
          meetingCount: personMeetings.length,
          urgentCount: personTasks.filter((t) => t.priority === "urgent")
            .length,
          ongoingCount: personTasks.filter((t) => t.status === "ongoing")
            .length,
        };
      }),
    [tasks, meetings],
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={24} className="animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Modal */}
      {selected && (
        <PersonModal
          person={selected}
          tasks={tasks}
          meetings={meetings}
          onClose={() => setSelected(null)}
        />
      )}

      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-slate-800">People</h2>
        <p className="text-sm text-slate-400 mt-0.5">
          {PEOPLE.length} team members · {tasks.length} total tasks ·{" "}
          {meetings.length} meetings
        </p>
      </div>

      {/* People grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {enriched.map((person) => (
          <button
            key={person.name}
            onClick={() => setSelected(person)}
            className="bg-white rounded-xl border border-slate-200 p-5 text-left hover:shadow-md hover:-translate-y-0.5 transition-all group focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {/* Top row */}
            <div className="flex items-start gap-3 mb-4">
              <div
                className={clsx(
                  "w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-sm",
                  person.color,
                )}
              >
                {person.initials}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-800 text-sm truncate group-hover:text-blue-700 transition-colors">
                  {person.name}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">{person.role}</p>
              </div>
              {person.urgentCount > 0 && (
                <span className="flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold shrink-0">
                  <AlertTriangle size={9} />
                  {person.urgentCount}
                </span>
              )}
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-3 border-t border-slate-50">
              <span className="flex items-center gap-1">
                <CheckSquare size={12} className="text-slate-400" />
                <span className="font-semibold text-slate-700">
                  {person.taskCount}
                </span>{" "}
                tasks
              </span>
              {person.ongoingCount > 0 && (
                <span className="flex items-center gap-1 text-blue-600">
                  <Loader2 size={11} className="animate-spin" />
                  {person.ongoingCount} active
                </span>
              )}
              <span className="flex items-center gap-1">
                <Video size={12} className="text-slate-400" />
                <span className="font-semibold text-slate-700">
                  {person.meetingCount}
                </span>{" "}
                mtgs
              </span>
            </div>

            {/* Projects */}
            <div className="flex flex-wrap gap-1 mt-3">
              {person.projects.slice(0, 3).map((proj) => (
                <span
                  key={proj}
                  className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 truncate max-w-28"
                  title={proj}
                >
                  {proj}
                </span>
              ))}
              {person.projects.length > 3 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-400">
                  +{person.projects.length - 3}
                </span>
              )}
            </div>

            {/* View link */}
            <div className="flex items-center gap-1 mt-3 text-xs text-slate-400 group-hover:text-blue-600 transition-colors">
              <User size={11} />
              View profile
              <ArrowRight size={11} className="ml-auto" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
