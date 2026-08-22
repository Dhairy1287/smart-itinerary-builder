'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  MapPin, Calendar, Clock, Plus, Trash2, GripVertical, ChevronLeft,
  Search, Loader2, AlertCircle, Edit2
} from 'lucide-react'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors,
  DragEndEvent, DragStartEvent, DragOverlay
} from '@dnd-kit/core'
import {
  SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { addStopAction, updateStopAction, deleteStopAction, reorderStopsAction } from '@/lib/actions/tripStopActions'
import type { TripWithStops } from '@/lib/repositories/tripRepository'
import type { CitySearchResult } from '@/lib/repositories/cityRepository'

// ============================================================
// TYPES
// ============================================================

interface BuilderClientProps {
  user: { id: string; name: string; email: string; image?: string | null }
  trip: TripWithStops
}

type StopWithCity = TripWithStops['stops'][number]

// ============================================================
// SORTABLE ITEM COMPONENT
// ============================================================

function SortableStopItem({ 
  stop, 
  onEdit, 
  onDelete 
}: { 
  stop: StopWithCity, 
  onEdit: (stop: StopWithCity) => void, 
  onDelete: (stop: StopWithCity) => void 
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 100 : 1,
    opacity: isDragging ? 0.4 : 1,
  }

  const arrival = new Date(stop.arrivalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const departure = new Date(stop.departureDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const days = Math.max(1, Math.ceil((new Date(stop.departureDate).getTime() - new Date(stop.arrivalDate).getTime()) / (1000 * 60 * 60 * 24)))

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: '#fff', borderRadius: 12, border: '1px solid var(--gt-slate-200)',
        padding: '16px', display: 'flex', alignItems: 'center', gap: 16,
        boxShadow: isDragging ? '0 10px 25px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.05)',
      }}
    >
      <div {...attributes} {...listeners} style={{ cursor: 'grab', color: 'var(--gt-slate-400)' }}>
        <GripVertical size={20} />
      </div>

      <div style={{
        width: 60, height: 60, borderRadius: 8,
        background: stop.city.imageUrl ? `url(${stop.city.imageUrl}) center/cover` : 'var(--gt-slate-200)',
        flexShrink: 0
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 style={{ margin: '0 0 4px', fontSize: '1.0625rem', fontWeight: 600, color: 'var(--gt-navy-900)' }}>
          {stop.city.name}
        </h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.8125rem', color: 'var(--gt-slate-500)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={12} /> {arrival} - {departure}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Clock size={12} /> {days} day{days !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => onEdit(stop)} style={{
          padding: 8, borderRadius: 8, background: 'var(--gt-slate-50)',
          border: '1px solid var(--gt-slate-200)', color: 'var(--gt-slate-600)',
          cursor: 'pointer'
        }}>
          <Edit2 size={16} />
        </button>
        <button onClick={() => onDelete(stop)} style={{
          padding: 8, borderRadius: 8, background: '#fef2f2',
          border: '1px solid #fecaca', color: '#dc2626',
          cursor: 'pointer'
        }}>
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export function BuilderClient({ user, trip }: BuilderClientProps) {
  const router = useRouter()
  const [stops, setStops] = useState<StopWithCity[]>(trip.stops)
  
  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingStop, setEditingStop] = useState<StopWithCity | null>(null)
  
  // Stop Inputs
  const [citySearch, setCitySearch] = useState('')
  const [cityResults, setCityResults] = useState<CitySearchResult[]>([])
  const [selectedCity, setSelectedCity] = useState<CitySearchResult | null>(null)
  const [arrivalDate, setArrivalDate] = useState('')
  const [departureDate, setDepartureDate] = useState('')
  
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Dnd State
  const [activeId, setActiveId] = useState<string | null>(null)

  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // Fetch cities
  useEffect(() => {
    if (!citySearch.trim()) {
      setCityResults([])
      return
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/cities?q=${encodeURIComponent(citySearch)}`)
        const json = await res.json()
        if (json.success) setCityResults(json.data)
      } catch (e) {
        console.error('Failed to search cities', e)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [citySearch])

  function openNewForm() {
    setEditingStop(null)
    setSelectedCity(null)
    setCitySearch('')
    setArrivalDate('')
    setDepartureDate('')
    setFormError(null)
    setIsFormOpen(true)
  }

  function openEditForm(stop: StopWithCity) {
    setEditingStop(stop)
    setSelectedCity(stop.city as any)
    setCitySearch(stop.city.name)
    setArrivalDate(new Date(stop.arrivalDate).toISOString().split('T')[0])
    setDepartureDate(new Date(stop.departureDate).toISOString().split('T')[0])
    setFormError(null)
    setIsFormOpen(true)
  }

  async function handleSaveStop() {
    if (!selectedCity || !arrivalDate || !departureDate) {
      setFormError('Please fill in all fields.')
      return
    }
    
    setIsSubmitting(true)
    setFormError(null)
    
    try {
      if (editingStop) {
        // Update
        const res = await updateStopAction({
          stopId: editingStop.id,
          tripId: trip.id,
          cityId: selectedCity.id,
          arrivalDate,
          departureDate
        })
        if (res.success) {
          setStops(prev => prev.map(s => s.id === editingStop.id ? (res as any).data : s))
          setIsFormOpen(false)
        } else {
          setFormError(res.error?.message || 'Failed to update stop')
        }
      } else {
        // Add
        const res = await addStopAction({
          tripId: trip.id,
          cityId: selectedCity.id,
          arrivalDate,
          departureDate
        })
        if (res.success) {
          setStops(prev => [...prev, (res as any).data])
          setIsFormOpen(false)
        } else {
          setFormError(res.error?.message || 'Failed to add stop')
        }
      }
    } catch {
      setFormError('An unexpected error occurred.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDeleteStop(stop: StopWithCity) {
    if (!confirm(`Are you sure you want to remove ${stop.city.name}?`)) return
    
    try {
      const res = await deleteStopAction({ stopId: stop.id, tripId: trip.id })
      if (res.success) {
        setStops(prev => prev.filter(s => s.id !== stop.id))
      } else {
        alert(res.error?.message || 'Failed to delete stop')
      }
    } catch {
      alert('An error occurred deleting the stop.')
    }
  }

  // Drag and drop handlers
  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string)
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)

    if (over && active.id !== over.id) {
      const oldIndex = stops.findIndex(s => s.id === active.id)
      const newIndex = stops.findIndex(s => s.id === over.id)
      
      const newStops = arrayMove(stops, oldIndex, newIndex)
      setStops(newStops)
      
      // Persist order
      try {
        const orderData = newStops.map((s, i) => ({ id: s.id, order: i }))
        await reorderStopsAction({ tripId: trip.id, stops: orderData })
      } catch (e) {
        console.error('Failed to reorder stops', e)
        // Optionally revert state here on failure
      }
    }
  }

  const activeStop = useMemo(() => stops.find(s => s.id === activeId), [activeId, stops])

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--gt-slate-50)',
      fontFamily: 'var(--font-sans)', display: 'flex', flexDirection: 'column'
    }}>
      {/* Header */}
      <header style={{
        background: '#fff', borderBottom: '1px solid var(--gt-slate-200)',
        padding: '0 24px', height: 64, display: 'flex', alignItems: 'center'
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', width: '100%', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Link href="/trips" style={{ display: 'flex', alignItems: 'center', color: 'var(--gt-slate-500)', textDecoration: 'none' }}>
            <ChevronLeft size={20} /> Back
          </Link>
          <div style={{ width: 1, height: 24, background: 'var(--gt-slate-200)' }} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--gt-navy-900)' }}>
            {trip.name}
          </h1>
          <span style={{ fontSize: '0.875rem', color: 'var(--gt-slate-500)' }}>
            {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
          </span>
        </div>
      </header>

      {/* Main Workspace */}
      <main style={{ flex: 1, maxWidth: 1280, margin: '0 auto', width: '100%', padding: '32px 24px', display: 'flex', gap: 32, alignItems: 'flex-start' }}>
        
        {/* Left: Stops List */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--gt-navy-900)' }}>Travel Stops</h2>
            {!isFormOpen && (
              <button onClick={openNewForm} className="gt-btn gt-btn-primary" style={{ padding: '8px 16px', width: 'auto' }}>
                <Plus size={16} /> Add Stop
              </button>
            )}
          </div>

          {stops.length === 0 ? (
            <div style={{ background: '#fff', borderRadius: 12, border: '1px dashed var(--gt-slate-300)', padding: '40px', textAlign: 'center' }}>
              <MapPin size={40} style={{ color: 'var(--gt-slate-300)', margin: '0 auto 16px' }} />
              <h3 style={{ margin: '0 0 8px', fontSize: '1.125rem', fontWeight: 600 }}>No stops yet</h3>
              <p style={{ margin: '0 0 16px', color: 'var(--gt-slate-500)' }}>Add your first destination to start building your itinerary.</p>
              <button onClick={openNewForm} className="gt-btn gt-btn-primary" style={{ width: 'auto' }}>
                <Plus size={16} /> Add Stop
              </button>
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <SortableContext items={stops.map(s => s.id)} strategy={verticalListSortingStrategy}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {stops.map(stop => (
                    <SortableStopItem key={stop.id} stop={stop} onEdit={openEditForm} onDelete={handleDeleteStop} />
                  ))}
                </div>
              </SortableContext>
              <DragOverlay>
                {activeStop ? (
                  <div style={{
                    background: '#fff', borderRadius: 12, border: '1px solid var(--gt-indigo-500)',
                    padding: '16px', display: 'flex', alignItems: 'center', gap: 16,
                    boxShadow: '0 20px 40px rgba(0,0,0,0.2)', cursor: 'grabbing', opacity: 0.9
                  }}>
                    <GripVertical size={20} color="var(--gt-indigo-500)" />
                    <div style={{ width: 60, height: 60, borderRadius: 8, background: activeStop.city.imageUrl ? `url(${activeStop.city.imageUrl}) center/cover` : 'var(--gt-slate-200)' }} />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 4px', fontSize: '1.0625rem', fontWeight: 600 }}>{activeStop.city.name}</h4>
                    </div>
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          )}
        </div>

        {/* Right: Form Panel */}
        {isFormOpen && (
          <div style={{ 
            width: 400, background: '#fff', borderRadius: 16, border: '1px solid var(--gt-slate-200)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.05)', padding: '24px', flexShrink: 0,
            position: 'sticky', top: 96
          }}>
            <h3 style={{ margin: '0 0 20px', fontSize: '1.125rem', fontWeight: 600, color: 'var(--gt-navy-900)' }}>
              {editingStop ? 'Edit Stop' : 'Add Travel Stop'}
            </h3>

            {formError && (
              <div className="gt-alert gt-alert-error" style={{ marginBottom: 16 }}>
                <AlertCircle size={14} /> <span>{formError}</span>
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label className="gt-label">City</label>
              <div className="gt-input-wrapper">
                <Search size={16} className="gt-input-icon" />
                <input 
                  type="text" 
                  className="gt-input has-icon" 
                  placeholder="Search cities..."
                  value={citySearch}
                  onChange={e => {
                    setCitySearch(e.target.value)
                    setSelectedCity(null)
                  }}
                />
              </div>
              
              {/* City Results Dropdown */}
              {!selectedCity && cityResults.length > 0 && (
                <div style={{ 
                  marginTop: 4, background: '#fff', border: '1px solid var(--gt-slate-200)',
                  borderRadius: 8, maxHeight: 200, overflowY: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                  {cityResults.map(city => (
                    <div 
                      key={city.id} 
                      onClick={() => {
                        setSelectedCity(city)
                        setCitySearch(city.name)
                        setCityResults([])
                      }}
                      style={{ padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid var(--gt-slate-100)', display: 'flex', alignItems: 'center', gap: 10 }}
                    >
                      <MapPin size={14} color="var(--gt-slate-400)" />
                      <div>
                        <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{city.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--gt-slate-400)' }}>{city.country}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
              <div>
                <label className="gt-label">Arrival</label>
                <input 
                  type="date" 
                  className="gt-input" 
                  value={arrivalDate} 
                  min={new Date(trip.startDate).toISOString().split('T')[0]}
                  max={new Date(trip.endDate).toISOString().split('T')[0]}
                  onChange={e => setArrivalDate(e.target.value)} 
                />
              </div>
              <div>
                <label className="gt-label">Departure</label>
                <input 
                  type="date" 
                  className="gt-input" 
                  value={departureDate} 
                  min={arrivalDate || new Date(trip.startDate).toISOString().split('T')[0]}
                  max={new Date(trip.endDate).toISOString().split('T')[0]}
                  onChange={e => setDepartureDate(e.target.value)} 
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button 
                onClick={() => setIsFormOpen(false)} 
                className="gt-btn gt-btn-ghost" 
                style={{ flex: 1 }}
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveStop} 
                disabled={isSubmitting} 
                className="gt-btn gt-btn-primary" 
                style={{ flex: 1 }}
              >
                {isSubmitting ? <Loader2 size={16} className="gt-spinner" /> : (editingStop ? 'Save Changes' : 'Add Stop')}
              </button>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @media (max-width: 900px) {
          main { flex-direction: column; }
          main > div:last-child { width: 100% !important; position: static !important; }
        }
      `}</style>
    </div>
  )
}
