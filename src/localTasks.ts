const key = 'bangr.tasks.v1'
type Task = { id: number, title: string, done: number }

export function updateTasks(method: string, path: string, data?: { title?: string, done?: boolean }) {
  const saved = localStorage.getItem(key)
  let tasks: Task[] = saved ? JSON.parse(saved) :
    ['Beber água', 'Fazer uma caminhada', 'Revisar o projeto', 'Ler por 20 minutos']
      .map((title, id) => ({ id, title, done: Number(id === 0) }))

  const id = Number(path.slice(1))
  if (method === 'POST' && data?.title?.trim()) {
    tasks.push({ id: Date.now(), title: data.title.trim(), done: 0 })
  } else if (method === 'PATCH') {
    tasks = tasks.map(task => task.id === id ? { ...task, done: Number(data?.done) } : task)
  } else if (method === 'DELETE') {
    tasks = tasks.filter(task => task.id !== id)
  }
  localStorage.setItem(key, JSON.stringify(tasks))
  return tasks
}
