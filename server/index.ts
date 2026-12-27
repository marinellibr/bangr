import { DatabaseSync } from 'node:sqlite'
import express from 'express'

const app = express()
const production = process.argv.includes('--production')
const port = Number(process.env.PORT || 3000)

const db = new DatabaseSync(process.env.DB_PATH || 'tasks.sqlite')
if (!db.prepare("SELECT name FROM sqlite_master WHERE name='tasks'").get()) {
  db.exec(`
    CREATE TABLE tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, done INTEGER DEFAULT 0);
    INSERT INTO tasks(title, done) VALUES ('Beber água',1), ('Fazer uma caminhada',0),
      ('Revisar o projeto',0), ('Ler por 20 minutos',0);
  `)
}

app.use(express.json())
app.get('/api/tasks', (_, res) => {
  res.json(db.prepare('SELECT * FROM tasks ORDER BY id').all())
})
app.post('/api/tasks', (req, res) => {
  const title = req.body?.title
  if (typeof title !== 'string' || !title.trim() || title.length > 100) return res.sendStatus(400)
  res.status(201).json(db.prepare('INSERT INTO tasks(title) VALUES (?) RETURNING *').get(title.trim()))
})
app.patch('/api/tasks/:id', (req, res) => {
  const done = req.body?.done
  if (typeof done !== 'boolean') return res.sendStatus(400)
  const task = db.prepare('UPDATE tasks SET done=? WHERE id=? RETURNING *').get(Number(done), req.params.id)
  if (!task) return res.sendStatus(404)
  res.json(task)
})
app.delete('/api/tasks/:id', (req, res) => {
  const result = db.prepare('DELETE FROM tasks WHERE id=?').run(req.params.id)
  res.sendStatus(result.changes ? 204 : 404)
})
app.use('/api', (_, res) => res.sendStatus(404))

if (production) {
  app.use(express.static('dist'))
} else {
  const { createServer } = await import('vite')
  const { default: react } = await import('@vitejs/plugin-react')
  const server = app.listen(port, () => console.log('http://localhost:' + port))
  const vite = await createServer({ plugins: [react()], server: { middlewareMode: true, hmr: { server } } })
  app.use(vite.middlewares)
}
if (production) app.listen(port, () => console.log('http://localhost:' + port))
