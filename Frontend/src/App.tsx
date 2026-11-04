import logo from './assets/main-screen/Adopciaki-logo (1).png'
import { Link } from 'react-router-dom'
import { Route, Routes } from 'react-router-dom'
import AddShelter from './Registration'
import SignUpPage from './SighUp'
import { Show, SignIn, UserButton } from '@clerk/react'


function App() {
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

          <Link to="/app" className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl bg-[#6671a8] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-white shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#59649a]">
            <i className="fa-solid fa-house w-4 shrink-0 text-center text-[#f2cf69]" />
            <span className="min-w-0 truncate">Strona główna</span>
          </Link>

          <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl border border-[#b18a2f] bg-[#f2cf69] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-[#4f3b16] shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#e6bd51]">
            <i className="fa-solid fa-paw w-4 shrink-0 text-center" />
            <span className="min-w-0 truncate">Dopasuj zwierzaka</span>
          </button>

          <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl bg-[#e3e8fa] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-[#6671a8] shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#d7ddf2]">
            <i className="fa-solid fa-hand-holding-heart w-4 shrink-0 text-center text-[#b18a2f]" />
            <span className="min-w-0 truncate">Wsparcie schronisk</span>
          </button>

          <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl bg-[#6671a8] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-white shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#59649a]">
            <i className="fa-solid fa-dog w-4 shrink-0 text-center text-[#f2cf69]" />
            <span className="min-w-0 truncate">Do adopcji</span>
          </button>

          <Link to="/add-shelter" className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl border border-[#b18a2f] bg-[#f2cf69] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-[#4f3b16] shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#e6bd51]">
            <i className="fa-solid fa-building-shield w-4 shrink-0 text-center text-[#4f3b16]" />
            <span className="min-w-0 truncate">
              Rejestracja
              </span>
          </Link>

          <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-full items-center gap-3 rounded-2xl bg-[#e3e8fa] px-[clamp(9px,1.3vw,16px)] text-left text-[clamp(10px,0.85vw,13px)] font-semibold text-[#6671a8] shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#d7ddf2]">
            <i className="fa-solid fa-bullhorn w-4 shrink-0 text-center text-[#b18a2f]" aria-hidden="true" />
            <span className="min-w-0 truncate">Dodaj ogłoszenie</span>
          </button>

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
              <UserButton />
            </Show>
          </div>
        </div>

        <Routes>
          <Route path="/add-shelter" element={<AddShelter />} />
          <Route
            path="/sign-in"
            element={
              <div className="flex w-full justify-center px-4 py-12">
                <SignIn
                  routing="path"
                  path="/sign-in"
                  appearance={{
                    elements: {
                      rootBox: 'w-full max-w-[1000px]',
                      card: 'w-full',
                    },
                  }}
                />
              </div>
            }
          />
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route path="*" element={<div className="relative isolate mt-[18px] min-h-[calc(100svh-120px)] overflow-hidden rounded-[28px] bg-[#e3e8fa] shadow-[0_4px_12px_rgba(80,90,120,0.08)]">
          <div className="absolute inset-x-0 top-0 z-0 aspect-[2/1] bg-[url('./assets/main-screen/tlo2.png')] bg-[length:100%_auto] bg-[position:center_top] bg-no-repeat" />
          <div className="absolute inset-x-0 top-0 z-10 aspect-[2/1] bg-[linear-gradient(to_bottom,rgba(227,232,250,0)_60%,rgba(227,232,250,0.25)_74%,rgba(227,232,250,0.7)_90%,#e3e8fa_100%)]" />
          <div className="absolute left-1/2 top-[clamp(65px,18vw,420px)] z-20 flex -translate-x-1/2 flex-wrap justify-center gap-[clamp(8px,1.5vw,16px)]">
            <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-[clamp(120px,14vw,210px)] items-center justify-center rounded-2xl bg-[#7580b6] px-[clamp(8px,1.1vw,14px)] text-center text-[clamp(10px,0.85vw,13px)] font-semibold leading-tight text-white shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#6671a8]">
              <i className="fa-solid fa-paw mr-2 shrink-0 text-[#f2cf69]" />
              Dopasuj zwierzaka
            </button>

            <button className="flex min-h-[clamp(34px,3.5vw,48px)] w-[clamp(120px,14vw,210px)] items-center justify-center rounded-2xl border border-[#b18a2f] bg-[#f2cf69] px-[clamp(8px,1.1vw,14px)] text-center text-[clamp(10px,0.85vw,13px)] font-semibold leading-tight text-[#4f3b16] shadow-[0_6px_14px_rgba(103,49,49,0.5)] transition hover:-translate-y-0.5 hover:bg-[#e6bd51]">
              <i className="fa-solid fa-dog mr-2 shrink-0" />
              Przeglądaj zwierzaki
            </button>
          </div>
          </div>} />
        </Routes>
      </section>
    </main>
  )
}

export default App
