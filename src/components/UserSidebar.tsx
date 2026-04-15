import { Brain, Clock, MessageSquare, Tag, Trash2 } from "lucide-react";
import type { UserMemory } from "@/lib/memory-store";
import { IssueTag } from "./IssueTag";

interface UserSidebarProps {
  user: UserMemory | null;
  allUsers: UserMemory[];
  onSelectUser: (userId: string) => void;
  onClearHistory: () => void;
}

export function UserSidebar({ user, allUsers, onSelectUser, onClearHistory }: UserSidebarProps) {
  return (
    <div className="flex h-full w-72 flex-col border-r border-border bg-sidebar">
      {/* Header */}
      <div className="border-b border-sidebar-border p-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-sidebar-foreground">
          <Brain className="h-4 w-4 text-primary" />
          Memory Panel
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">AI learns from every interaction</p>
      </div>

      {/* Current user stats */}
      {user && (
        <div className="border-b border-sidebar-border p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Current User
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium text-sidebar-foreground">{user.userName}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <MessageSquare className="h-3 w-3" /> Interactions
              </span>
              <span className="font-medium text-primary">{user.interactionCount}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> Member since
              </span>
              <span className="text-xs text-sidebar-foreground">
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>

            {/* Issue tags */}
            {user.issueHistory.length > 0 && (
              <div className="pt-2">
                <span className="text-xs text-muted-foreground flex items-center gap-1 mb-1.5">
                  <Tag className="h-3 w-3" /> Past Issues
                </span>
                <div className="flex flex-wrap gap-1">
                  {user.issueHistory.map((tag) => (
                    <IssueTag key={tag} tag={tag} />
                  ))}
                </div>
              </div>
            )}

            {/* Memory strength indicator */}
            <div className="pt-2">
              <span className="text-xs text-muted-foreground mb-1 block">Memory Strength</span>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${Math.min(100, user.interactionCount * 20)}%`,
                  }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                {user.interactionCount === 0
                  ? "No memory yet"
                  : user.interactionCount < 3
                    ? "Building memory..."
                    : user.interactionCount < 5
                      ? "Good memory"
                      : "Strong memory — highly personalized"}
              </span>
            </div>
          </div>

          <button
            onClick={onClearHistory}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md border border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
          >
            <Trash2 className="h-3 w-3" />
            Clear Memory
          </button>
        </div>
      )}

      {/* Past users */}
      <div className="flex-1 overflow-y-auto p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Known Users ({allUsers.length})
        </h3>
        <div className="space-y-1">
          {allUsers.map((u) => (
            <button
              key={u.userId}
              onClick={() => onSelectUser(u.userId)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent ${
                user?.userId === u.userId ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                  {u.userName.charAt(0).toUpperCase()}
                </div>
                <div className="text-left">
                  <div className="font-medium text-xs">{u.userName}</div>
                  <div className="text-[10px] text-muted-foreground">{u.interactionCount} messages</div>
                </div>
              </div>
            </button>
          ))}
          {allUsers.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-4">No users yet. Start a conversation!</p>
          )}
        </div>
      </div>
    </div>
  );
}
