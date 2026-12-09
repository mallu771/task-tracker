import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { insertUser, updateUser } from "../../api/users";

const selectCls =
  "w-full rounded-md border bg-background px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60";

export default function UserForm({ user, isSelf, onCancel, onSaved }) {
  const editing = !!user;
  const [f, setF] = useState({
    firstName: user?.first_name ?? "",
    lastName: user?.last_name ?? "",
    email: user?.email ?? "",
    password: "",
    role: user?.is_admin ? "admin" : "member",
    status: user?.is_active === false ? "inactive" : "active",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editing) {
        await updateUser({
          id: user.id,
          firstName: f.firstName.trim(),
          lastName: f.lastName.trim(),
          isActive: f.status === "active",
          isAdmin: f.role === "admin",
        });
        onSaved("User updated");
      } else {
        await insertUser({
          firstName: f.firstName.trim(),
          lastName: f.lastName.trim(),
          email: f.email.trim(),
          password: f.password,
          isAdmin: f.role === "admin",
        });
        onSaved("User created");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{editing ? "Edit user" : "Create user"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName">First name</Label>
              <Input id="firstName" value={f.firstName} onChange={set("firstName")} required autoFocus />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input id="lastName" value={f.lastName} onChange={set("lastName")} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={f.email} onChange={set("email")} required disabled={editing} />
              {editing && <p className="text-xs text-muted-foreground">Email can't be changed.</p>}
            </div>

            {!editing && (
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={f.password} onChange={set("password")} required minLength={6} />
                <p className="text-xs text-muted-foreground">At least 6 characters.</p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select id="role" className={selectCls} value={f.role} onChange={set("role")} disabled={isSelf}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {editing && (
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <select id="status" className={selectCls} value={f.status} onChange={set("status")} disabled={isSelf}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            )}
          </div>

          {isSelf && <p className="text-xs text-muted-foreground">You can't change your own role or status.</p>}
          {error && <p className="rounded-md bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save changes" : "Create user"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}