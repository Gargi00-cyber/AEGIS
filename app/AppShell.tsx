import { useState, type ReactNode, type RefObject } from "react";
import {
  PanelLeft,
  History,
  LayoutDashboard,
  Settings,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { Brand } from "./Brand";
import { tools } from "./data";
export const routes = [
  "dashboard",
  "file",
  "url",
  "ip",
  "domain",
  "email",
  "password",
  "cve",
  "history",
  "settings",
];
export const labels = [
  "Dashboard",
  ...tools.map((t) => t.name),
  "History",
  "Settings",
];
const icons = [LayoutDashboard, ...tools.map((t) => t.icon), History, Settings];
export function AppShell({
  signedIn,
  page,
  compact,
  children,
  palette,
  search,
  setSearch,
}: {
  signedIn: boolean;
  page: number;
  compact: boolean;
  children: ReactNode;
  palette: RefObject<HTMLDialogElement | null>;
  search: string;
  setSearch: (s: string) => void;
}) {
  const [collapsed, toggle] = useState(false);
  return (
    <div
      className={
        "app " + (collapsed ? "closed " : "") + (compact ? "compact" : "")
      }
    >
      <aside>
        <Brand />
        {routes.map((r, i) => {
          const Icon = icons[i];
          return (
            <div key={r}>
              {(i === 1 || i === 8) && (
                <small>{i === 1 ? "Investigate" : "Workspace"}</small>
              )}
              <a
                href={"#" + r}
                title={labels[i]}
                aria-label={labels[i]}
                aria-current={page === i ? "page" : undefined}
              >
                <Icon />
                <span>{labels[i]}</span>
              </a>
            </div>
          );
        })}
        <a href="#settings" className="profile">
          <strong>A</strong>
          <span>
            {signedIn ? "Signed in" : "Local"}
            <br />
            Analyst
          </span>
        </a>
      </aside>
      <div className="workspace">
        <div className="bar">
          <button
            aria-label="Toggle navigation"
            onClick={() => toggle(!collapsed)}
          >
            <PanelLeft />
          </button>
          <span>AEGIS</span>
          <ChevronRight />
          {labels[page]}
          <button
            className="palette"
            onClick={() => {
              setSearch("");
              palette.current?.showModal();
            }}
          >
            <Search />
            <span>Search tools</span>
            <kbd>Ctrl K</kbd>
          </button>
          <a href="#settings" aria-label="Account settings">
            <small>{signedIn ? "Account" : "Settings"}</small>
          </a>
        </div>
        {children}
      </div>{" "}
      <dialog ref={palette}>
        <div className="row">
          <input
            placeholder="Find a tool…"
            aria-label="Find a tool"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button aria-label="Close" onClick={() => palette.current?.close()}>
            <X />
          </button>
        </div>
        {routes.map(
          (r, i) =>
            labels[i].toLowerCase().includes(search.toLowerCase()) && (
              <a
                key={r}
                href={"#" + r}
                onClick={() => palette.current?.close()}
              >
                {labels[i]}
              </a>
            ),
        )}
      </dialog>
    </div>
  );
}
