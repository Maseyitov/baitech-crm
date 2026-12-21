import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { ArrowRight } from "lucide-react";
import { projectQueries } from "@/entities/project";
import { getErrorMessage } from "@/shared/api";
import { pickDone, pickTargets, type PickKind } from "@/shared/config/pick";
import { LOOKUP_PAGE } from "@/shared/lib/lookup";
import { Alert, Button, Card, Field, Select } from "@/shared/ui";

/** «Новый расход → Объект → Далее», как ops/quick_pick.html у бэкенда. */
export function PickProjectPage() {
  const kind = useParams().kind as PickKind;
  const target = pickTargets[kind];
  const navigate = useNavigate();
  const [project, setProject] = useState("");
  const [error, setError] = useState<string>();
  const projects = projectQueries.useList({ ...LOOKUP_PAGE, ordering: "name" });
  if (!target) return <Navigate to="/dashboard" replace />;

  return (
    <Card className="max-w-2xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!project) return setError("Выберите объект.");
          navigate(pickDone(kind, project));
        }}
        className="space-y-3.5"
      >
        <h2 className="font-head text-[20px] leading-tight font-bold">{target.title}</h2>
        {projects.error && <Alert>{getErrorMessage(projects.error)}</Alert>}
        <Field label="Объект" error={error}>
          <Select
            value={project}
            autoFocus
            aria-invalid={!!error}
            onChange={(e) => {
              setProject(e.target.value);
              setError(undefined);
            }}
          >
            <option value="">{projects.isPending ? "Загрузка…" : "—"}</option>
            {projects.data?.results.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary">
            Далее <ArrowRight size={16} />
          </Button>
          <Button onClick={() => navigate(-1)}>Отмена</Button>
        </div>
      </form>
    </Card>
  );
}
