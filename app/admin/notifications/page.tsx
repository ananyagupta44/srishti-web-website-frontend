"use client";

import { useState } from "react";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import RecordAction from "@/components/admin/RecordAction";
import { pretty, stamp } from "@/lib/admin";
import { api } from "@/lib/api";

interface Notification { id: number; title: string; message: string; read: boolean; type: string; createdAt: string }
const path = (r: Notification) => "/notifications/" + r.id;

export default function Page() {
  const [unread, setUnread] = useState(false);
  const [version, setVersion] = useState(0);
  const cfg: Config<Notification> = {
    title: "Notifications", subtitle: "Updates sent to your staff account.", noun: "notification",
    listPath: "/notifications?size=25&unreadOnly=" + unread, detailPath: path, idOf: r => r.id,
    toolbar: <>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={unread} onChange={e => setUnread(e.target.checked)} />Unread only</label>
      <RecordAction label="Mark all as read" message="All read" saved={() => setVersion(v => v + 1)}
        request={() => ({ path: "/notifications/read-all", confirm: "Mark all notifications as read?" })} />
    </>,
    columns: [
      { label: "Received", cell: r => stamp(r.createdAt) },
      { label: "Type", cell: r => pretty(r.type) },
      { label: "Subject", cell: r => <span className={r.read ? "" : "font-semibold"}>{r.title}</span> },
      { label: "Status", cell: r => r.read ? "Read" : "Unread" },
    ],
    view: r => <p className="whitespace-pre-wrap">{r.message}</p>,
    actions: [{ label: "Mark read", show: r => !r.read, run: r => api(path(r) + "/read", { method: "PATCH" }), done: "Marked as read." }],
    deletePath: path,
  };
  return <ResourceManager key={version + cfg.listPath} cfg={cfg} />;
}
