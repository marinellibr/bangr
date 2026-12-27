import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Zap, Check, Plus, Trash2, X } from 'lucide-react'
import './style.css'

type Task = { id: number, title: string, done: number }

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const count = tasks.filter(t => t.done).length
  const percent = tasks.length ? Math.round(count * 100 / tasks.length) : 0

  async function request(method = 'GET', path = '', data?: { title?: string, done?: boolean }) {
    setBusy(true)
    setError(false)
    try {
      if (import.meta.env.MODE === "pages") {
        const { updateTasks } = await import("./localTasks")
        setTasks(updateTasks(method, path, data))
        if (method === "POST") {
          setFilter(0)
          dialog.current?.close()
        }
        return true
      }
      const res = await fetch('/api/tasks' + path, {
        method, body: JSON.stringify(data), headers: {'Content-Type': 'application/json'}
      })
      if (!res.ok) throw Error()
      if (method === 'DELETE') setTasks(list => list.filter(t => '/' + t.id !== path))
      else {
        const result = await res.json()
        if (method === 'GET') setTasks(result)
        if (method === 'PATCH') setTasks(list => list.map(t => t.id === result.id ? result : t))
        if (method === 'POST') {
          setTasks(list => [...list, result])
          setFilter(0)
          dialog.current?.close()
        }
      }
      return true
    } catch {
      setError(true)
      return false
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => { void request() }, [])
  const visible = tasks.filter(t => !filter || t.done === filter - 1)
  return <main>
    <header><strong><Zap fill="currentColor"/>bangr</strong>
      {new Date().toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'})}
    </header>
    <h1>Minhas tarefas</h1>
    <section>
      <b>Seu progresso</b>
      <em>{percent}%</em>
      {count} de {tasks.length} concluídas
      <progress value={percent} max="100" aria-label="Progresso"/>
      <svg viewBox="0 0 150 150" aria-hidden="true">
        <path fill="#ff976a" stroke="black" strokeWidth="3" d="M75 5 87 30 112 13 111 42 141 39 125 65 149 78 123 90 137 116 108 111 108 140 84 123 69 148 59 120 32 135 36 106 7 107 24 84 1 67 29 58 17 31 45 38 48 10 67 30Z"/>
        <g transform="rotate(13 75 75)">
          <ellipse cx="62" cy="61" rx="5" ry="13"/><ellipse cx="87" cy="61" rx="5" ry="13"/>
          <path d="M47 82 Q75 125 103 82" fill="none" stroke="black" strokeWidth="5" strokeLinecap="round"/>
        </g>
      </svg>
    </section>
    <nav>{['Todas','Pendentes','Concluídas'].map((label,i) =>
      <button key={label} aria-pressed={filter===i} onClick={()=>setFilter(i)}>{label}</button>)}</nav>
    {error && <button onClick={()=>request()}>Falha na conexão. Recarregar</button>}
    {!visible.length && !error && <p>{busy ? 'Carregando…' : 'Nenhuma tarefa aqui.'}</p>}
    {visible.map(t => <article key={t.id}>
      <button disabled={busy} aria-pressed={!!t.done} onClick={()=>request('PATCH','/'+t.id,{done:!t.done})}>
        <span>{!!t.done && <Check size={17}/>}</span>{t.title}
      </button>
      <button disabled={busy} aria-label={'Excluir '+t.title} onClick={()=>{
        if (confirm('Excluir “'+t.title+'”?')) void request('DELETE','/'+t.id)
      }}><Trash2 size={18}/></button>
    </article>)}
    <footer><button disabled={busy} onClick={()=>dialog.current?.showModal()}><Plus/>Nova tarefa</button></footer>
    <dialog ref={dialog} aria-label="Nova tarefa">
      <form onSubmit={async event=>{
        event.preventDefault()
        const form = event.currentTarget
        if (await request('POST','',{title:String(new FormData(form).get('title') ?? '')})) form.reset()
      }}>
        <header><b>Nova tarefa</b><button type="button" aria-label="Fechar" onClick={()=>dialog.current?.close()}><X/></button></header>
        <input name="title" autoFocus required pattern=".*\S.*" maxLength={100} placeholder="O que você quer fazer?" aria-label="Título"/>
        {error && <p>Erro ao salvar. Tente novamente.</p>}
        <button disabled={busy}>Adicionar</button>
      </form>
    </dialog>
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
