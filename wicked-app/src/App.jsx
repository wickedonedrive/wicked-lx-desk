import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase.js'

// ─── Logo ─────────────────────────────────────────────────────────────────
const LOGO = "data:image/png;base64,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"

// ─── Schedule (named days — no numeric offsets) ───────────────────────────
const DAY_TO_NUM = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 }
const NUM_TO_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]

const TEMPLATE = [
  { day:"Tue", time:"19:30", label:"Evening"  },
  { day:"Wed", time:"14:30", label:"Matinee"  },
  { day:"Wed", time:"19:30", label:"Evening"  },
  { day:"Thu", time:"19:30", label:"Evening"  },
  { day:"Fri", time:"19:30", label:"Evening"  },
  { day:"Sat", time:"14:30", label:"Matinee"  },
  { day:"Sat", time:"19:30", label:"Evening"  },
  { day:"Sun", time:"14:30", label:"Matinee"  },
]

function buildShows(weeksAhead = 14) {
  const today = new Date()
  today.setHours(0,0,0,0)
  const todayStr = today.toISOString().slice(0,10)
  const sunday = new Date(today)
  sunday.setDate(today.getDate() - today.getDay())
  const shows = []
  for (let w = 0; w < weeksAhead; w++) {
    for (const { day, time, label } of TEMPLATE) {
      const d = new Date(sunday)
      d.setDate(sunday.getDate() + w * 7 + DAY_TO_NUM[day])
      const date = d.toISOString().slice(0,10)
      if (date < todayStr) continue
      shows.push({ id: `wicked-${date}-${time.replace(':','')}`, date, time, label })
    }
  }
  return shows.sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time))
}

// ─── Statuses ─────────────────────────────────────────────────────────────
const STATUSES = {
  free:      { label:'Free',      color:'#16a34a', bg:'#f0fdf4', border:'#bbf7d0', dot:'#16a34a' },
  booked:    { label:'Booked',    color:'#b45309', bg:'#fffbeb', border:'#fde68a', dot:'#d97706' },
  no_guests: { label:'No Guests', color:'#b91c1c', bg:'#fef2f2', border:'#fecaca', dot:'#ef4444' },
}

function blankSeat() { return { status:'free', guest:'', bookedBy:'' } }

// ─── Week label ───────────────────────────────────────────────────────────
function getWeekLabel(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const sun = new Date(d); sun.setDate(d.getDate() - d.getDay())
  const sat = new Date(sun); sat.setDate(sun.getDate() + 6)
  const fmt = x => x.toLocaleDateString('en-GB',{day:'numeric',month:'short'})
  const today = new Date(); today.setHours(0,0,0,0)
  const thisSun = new Date(today); thisSun.setDate(today.getDate()-today.getDay())
  const diff = Math.round((sun-thisSun)/(7*864e5))
  const pre = diff===0 ? 'This Week · ' : diff===1 ? 'Next Week · ' : ''
  return `${pre}${fmt(sun)} – ${fmt(sat)}`
}

// ─── Supabase helpers ─────────────────────────────────────────────────────
async function fetchBookings() {
  const { data } = await supabase.from('bookings').select('*')
  return data || []
}
async function fetchExtras() {
  const { data } = await supabase.from('extra_shows').select('*')
  return data || []
}
async function upsertBooking(showId, showDate, showTime, showLabel, seatA, seatB) {
  await supabase.from('bookings').upsert({
    id: showId,
    show_date: showDate,
    show_time: showTime,
    show_label: showLabel,
    seat_a_status: seatA.status,
    seat_a_guest: seatA.guest,
    seat_a_booked_by: seatA.bookedBy,
    seat_b_status: seatB.status,
    seat_b_guest: seatB.guest,
    seat_b_booked_by: seatB.bookedBy,
    deleted: false,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' })
}
async function markDeleted(showId) {
  await supabase.from('bookings').upsert({ id: showId, deleted: true, updated_at: new Date().toISOString() }, { onConflict: 'id' })
}
async function insertExtra(show) {
  await supabase.from('extra_shows').insert({ id: show.id, show_date: show.date, show_time: show.time, show_label: show.label })
}
async function deleteExtra(id) {
  await supabase.from('extra_shows').delete().eq('id', id)
}

// ─── Components ───────────────────────────────────────────────────────────
function Pill({ seat }) {
  const s = STATUSES[seat.status]
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, background:s.bg, color:s.color,
      border:`1px solid ${s.border}`, borderRadius:20, padding:'3px 9px',
      fontSize:11, fontFamily:"'DM Mono',monospace", fontWeight:600, whiteSpace:'nowrap' }}>
      <span style={{ width:6, height:6, borderRadius:'50%', background:s.dot, flexShrink:0 }} />
      {seat.status==='booked' && seat.guest ? seat.guest : s.label}
    </span>
  )
}

function SeatEditor({ label, seat, onChange }) {
  return (
    <div style={{ flex:1, minWidth:190, background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:8, padding:'12px 14px' }}>
      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:10 }}>{label}</div>
      <div style={{ display:'flex', gap:5, marginBottom:10, flexWrap:'wrap' }}>
        {Object.entries(STATUSES).map(([k,v]) => (
          <button key={k} onClick={() => onChange({...seat, status:k})} style={{
            padding:'5px 11px', borderRadius:20, cursor:'pointer',
            border:`1px solid ${seat.status===k ? v.border : '#e5e7eb'}`,
            background:seat.status===k ? v.bg : '#fff',
            color:seat.status===k ? v.color : '#6b7280',
            fontFamily:"'DM Mono',monospace", fontSize:11, fontWeight:600, transition:'all 0.15s'
          }}>{v.label}</button>
        ))}
      </div>
      {seat.status==='booked' && (
        <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
          <input placeholder="Guest name" value={seat.guest}
            onChange={e => onChange({...seat, guest:e.target.value})}
            style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:6, color:'#111',
              padding:'7px 10px', fontFamily:"'DM Mono',monospace", fontSize:12, outline:'none',
              width:'100%', boxSizing:'border-box' }} />
          <input placeholder="Booked by" value={seat.bookedBy}
            onChange={e => onChange({...seat, bookedBy:e.target.value})}
            style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:6, color:'#111',
              padding:'7px 10px', fontFamily:"'DM Mono',monospace", fontSize:12, outline:'none',
              width:'100%', boxSizing:'border-box' }} />
        </div>
      )}
    </div>
  )
}

function ShowCard({ show, expanded, onToggle, onSeatChange, onDelete }) {
  const d = new Date(show.date + 'T12:00:00')
  const dayShort = NUM_TO_SHORT[d.getDay()].toUpperCase()
  const isNow = getWeekLabel(show.date).startsWith('This Week')
  return (
    <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:10,
      overflow:'hidden', boxShadow:expanded?'0 4px 16px rgba(0,0,0,0.07)':'none', transition:'box-shadow 0.2s' }}>
      <div onClick={onToggle} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', cursor:'pointer', userSelect:'none' }}>
        <div style={{ minWidth:46, textAlign:'center', background:isNow?'#111':'#f3f4f6', borderRadius:8, padding:'5px 4px' }}>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:isNow?'#aaa':'#9ca3af' }}>{dayShort}</div>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:17, fontWeight:700, color:isNow?'#fff':'#374151', lineHeight:1.1 }}>{d.getDate()}</div>
        </div>
        <div style={{ flex:1, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:14, fontWeight:600, color:'#111' }}>{show.time}</span>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, padding:'2px 8px', borderRadius:20,
            color:show.label==='Evening'?'#6366f1':'#0891b2',
            background:show.label==='Evening'?'#eef2ff':'#ecfeff',
            border:`1px solid ${show.label==='Evening'?'#c7d2fe':'#a5f3fc'}` }}>{show.label}</span>
        </div>
        <div style={{ display:'flex', gap:6, alignItems:'center' }}>
          {['Seat A','Seat B'].map((s,i) => (
            <div key={s} style={{ display:'flex', alignItems:'center', gap:3 }}>
              <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'#9ca3af' }}>{i===0?'A':'B'}</span>
              <Pill seat={show.seats[s]} />
            </div>
          ))}
        </div>
        <span style={{ color:'#9ca3af', fontSize:11, marginLeft:4,
          transform:expanded?'rotate(180deg)':'none', display:'inline-block', transition:'transform 0.2s' }}>▾</span>
      </div>
      {expanded && (
        <div style={{ borderTop:'1px solid #f3f4f6', padding:14, background:'#fafafa' }}>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            {['Seat A','Seat B'].map(s => (
              <SeatEditor key={s} label={s} seat={show.seats[s]} onChange={data => onSeatChange(show.id, s, data)} />
            ))}
          </div>
          <div style={{ marginTop:10, display:'flex', justifyContent:'flex-end' }}>
            <button onClick={() => onDelete(show.id)} style={{ padding:'4px 10px', borderRadius:6,
              border:'1px solid #fecaca', background:'transparent', color:'#ef444480',
              fontSize:10, fontFamily:"'DM Mono',monospace", cursor:'pointer' }}>Remove show</button>
          </div>
        </div>
      )}
    </div>
  )
}

function AddModal({ onClose, onAdd }) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('19:30')
  const [label, setLabel] = useState('Evening')
  const iS = { background:'#fff', border:'1px solid #e5e7eb', borderRadius:6, color:'#111',
    padding:'9px 12px', fontFamily:"'DM Mono',monospace", fontSize:13, width:'100%', boxSizing:'border-box', outline:'none' }
  const lS = { display:'block', fontFamily:"'DM Mono',monospace", fontSize:10, color:'#6b7280',
    textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:5 }
  return (
    <div style={{ position:'fixed', inset:0, background:'#00000055', zIndex:100,
      display:'flex', alignItems:'center', justifyContent:'center', padding:20 }} onClick={onClose}>
      <div style={{ background:'#fff', borderRadius:14, padding:24, width:'100%', maxWidth:350,
        boxShadow:'0 20px 40px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
        <img src={LOGO} alt="Wicked" style={{ height:24, marginBottom:14 }} />
        <p style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#9ca3af',
          textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:18 }}>Extra or rescheduled performance</p>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div><label style={lS}>Date</label><input type="date" style={iS} value={date} onChange={e=>setDate(e.target.value)}/></div>
          <div><label style={lS}>Time</label><input type="time" style={iS} value={time} onChange={e=>setTime(e.target.value)}/></div>
          <div><label style={lS}>Type</label>
            <select style={iS} value={label} onChange={e=>setLabel(e.target.value)}>
              <option>Evening</option><option>Matinee</option>
            </select>
          </div>
        </div>
        <div style={{ display:'flex', gap:10, marginTop:20 }}>
          <button onClick={onClose} style={{ flex:1, padding:10, borderRadius:8, border:'1px solid #e5e7eb',
            background:'#fff', color:'#6b7280', fontFamily:"'DM Mono',monospace", fontSize:13, cursor:'pointer' }}>Cancel</button>
          <button onClick={()=>{ if(!date) return; onAdd({date,time,label}); onClose(); }}
            style={{ flex:1, padding:10, borderRadius:8, border:'none', background:'#111', color:'#fff',
              fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:700, cursor:'pointer' }}>Add Show</button>
        </div>
      </div>
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [loading, setLoading] = useState(true)
  const [bookings, setBookings] = useState({})   // { showId: { seatA, seatB, deleted } }
  const [extras, setExtras] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [filter, setFilter] = useState('upcoming')

  const baseShows = buildShows()

  const flashSaved = () => { setSaved(true); setTimeout(()=>setSaved(false), 2000) }

  // Load from Supabase on mount
  useEffect(() => {
    async function load() {
      const [bRows, eRows] = await Promise.all([fetchBookings(), fetchExtras()])
      const bMap = {}
      bRows.forEach(r => {
        bMap[r.id] = {
          deleted: r.deleted,
          'Seat A': { status: r.seat_a_status||'free', guest: r.seat_a_guest||'', bookedBy: r.seat_a_booked_by||'' },
          'Seat B': { status: r.seat_b_status||'free', guest: r.seat_b_guest||'', bookedBy: r.seat_b_booked_by||'' },
        }
      })
      setBookings(bMap)
      setExtras(eRows.map(r => ({
        id: r.id, date: r.show_date, time: r.show_time, label: r.show_label,
        seats: { 'Seat A': blankSeat(), 'Seat B': blankSeat() }
      })))
      setLoading(false)
    }
    load()
  }, [])

  // Merge base shows with booking data
  const allShows = [
    ...baseShows
      .filter(s => !bookings[s.id]?.deleted)
      .map(s => ({
        ...s,
        seats: {
          'Seat A': bookings[s.id]?.['Seat A'] ?? blankSeat(),
          'Seat B': bookings[s.id]?.['Seat B'] ?? blankSeat(),
        }
      })),
    ...extras.map(s => ({
      ...s,
      seats: {
        'Seat A': bookings[s.id]?.['Seat A'] ?? s.seats['Seat A'],
        'Seat B': bookings[s.id]?.['Seat B'] ?? s.seats['Seat B'],
      }
    }))
  ].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time))

  const updateSeat = useCallback(async (showId, seatKey, data) => {
    // Find show details
    const show = allShows.find(s => s.id === showId)
    if (!show) return
    const newSeats = { ...show.seats, [seatKey]: data }
    setBookings(prev => ({
      ...prev,
      [showId]: { ...(prev[showId]||{}), [seatKey]: data }
    }))
    setSaving(true)
    await upsertBooking(showId, show.date, show.time, show.label, newSeats['Seat A'], newSeats['Seat B'])
    setSaving(false)
    flashSaved()
  }, [allShows])

  const deleteShow = useCallback(async (showId) => {
    const isBase = baseShows.find(s => s.id === showId)
    if (isBase) {
      setBookings(prev => ({ ...prev, [showId]: { ...(prev[showId]||{}), deleted: true } }))
      await markDeleted(showId)
    } else {
      setExtras(prev => prev.filter(s => s.id !== showId))
      await deleteExtra(showId)
    }
    if (expanded === showId) setExpanded(null)
    flashSaved()
  }, [baseShows, expanded])

  const addExtra = useCallback(async ({ date, time, label }) => {
    const id = `extra-${date}-${time.replace(':','')}-${Date.now()}`
    const show = { id, date, time, label, seats: { 'Seat A': blankSeat(), 'Seat B': blankSeat() } }
    setExtras(prev => [...prev, show])
    await insertExtra({ id, date, time, label })
    flashSaved()
  }, [])

  const todayStr = new Date().toISOString().slice(0,10)
  const visible = allShows.filter(s =>
    filter==='upcoming' ? s.date>=todayStr : filter==='past' ? s.date<todayStr : true
  )

  const weekOrder = []
  const weekGroups = {}
  visible.forEach(s => {
    const wl = getWeekLabel(s.date)
    if (!weekGroups[wl]) { weekGroups[wl]=[]; weekOrder.push(wl) }
    weekGroups[wl].push(s)
  })

  const thisWeek = allShows.filter(s => getWeekLabel(s.date).startsWith('This Week') && s.date>=todayStr)
  const freeN = thisWeek.flatMap(s=>['Seat A','Seat B'].map(k=>s.seats[k].status)).filter(v=>v==='free').length
  const bookedN = thisWeek.flatMap(s=>['Seat A','Seat B'].map(k=>s.seats[k].status)).filter(v=>v==='booked').length

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', paddingBottom:60 }}>
      {/* Header */}
      <div style={{ background:'#fff', borderBottom:'1px solid #e5e7eb', padding:'13px 18px',
        display:'flex', alignItems:'center', justifyContent:'space-between',
        position:'sticky', top:0, zIndex:10, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <img src={LOGO} alt="Wicked" style={{ height:26 }} />
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#6b7280',
            background:'#f3f4f6', border:'1px solid #e5e7eb', padding:'3px 9px',
            borderRadius:20, letterSpacing:'0.06em' }}>LX DESK · GUEST SEATS</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {saving && <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'#9ca3af' }}>Saving…</span>}
          {!saving && saved && <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'#16a34a' }}>✓ Saved</span>}
          <button onClick={()=>setModal(true)} style={{ padding:'7px 15px', borderRadius:8,
            border:'none', background:'#111', color:'#fff', fontFamily:"'DM Mono',monospace",
            fontSize:11, fontWeight:600, cursor:'pointer' }}>+ Add Show</button>
        </div>
      </div>

      <div style={{ maxWidth:660, margin:'0 auto', padding:'0 14px' }}>
        {/* Stats */}
        <div style={{ display:'flex', gap:10, padding:'14px 0 8px', flexWrap:'wrap' }}>
          {[
            { label:'Shows remaining this week', value:loading?'…':thisWeek.length, color:'#111' },
            { label:'Free seats this week',      value:loading?'…':freeN,           color:'#16a34a' },
            { label:'Booked this week',          value:loading?'…':bookedN,          color:'#b45309' },
          ].map(s => (
            <div key={s.label} style={{ flex:1, minWidth:100, background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:'12px 14px' }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:22, fontWeight:700, color:s.color }}>{s.value}</div>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.06em', marginTop:3 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display:'flex', alignItems:'center', gap:14, padding:'4px 2px 10px', flexWrap:'wrap' }}>
          {Object.entries(STATUSES).map(([k,v]) => (
            <div key={k} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <span style={{ width:7, height:7, borderRadius:'50%', background:v.dot, display:'inline-block' }}/>
              <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#9ca3af' }}>{v.label}</span>
            </div>
          ))}
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#d1d5db', marginLeft:'auto' }}>Tap a show to manage →</span>
        </div>

        {/* Filter */}
        <div style={{ display:'flex', gap:4, paddingBottom:12, borderBottom:'1px solid #e5e7eb', marginBottom:16 }}>
          {[['upcoming','Upcoming'],['all','All'],['past','Past']].map(([v,l]) => (
            <button key={v} onClick={()=>setFilter(v)} style={{ padding:'5px 14px', borderRadius:8,
              border:filter===v?'1px solid #e5e7eb':'none',
              background:filter===v?'#fff':'transparent',
              color:filter===v?'#111':'#9ca3af',
              fontFamily:"'DM Mono',monospace", fontSize:12, cursor:'pointer',
              boxShadow:filter===v?'0 1px 3px rgba(0,0,0,0.07)':'none', transition:'all 0.15s' }}>{l}</button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div style={{ textAlign:'center', color:'#9ca3af', padding:40, fontFamily:"'DM Mono',monospace", fontSize:12 }}>Loading…</div>
        ) : weekOrder.length===0 ? (
          <div style={{ textAlign:'center', color:'#9ca3af', padding:50, fontFamily:"'DM Mono',monospace",
            fontSize:12, background:'#fff', border:'1px dashed #e5e7eb', borderRadius:10 }}>No shows in this view.</div>
        ) : weekOrder.map(wl => (
          <div key={wl} style={{ marginBottom:24 }}>
            <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10,
              color:wl.startsWith('This Week')?'#111':'#9ca3af',
              fontWeight:wl.startsWith('This Week')?600:400,
              letterSpacing:'0.1em', textTransform:'uppercase',
              marginBottom:8, paddingBottom:6, borderBottom:'1px solid #e5e7eb' }}>{wl}</div>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {weekGroups[wl].map(show => (
                <ShowCard key={show.id} show={show} expanded={expanded===show.id}
                  onToggle={()=>setExpanded(expanded===show.id ? null : show.id)}
                  onSeatChange={updateSeat} onDelete={deleteShow} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {modal && <AddModal onClose={()=>setModal(false)} onAdd={addExtra} />}
    </div>
  )
}
