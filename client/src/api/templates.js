import { httpReq } from "../helpers/httpReq";

export async function selectTemplates() {
  const data = await httpReq({
    action: "select",
    table: "templates",
    fields: ["id", "title", "description", "template_key"],
  });
  return data.execute;
}

export async function insertTemplate(payload) {
  const data = await httpReq({
    action: "insert",
    table: "templates",
    fields: { title: payload.title, description: payload.description, template_key: payload.templateKey },
  });
  return data.execute;
}

export async function selectTemplateStates(templateId) {
  const data = await httpReq({
    action: "select",
    table: "template_states",
    fields: ["id", "name", "state_key", "is_initial", "is_final"],
    filter: { template_id: templateId },
  });
  return data.execute;
}

export async function insertTemplateState(payload) {
  const data = await httpReq({
    action: "insert",
    table: "template_states",
    fields: {
      template_id: payload.templateId,
      name: payload.name,
      state_key: payload.stateKey,
      is_initial: payload.isInitial,
      is_final: payload.isFinal,
    },
  });
  return data.execute;
}

export async function selectTemplateLayouts(templateId) {
  const data = await httpReq({
    action: "select",
    table: "v_layouts",
    fields: ["id", "title", "layout_key", "from_state_id", "from_state_name", "end_state_id", "end_state_name", "fields"],
    filter: { template_id: templateId },
  });
  return data.execute;
}

export async function insertTemplateLayout(payload) {
  // payload.fields = [{ name, label, type, required, options }]
  const data = await httpReq({
    action: "insert",
    table: "template_layouts",
    fields: {
      template_id: payload.templateId,
      title: payload.title,
      layout_key: payload.layoutKey,
      from_state_id: payload.fromStateId,
      end_state_id: payload.endStateId,
      fields: payload.fields,
    },
  });
  return data.execute;
}

export async function updateTemplate(payload) {
  const data = await httpReq({
    action: "update",
    table: "templates",
    fields: { title: payload.title, description: payload.description },
    filter: { id: payload.id },
  });
  return data.execute;
}

export async function updateTemplateState(payload) {
  const data = await httpReq({
    action: "update",
    table: "template_states",
    fields: { name: payload.name, is_initial: payload.isInitial, is_final: payload.isFinal },
    filter: { id: payload.id },
  });
  return data.execute;
}

export async function updateTemplateLayout(payload) {
  const data = await httpReq({
    action: "update",
    table: "template_layouts",
    fields: {
      title: payload.title,
      from_state_id: payload.fromStateId,
      end_state_id: payload.endStateId,
      fields: payload.fields,
    },
    filter: { id: payload.id },
  });
  return data.execute;
}