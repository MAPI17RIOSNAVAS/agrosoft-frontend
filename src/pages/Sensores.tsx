import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pause, Play, Plus } from 'lucide-react'
import '../styles/sensores.css'
import { useBreadcrumbExtra, useUrlTab } from '../lib/breadcrumb'
import type { CropScope } from '../lib/cropScope'
import { usePermissions } from '../lib/PermissionsContext'
import type { CultivoUnidad, Lote, Sublote, UnidadProductiva } from '../data/territorio'
import type { IotConfig, LiveSensor, SensorAlert, SensorStatus, SensorTab, SensorTypeRecord } from '../data/sensores'
import AlertsScreen from '../components/sensores/AlertsScreen'
import ConnectionScreen from '../components/sensores/ConnectionScreen'
import RegisterSensorScreen from '../components/sensores/RegisterSensorScreen'
import SensorCard from '../components/sensores/SensorCard'
import SensorDetail from '../components/sensores/SensorDetail'
import SensorTypesScreen from '../components/sensores/SensorTypesScreen'
import { AlertCard, Filter, SummaryCard } from '../components/sensores/parts'
import * as sensoresService from '../services/sensores'

const TAB_ITEMS: { id: SensorTab; label: string }[] = [
  { id: 'monitoring', label: 'Monitoreo en tiempo real' },
  { id: 'alerts', label: 'Alertas' },
  { id: 'types', label: 'Tipos de sensor' },
  { id: 'connection', label: 'Conexión' },
]

const TITLES: Record<SensorTab, [string, string]> = {
  monitoring: ['Monitoreo en tiempo real', 'Valores actuales de cada sensor frente al rango óptimo de su cultivo. Cuando una lectura sale del rango se genera una alerta para el encargado del cultivo.'],
  alerts: ['Alertas de sensores', 'Se generan cuando una lectura sale del rango definido para el cultivo y se dirigen al encargado del cultivo.'],
  types: ['Tipos de sensor', 'Define la unidad, los decimales y el tiempo de vida de la lectura de cada tipo de sensor.'],
  connection: ['Conexión de sensores', 'Configura el broker y los tópicos por los que llegan las lecturas desde la red local.'],
}

/** Cada cuántos segundos se actualizan las lecturas mientras no estén en pausa. */
const REFRESH_SECONDS = 15

interface SensoresProps {
  canManage: boolean
  /** Cultivo activo: solo se muestran los sensores y alertas de ese cultivo. */
  scope?: CropScope | null
  units: UnidadProductiva[]
  lotes: Lote[]
  sublotes: Sublote[]
  cultivos: CultivoUnidad[]
}

export default function Sensores({ canManage, scope = null, units, lotes, sublotes, cultivos }: SensoresProps) {
  const can = usePermissions()
  const canSeeTypes = can('sensores.tipos')
  // Conexión es de quien gestiona sensores; Tipos de sensor, de quien tiene el permiso de verlos.
  const visibleTabs = TAB_ITEMS.filter(t => (t.id === 'connection' ? canManage : t.id === 'types' ? canSeeTypes : true))
  const [activeTab, setActiveTab] = useUrlTab<SensorTab>(visibleTabs.map(t => ({ id: t.id, label: t.label, crumb: t.label })), 'monitoring')
  const [showRegister, setShowRegister] = useState(false)
  const [editingSensor, setEditingSensor] = useState<LiveSensor | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const [sensors, setSensors] = useState<LiveSensor[]>([])
  const [alerts, setAlerts] = useState<SensorAlert[]>([])
  const [types, setTypes] = useState<SensorTypeRecord[]>([])
  const [config, setConfig] = useState<IotConfig | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [notice, setNotice] = useState('')
  const [filterUnit, setFilterUnit] = useState('all')
  const [filterLot, setFilterLot] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  const selectedSensor = sensors.find(s => s.id === selectedId) ?? null
  useBreadcrumbExtra(
    showRegister
      ? editingSensor
        ? [{ label: editingSensor.name, onClick: () => { setShowRegister(false); setEditingSensor(null) } }, { label: 'Editar sensor' }]
        : [{ label: 'Registrar sensor' }]
      : selectedSensor ? [{ label: selectedSensor.name }] : [],
    () => { setShowRegister(false); setEditingSensor(null); setSelectedId(null) },
  )

  const flash = (message: string) => { setNotice(message); window.setTimeout(() => setNotice(''), 3000) }
  const fail = (e: unknown) => flash(e instanceof Error ? e.message : 'No se pudo completar la acción.')

  const refreshLive = useCallback(async () => {
    const [liveSensors, liveAlerts] = await Promise.all([sensoresService.loadSensors(), sensoresService.loadAlerts()])
    setSensors(liveSensors)
    setAlerts(liveAlerts)
  }, [])
  const loadConfig = useCallback(
    () => sensoresService.loadConfig(lotes, sublotes).then(setConfig),
    [lotes, sublotes],
  )

  // Carga inicial: sensores, alertas, tipos y conexión
  useEffect(() => {
    Promise.all([refreshLive(), canSeeTypes ? sensoresService.loadSensorTypes().then(setTypes) : Promise.resolve(), loadConfig()])
      .catch(fail)
      .finally(() => setLoaded(true))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Las lecturas llegan solas desde la red local: se consulta cada pocos segundos
  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => { refreshLive().catch(() => undefined) }, REFRESH_SECONDS * 1000)
    return () => window.clearInterval(timer)
  }, [paused, refreshLive])

  // Con un cultivo activo solo se ven sus sensores (los de su lote cuando no tienen cultivo propio).
  const inScope = useCallback(
    (s: LiveSensor) => !scope || (s.cultivoId ? s.cultivoId === scope.id : s.lot === scope.lote && s.unit === scope.unidad),
    [scope],
  )
  const scopedSensors = useMemo(() => sensors.filter(inScope), [sensors, inScope])
  const scopedAlerts = useMemo(() => {
    const ids = new Set(scopedSensors.map(s => s.id))
    return scope ? alerts.filter(a => ids.has(a.sensorId)) : alerts
  }, [alerts, scopedSensors, scope])
  const filteredSensors = useMemo(
    () => scopedSensors.filter(s =>
      (filterUnit === 'all' || s.unit === filterUnit) &&
      (filterLot === 'all' || s.lot === filterLot) &&
      (filterType === 'all' || s.type === filterType) &&
      (filterStatus === 'all' || s.status === filterStatus)),
    [scopedSensors, filterUnit, filterLot, filterType, filterStatus],
  )

  const unitNames = [...new Set(scopedSensors.map(s => s.unit))]
  const lotNames = [...new Set(scopedSensors.filter(s => filterUnit === 'all' || s.unit === filterUnit).map(s => s.lot))]
  const typeNames = [...new Set(scopedSensors.map(s => s.type))]
  const count = (status: SensorStatus) => scopedSensors.filter(s => s.status === status).length
  const activeAlerts = scopedAlerts.filter(a => a.active)
  const lastMeasurement = scopedSensors.map(s => s.lastMeasurement).filter((d): d is string => Boolean(d)).sort().pop()

  const returnToDetail = () => { setShowRegister(false); setEditingSensor(null) }

  const saveSensor = async (input: sensoresService.SensorInput, id?: string) => {
    const saved = id ? await sensoresService.updateSensor(id, input) : await sensoresService.createSensor(input)
    await refreshLive()
    setShowRegister(false)
    setEditingSensor(null)
    setSelectedId(saved.id)
    flash(id ? 'Sensor actualizado' : 'Sensor registrado')
  }

  const toggleActive = async (sensor: LiveSensor) => {
    try {
      await sensoresService.setSensorActive(sensor.id, !sensor.active)
      await refreshLive()
    } catch (e) { fail(e) }
  }

  const deleteSensor = async (sensor: LiveSensor) => {
    try {
      await sensoresService.deleteSensor(sensor.id)
      await refreshLive()
      setSelectedId(null)
      setActiveTab('monitoring')
      flash('Sensor eliminado')
    } catch (e) { fail(e) }
  }

  const createType = async (input: Parameters<typeof sensoresService.createSensorType>[0]) => {
    await sensoresService.createSensorType(input)
    setTypes(await sensoresService.loadSensorTypes())
  }

  const saveConfig = async (input: sensoresService.ConfigInput) => {
    await sensoresService.saveConfig(input)
    await loadConfig()
  }

  const goToTab = (tab: SensorTab) => {
    setShowRegister(false)
    setEditingSensor(null)
    setSelectedId(null)
    setActiveTab(tab)
  }

  const onMonitoring = !showRegister && activeTab === 'monitoring'
  const [title, subtitle] = showRegister
    ? [editingSensor ? 'Editar sensor' : 'Registrar sensor', 'Asocia el sensor a un lote, sublote o cultivo y define el rango óptimo para ese cultivo.']
    : TITLES[activeTab]

  return (
    <div className="iot-live-page">
      {selectedSensor && !showRegister ? (
        <SensorDetail
          sensor={selectedSensor}
          canManage={canManage}
          onEdit={() => { setEditingSensor(selectedSensor); setShowRegister(true) }}
          onToggleConnection={() => toggleActive(selectedSensor)}
          onDelete={() => deleteSensor(selectedSensor)}
          onReading={() => { refreshLive().catch(fail) }}
        />
      ) : (
        <>
          <header className="iot-heading">
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            {canManage && onMonitoring && (
              <button onClick={() => setShowRegister(true)} className="iot-primary"><Plus size={15} /> Registrar sensor</button>
            )}
          </header>

          <nav className="iot-tabs" aria-label="Secciones de sensores IoT">
            {visibleTabs.map(tab => (
              <button key={tab.id} onClick={() => goToTab(tab.id)} className={`iot-tab ${!showRegister && activeTab === tab.id ? 'active' : ''}`}>
                {tab.id === 'alerts' && activeAlerts.length > 0 ? `${tab.label} (${activeAlerts.length})` : tab.label}
              </button>
            ))}
          </nav>

          {notice && <div className="sensor-notice" role="status">{notice}</div>}

          {onMonitoring && (
            <>
              <div className="iot-panel iot-status-row">
                <div className="iot-live-copy">
                  <span className="iot-live-dot" />
                  <strong style={{ color: '#2f6b3f' }}>{paused ? 'En pausa' : 'En vivo'}</strong>
                  <span>Lecturas recibidas desde la red local del invernadero, sin depender de internet. Se actualiza cada {REFRESH_SECONDS} s.</span>
                </div>
                <div className="iot-status-actions">
                  <span>Última lectura: {lastMeasurement ? sensoresService.formatDateTime(lastMeasurement) : 'sin lecturas'}</span>
                  <button onClick={() => setPaused(p => !p)} className="iot-outline">
                    {paused ? <Play size={12} /> : <Pause size={12} />}{paused ? 'Reanudar' : 'Pausar'}
                  </button>
                </div>
              </div>

              <div className="iot-alerts">
                {activeAlerts.map(a => (
                  <AlertCard key={a.id} title={`${a.type === 'Exceso' ? 'Exceso' : 'Déficit'} en ${a.sensor}: ${a.measured}`}>
                    {a.lot}{a.sublot !== '—' ? ` · ${a.sublot}` : ''}. Umbral {a.type === 'Exceso' ? 'máximo' : 'mínimo'} {a.threshold}. Notificado a {a.notified}.
                  </AlertCard>
                ))}
              </div>

              <div className="iot-summary">
                <SummaryCard label="Sensores activos" value={`${scopedSensors.filter(s => s.active).length} de ${scopedSensors.length}`} />
                <SummaryCard label="En rango" value={String(count('range'))} color="#2f6b3f" />
                <SummaryCard label="Fuera de rango" value={String(count('alert'))} color="#c73535" />
                <SummaryCard label="Desconectado" value={String(count('offline'))} color="#6f7872" />
              </div>

              <div className="iot-panel iot-filters">
                <Filter label="Unidad productiva" value={filterUnit} onChange={setFilterUnit}><option value="all">Todas</option>{unitNames.map(u => <option key={u}>{u}</option>)}</Filter>
                <Filter label="Lote" value={filterLot} onChange={setFilterLot}><option value="all">Todos</option>{lotNames.map(l => <option key={l}>{l}</option>)}</Filter>
                <Filter label="Tipo de sensor" value={filterType} onChange={setFilterType}><option value="all">Todos</option>{typeNames.map(t => <option key={t}>{t}</option>)}</Filter>
                <Filter label="Estado" value={filterStatus} onChange={setFilterStatus}>
                  <option value="all">Todos</option><option value="range">En rango</option><option value="alert">Fuera de rango</option><option value="offline">Desconectado</option>
                </Filter>
              </div>

              <div className="iot-grid">
                {filteredSensors.map(s => <SensorCard key={s.id} sensor={s} onOpen={() => setSelectedId(s.id)} />)}
                {loaded && filteredSensors.length === 0 && (
                  <div className="iot-panel iot-empty">
                    {sensors.length === 0 ? 'Aún no hay sensores registrados.' : 'No hay sensores que coincidan con los filtros seleccionados.'}
                  </div>
                )}
              </div>
            </>
          )}

          {!showRegister && activeTab === 'alerts' && <AlertsScreen alerts={scopedAlerts} />}
          {showRegister && (
            <RegisterSensorScreen
              key={editingSensor?.id ?? "nuevo"}
              initialSensor={editingSensor}
              types={types}
              units={units}
              lotes={lotes}
              sublotes={sublotes}
              cultivos={cultivos}
              config={config}
              sensors={sensors}
              onSave={saveSensor}
              onEditExisting={s => { setEditingSensor(s); setSelectedId(s.id) }}
              onCancel={editingSensor ? returnToDetail : () => { setShowRegister(false); setActiveTab('monitoring') }}
            />
          )}
          {!showRegister && activeTab === 'connection' && (
            <ConnectionScreen
              key={config?.id ?? 'nueva'}
              config={config}
              lotes={lotes.map(l => ({ id: l.id, nombre: l.nombre, unidad: units.find(u => u.id === l.unidadId)?.nombre ?? '' }))}
              sublotes={sublotes}
              sensors={sensors}
              canManage={canManage}
              onSave={saveConfig}
              onCancel={() => setActiveTab('monitoring')}
            />
          )}
          {!showRegister && activeTab === 'types' && <SensorTypesScreen types={types} canManage={canManage} onCreate={createType} />}
        </>
      )}
    </div>
  )
}
