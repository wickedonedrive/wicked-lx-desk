import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase.js'

const LOGO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAASABIAAD/4QCARXhpZgAATU0AKgAAAAgABAEaAAUAAAABAAAAPgEbAAUAAAABAAAARgEoAAMAAAABAAIAAIdpAAQAAAABAAAATgAAAAAAAABIAAAAAQAAAEgAAAABAAOgAQADAAAAAQABAACgAgAEAAAAAQAAAY6gAwAEAAAAAQAAAHkAAAAA/+0AOFBob3Rvc2hvcCAzLjAAOEJJTQQEAAAAAAAAOEJJTQQlAAAAAAAQ1B2M2Y8AsgTpgAmY7PhCfv/AABEIAHkBjgMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4eLj5OXm5+jp6vHy8/T19vf4+fr/xAAfAQADAQEBAQEBAQEBAAAAAAAAAQIDBAUGBwgJCgv/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2wBDAAICAgICAgMCAgMEAwMDBAUEBAQEBQcFBQUFBQcIBwcHBwcHCAgICAgICAgKCgoKCgoLCwsLCw0NDQ0NDQ0NDQ3/2wBDAQICAgMDAwYDAwYNCQcJDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ3/3QAEABn/2gAMAwEAAhEDEQA/AIP+Chf/AATQ0Hwx4a1X49fs22LabBpiPeeIPC1sWMAtUBaS7sF6xiIZaWD7mzLR7duxvwZj1vWYs+Vf3SZ67ZnH8jX980sUU8TwzIskcilXRgGVlYYIIPBBHUV/FF+2V8HbX4D/ALTHj34aaZF5OlWOpG60tBnamn6hGl3bRgn73lRzCMn1Q96APBo/GPi6LPla5qSZ67buUfyauh0Pxl8TtX1ay0TS/E+rrdajcQ2kIOpTxqZJnCJuYyAAbm5J4Fee1Pa3M9ldQ3ls5SaCRZY2HVXQgqfwIoA/sg/ZM/Y40b9nXQLXUvFHiDVPGvjmeFft2q6lfXE9rbyMPmisbeVykca5KiRlMz8klVOxfsy8s7XULWWyvoknt51KSRuMqynqCKzvDesweI/Dul+IbbHk6pZW97HjkbLiNZF/Rq2qAPxA/wCCn37PM3wx+F5+PXwi8aeJvC7abeW9nqujR65qM1ndreyiNJYBJcv9nkjYgMiYjZOQFZSX/n/n+KvxQus/avGGvzZ6+Zqdy3t3kr+m3/gsRq66b+yD9jJwdV8VaVZj3KJcXOPygr+VWgDpLjxl4vus/atc1KbPXzLuZuv1Y0aXda9rurWOkrqVwJLy4itkeWaQqjTOEBOCTgE5OBmubra8N3K2fiLS7tztWC9t5Cc4wEkU5z+FAH9i37Kv7Ffw
const DAY_OFFSETS = { Tue:1, Wed:2, Thu:3, Fri:4, Sat:5, Sun:6 }
const NUM_TO_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

const TEMPLATE = [
  { day:'Tue', time:'19:30', label:'Evening' },
  { day:'Wed', time:'14:30', label:'Matinee' },
  { day:'Wed', time:'19:30', label:'Evening' },
  { day:'Thu', time:'19:30', label:'Evening' },
  { day:'Fri', time:'19:30', label:'Evening' },
  { day:'Sat', time:'14:30', label:'Matinee' },
  { day:'Sat', time:'19:30', label:'Evening' },
  { day:'Sun', time:'14:30', label:'Matinee' },
]

function getMondayOfWeek(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const dow = d.getDay()
  d.setDate(d.getDate() - (dow === 0 ? 6 : dow - 1))
  return d
}

function buildShows(weeksAhead = 16) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`
  const monday = getMondayOfWeek(today)
  const shows = []
  for (let w = 0; w < weeksAhead; w++) {
    for (const { day, time, label } of TEMPLATE) {
      const d = new Date(monday)
      d.setDate(monday.getDate() + w * 7 + DAY_OFFSETS[day])
      const date = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
      if (date < todayStr) continue
      shows.push({ id:`wicked-${date}-${time.replace(':','')}`, date, time, label })
    }
  }
  return shows.sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time))
}

const STATUSES = {
  free:      { label:'Free',      color:'#16a34a', bg:'#f0fdf4', border:'#bbf7d0', dot:'#16a34a' },
  booked:    { label:'Booked',    color:'#b45309', bg:'#fffbeb', border:'#fde68a', dot:'#d97706' },
  no_guests: { label:'No Guests', color:'#b91c1c', bg:'#fef2f2', border:'#fecaca', dot:'#ef4444' },
}
function blankSeat() { return { status:'free', guest:'', bookedBy:'' } }

async function fetchBookings() { const { data } = await supabase.from('bookings').select('*'); return data || [] }
async function fetchExtras() { const { data } = await supabase.from('extra_shows').select('*'); return data || [] }
async function upsertBooking(show, seatA, seatB) {
  await supabase.from('bookings').upsert({
    id:show.id, show_date:show.date, show_time:show.time, show_label:show.label,
    seat_a_status:seatA.status, seat_a_guest:seatA.guest, seat_a_booked_by:seatA.bookedBy,
    seat_b_status:seatB.status, seat_b_guest:seatB.guest, seat_b_booked_by:seatB.bookedBy,
    deleted:false, updated_at:new Date().toISOString(),
  }, { onConflict:'id' })
}
async function markDeleted(id) { await supabase.from('bookings').upsert({ id, deleted:true, updated_at:new Date().toISOString() }, { onConflict:'id' }) }
async function insertExtra(show) { await supabase.from('extra_shows').insert({ id:show.id, show_date:show.date, show_time:show.time, show_label:show.label }) }
async function deleteExtra(id) { await supabase.from('extra_shows').delete().eq('id', id) }

function Pill({ seat }) {
  const s = STATUSES[seat.status]
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, background:s.bg, color:s.color, border:`1px solid ${s.border}`, borderRadius:20, padding:'3px 9px', fontSize:11, fontFamily:"'DM Mono',monospace", fontWeight:600, whiteSpace:'nowrap' }}>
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
          <button key={k} onClick={() => onChange({...seat, status:k})} style={{ padding:'5px 11px', borderRadius:20, cursor:'pointer', border:`1px solid ${seat.status===k ? v.border : '#e5e7eb'}`, background:seat.status===k ? v.bg : '#fff', color:seat.status===k ? v.color : '#6b7280', fontFamily:"'DM Mono',monospace", fontSize:11, fontWeight:600, transition:'all 0.15s' }}>{v.label}</button>
        ))}
      </div>
      {seat.status==='booked' && (
        <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
          <input placeholder="Guest name" value={seat.guest} onChange={e => onChange({...seat, guest:e.target.value})} style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:6, color:'#111', padding:'7px 10px', fontFamily:"'DM Mono',monospace", fontSize:12, outline:'none', width:'100%', boxSizing:'border-box' }} />
          <input placeholder="Booked by" value={seat.bookedBy} onChange={e => onChange({...seat, bookedBy:e.target.value})} style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:6, color:'#111', padding:'7px 10px', fontFamily:"'DM Mono',monospace", fontSize:12, outline:'none', width:'100%', boxSizing:'border-box' }} />
        </div>
      )}
    </div>
  )
}

function ShowRow({ show, expanded, onToggle, onSeatChange, onDelete }) {
  const d = new Date(show.date + 'T12:00:00')
  const dayShort = NUM_TO_SHORT[d.getDay()].toUpperCase()
  const todayStr = new Date().toISOString().slice(0,10)
  const isToday = show.date === todayStr
  return (
    <div style={{ background:'#fff', border:`1px solid ${isToday ? '#6366f1' : '#e5e7eb'}`, borderRadius:10, overflow:'hidden', boxShadow:expanded?'0 4px 16px rgba(0,0,0,0.07)':'none', transition:'box-shadow 0.2s' }}>
      <div onClick={onToggle} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 14px', cursor:'pointer', userSelect:'none' }}>
        <div style={{ minWidth:46, textAlign:'center', background:isToday?'#6366f1':'#f3f4f6', borderRadius:8, padding:'5px 4px' }}>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:isToday?'#c7d2fe':'#9ca3af' }}>{dayShort}</div>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:17, fontWeight:700, color:isToday?'#fff':'#374151', lineHeight:1.1 }}>{d.getDate()}</div>
        </div>
        <div style={{ flex:1, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:14, fontWeight:600, color:'#111' }}>{show.time}</span>
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, padding:'2px 8px', borderRadius:20, color:show.label==='Evening'?'#6366f1':'#0891b2', background:show.label==='Evening'?'#eef2ff':'#ecfeff', border:`1px solid ${show.label==='Evening'?'#c7d2fe':'#a5f3fc'}` }}>{show.label}</span>
        </div>
        <div style={{ display:'flex', gap:6, alignItems:'center' }}>
          {['Seat A','Seat B'].map((s,i) => (
            <div key={s} style={{ display:'flex', alignItems:'center', gap:3 }}>
              <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'#9ca3af' }}>{i===0?'A':'B'}</span>
              <Pill seat={show.seats[s]} />
            </div>
          ))}
        </div>
        <span style={{ color:'#9ca3af', fontSize:11, marginLeft:4, transform:expanded?'rotate(180deg)':'none', display:'inline-block', transition:'transform 0.2s' }}>▾</span>
      </div>
      {expanded && (
        <div style={{ borderTop:'1px solid #f3f4f6', padding:14, background:'#fafafa' }}>
          <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
            {['Seat A','Seat B'].map(s => (
              <SeatEditor key={s} label={s} seat={show.seats[s]} onChange={data => onSeatChange(show.id, s, data)} />
            ))}
          </div>
          <div style={{ marginTop:10, display:'flex', justifyContent:'flex-end' }}>
            <button onClick={() => onDelete(show.id)} style={{ padding:'4px 10px', borderRadius:6, border:'1px solid #fecaca', background:'transparent', color:'#ef444480', fontSize:10, fontFamily:"'DM Mono',monospace", cursor:'pointer' }}>Remove show</button>
          </div>
        </div>
      )}
    </div>
  )
}

function MonthView({ shows, onShowClick }) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const firstDay = new Date(viewYear, viewMonth, 1)
  const lastDay = new Date(viewYear, viewMonth + 1, 0)
  const cells = []
  for (let i = 0; i < firstDay.getDay(); i++) cells.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)
  const showsByDate = {}
  shows.forEach(s => { if (!showsByDate[s.date]) showsByDate[s.date]=[]; showsByDate[s.date].push(s) })
  const todayStr = today.toISOString().slice(0,10)
  const prevMonth = () => { if (viewMonth===0){setViewMonth(11);setViewYear(y=>y-1)}else setViewMonth(m=>m-1) }
  const nextMonth = () => { if (viewMonth===11){setViewMonth(0);setViewYear(y=>y+1)}else setViewMonth(m=>m+1) }
  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
        <button onClick={prevMonth} style={{ padding:'6px 14px', borderRadius:8, border:'1px solid #e5e7eb', background:'#fff', cursor:'pointer', fontFamily:"'DM Mono',monospace", fontSize:14, color:'#374151' }}>‹</button>
        <div style={{ fontFamily:"'DM Mono',monospace", fontSize:15, fontWeight:700, color:'#111', letterSpacing:'0.04em' }}>{MONTHS[viewMonth]} {viewYear}</div>
        <button onClick={nextMonth} style={{ padding:'6px 14px', borderRadius:8, border:'1px solid #e5e7eb', background:'#fff', cursor:'pointer', fontFamily:"'DM Mono',monospace", fontSize:14, color:'#374151' }}>›</button>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:2, marginBottom:4 }}>
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
          <div key={d} style={{ textAlign:'center', fontFamily:"'DM Mono',monospace", fontSize:9, color:'#9ca3af', letterSpacing:'0.06em', padding:'4px 0', textTransform:'uppercase' }}>{d}</div>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:2 }}>
        {cells.map((day, i) => {
          if (!day) return <div key={i} style={{ minHeight:62, background:'#f9fafb', borderRadius:6 }} />
          const dateStr = `${viewYear}-${String(viewMonth+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
          const dayShows = showsByDate[dateStr] || []
          const isToday = dateStr === todayStr
          const isPast = dateStr < todayStr
          const allNoGuests = dayShows.length>0 && dayShows.every(s=>['Seat A','Seat B'].every(k=>s.seats[k].status==='no_guests'))
          const hasBooked = dayShows.some(s=>['Seat A','Seat B'].some(k=>s.seats[k].status==='booked'))
          const hasFree = dayShows.some(s=>['Seat A','Seat B'].some(k=>s.seats[k].status==='free'))
          return (
            <div key={i} onClick={() => dayShows.length>0 && onShowClick(dateStr)}
              style={{ minHeight:62, background:isToday?'#eef2ff':isPast?'#fafafa':'#fff', borderRadius:6, border:`1px solid ${isToday?'#6366f1':'#e5e7eb'}`, padding:'4px 5px', cursor:dayShows.length>0?'pointer':'default', opacity:isPast?0.5:1 }}
              onMouseEnter={e=>{if(dayShows.length>0)e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.1)'}}
              onMouseLeave={e=>{e.currentTarget.style.boxShadow='none'}}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:11, fontWeight:isToday?700:400, color:isToday?'#6366f1':'#374151', marginBottom:2 }}>{day}</div>
              {dayShows.map(s => (
                <div key={s.id} style={{ fontSize:9, fontFamily:"'DM Mono',monospace", marginBottom:2, padding:'1px 4px', borderRadius:3, background:allNoGuests?'#fef2f2':hasBooked?'#fffbeb':'#f0fdf4', color:allNoGuests?'#b91c1c':hasBooked?'#b45309':'#16a34a' }}>
                  {s.time} {s.label==='Matinee'?'M':'E'}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AddModal({ onClose, onAdd }) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('19:30')
  const [label, setLabel] = useState('Evening')
  const iS = { background:'#fff', border:'1px solid #e5e7eb', borderRadius:6, color:'#111', padding:'9px 12px', fontFamily:"'DM Mono',monospace", fontSize:13, width:'100%', boxSizing:'border-box', outline:'none' }
  const lS = { display:'block', fontFamily:"'DM Mono',monospace", fontSize:10, color:'#6b7280', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:5 }
  return (
    <div style={{ position:'fixed', inset:0, background:'#00000055', zIndex:100, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }} onClick={onClose}>
      <div style={{ background:'#fff', borderRadius:14, padding:24, width:'100%', maxWidth:350, boxShadow:'0 20px 40px rgba(0,0,0,0.15)' }} onClick={e=>e.stopPropagation()}>
        <img src={LOGO} alt="Wicked" style={{ height:'auto', width:130, maxWidth:'35vw' }} />
        <p style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:18 }}>Extra or rescheduled performance</p>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          <div><label style={lS}>Date</label><input type="date" style={iS} value={date} onChange={e=>setDate(e.target.value)}/></div>
          <div><label style={lS}>Time</label><input type="time" style={iS} value={time} onChange={e=>setTime(e.target.value)}/></div>
          <div><label style={lS}>Type</label><select style={iS} value={label} onChange={e=>setLabel(e.target.value)}><option>Evening</option><option>Matinee</option></select></div>
        </div>
        <div style={{ display:'flex', gap:10, marginTop:20 }}>
          <button onClick={onClose} style={{ flex:1, padding:10, borderRadius:8, border:'1px solid #e5e7eb', background:'#fff', color:'#6b7280', fontFamily:"'DM Mono',monospace", fontSize:13, cursor:'pointer' }}>Cancel</button>
          <button onClick={()=>{ if(!date) return; onAdd({date,time,label}); onClose(); }} style={{ flex:1, padding:10, borderRadius:8, border:'none', background:'#111', color:'#fff', fontFamily:"'DM Mono',monospace", fontSize:13, fontWeight:700, cursor:'pointer' }}>Add Show</button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [loading, setLoading]   = useState(true)
  const [bookings, setBookings] = useState({})
  const [extras, setExtras]     = useState([])
  const [expanded, setExpanded] = useState(null)
  const [modal, setModal]       = useState(false)
  const [saving, setSaving]     = useState(false)
  const [saved, setSaved]       = useState(false)
  const [view, setView]         = useState('list')
  const [jumpDate, setJumpDate] = useState(null)

  const baseShows = buildShows()
  const flashSaved = () => { setSaved(true); setTimeout(()=>setSaved(false),2000) }

  useEffect(() => {
    async function load() {
      const [bRows, eRows] = await Promise.all([fetchBookings(), fetchExtras()])
      const bMap = {}
      bRows.forEach(r => { bMap[r.id] = { deleted:r.deleted, 'Seat A':{ status:r.seat_a_status||'free', guest:r.seat_a_guest||'', bookedBy:r.seat_a_booked_by||'' }, 'Seat B':{ status:r.seat_b_status||'free', guest:r.seat_b_guest||'', bookedBy:r.seat_b_booked_by||'' } } })
      setBookings(bMap)
      setExtras(eRows.map(r => ({ id:r.id, date:r.show_date, time:r.show_time, label:r.show_label, seats:{'Seat A':blankSeat(),'Seat B':blankSeat()} })))
      setLoading(false)
    }
    load()
  }, [])

  const allShows = [
    ...baseShows.filter(s => !bookings[s.id]?.deleted).map(s => ({ ...s, seats: { 'Seat A':bookings[s.id]?.['Seat A']??blankSeat(), 'Seat B':bookings[s.id]?.['Seat B']??blankSeat() } })),
    ...extras.map(s => ({ ...s, seats: { 'Seat A':bookings[s.id]?.['Seat A']??s.seats['Seat A'], 'Seat B':bookings[s.id]?.['Seat B']??s.seats['Seat B'] } }))
  ].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time))

  const updateSeat = useCallback(async (showId, seatKey, data) => {
    const show = allShows.find(s=>s.id===showId); if(!show) return
    const newSeats = {...show.seats, [seatKey]:data}
    setBookings(prev => ({ ...prev, [showId]: {...(prev[showId]||{}), [seatKey]:data} }))
    setSaving(true); await upsertBooking(show, newSeats['Seat A'], newSeats['Seat B']); setSaving(false); flashSaved()
  }, [allShows])

  const deleteShow = useCallback(async (showId) => {
    if (baseShows.find(s=>s.id===showId)) { setBookings(prev => ({ ...prev, [showId]: {...(prev[showId]||{}), deleted:true} })); await markDeleted(showId) }
    else { setExtras(prev=>prev.filter(s=>s.id!==showId)); await deleteExtra(showId) }
    if (expanded===showId) setExpanded(null); flashSaved()
  }, [baseShows, expanded])

  const addExtra = useCallback(async ({ date, time, label }) => {
    const id = `extra-${date}-${time.replace(':','')}-${Date.now()}`
    setExtras(prev => [...prev, { id, date, time, label, seats:{'Seat A':blankSeat(),'Seat B':blankSeat()} }])
    await insertExtra({id, date, time, label}); flashSaved()
  }, [])

  const todayStr = new Date().toISOString().slice(0,10)
  const upcomingShows = allShows.filter(s => s.date >= todayStr)

  // Group by month
  const monthGroups = []; const monthMap = {}
  upcomingShows.forEach(s => {
    const d = new Date(s.date+'T12:00:00')
    const key = `${d.getFullYear()}-${d.getMonth()}`
    const label = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
    if (!monthMap[key]) { monthMap[key]=[]; monthGroups.push({key,label}) }
    monthMap[key].push(s)
  })

  const today = new Date()
  const currentMonthKey = `${today.getFullYear()}-${today.getMonth()}`

  const thisWeekMonday = getMondayOfWeek(today).toISOString().slice(0,10)
  const thisWeek = allShows.filter(s => {
    const sMonday = getMondayOfWeek(new Date(s.date+'T12:00:00')).toISOString().slice(0,10)
    return sMonday === thisWeekMonday && s.date >= todayStr
  })
  const freeN = thisWeek.flatMap(s=>['Seat A','Seat B'].map(k=>s.seats[k].status)).filter(v=>v==='free').length
  const bookedN = thisWeek.flatMap(s=>['Seat A','Seat B'].map(k=>s.seats[k].status)).filter(v=>v==='booked').length

  const handleMonthClick = (dateStr) => { setView('list'); setJumpDate(dateStr) }
  useEffect(() => {
    if (!jumpDate) return
    setTimeout(() => {
      const el = document.getElementById(`show-${jumpDate}`)
      if (el) { el.scrollIntoView({ behavior:'smooth', block:'center' }); setJumpDate(null) }
    }, 100)
  }, [jumpDate, view])

  return (
    <div style={{ minHeight:'100vh', background:'#f3f4f6', paddingBottom:60 }}>
      <div style={{ background:'#fff', borderBottom:'1px solid #e5e7eb', padding:'13px 18px', display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:10, boxShadow:'0 1px 4px rgba(0,0,0,0.06)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
         <img src={LOGO} alt="Wicked" style={{ height:'auto', width:130, marginBottom:14, display:'block' }} />
          <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#6b7280', background:'#f3f4f6', border:'1px solid #e5e7eb', padding:'3px 9px', borderRadius:20, letterSpacing:'0.06em' }}>LX DESK · GUEST SEATS</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          {saving && <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'#9ca3af' }}>Saving…</span>}
          {!saving && saved && <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:'#16a34a' }}>✓ Saved</span>}
          <button onClick={()=>setModal(true)} style={{ padding:'7px 15px', borderRadius:8, border:'none', background:'#111', color:'#fff', fontFamily:"'DM Mono',monospace", fontSize:11, fontWeight:600, cursor:'pointer' }}>+ Add Show</button>
        </div>
      </div>

      <div style={{ maxWidth:680, margin:'0 auto', padding:'0 14px' }}>
        <div style={{ display:'flex', gap:10, padding:'14px 0 8px', flexWrap:'wrap' }}>
          {[
            { label:'Shows remaining this week', value:loading?'…':thisWeek.length, color:'#111' },
            { label:'Free seats this week', value:loading?'…':freeN, color:'#16a34a' },
            { label:'Booked this week', value:loading?'…':bookedN, color:'#b45309' },
          ].map(s => (
            <div key={s.label} style={{ flex:1, minWidth:100, background:'#fff', border:'1px solid #e5e7eb', borderRadius:10, padding:'12px 14px' }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:22, fontWeight:700, color:s.color }}>{s.value}</div>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'0.06em', marginTop:3 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:14, padding:'4px 2px 10px', flexWrap:'wrap' }}>
          {Object.entries(STATUSES).map(([k,v]) => (
            <div key={k} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <span style={{ width:7, height:7, borderRadius:'50%', background:v.dot, display:'inline-block' }}/>
              <span style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:'#9ca3af' }}>{v.label}</span>
            </div>
          ))}
        </div>

        <div style={{ display:'flex', gap:4, paddingBottom:12, borderBottom:'1px solid #e5e7eb', marginBottom:16 }}>
          {[['list','List'],['month','Month']].map(([v,l]) => (
            <button key={v} onClick={()=>setView(v)} style={{ padding:'5px 14px', borderRadius:8, border:view===v?'1px solid #e5e7eb':'none', background:view===v?'#fff':'transparent', color:view===v?'#111':'#9ca3af', fontFamily:"'DM Mono',monospace", fontSize:12, cursor:'pointer', boxShadow:view===v?'0 1px 3px rgba(0,0,0,0.07)':'none', transition:'all 0.15s' }}>{l}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign:'center', color:'#9ca3af', padding:40, fontFamily:"'DM Mono',monospace", fontSize:12 }}>Loading…</div>
        ) : view==='month' ? (
          <div style={{ background:'#fff', borderRadius:12, padding:16, border:'1px solid #e5e7eb' }}>
            <MonthView shows={allShows} onShowClick={handleMonthClick} />
          </div>
        ) : monthGroups.length===0 ? (
          <div style={{ textAlign:'center', color:'#9ca3af', padding:50, fontFamily:"'DM Mono',monospace", fontSize:12, background:'#fff', border:'1px dashed #e5e7eb', borderRadius:10 }}>No upcoming shows.</div>
        ) : monthGroups.map(({ key, label }) => (
          <div key={key} style={{ marginBottom:28 }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div style={{ fontFamily:"'DM Mono',monospace", fontSize:14, fontWeight:700, color:key===currentMonthKey?'#111':'#6b7280', letterSpacing:'0.05em', textTransform:'uppercase' }}>{label}</div>
              {key===currentMonthKey && <span style={{ fontFamily:"'DM Mono',monospace", fontSize:9, color:'#6366f1', background:'#eef2ff', border:'1px solid #c7d2fe', padding:'2px 7px', borderRadius:20 }}>CURRENT</span>}
              <div style={{ flex:1, height:1, background:'#e5e7eb' }} />
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {monthMap[key].map(show => (
                <div key={show.id} id={`show-${show.date}`}>
                  <ShowRow show={show} expanded={expanded===show.id} onToggle={()=>setExpanded(expanded===show.id?null:show.id)} onSeatChange={updateSeat} onDelete={deleteShow} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {modal && <AddModal onClose={()=>setModal(false)} onAdd={addExtra} />}
    </div>
  )
}
