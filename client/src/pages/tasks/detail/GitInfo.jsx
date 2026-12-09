import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { selectGitInfo } from "../../../api/tasks";

export default function GitInfo({ taskId }) {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try { setInfo(await selectGitInfo(taskId)); setError(""); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [taskId]);
  useEffect(() => { load(); }, [load]);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base">Git</CardTitle>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>{loading ? "…" : "Refresh"}</Button>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {error && <p className="text-red-800">{error}</p>}

        {info && !info.linked && (
          <p className="text-muted-foreground">
            No Git repository is linked to this project. Add the Git username and repository name on the project.
          </p>
        )}

        {info?.linked && (
          <>
            <a className="underline" href={`https://github.com/${info.repo}`} target="_blank" rel="noreferrer">{info.repo}</a>
            {info.error ? (
              <p className="text-amber-800">
                Couldn't read GitHub ({info.error}). For a private repository or many lookups, add GITHUB_TOKEN to the server .env.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md border p-3 text-center">
                  <div className="text-2xl font-semibold">{info.commits}</div>
                  <div className="text-xs text-muted-foreground">Commits</div>
                </div>
                <div className="rounded-md border p-3 text-center">
                  <div className="text-2xl font-semibold">{info.pull_requests}</div>
                  <div className="text-xs text-muted-foreground">Pull requests</div>
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Counted by task key <b>{info.key}</b>. Put it in commit messages and pull request titles.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}