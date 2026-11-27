import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { AlertTriangle, ClipboardList, FlaskConical, Sprout } from 'lucide-react'
import type { User } from '../data/mock'
import {
  DASHBOARD_KPIS, LATEST_SENSOR_VALUES, REALTIME_SENSOR_DATA, SENSOR_ALERTS_BY_LOT, SENSOR_CONNECTION,
} from '../data/mock'
import KpiCard from '../components/dashboard/KpiCard'
import SectionCard from '../components/dashboard/SectionCard'
import SensorValueCard from '../components/dashboard/SensorValueCard'

interface DashboardProps {
  user: User
  onNavigate: (page: string) => void
}

const TOOLTIP_STYLE = { fontSize: 11, borderRadius: 8 }
const legendLabel = (text: string) => <span style={{ color: '#111827' }}>{text}</span>

function AdminDashboard({ onNavigate }: Pick<DashboardProps, 'onNavigate'>) {
  const totalSensors = SENSOR_CONNECTION.reduce((sum, s) => sum + s.value, 0)

  return (
    <div>
      <div className="mb-[18px] grid grid-cols-3 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <KpiCard underlineLabel Icon={Sprout} label="Unidades Productivas" value={DASHBOARD_KPIS.unidades} onClick={() => onNavigate('unidades')} />
        <KpiCard underlineLabel Icon={AlertTriangle} label="Contingencias Activas" value={DASHBOARD_KPIS.contingencias} onClick={() => onNavigate('incidencias')} />
        <KpiCard underlineLabel Icon={FlaskConical} label="Tratamientos activos" value={DASHBOARD_KPIS.tratamientos} onClick={() => onNavigate('tratamientos')} />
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

function SimpleDashboard({ user, onNavigate }: DashboardProps) {
  const kpis = user.rol === 'aprendiz'
    ? [
        { Icon: ClipboardList, label: 'Mis tareas pendientes', value: 3, page: 'actividades' },
        { Icon: Sprout, label: 'Mis unidades', value: 2, page: 'unidades' },
        { Icon: AlertTriangle, label: 'Incidencias registradas', value: 2, page: 'incidencias' },
      ]
    : [
        { Icon: Sprout, label: 'Mis unidades', value: DASHBOARD_KPIS.unidades, page: 'unidades' },
        { Icon: ClipboardList, label: 'Actividades', value: 5, page: 'actividades' },
        { Icon: AlertTriangle, label: 'Incidencias', value: 5, page: 'incidencias' },
      ]
  return (
    <div className="grid grid-cols-3 gap-3.5 max-lg:grid-cols-2 max-sm:grid-cols-1">
      {kpis.map(({ page, ...kpi }) => <KpiCard key={kpi.label} variant="plain" {...kpi} onClick={() => onNavigate(page)} />)}
    </div>
  )
}

export default function Dashboard(props: DashboardProps) {
  return props.user.rol === 'admin' ? <AdminDashboard onNavigate={props.onNavigate} /> : <SimpleDashboard {...props} />
}
