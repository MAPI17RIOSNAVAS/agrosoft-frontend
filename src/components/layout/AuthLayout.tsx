import type { ReactNode } from 'react'

interface AuthLayoutProps {
  /** Variante ancha (formulario de registro en tarjeta). */
  wide?: boolean
  children: ReactNode
}

/** Estructura de las pantallas de autenticación: panel institucional + panel del formulario. */
export default function AuthLayout({ wide = false, children }: AuthLayoutProps) {
  return (
    <div className={`flex min-h-screen ${wide ? 'bg-register-bg' : 'bg-slate-50'}`}>
      <aside
        className={`sticky top-0 flex h-screen shrink-0 flex-col overflow-hidden px-12 pb-10 pt-12 max-sm:hidden ${wide ? 'w-[31.4vw]' : 'w-[480px]'}`}
        style={{ backgroundImage: 'linear-gradient(160deg, #14532d 0%, #166534 60%, #15803d 100%)' }}
      >
        <div className="relative z-[1] flex h-full flex-col">
          <div className="mb-12 flex flex-col items-center">
            <div className="text-center">
              <div className="relative flex items-center justify-center">
                <img src="/agrosoft/leaf.png" alt="Hoja" className="-mr-[18px] size-[88px] shrink-0 object-contain grayscale brightness-[4]" />
                <div className="font-display text-4xl font-extrabold tracking-[-0.02em] text-white">AGROSOFT</div>
                <img src="/agrosoft/bird.png" alt="Pájaro" className="-ml-[22px] size-[110px] shrink-0 -translate-y-12 object-contain brightness-0 invert" />
              </div>
              <div className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-white/50">Sistema Agrícola</div>
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <h1 className="mb-3 font-display text-xl font-bold leading-[1.3] tracking-[-0.01em] text-white">
              Tecnología inteligente para una agricultura más eficiente.
            </h1>
            <p className="m-0 max-w-[320px] text-[13px] leading-[1.65] text-white/65">
              Gestiona cada etapa de tu producción desde una sola plataforma. Monitorea tus cultivos con IoT, controla tus recursos y convierte tus datos en decisiones que impulsen mejores resultados.
            </p>
          </div>

          <div className="mt-12 border-t border-white/10 pt-5 text-center">
            <div className="text-xs font-medium leading-normal text-white/55">Centro de Gestión y Desarrollo Surcolombiano</div>
            <div className="mt-1 text-[11px] text-white/30">© 2026</div>
            <div className="mt-4 flex justify-center">
              <div className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-white">
                <img src="/agrosoft/sena.png" alt="SENA" className="block size-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main
        className={`flex flex-1 justify-center overflow-y-auto max-sm:items-center max-sm:px-4 max-sm:py-6 ${wide ? 'items-start bg-register-bg p-[60px]' : 'items-center px-[60px] py-10'}`}
      >
        <div
          className={`w-full ${
            wide
              ? 'max-w-[1180px] rounded-[20px] border border-slate-200 bg-white px-22 pb-[70px] pt-[60px] shadow-[0_1px_3px_rgba(15,23,42,0.05)] max-lg:px-8 max-lg:py-10'
              : 'max-w-[440px]'
          }`}
        >
          {children}
          {!wide && (
            <p className="mt-7 text-center text-[11px] text-slate-300">© 2026 AGROSOFT · Sistema de Gestión Agrícola</p>
          )}
        </div>
      </main>
    </div>
  )
}
