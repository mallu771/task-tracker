import ProjectForm from "../forms/ProjectForm";

export default function EditTab({ project, onCancel, onSaved }) {
  return <ProjectForm item={project} onCancel={onCancel} onSaved={onSaved} />;
}