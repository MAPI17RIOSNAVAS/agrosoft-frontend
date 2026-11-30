import { createContext, useContext } from 'react'
import { NO_PERMISSIONS, type Can } from './permissions'

const PermissionsContext = createContext<Can>(NO_PERMISSIONS)

export const PermissionsProvider = PermissionsContext.Provider

/** `can('ventas.crear')`: ¿el usuario tiene ese permiso según la base de datos? */
export const usePermissions = () => useContext(PermissionsContext)
