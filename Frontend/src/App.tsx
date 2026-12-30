import logo from './assets/main-screen/Adopciaki-logo (1).png'
import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import SignUpPage from './SighUp'
import { Show, useAuth, UserButton } from '@clerk/react'
import SignInPage from './SignIn'
import PetProfile from './PetProfile'
import Dashboard, { PetDirectory, ShelterDirectory, ShelterPage, UrgentPets } from './Dashboard'
import { errorMessage, request } from './dashboardApi'
import type { Profile } from './dashboardApi'

function App() {
  const { getToken, isLoaded, sessionId } = useAuth()
  const { pathname } = useLocation()
  const [account, setAccount] = useState<{ sessionId: string; profile?: Profile; error?: string }>()
  const currentAccount = account?.sessionId === sessionId ? account : undefined
  const profile = currentAccount?.profile

  useEffect(() => {
    if (!sessionId || pathname === '/sign-up') return

    const controller = new AbortController()
    request<Profile>('/user/me', { signal: controller.signal }, getToken)
      .then(profile => {
        if (!controller.signal.aborted) setAccount({ sessionId, profile })
      })
      .catch(error => {
        if (!controller.signal.aborted) setAccount({ sessionId, error: errorMessage(error) })
      })
    return () => controller.abort()
  }, [getToken, pathname, sessionId])

  const accountNotice = (
    <div className="mt-5 rounded-[28px] bg-[#e3e8fa] p-6 text-[#364277]">
      {currentAccount?.error ? (
        <>
          <p role="alert">{currentAccount.error}</p>
          <Link className="mt-2 inline-block underline" to="/sign-up">Uzupełnij profil</Link>
        </>
      ) : <p>Wczytywanie profilu…</p>}
    </div>
  )

  return (
    <main className="flex min-h-svh gap-[18px] bg-[#f2f4fa] px-0 py-[10px]">
      <aside className="relative flex h-[calc(100svh-20px)] basis-[clamp(230px,25vw,380px)] shrink-0 flex-col rounded-r-[26px] bg-[#e3e8fa] shadow-[0_4px_14px_rgba(0,0,0,0.12)] transition-[width] duration-300 max-[800px]:hidden">
        <div className="w-full">
          <img
            className="mx-auto mt-[10px] block h-auto w-[clamp(60px,20vw,150px)] drop-shadow-[0_8px_12px_rgba(103,49,49,0.55)]"
            src={logo}
            alt="Adopciaki"
          />
          <hr className="mx-auto mt-[18px] w-[70%] border-0 border-t-2 border-[#7580b6]" />
        </div>
        <nav className="mx-auto mt-[clamp(24px,4vw,44px)] flex w-[70%] flex-col gap-[clamp(8px,1.5vw,16px)]">

          <Link to="/" className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl bg-[#6671a8] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-white shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#59649a]">
            <i className="fa-solid fa-house w-4 shrink-0 text-center text-[#f2cf69]" />
            <span className="min-w-0 truncate">Strona główna</span>
          </Link>

          <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl border border-[#b18a2f] bg-[#f2cf69] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-[#4f3b16] shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#e6bd51]">
            <i className="fa-solid fa-paw w-4 shrink-0 text-center" />
            <span className="min-w-0 truncate">Dopasuj zwierzaka</span>
          </button>

          <Link to="/shelters" className="flex min-h-11 items-center gap-3 rounded-2xl bg-[#e3e8fa] px-4 text-sm font-semibold text-[#4f5b96] shadow-md hover:bg-[#d7ddf2]">
            <i className="fa-solid fa-hand-holding-heart w-4 text-center text-[#b18a2f]" />
            Schroniska
          </Link>

          <Link to="/pets" className="flex min-h-11 items-center gap-3 rounded-2xl bg-[#6671a8] px-4 text-sm font-semibold text-white shadow-md hover:bg-[#59649a]">
            <i className="fa-solid fa-dog w-4 text-center text-[#f2cf69]" />
            Do adopcji
          </Link>
          <button className="mt-2 flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl bg-[#6671a8] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-white shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#59649a]">
            <i className="fa-solid fa-circle-info w-4 shrink-0 text-center text-[#f2cf69]" />
            <span className="min-w-0 truncate">Informacje</span>
          </button>
        </nav>
      </aside>

      <section className="min-w-0 flex-1 pr-[18px] max-[800px]:pr-[10px]">
        <div className="flex min-h-[50px] w-full items-center gap-2 rounded-[50px] bg-[linear-gradient(to_bottom,#ffffff_0%,#f5f6fb_65%,#e3e8fa_100%)] px-6 shadow-[0_7px_15px_rgba(80,90,120,0.2)]">
          <i className="fa-solid fa-magnifying-glass text-[16px] text-[#7580b6]"></i>
          <input
            className="min-w-0 flex-1 border-0 bg-transparent text-base outline-none"
            type="text"
            placeholder="Szukaj..."
          />
          <div className="ml-auto flex items-center gap-4">
            <Show when="signed-out">
              <Link to="/sign-in" className="text-sm font-semibold text-[#6671a8] hover:text-[#4f5b96]">
                Zaloguj się
              </Link>
              <Link to="/sign-up" className="rounded-xl bg-[#f2cf69] px-3 py-2 text-sm font-semibold text-[#4f3b16] hover:bg-[#e6bd51]">
                Załóż konto
              </Link>
            </Show>
            <Show when="signed-in">
              <Link to="/panel" className="text-sm font-semibold text-[#4f5b96]">Mój panel</Link>
              <UserButton />
            </Show>
          </div>
        </div>

        <nav aria-label="Katalog adopcyjny" className="mt-3 flex gap-4 px-4 text-sm font-semibold text-[#4f5b96] min-[801px]:hidden">
          <Link to="/">Strona główna</Link>
          <Link to="/shelters">Schroniska</Link>
          <Link to="/pets">Do adopcji</Link>
        </nav>

        <Routes>
          <Route path="/add-shelter" element={<Navigate to="/panel" replace />} />
          <Route path="/shelters" element={<ShelterDirectory />} />
          <Route path="/shelters/:id" element={<ShelterPage profile={profile} getToken={getToken} />} />
          <Route path="/pets" element={<PetDirectory />} />
          <Route path="/pets/:id" element={<PetProfile profile={profile} getToken={getToken} />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route path="/panel" element={!isLoaded ? accountNotice : sessionId ? (profile ? <Dashboard profile={profile} getToken={getToken} /> : accountNotice) : <Navigate to="/sign-in" replace />} />
          <Route path="*" element={<div className="relative isolate mt-[18px] min-h-[calc(100svh-120px)] overflow-hidden rounded-[28px] bg-[#e3e8fa] shadow-[0_4px_12px_rgba(80,90,120,0.08)]">
          <div className="absolute inset-x-0 top-0 z-0 aspect-[2/1] bg-[url('./assets/main-screen/tlo2.png')] bg-[length:100%_auto] bg-[position:center_top] bg-no-repeat" />
          <div className="absolute inset-x-0 top-0 z-10 aspect-[2/1] bg-[linear-gradient(to_bottom,rgba(227,232,250,0)_60%,rgba(227,232,250,0.25)_74%,rgba(227,232,250,0.7)_90%,#e3e8fa_100%)]" />
          <div className="relative z-20 flex flex-wrap justify-center gap-[clamp(8px,1.5vw,16px)] px-4 pt-[max(72px,27%)]">
            <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-[clamp(120px,14vw,210px)] items-center justify-center rounded-2xl bg-[#7580b6] px-[clamp(8px,1.1vw,14px)] text-center text-[clamp(10px,0.85vw,13px)] font-semibold leading-tight text-white shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#6671a8]">
              <i className="fa-solid fa-paw mr-2 shrink-0 text-[#f2cf69]" />
              Dopasuj zwierzaka
            </button>

            <Link to="/pets" className="flex min-h-[clamp(34px,3.5vw,48px)] w-[clamp(120px,14vw,210px)] items-center justify-center rounded-2xl border border-[#b18a2f] bg-[#f2cf69] px-[clamp(8px,1.1vw,14px)] text-center text-[clamp(10px,0.85vw,13px)] font-semibold leading-tight text-[#4f3b16] shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#e6bd51]">
              <i className="fa-solid fa-dog mr-2 shrink-0" />
              Przeglądaj zwierzaki
            </Link>
          </div>
          <UrgentPets />
          </div>} />
        </Routes>
      </section>
    </main>
  )
}

export default App
