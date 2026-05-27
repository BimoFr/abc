import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const categoryOptions = [
  { value: 'Kuliah', label: '📚 Kuliah' },
  { value: 'Pekerjaan', label: '💼 Pekerjaan' },
  { value: 'Olahraga', label: '⚽ Olahraga' },
  { value: 'Nongkrong', label: '☕ Nongkrong' },
  { value: 'Belanja', label: '🛍️ Belanja' },
  { value: 'Kesehatan', label: '🏥 Kesehatan' },
  { value: 'Hiburan', label: '🎮 Hiburan' },
  { value: 'Lainnya', label: '📌 Lainnya' },
];

const categoryEmoji = {
  Kuliah: '📚',
  Pekerjaan: '💼',
  Olahraga: '⚽',
  Nongkrong: '☕',
  Belanja: '🛍️',
  Kesehatan: '🏥',
  Hiburan: '🎮',
  Lainnya: '📌',
};

const initialForm = { name: '', category: '', date: '', priority: '' };
const initialErrors = { name: '', category: '', date: '' };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState(initialErrors);
  const [notification, setNotification] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userName, setUserName] = useState(localStorage.getItem('dp_user') || 'Alex');

  useEffect(() => { const saved = localStorage.getItem('theme'); if (saved) setTheme(saved); }, []);
  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); localStorage.setItem('theme', theme); }, [theme]);
  useEffect(() => { const s = localStorage.getItem('tasksList'); if (s) setTasks(JSON.parse(s)); }, []);
  useEffect(() => { localStorage.setItem('tasksList', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { if (!notification) return; const t = setTimeout(() => setNotification(''), 3000); return () => clearTimeout(t); }, [notification]);

  const minDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  const filteredTasks = useMemo(() => {
    let list = [...tasks];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    if (filter === 'pending') list = list.filter(t => !t.completed);
    if (filter === 'completed') list = list.filter(t => t.completed);
    if (sort === 'newest') list.sort((a,b)=> b.id - a.id);
    if (sort === 'oldest') list.sort((a,b)=> a.id - b.id);
    if (sort === 'dateAsc') list.sort((a,b)=> new Date(a.date) - new Date(b.date));
    if (sort === 'dateDesc') list.sort((a,b)=> new Date(b.date) - new Date(a.date));
    if (sort === 'priority') { const score = { High:3, Medium:2, Low:1 }; list.sort((a,b)=> (score[b.priority]||0)-(score[a.priority]||0)); }
    return list;
  }, [tasks, filter, search, sort]);

  const completedCount = tasks.filter(t=>t.completed).length;
  const progress = tasks.length ? Math.round((completedCount/tasks.length)*100) : 0;

  const handleInputChange = (e) => { const { name, value } = e.target; setForm(f=>({...f, [name]: value})); setErrors(err=>({...err, [name]: ''})); };

  const validateForm = () => {
    const next = { ...initialErrors }; let ok = true;
    if (!form.name.trim()) { next.name = 'Nama aktivitas tidak boleh kosong'; ok = false; }
    else if (form.name.trim().length<3) { next.name='Nama minimal 3 karakter'; ok=false; }
    if (!form.category) { next.category='Pilih kategori'; ok=false; }
    if (!form.date) { next.date='Tanggal tidak boleh kosong'; ok=false; } else { const s = new Date(form.date); s.setHours(0,0,0,0); const t = new Date(); t.setHours(0,0,0,0); if (s < t) { next.date='Tidak boleh di masa lalu'; ok=false; } }
    setErrors(next); return ok;
  };

  const handleSubmit = (e) => { e.preventDefault(); if (!validateForm()) return; setIsLoading(true); setTimeout(()=>{ const newTask = { id: Date.now(), name: form.name.trim(), category: form.category, date: form.date, completed:false, priority: form.priority||'Medium' }; setTasks(c=>[newTask,...c]); setForm(initialForm); setFilter('all'); setNotification('Aktivitas ditambahkan'); setIsLoading(false); },700); };

  const handleToggleComplete = (id) => { setTasks(c=>c.map(t=> t.id===id?{...t, completed:!t.completed}:t)); setNotification('Status tugas diperbarui'); };
  const handleDelete = (id) => { if (!confirm('Yakin hapus?')) return; setTasks(c=>c.filter(t=>t.id!==id)); setNotification('Tugas dihapus'); };
  const handleClearAll = () => { if (!tasks.length) return; if (!confirm('Hapus SEMUA tugas?')) return; setTasks([]); setNotification('Semua tugas dihapus'); };
  const handleSetName = (n) => { setUserName(n); localStorage.setItem('dp_user', n); };

  const greeting = useMemo(()=>{ const h = new Date().getHours(); if (h<12) return 'Good Morning'; if (h<18) return 'Good Afternoon'; return 'Good Evening'; }, []);

  const listVariants = { hidden:{}, show:{ transition:{ staggerChildren:0.07 } } };
  const itemVariants = { hidden:{ opacity:0, y:8 }, show:{ opacity:1, y:0 }, exit:{ opacity:0, y:6 } };

  return (
    <div className="relative min-h-screen font-space-grotesk text-slate-100">
      <div className="bg-blob blob-1 pointer-events-none" aria-hidden />
      <div className="bg-blob blob-2 pointer-events-none" aria-hidden />

      <div className="flex">
        <aside className={`transition-all duration-300 ${sidebarOpen? 'w-72':'w-16'} h-screen glass p-4`}> 
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <button onClick={()=>setSidebarOpen(s=>!s)} className="p-2 rounded-md bg-indigo-600 text-white">☰</button>
                {sidebarOpen && <h3 className="text-lg font-bold">DailyPlanner</h3>}
              </div>
              <nav className="space-y-2">
                <button className="flex items-center gap-3 w-full rounded-md px-3 py-2 hover:bg-indigo-600/10">🏠 {sidebarOpen && 'Dashboard'}</button>
                <button className="flex items-center gap-3 w-full rounded-md px-3 py-2 hover:bg-indigo-600/10">🗓️ {sidebarOpen && 'Planner'}</button>
                <button className="flex items-center gap-3 w-full rounded-md px-3 py-2 hover:bg-indigo-600/10">📊 {sidebarOpen && 'Insights'}</button>
              </nav>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center">{userName.charAt(0).toUpperCase()}</div>
                {sidebarOpen && (
                  <div>
                    <div className="font-semibold">{userName}</div>
                    <div className="text-xs text-slate-300">Productive User</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <header className="flex flex-col gap-4 mb-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-indigo-300 tracking-widest">{greeting}, <span className="font-bold">{userName}</span> <span className="wave">👋</span></p>
                  <h1 className="text-3xl md:text-4xl font-extrabold">Dashboard Produktivitas</h1>
                  <p className="text-sm text-slate-300 mt-1">Ringkasan aktivitas dan insight harian.</p>
                </div>

                <div className="space-y-2">
                  <div className="text-sm text-slate-300">Progress: <strong>{progress}%</strong></div>
                  <div className="w-56">
                    <div className="progress-track"><div className="progress-fill" style={{width:`${progress}%`}} /></div>
                  </div>
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.6fr] gap-8">
              <section className="space-y-6">
                <div className="glass p-6 rounded-xl">
                  <form onSubmit={handleSubmit} onReset={handleReset} className="space-y-4">
                    <div className="flex gap-4">
                      <input id="name" name="name" value={form.name} onChange={handleInputChange} placeholder="Nama aktivitas" className="flex-1 rounded-md px-3 py-2 bg-transparent border" />
                      <select name="category" value={form.category} onChange={handleInputChange} className="rounded-md px-3 py-2 bg-transparent border">
                        <option value="">Kategori</option>
                        {categoryOptions.map(o=> <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <select name="priority" value={form.priority} onChange={handleInputChange} className="rounded-md px-3 py-2 bg-transparent border">
                        <option value="">Priority</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>
                    <div className="flex gap-4 items-center">
                      <input type="date" name="date" min={minDate} value={form.date} onChange={handleInputChange} className="rounded-md px-3 py-2 bg-transparent border" />
                      <button type="submit" disabled={isLoading} className="px-4 py-2 rounded-md bg-gradient-to-r from-brand-indigo to-brand-cyan text-white">{isLoading? 'Menyimpan...':'Tambah'}</button>
                      <button type="reset" className="px-4 py-2 rounded-md border">Reset</button>
                    </div>
                  </form>
                </div>

                <div className="glass p-4 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">Daftar Aktivitas</h3>
                    <div className="flex items-center gap-2">
                      <input placeholder="Cari..." value={search} onChange={e=>setSearch(e.target.value)} className="rounded-md px-3 py-2 bg-transparent border" />
                      <select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-md px-3 py-2 bg-transparent border">
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                        <option value="dateAsc">Date ↑</option>
                        <option value="dateDesc">Date ↓</option>
                        <option value="priority">Priority</option>
                      </select>
                    </div>
                  </div>

                  <motion.div initial="hidden" animate="show" variants={listVariants} className="space-y-3">
                    <AnimatePresence>
                      {filteredTasks.length===0 ? (
                        <div className="text-center p-8 rounded-lg border-dashed border glass">
                          <svg className="mx-auto mb-4 h-20 w-20 text-indigo-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C7 2 4 6 4 10c0 4 3 8 8 10 5-2 8-6 8-10 0-4-3-8-8-8z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          <h4 className="font-semibold">Belum ada tugas</h4>
                          <p className="text-sm text-slate-300 mt-1">Tambahkan tugas pertamamu untuk mulai produktif.</p>
                          <div className="mt-4"><button onClick={()=>document.getElementById('name')?.focus()} className="px-4 py-2 rounded-md bg-indigo-600 text-white">Tambah tugas</button></div>
                        </div>
                      ) : (
                        filteredTasks.map(task=> (
                          <motion.article key={task.id} variants={itemVariants} initial="hidden" animate="show" exit="exit" layout className="glass p-4 rounded-md flex items-start justify-between">
                            <div>
                              <div className="inline-flex items-center gap-3 mb-2">
                                <div className="text-2xl">{categoryEmoji[task.category]||'📌'}</div>
                                <div>
                                  <div className={`font-semibold ${task.completed? 'line-through text-slate-400':''}`}>{task.name}</div>
                                  <div className="text-xs text-slate-300">{task.category} • {task.priority||'Medium'}</div>
                                </div>
                              </div>
                              <div className="text-xs text-slate-300">{new Date(task.date).toLocaleDateString()}</div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <motion.button whileTap={{scale:0.95}} onClick={()=>handleToggleComplete(task.id)} className={`px-3 py-1 rounded-md ${task.completed? 'bg-emerald-500 text-white':'bg-emerald-100'}`}>{task.completed? 'Undo':'Done'}</motion.button>
                              <motion.button whileTap={{scale:0.95}} onClick={()=>handleDelete(task.id)} className="px-3 py-1 rounded-md bg-rose-500 text-white">Hapus</motion.button>
                            </div>
                          </motion.article>
                        ))
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {tasks.length>0 && <div className="mt-4 text-center"><button onClick={handleClearAll} className="px-4 py-2 rounded-md bg-rose-500 text-white">Hapus Semua</button></div>}
                </div>
              </section>

              <aside className="space-y-4">
                <div className="glass p-4 rounded-xl">
                  <h4 className="font-semibold">Insight</h4>
                  <div className="mt-3 grid gap-3">
                    <div className="p-3 rounded-md glass">
                      <div className="text-xs text-slate-300">Kategori Terpopuler</div>
                      <div className="font-semibold mt-1">{(() => { const m={}; tasks.forEach(t=>m[t.category]=(m[t.category]||0)+1); const arr=Object.entries(m).sort((a,b)=>b[1]-a[1]); return arr[0]? `${arr[0][0]} (${arr[0][1]})` : '—'; })()}</div>
                    </div>
                    <div className="p-3 rounded-md glass">
                      <div className="text-xs text-slate-300">Task Terdekat</div>
                      <div className="font-semibold mt-1">{(() => { const upcoming = tasks.filter(t=>!t.completed).sort((a,b)=>new Date(a.date)-new Date(b.date))[0]; return upcoming? `${upcoming.name} • ${new Date(upcoming.date).toLocaleDateString()}` : '—'; })()}</div>
                    </div>
                    <div className="p-3 rounded-md glass">
                      <div className="text-xs text-slate-300">Overdue</div>
                      <div className="font-semibold mt-1">{tasks.filter(t=> !t.completed && new Date(t.date) < new Date()).length}</div>
                    </div>
                  </div>
                </div>

                <div className="glass p-4 rounded-xl">
                  <h4 className="font-semibold">Atur Nama</h4>
                  <div className="mt-3 flex gap-2">
                    <input value={userName} onChange={e=>handleSetName(e.target.value)} className="flex-1 rounded-md px-3 py-2 bg-transparent border" />
                    <button onClick={()=>handleSetName(userName)} className="px-3 py-2 rounded-md bg-indigo-600 text-white">Simpan</button>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>

      {notification && <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-emerald-600 px-6 py-3 text-white">{notification}</div>}
    </div>
  );
}
