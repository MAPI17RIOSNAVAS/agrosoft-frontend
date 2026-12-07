import { useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import FacturaPublica from './pages/FacturaPublica'
import { DEFAULT_ROUTE_KEY, matchRoute, pathFor } from './lib/routes'
import { MOCK_USERS, type User } from './data/mock'
import type { CultivoUnidad, Lote, Sublote, UnidadProductiva } from './data/territorio'
import { makeCan } from './lib/permissions'
import { PermissionsProvider } from './lib/PermissionsContext'
import * as permisosService from './services/permisos'
import type { CropScope } from './lib/cropScope'
import AppLayout from './components/layout/AppLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Territorio from './pages/Territorio'
import DetalleUnidad from './pages/DetalleUnidad'
import Actividades from './pages/Actividades'
import ControlFitosanitario from './pages/ControlFitosanitario'
import Sensores from './pages/Sensores'
import Inventario from './pages/Inventario'
import Cosechas from './pages/Cosechas'
import Finanzas from './pages/Finanzas'
import Usuarios from './pages/Usuarios'
import Wiki from './pages/Wiki'
import Perfil from './pages/Perfil'
import Configuracion from './pages/Configuracion'
import Notificaciones from './pages/Notificaciones'
import * as notificacionesService from './services/notificaciones'
import Reportes from './pages/Reportes'
import type { MetaProduccion, Transaccion } from './data/finanzas'
import Ventas from './pages/Ventas'
import type { InventoryItem } from './data/inventario'
import type { ClienteComercial, Cosecha, PendingHarvest, Venta } from './data/produccion'
import type { ControlTab } from './components/fitosanitario/ControlTabs'
import type { RegisterData } from './pages/login/RegisterForm'
import * as usuariosService from './services/usuarios'
import * as authService from './services/auth'
import { ApiError } from './lib/api'
import * as territorioService from './services/territorio'
import * as cultivosService from './services/cultivos'
import * as inventarioService from './services/inventario'
import * as actividadesService from './services/actividades'
import * as produccionService from './services/produccion'
import * as comercialService from './services/comercial'
import * as finanzasService from './services/finanzas'
import type { HarvestFormValues } from './components/produccion/HarvestFormModal'
import type { Actividad } from './data/actividades'
import { RESPONSABLES } from './data/territorio'
import type { ActivityFormValues } from './components/actividades/ActivityFormModal'
import type { EditActivityValues } from './components/actividades/EditActivityModal'
import { Toast } from './components/ui'

function Placeholder({ text }: { text: string }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500">{text}</div>
}

const CONTROL_PAGES: ControlTab[] = ['incidencias', 'tratamientos', 'aprobaciones']

export default function App() {
  const [, setUsers] = useState<User[]>(MOCK_USERS)
  const [user, setUser] = useState<User | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const match = matchRoute(location.pathname)
  const page = match?.route.key ?? DEFAULT_ROUTE_KEY
  /** Navega a una pantalla por su clave (la URL sale de lib/routes.ts). */
  const setPage = (key: string) => navigate(pathFor(key))
  const goUnit = (id: string, tab?: string) => navigate(pathFor('detalle-unidad', { id }) + (tab ? `?tab=${tab}` : ''))

  // Estado del territorio compartido entre el listado y el detalle de cada unidad.
  // Unidades, lotes, sublotes y cultivos vienen del backend.
  const [units, setUnits] = useState<UnidadProductiva[]>([])
  const [lotes, setLotes] = useState<Lote[]>([])
  const [sublotes, setSublotes] = useState<Sublote[]>([])
  const [cultivos, setCultivos] = useState<CultivoUnidad[]>([])
  const [activities, setActivities] = useState<Actividad[]>([])
  const [apiError, setApiError] = useState('')
  const [unreadCount, setUnreadCount] = useState(0)
  // Permisos del usuario según la base de datos (rol_permisos + usuario_permisos). null = aún cargando.
  const [permissionKeys, setPermissionKeys] = useState<string[] | null>(null)
  const can = useMemo(() => makeCan(permissionKeys ?? []), [permissionKeys])

  useEffect(() => {
    if (!user) { setPermissionKeys(null); return }
    let cancelled = false
    // Se recargan cada minuto: un cambio de permisos hecho por el administrador se refleja sin cerrar sesión.
    // Si falla la primera carga se queda sin permisos (falla cerrado); si falla una recarga se conservan los anteriores.
    const refresh = (first: boolean) =>
      permisosService.loadMyPermissions()
        .then(keys => { if (!cancelled) setPermissionKeys(keys) })
        .catch(() => { if (!cancelled && first) { setPermissionKeys([]); setApiError('No se pudieron cargar tus permisos. Cierra sesión e ingresa de nuevo.') } })
    refresh(true)
    const timer = window.setInterval(() => refresh(false), 60_000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [user])

  useEffect(() => {
    if (!user) return
    let cancelled = false
    // Catálogos primero: los ítems y los formularios necesitan los nombres de categorías, proveedores y almacenes.
    inventarioService.loadCatalogos()
      .then(() => inventarioService.loadItems())
      .then(loaded => { if (!cancelled) setInventoryItems(loaded) })
      .catch(error => { if (!cancelled) setApiError(error instanceof Error ? error.message : 'No se pudo cargar el inventario.') })
    territorioService.loadTerritorio()
      .then(async data => {
        const crops = await cultivosService.loadCultivos(data.lots)
        const loadedHarvests = await produccionService.loadHarvests({ units: data.units, lotes: data.lots, cultivos: crops }).catch(() => [])
        const loadedTransactions = await finanzasService.loadTransactions().catch(() => [])
        const loadedGoals = await finanzasService.loadGoals(data.units).catch(() => [])
        const loadedSales = await comercialService.loadSales(loadedHarvests).catch(() => [])
        const loadedClients = await comercialService.loadClients().catch(() => [])
        const loadedActivities = await actividadesService.loadActividades({ units: data.units, lotes: data.lots, cultivos: crops, items: await inventarioService.loadItems().catch(() => []) })
        if (!cancelled) { setUnits(data.units); setLotes(data.lots); setSublotes(data.sublots); setCultivos(crops); setActivities(loadedActivities); setHarvests(loadedHarvests); setSales(loadedSales); setClientList(loadedClients); setTransactions(loadedTransactions); setGoals(loadedGoals) }
      })
      .catch(error => { if (!cancelled) setApiError(error instanceof Error ? error.message : 'No se pudo cargar el territorio.') })
    return () => { cancelled = true }
  }, [user])

  // Contador de la campana: se consulta al entrar y cada minuto (las alertas de sensores llegan solas).
  useEffect(() => {
    if (!user) { setUnreadCount(0); return }
    const refresh = () => notificacionesService.loadUnreadCount().then(setUnreadCount).catch(() => undefined)
    refresh()
    const timer = window.setInterval(refresh, 60_000)
    return () => window.clearInterval(timer)
  }, [user])

  useEffect(() => {
    if (!apiError) return
    const timer = window.setTimeout(() => setApiError(''), 4500)
    return () => window.clearTimeout(timer)
  }, [apiError])

  // Reemplaza los ids temporales por los reales que devuelve el backend, también en las referencias.
  const applyIds = (ids: territorioService.IdMap) => {
    if (Object.keys(ids).length === 0) return
    const real = (id: string) => ids[id] ?? id
    setUnits(cur => cur.map(u => ({ ...u, id: real(u.id) })))
    setLotes(cur => cur.map(l => ({ ...l, id: real(l.id), unidadId: real(l.unidadId) })))
    setSublotes(cur => cur.map(s => ({ ...s, id: real(s.id), loteId: real(s.loteId) })))
    setCultivos(cur => cur.map(c => ({ ...c, id: real(c.id), unidadId: real(c.unidadId), loteId: real(c.loteId), subloteId: c.subloteId ? real(c.subloteId) : undefined })))
    setActiveCropId(cur => (cur ? real(cur) : cur))
    setInventoryItems(cur => cur.map(i => ({ ...i, id: real(i.id) })))
  }
  // Guarda en el backend; si falla se restaura la lista anterior y se avisa.
  const persist = (sync: Promise<territorioService.IdMap>, restore: () => void) =>
    sync.then(applyIds).catch(error => { restore(); setApiError(error instanceof Error ? error.message : 'No se pudo guardar el cambio.') })
  const changeUnits = (next: UnidadProductiva[]) => {
    const prev = units
    setUnits(next)
    persist(territorioService.syncUnits(prev, next), () => setUnits(prev))
  }
  const changeLots = (next: Lote[]) => {
    const prev = lotes
    setLotes(next)
    persist(territorioService.syncLots(prev, next), () => setLotes(prev))
  }
  const changeSublots = (next: Sublote[]) => {
    const prev = sublotes
    setSublotes(next)
    persist(territorioService.syncSublots(prev, next), () => setSublotes(prev))
  }
  const changeCrops = (next: CultivoUnidad[], motivo?: string) => {
    const prev = cultivos
    setCultivos(next)
    persist(cultivosService.syncCrops(prev, next, motivo), () => setCultivos(prev))
  }
  const changeItems = (next: InventoryItem[]) => {
    const prev = inventoryItems
    setInventoryItems(next)
    persist(inventarioService.syncItems(prev, next), () => setInventoryItems(prev))
  }
  // Eliminar (solo administrador): primero el servidor, que valida que no queden registros dependientes;
  // si lo rechaza, el error llega al aviso de confirmación y la lista no cambia.
  const removeTerritorio = async (kind: territorioService.TerritorioKind, id: string) => {
    await territorioService.deleteTerritorio(kind, id)
    if (kind === 'unidad') {
      setUnits(cur => cur.filter(u => u.id !== id))
      setPage('unidades')
    } else if (kind === 'lote') setLotes(cur => cur.filter(l => l.id !== id))
    else if (kind === 'sublote') setSublotes(cur => cur.filter(s => s.id !== id))
    else {
      setCultivos(cur => cur.filter(c => c.id !== id))
      setActiveCropId(cur => (cur === id ? null : cur))
    }
  }
  const reloadItems = async () => setInventoryItems(await inventarioService.loadItems())
  // Registrar una actividad suma su mano de obra al costo del cultivo: se recarga la lista de cultivos.
  const registerActivity = async (values: ActivityFormValues) => {
    const refs = { units, lotes, cultivos, items: inventoryItems }
    const created = await actividadesService.createActividad(values, refs)
    setActivities(current => [...current, created])
    // Cambian el costo del cultivo y lo reservado en inventario
    cultivosService.loadCultivos(lotes).then(setCultivos).catch(() => undefined)
    reloadItems().catch(() => undefined)
  }
  // Iniciar y completar cambian la actividad: se reemplaza en la lista y se refrescan costos e inventario.
  const replaceActivity = (updated: Actividad) => setActivities(current => current.map(a => (a.id === updated.id ? updated : a)))
  const editActivity = async (id: string, values: EditActivityValues) => {
    const refs = { units, lotes, cultivos, items: inventoryItems }
    const before = activities.find(a => a.id === id)
    // Pasar a «completada» descuenta inventario y genera costos: tiene su propio cierre en el backend.
    const completing = values.status === 'completada' && before?.estado !== 'completada'
    let updated = await actividadesService.updateActividad(id, { ...values, status: completing ? undefined : values.status }, refs)
    if (completing) {
      updated = await actividadesService.completeActividad(id, { supplies: values.supplies, tools: values.tools, reason: values.reason }, refs)
    }
    replaceActivity(updated)
    if (completing) {
      cultivosService.loadCultivos(lotes).then(setCultivos).catch(() => undefined)
      reloadItems().catch(() => undefined)
    }
    return updated
  }
  // Cosechas: cada una es un lote de producción con su stock y su costo por kg
  const harvestRefs = { units, lotes, cultivos }
  const createHarvest = async (values: HarvestFormValues) => {
    const created = await produccionService.createHarvest(values, harvestRefs)
    setHarvests(current => [created, ...current])
  }
  const updateHarvest = async (id: string, values: HarvestFormValues) => {
    const updated = await produccionService.updateHarvest(id, values, harvestRefs)
    setHarvests(current => current.map(h => (h.id === id ? updated : h)))
  }
  const removeHarvest = async (id: string) => {
    await produccionService.deleteHarvest(id)
    setHarvests(current => current.filter(h => h.id !== id))
  }
  const unitsWithTotals = territorioService.withTotals(units, lotes, sublotes)
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const selectedUnitId = page === 'detalle-unidad' ? match?.params.id : undefined

  // Producción y ventas.
  const [harvests, setHarvests] = useState<Cosecha[]>([])
  const [sales, setSales] = useState<Venta[]>([])
  const [clientList, setClientList] = useState<ClienteComercial[]>([])
  // Compras y saldo de cada cliente salen de sus ventas
  const clients = comercialService.withClientTotals(clientList, sales)
  // Finanzas y usuarios.
  const [transactions, setTransactions] = useState<Transaccion[]>([])
  const [goals, setGoals] = useState<MetaProduccion[]>([])
  const [pendingHarvest, setPendingHarvest] = useState<PendingHarvest | null>(null)
  const [unitNotice, setUnitNotice] = useState('')
  // Cultivo activo: mientras exista, el menú y las pantallas operativas trabajan sobre él.
  const [activeCropId, setActiveCropId] = useState<string | null>(null)
  const activeCrop = cultivos.find(c => c.id === activeCropId)
  const describeCrop = (crop: (typeof cultivos)[number]): CropScope => ({
    id: crop.id,
    unidadId: crop.unidadId,
    unidad: units.find(u => u.id === crop.unidadId)?.nombre ?? 'Sin unidad',
    lote: lotes.find(l => l.id === crop.loteId)?.nombre ?? 'Sin lote',
    sublote: sublotes.find(s => s.id === crop.subloteId)?.nombre,
    cultivo: crop.nombre,
  })
  const cropContext = activeCrop ? describeCrop(activeCrop) : null

  // Autenticación contra el backend (JWT). El resto de módulos sigue con datos de demostración.
  const login = async (correo: string, password: string) => {
    try {
      const logged = await authService.login(correo, password)
      setUser(logged)
      setPage('dashboard')
      return true
    } catch (error) {
      // Credenciales inválidas → false; si el servidor no responde se muestra su mensaje.
      if (error instanceof ApiError && error.status !== 401) throw error
      return false
    }
  }

  // El registro crea la cuenta pendiente y envía el código al correo; queda activa al verificarlo.
  const register = async (data: RegisterData) => {
    try {
      await authService.register(data)
      return true
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) return false
      throw error
    }
  }

  // Factura que abre el QR: pública, sin sesión
  if (location.pathname.startsWith('/factura/')) return <FacturaPublica codigo={decodeURIComponent(location.pathname.slice('/factura/'.length))} />

  if (!user) return <Login onLogin={login} onRegister={register} />

  // Hasta conocer los permisos no se muestra nada: evita que aparezcan botones o menús que luego desaparecen.
  if (permissionKeys === null) return <div role="status" className="flex h-screen items-center justify-center text-sm text-slate-500">Cargando…</div>

  // Rutas desconocidas, «/» y grupos del menú redirigen a su pantalla por defecto.
  if (!match || match.route.redirectTo) return <Navigate to={match?.route.redirectTo ?? pathFor(DEFAULT_ROUTE_KEY)} replace />

  const updateUser = (patch: Partial<User>) => {
    const next = { ...user, ...patch }
    setUser(next)
    setUsers(list => list.map(u => (u.id === next.id ? next : u)))
  }
  const userName = `${user.nombre} ${user.apellido}`

  // Las ventas cambian el avance de las metas: se recalcula después de vender o anular.
  const reloadGoals = () => finanzasService.loadGoals(units).then(setGoals).catch(() => undefined)
  const reloadHarvests = () => produccionService.loadHarvests(harvestRefs).then(setHarvests).catch(() => undefined)
  const createSale = async (input: comercialService.NewSaleInput) => {
    const created = await comercialService.createSale(input, harvests)
    setSales(current => [created, ...current])
    reloadHarvests()
    reloadGoals()
    return created
  }
  const replaceSale = (updated: Venta) => setSales(current => current.map(s => (s.id === updated.id ? updated : s)))
  const paySale = async (saleId: string, input: comercialService.NewPaymentInput) => {
    const updated = await comercialService.addPayment(saleId, input, harvests)
    replaceSale(updated)
    return updated
  }
  const annulSale = async (saleId: string, reason: string) => {
    const updated = await comercialService.annulSale(saleId, reason, harvests)
    replaceSale(updated)
    reloadHarvests()
    reloadGoals()
    return updated
  }
  // Finanzas
  const createTransaction = async (input: finanzasService.NewTransactionInput) => {
    const created = await finanzasService.createTransaction(input)
    setTransactions(current => [created, ...current])
  }
  const generateTransactions = async () => {
    const result = await finanzasService.generateTransactions()
    setTransactions(await finanzasService.loadTransactions())
    const total = result.creadas + result.actualizadas + result.eliminadas
    return total === 0
      ? 'Todo está al día: no había transacciones nuevas por generar.'
      : `Transacciones generadas: ${result.creadas} nuevas, ${result.actualizadas} corregidas y ${result.eliminadas} retiradas.`
  }
  const defineGoal = async (unitId: string, year: number, amount: number) => {
    await finanzasService.defineGoal(unitId, year, amount)
    setGoals(await finanzasService.loadGoals(units))
  }
  const createClient = async (input: comercialService.NewClientInput) => {
    const created = await comercialService.createClient(input)
    setClientList(current => [...current, created])
  }

  const selectedUnit = units.find(u => u.id === selectedUnitId)

  const renderPage = () => {
    if ((CONTROL_PAGES as string[]).includes(page)) {
      // Sin permiso para la bandeja de aprobaciones (p. ej. el aprendiz): si llega por URL, vuelve a Contingencias.
      if (page === 'aprobaciones' && !can('fitosanitario.crear')) return <Navigate to={pathFor('incidencias')} replace />
      return (
        <ControlFitosanitario
          tab={page as ControlTab}
          userName={`${user.nombre} ${user.apellido}`}
          userId={user.id}
          onTabChange={tab => setPage(tab)}
          scope={cropContext}
          crops={cultivos.filter(c => c.estado !== 'cancelado').map(c => describeCrop(c))}
          people={RESPONSABLES.map(p => ({ id: p.id, name: `${p.nombre} ${p.apellido}`.trim() }))}
        />
      )
    }
    switch (page) {
      case 'dashboard':
        return <Dashboard user={user} units={units} activities={activities} onNavigate={setPage} />
      case 'unidades':
      case 'unidades-nueva':
        return (
          <Territorio
            creating={page === 'unidades-nueva'}
            onNew={() => setPage('unidades-nueva')}
            onBackToList={() => setPage('unidades')}
            units={unitsWithTotals}
            canCreate={can('territorio.crear')}
            onUnitsChange={changeUnits}
            onOpenUnit={unit => { setUnitNotice(''); goUnit(unit.id) }}
          />
        )
      case 'detalle-unidad':
        if (!selectedUnit) return <Placeholder text="Selecciona una unidad productiva." />
        return (
          <DetalleUnidad
            key={selectedUnit.id}
            unit={selectedUnit}
            lotes={lotes}
            sublotes={sublotes}
            cultivos={cultivos}
            canCreate={can('territorio.crear')}
            canEdit={can('territorio.editar')}
            canDelete={can('territorio.eliminar')}
            onDelete={removeTerritorio}
            onUnitChange={updated => changeUnits(units.map(u => (u.id === updated.id ? updated : u)))}
            onLotsChange={changeLots}
            onSublotsChange={changeSublots}
            onCropsChange={changeCrops}
            initialNotice={unitNotice}
            onWorkOnCrop={crop => { setActiveCropId(crop.id); setPage('actividades') }}
            onFinishCrop={(crop, lotName, sublotName) => {
              setPendingHarvest({ cropId: crop.id, cropName: crop.nombre, unitId: selectedUnit.id, unitName: selectedUnit.nombre, lotName, sublotName })
              setPage('cosechas')
            }}
          />
        )
      case 'sensores':
        return <Sensores canManage={can('sensores.gestionar')} scope={cropContext} units={units} lotes={lotes} sublotes={sublotes} cultivos={cultivos} />
      case 'inventario':
        return (
          <Inventario
            items={inventoryItems}
            role={user.rol}
            onItemsChange={changeItems}
            onReload={reloadItems}
            reservations={actividadesService.buildReservations(activities, inventoryItems)}
            unitNames={units.map(u => u.nombre)}
            onOpenActivities={() => setPage('actividades')}
          />
        )
      case 'cosechas':
        return (
          <Cosechas
            key={pendingHarvest?.cropId ?? 'free'}
            harvests={harvests}
            sales={sales}
            canEdit={can('produccion.editar')}
            canDelete={can('produccion.eliminar')}
            pending={pendingHarvest}
            crops={cultivos.filter(c => c.estado !== 'cancelado').map(c => describeCrop(c))}
            defaultResponsible={userName}
            onCreate={createHarvest}
            onUpdate={updateHarvest}
            onDelete={removeHarvest}
            scope={cropContext}
            onPendingDone={pending => {
              const today = new Date().toISOString().slice(0, 10)
              changeCrops(cultivos.map(c => (c.id === pending.cropId ? { ...c, estado: 'finalizado', fechaFinalizacion: today } : c)), 'Cultivo finalizado al registrar la cosecha')
              setPendingHarvest(null)
              setUnitNotice('Cultivo finalizado y cosecha registrada')
              goUnit(pending.unitId, 'cultivos')
            }}
            onPendingCancel={pending => {
              setPendingHarvest(null)
              setUnitNotice('')
              goUnit(pending.unitId, 'cultivos')
            }}
          />
        )
      case 'ventas':
        return (
          <Ventas
            sales={sales}
            clients={clients}
            harvests={harvests}
            admin={can('finanzas.ver')}
            canCreate={can('ventas.crear')}
            canEdit={can('ventas.editar')}
            canDelete={can('ventas.eliminar')}
            onCreateSale={createSale}
            onPay={paySale}
            onAnnul={annulSale}
            onCreateClient={createClient}
            scope={cropContext}
          />
        )
      case 'finanzas':
        return (
          <Finanzas
            transactions={transactions}
            goals={goals}
            userName={userName}
            canCreate={can('finanzas.crear')}
            canDefineGoals={can('finanzas.definir_metas')}
            units={units.map(u => ({ id: u.id, nombre: u.nombre }))}
            activities={activities.map(a => ({ id: a.id, label: `${a.nombre} · ${a.fecha}` }))}
            supplies={inventoryItems.map(i => ({ id: i.id, label: i.name }))}
            sales={sales.filter(s => s.estado !== 'anulada').map(s => ({ id: s.id, label: `${s.factura} · ${s.cliente}` }))}
            onCreateTransaction={createTransaction}
            onGenerate={generateTransactions}
            onDefineGoal={defineGoal}
          />
        )
      case 'usuarios':
        return <Usuarios isAdmin={can('usuarios.ver')} currentUserId={user.id} />
      case 'perfil': {
        return (
          <Perfil
            key={user.id}
            profile={{
              nombre: user.nombre, apellido: user.apellido, correo: user.correo, rol: user.rol, avatar: user.avatar,
              telefono: user.telefono ?? '', identificacion: user.identificacion ?? '—',
            }}
            onSave={async values => {
              await usuariosService.updateOwnProfile(user.id, values, values.correo !== user.correo ? values.correo : undefined)
              updateUser(values)
            }}
            onPhotoChange={async photo => {
              if (photo) await usuariosService.updateOwnPhoto(user.id, photo)
              updateUser({ avatar: photo ?? undefined })
            }}
            onChangePassword={usuariosService.changeOwnPassword}
          />
        )
      }
      case 'notificaciones':
        return <Notificaciones onUnreadChange={setUnreadCount} onNavigate={setPage} />
      case 'configuracion':
        return <Configuracion isAdmin={user.rol === 'admin'} />
      case 'wiki':
        return <Wiki canCreate={can('wiki.crear')} canEdit={can('wiki.editar')} canDelete={can('wiki.eliminar')} />
      case 'reportes':
        return <Reportes data={{ units, lotes, cultivos, harvests, sales, items: inventoryItems }} />
      case 'actividades':
        return (
          <Actividades
            canCreate={can('actividades.crear')}
            activities={activities}
            crops={cultivos
              .filter(c => c.estado === 'activo' || c.estado === 'en_desarrollo')
              .map(c => ({ ...describeCrop(c), id: c.id }))}
            people={RESPONSABLES.map(p => ({ id: p.id, name: `${p.nombre} ${p.apellido}`.trim() }))}
            supplyOptions={inventoryItems.filter(i => i.type === 'insumo' && i.status !== 'Inactivo' && i.status !== 'De baja').map(i => ({ id: i.id, name: i.name, unit: i.useUnit, available: Math.max(0, i.stockUse - i.reserved) }))}
            toolOptions={[...actividadesService.freeToolUnits(activities, inventoryItems)].flatMap(([id, free]) => {
              const tool = inventoryItems.find(i => i.id === id)
              return tool && tool.status !== 'Inactivo' && tool.status !== 'De baja' && tool.status !== 'Mantenimiento' ? [{ id, name: tool.name, free }] : []
            })}
            onRegister={registerActivity}
            onEdit={editActivity}
            cropContext={cropContext}
          />
        )
      default:
        return <Placeholder text="Esta sección aún no está implementada." />
    }
  }

  return (
    <PermissionsProvider value={can}>
    <AppLayout
      user={user}
      page={page}
      unreadCount={unreadCount}
      cropContext={cropContext}
      onChangeCrop={() => { setActiveCropId(null); setPage('unidades') }}
      // Entrar a Territorio o al Dashboard desde el menú sale del cultivo activo y vuelve al modo general.
      onNavigate={key => { if (key === 'unidades' || key === 'dashboard') setActiveCropId(null); setPage(key) }}
      onLogout={() => { authService.logout(); setActiveCropId(null); setUser(null); navigate('/') }}
    >
      <Toast message={apiError} />
      {renderPage()}
    </AppLayout>
    </PermissionsProvider>
  )
}
