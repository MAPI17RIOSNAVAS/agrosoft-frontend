import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { useEffect, useState } from 'react'
import { AlertTriangle, ClipboardList, FlaskConical, Sprout } from 'lucide-react'
import type { User } from '../data/mock'
// Los gráficos de sensores siguen con datos de demostración hasta conectar los sensores reales.
import {
  LATEST_SENSOR_VALUES, REALTIME_SENSOR_DATA, SENSOR_ALERTS_BY_LOT, SENSOR_CONNECTION,
} from '../data/mock'
import type { UnidadProductiva } from '../data/territorio'
import type { Actividad } from '../data/actividades'
import { usePermissions } from '../lib/PermissionsContext'
import * as fitoService from '../services/fitosanitario'
import KpiCard from '../components/dashboard/KpiCard'
import SectionCard from '../components/dashboard/SectionCard'
import SensorValueCard from '../components/dashboard/SensorValueCard'

interface DashboardProps {
  user: User
  units: UnidadProductiva[]
  activities: Actividad[]
  onNavigate: (page: string) => void
}

/** Cifras reales de las tarjetas. `null` = todavía cargando o sin permiso para verlas. */
interface Counts {
  unidades: number
  actividades: number
  actividadesPendientes: number
  contingenciasActivas: number | null
  tratamientosActivos: number | null
}

/** Cuenta los datos reales: unidades y actividades ya vienen cargadas; lo fitosanitario se consulta aquí. */
function useCounts(units: UnidadProductiva[], activities: Actividad[]): Counts {
  const can = usePermissions()
  const canSeeFito = can('fitosanitario.ver')
  const [fito, setFito] = useState<{ contingencias: number | null; tratamientos: number | null }>({ contingencias: null, tratamientos: null })

  useEffect(() => {
    if (!canSeeFito) return
    let cancelled = false
    Promise.all([
      fitoService.loadContingencias().catch(() => null),
      fitoService.loadTratamientos().catch(() => null),
    ]).then(([contingencias, tratamientos]) => {
      if (cancelled) return
      setFito({
        // Activas = aún sin resolver ni cerrar.
        contingencias: contingencias ? contingencias.filter(c => c.estado === 'activa' || c.estado === 'en_seguimiento').length : null,
        // Activos = sin finalizar y no rechazados.
        tratamientos: tratamientos ? tratamientos.filter(t => t.status !== 'finalizado' && t.approval !== 'rechazado').length : null,
      })
    })
    return () => { cancelled = true }
  }, [canSeeFito])

  return {
    unidades: units.length,
    actividades: activities.length,
    actividadesPendientes: activities.filter(a => a.estado !== 'completada').length,
    contingenciasActivas: fito.contingencias,
    tratamientosActivos: fito.tratamientos,
  }
}

const show = (value: number | null) => (value === null ? '—' : value)

const TOOLTIP_STYLE = { fontSize: 11, borderRadius: 8 }
const legendLabel = (text: string) => <span style={{ color: '#111827' }}>{text}</span>

function AdminDashboard({ counts, onNavigate }: { counts: Counts; onNavigate: (page: string) => void }) {
  const totalSensors = SENSOR_CONNECTION.reduce((sum, s) => sum + s.value, 0)

  return (
    <div>
      <div className="mb-[18px] grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <KpiCard underlineLabel Icon={Sprout} label="Unidades Productivas" value={counts.unidades} onClick={() => onNavigate('unidades')} />
        <KpiCard underlineLabel Icon={AlertTriangle} label="Contingencias Activas" value={show(counts.contingenciasActivas)} onClick={() => onNavigate('incidencias')} />
        <KpiCard underlineLabel Icon={FlaskConical} label="Tratamientos activos" value={show(counts.tratamientosActivos)} onClick={() => onNavigate('tratamientos')} />
      </div>

      <div className="grid grid-cols-2 gap-[18px] max-lg:grid-cols-1">
        <SectionCard title="Alertas por lote y tipo">
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={SENSOR_ALERTS_BY_LOT} margin={{ top: 8, right: 8, left: -22, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="lote" tick={{ fontSize: 9 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend iconType="square" iconSize={9} wrapperStyle={{ fontSize: 10 }} formatter={legendLabel} />
              <Bar dataKey="sobreMaximo" name="Sobre máximo" stackId="alertas" fill="#fb923c" />
              <Bar dataKey="bajoMinimo" name="Bajo mínimo" stackId="alertas" fill="#15733e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Estado de conexión de sensores">
          <div className="relative">
            <ResponsiveContainer width="100%" height={270}>
              <PieChart>
                <Pie data={SENSOR_CONNECTION} cx="50%" cy="45%" innerRadius={64} outerRadius={92} paddingAngle={3} dataKey="value" stroke="none">
                  {SENSOR_CONNECTION.map(entry => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend
                  iconType="square"
                  iconSize={9}
                  wrapperStyle={{ fontSize: 11 }}
                  formatter={name => legendLabel(`${name}: ${SENSOR_CONNECTION.find(s => s.name === name)?.value}`)}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2 text-center">
              <div className="font-display text-[28px] font-extrabold text-gray-900">{totalSensors}</div>
              <div className="text-[10px] text-gray-500">sensores</div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Lecturas en tiempo real" subtitle="Valores mínimos, máximos y lecturas fuera de umbral">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={REALTIME_SENSOR_DATA} margin={{ top: 8, right: 12, left: -18, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="hora" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="temperatura" domain={[15, 32]} tick={{ fontSize: 10 }} unit="°" />
              <YAxis yAxisId="humedad" orientation="right" domain={[30, 60]} tick={{ fontSize: 10 }} unit="%" />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend iconSize={9} wrapperStyle={{ fontSize: 9 }} />
              <ReferenceArea yAxisId="temperatura" y1={18} y2={28} fill="#16a34a" fillOpacity={0.09} />
              <Line yAxisId="temperatura" type="monotone" dataKey="minimo" name="Valor mínimo" stroke="#6b7280" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
              <Line yAxisId="temperatura" type="monotone" dataKey="maximo" name="Valor máximo" stroke="#111827" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
              <Line yAxisId="temperatura" type="monotone" dataKey="temperatura" name="Temperatura" stroke="#15733e" strokeWidth={2.5} dot={false} />
              <Line yAxisId="humedad" type="monotone" dataKey="humedadSuelo" name="Humedad del suelo" stroke="#0284c7" strokeWidth={2.5} dot={false} />
              <Line yAxisId="humedad" type="monotone" dataKey="fueraUmbral" name="Fuera de umbral" stroke="#dc2626" strokeWidth={0} dot={{ r: 4, fill: '#dc2626', strokeWidth: 0 }} connectNulls={false} />
            </LineChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Último valor por sensor">
          <div className="grid grid-cols-2 gap-2.5">
            {LATEST_SENSOR_VALUES.map(sensor => <SensorValueCard key={sensor.label} {...sensor} />)}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}

function SimpleDashboard({ user, counts, onNavigate }: { user: User; counts: Counts; onNavigate: (page: string) => void }) {
  const kpis = user.rol === 'aprendiz'
    ? [
        { Icon: ClipboardList, label: 'Actividades pendientes', value: counts.actividadesPendientes, page: 'actividades' },
        { Icon: Sprout, label: 'Unidades productivas', value: counts.unidades, page: 'unidades' },
        { Icon: AlertTriangle, label: 'Contingencias activas', value: show(counts.contingenciasActivas), page: 'incidencias' },
      ]
    : [
        { Icon: Sprout, label: 'Unidades productivas', value: counts.unidades, page: 'unidades' },
        { Icon: ClipboardList, label: 'Actividades', value: counts.actividades, page: 'actividades' },
        { Icon: AlertTriangle, label: 'Contingencias activas', value: show(counts.contingenciasActivas), page: 'incidencias' },
      ]
  return (
    <div className="grid grid-cols-3 gap-3.5 max-lg:grid-cols-2 max-sm:grid-cols-1">
      {kpis.map(({ page, ...kpi }) => <KpiCard key={kpi.label} variant="plain" {...kpi} onClick={() => onNavigate(page)} />)}
    </div>
  )
}

export default function Dashboard({ user, units, activities, onNavigate }: DashboardProps) {
  const counts = useCounts(units, activities)
  return user.rol === 'admin'
    ? <AdminDashboard counts={counts} onNavigate={onNavigate} />
    : <SimpleDashboard user={user} counts={counts} onNavigate={onNavigate} />
}
