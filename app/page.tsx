import {
  CheckSquare,
  Video,
  Workflow,
  Bug,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Loader2,
  ArrowRight,
  FolderKanban,
  Link2,
} from "lucide-react";
import Link from "next/link";
import StatsCard from "@/components/StatsCard";
import { listRecords, countRecords } from "@/lib/storage";
import type { Task, Meeting, DashboardStats } from "@/lib/types";

const ACTIVE_PROJECTS = [
  "NepalBank Everyday Mobile App",
  "NepalBank Business Invoicing",
  "NepalBank Lending Lead Scoring",
  "NepalBank QR Payments",
  "NepalBank Flex Loan Risk Scoring",
  "NepalBank Business Onboarding",
  "nepalbank Knowledge Base",
  "NepalBank Collections Automation",
  "NepalBank Growth Marketing",
  "Automation Core Team",
  "AI & Digital Banking Initiatives",
];

// Server component — reads directly from the file system
function getDashboardStats(): DashboardStats {
  const tasks = listRecords<Task>("tasks");
  return {
    tasks: {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === "pending").length,
      ongoing: tasks.filter((t) => t.status === "ongoing").length,
      done: tasks.filter((t) => t.status === "done").length,
      urgent: tasks.filter((t) => t.priority === "urgent").length,
    },
    meetings: countRecords("meetings"),
    workflows: countRecords("workflows"),
    debugEntries: countRecords("errors"),
    projects: ACTIVE_PROJECTS.length,
  };
}

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-blue-100 text-blue-700",
  high: "bg-amber-100 text-amber-700",
  urgent: "bg-red-100 text-red-700",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <Clock size={13} className="text-slate-400" />,
  ongoing: <Loader2 size={13} className="text-blue-500 animate-spin" />,
  done: <CheckCircle2 size={13} className="text-emerald-500" />,
};

const QUICK_ACTIONS = [
  {
    label: "New Task",
    href: "/tasks?new=1",
    icon: CheckSquare,
    color: "text-blue-600",
    bg: "bg-blue-50 hover:bg-blue-100",
  },
  {
    label: "Capture Meeting",
    href: "/meetings?new=1",
    icon: Video,
    color: "text-violet-600",
    bg: "bg-violet-50 hover:bg-violet-100",
  },
  {
    label: "Build Workflow",
    href: "/workflow",
    icon: Workflow,
    color: "text-emerald-600",
    bg: "bg-emerald-50 hover:bg-emerald-100",
  },
  {
    label: "Debug Issue",
    href: "/debug",
    icon: Bug,
    color: "text-red-600",
    bg: "bg-red-50 hover:bg-red-100",
  },
];

const PHASES = [
  { label: "Phase 1 — Foundation", done: true, active: false },
  { label: "Phase 2 — Task Manager", done: true, active: false },
  { label: "Phase 3 — Meeting Capture", done: true, active: false },
  { label: "Phase 4 — Workflow Assistant", done: true, active: false },
  { label: "Phase 5 — Debug Module", done: true, active: false },
  { label: "Phase 6 — Meeting-Centric Linking", done: true, active: false },
  { label: "Phase 7 — Smart Suggestions", done: false, active: false },
];

export default function DashboardPage() {
  const stats = getDashboardStats();
  const allTasks = listRecords<Task>("tasks");
  const allMeetings = listRecords<Meeting>("meetings");
  const recentTasks = allTasks.slice(0, 5);

  // Project summary: count tasks and meetings per project
  const projectSummary = ACTIVE_PROJECTS.map((name) => ({
    name,
    tasks: allTasks.filter((t) => t.project === name).length,
    meetings: allMeetings.filter((m) => m.project === name).length,
    urgent: allTasks.filter(
      (t) => t.project === name && t.priority === "urgent",
    ).length,
  })).filter((p) => p.tasks > 0 || p.meetings > 0);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-bold">Welcome back!</h2>
        <p className="text-blue-100 text-sm mt-1">
          Welcome back! Your nepalbank operations workspace is ready.
        </p>
        <div className="flex gap-3 mt-4">
          <Link
            href="/tasks?new=1"
            className="inline-flex items-center gap-2 bg-white text-blue-700 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <CheckSquare size={15} />
            Create Task
          </Link>
          <Link
            href="/meetings?new=1"
            className="inline-flex items-center gap-2 bg-blue-500/40 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-500/60 transition-colors"
          >
            <Video size={15} />
            Capture Meeting
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Total Tasks"
          value={stats.tasks.total}
          icon={CheckSquare}
          color="blue"
          description="All tasks"
        />
        <StatsCard
          label="Pending"
          value={stats.tasks.pending}
          icon={Clock}
          color="amber"
          description="Not started"
        />
        <StatsCard
          label="Ongoing"
          value={stats.tasks.ongoing}
          icon={Loader2}
          color="violet"
          description="In progress"
        />
        <StatsCard
          label="Completed"
          value={stats.tasks.done}
          icon={CheckCircle2}
          color="emerald"
          description="Done"
        />
      </div>

      {/* Second row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          label="Urgent Tasks"
          value={stats.tasks.urgent}
          icon={AlertTriangle}
          color="red"
          description="Need immediate attention"
        />
        <StatsCard
          label="Meetings"
          value={stats.meetings}
          icon={Video}
          color="violet"
          description="Captured & processed"
        />
        <StatsCard
          label="Projects"
          value={stats.projects}
          icon={FolderKanban}
          color="emerald"
          description="Active projects"
        />
        <StatsCard
          label="Debug Entries"
          value={stats.debugEntries}
          icon={Bug}
          color="slate"
          description="Issues logged"
        />
      </div>

      {/* Quick Actions + Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-800 text-sm mb-4">
            Quick Actions
          </h3>
          <div className="space-y-2">
            {QUICK_ACTIONS.map(({ label, href, icon: Icon, color, bg }) => (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${bg}`}
              >
                <Icon size={16} className={color} />
                <span className="text-slate-700">{label}</span>
                <ArrowRight size={14} className="ml-auto text-slate-400" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 text-sm">
              Recent Tasks
            </h3>
            <Link
              href="/tasks"
              className="text-xs text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {recentTasks.length === 0 ? (
            <div className="text-center py-10">
              <CheckSquare size={32} className="text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-400">No tasks yet.</p>
              <Link
                href="/tasks?new=1"
                className="mt-3 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
              >
                Create your first task <ArrowRight size={12} />
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTasks.map((task) => (
                <Link
                  key={task.id}
                  href={`/tasks?task=${task.id}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors group"
                >
                  <span>{STATUS_ICONS[task.status]}</span>
                  <div className="flex-1 min-w-0">
                    <span className="block text-sm text-slate-700 truncate group-hover:text-blue-600">
                      {task.title}
                    </span>
                    {task.source_meeting_title && (
                      <span className="flex items-center gap-1 text-xs text-violet-500 mt-0.5">
                        <Link2 size={10} />
                        <span className="truncate">
                          {task.source_meeting_title}
                        </span>
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize shrink-0 ${PRIORITY_COLORS[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                  {task.deadline && (
                    <span className="text-xs text-slate-400 hidden sm:block shrink-0">
                      {new Date(task.deadline).toLocaleDateString("en-PH", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Projects Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-800 text-sm">
            Active Projects
          </h3>
          <Link
            href="/projects"
            className="text-xs text-blue-600 hover:underline flex items-center gap-1"
          >
            View all <ArrowRight size={11} />
          </Link>
        </div>
        <div className="space-y-2">
          {projectSummary.slice(0, 6).map((p) => (
            <div
              key={p.name}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <FolderKanban size={14} className="text-slate-400 shrink-0" />
              <span className="flex-1 text-sm text-slate-700 truncate">
                {p.name}
              </span>
              {p.urgent > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">
                  {p.urgent} urgent
                </span>
              )}
              <span className="text-xs text-slate-400">
                {p.tasks}t · {p.meetings}m
              </span>
            </div>
          ))}
          {projectSummary.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">
              No project data yet.
            </p>
          )}
        </div>
      </div>

      {/* Build Progress */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-800 text-sm mb-4">
          System Build Progress
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {PHASES.map(({ label, done }) => (
            <div
              key={label}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                done
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-50 text-slate-400"
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full shrink-0 ${
                  done ? "bg-emerald-500" : "bg-slate-300"
                }`}
              />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
