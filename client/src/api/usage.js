await loginUser({ email, password });

const { by_state, per_user } = await selectDashboard();
const pieData = by_state.map((s) => ({ name: s.state, y: s.total }));
const barData = per_user.map((u) => ({ name: u.name, y: u.total }));

const { items, total } = await selectTasks({ filter: { project_id: 1, search: "login" }, limit: 10, offset: 0 });

const task = await selectTask(5);
const transitions = await selectTaskTransitions(task);   // buttons for the task page
await updateTaskTransition({ taskId: 5, layoutId: transitions[0].id, data: { reason: "Waiting for API" } });