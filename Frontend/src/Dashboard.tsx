import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShelterForm } from './Registration'
import ShelterNeeds from './ShelterNeeds'
import Reservations from './Reservations'
import { buttonClass, fieldClass, outlineButton } from './formStyles'
import { apiUrl, errorMessage, healthStatuses, request } from './dashboardApi'
import type { GetToken, Pet, Profile, Shelter, Species } from './dashboardApi'

const panel = 'mt-5 grid gap-6 rounded-[28px] border border-[#e4e1ee] bg-[#f8f7fb] p-5 text-[#302d4e] shadow-sm sm:gap-8 sm:p-8'
const card = 'rounded-2xl border border-[#e9e5f1] bg-white p-5 shadow-sm'

function ShelterLogo({ shelter, version = 0, large = false }: { shelter: Shelter; version?: number; large?: boolean }) {
	const size = large ? 'size-24 rounded-[24px] sm:size-32' : 'size-14 rounded-2xl'
	return (
		<div className={`${size} grid shrink-0 place-items-center overflow-hidden border border-[#e8e1f4] bg-[#f6f1fc] text-[#67569a]`}>
			{shelter.hasLogo
				? <img className="h-full w-full bg-white object-contain p-2.5" alt="" src={`${apiUrl}/shelter/${shelter.sheltersId}/logo?v=${version}`} />
				: <i aria-hidden="true" className={`fa-solid fa-paw ${large ? 'text-4xl' : 'text-xl'}`} />}
		</div>
	)
}
function useCatalog<T>(path: string) {
	const [items, setItems] = useState<T>()
	const [error, setError] = useState('')
	useEffect(() => {
		const controller = new AbortController()
		request<T>(path, { signal: controller.signal }).then(setItems).catch(error => {
			if (!controller.signal.aborted) setError(errorMessage(error))
		})
		return () => controller.abort()
	}, [path])
	return { items, setItems, error }
}

function ShelterCards({ shelters, manage = false }: { shelters: Shelter[]; manage?: boolean }) {
	if (!shelters.length) return <p>Brak schronisk do wyświetlenia.</p>
	return (
		<ul className="grid gap-3 md:grid-cols-2">
			{shelters.map(shelter => (
				<li key={shelter.sheltersId}>
					<Link className={`${card} group flex h-full items-center gap-4 transition hover:border-[#a89aca] hover:shadow-md`} to={`/shelters/${shelter.sheltersId}`}>
						<ShelterLogo shelter={shelter} />
						<span className="min-w-0 flex-1">
							<span className="block break-words text-lg font-semibold group-hover:text-[#55448b]">{shelter.shelterName}</span>
							<span className="block text-sm text-[#655f7a]">{shelter.address?.city}</span>
							{manage && <span className="mt-2 block text-sm font-semibold text-[#55448b]">Zarządzaj stroną</span>}
						</span>
					</Link>
				</li>
			))}
		</ul>
	)
}

export function ShelterDirectory() {
	const { items, error } = useCatalog<Shelter[]>('/shelter')
	return (
		<section className={panel}>
			<h1 className="text-3xl font-bold">Schroniska</h1>
			{error ? <p role="alert">{error}</p> : items ? <ShelterCards shelters={items} /> : <p>Wczytywanie schronisk…</p>}
		</section>
	)
}

function PetList({ pets, species, onRemove }: { pets: Pet[]; species: Species[]; onRemove?: (id: number) => void }) {
	if (!pets.length) return <p>Brak zwierząt do wyświetlenia.</p>
	return (
		<ul className="grid gap-3 md:grid-cols-2">
			{pets.map(pet => (
				<li key={pet.petId} className={card}>
					<Link to={`/pets/${pet.petId}`} className="group flex items-center gap-3">
						{pet.coverPhotoId && <img className="size-16 shrink-0 rounded-xl object-cover" src={`${apiUrl}/pets/${pet.petId}/photos/${pet.coverPhotoId}`} alt="" loading="lazy" />}
						<div className="min-w-0">
							<h3 className="break-words text-lg font-semibold group-hover:underline">{pet.name}</h3>
							<p className="text-sm text-[#655f7a]">{species.find(item => item.speciesId === pet.speciesId)?.speciesName ?? 'Zwierzę'} · Wiek {pet.age}</p>
							<span className="text-sm font-semibold text-[#55448b]">{onRemove ? 'Edytuj profil' : 'Zobacz profil'}</span>
						</div>
					</Link>
					{onRemove && <button className="mt-2 text-red-700 underline" onClick={() => onRemove(pet.petId)}>Usuń ogłoszenie</button>}
				</li>
			))}
		</ul>
	)
}

export function UrgentPets() {
	const { items: pets, error } = useCatalog<Pet[]>('/pets?urgent=true')
	const { items: species } = useCatalog<Species[]>('/species')
	return (
		<section className="relative z-20 mx-auto mt-8 mb-6 grid w-[calc(100%-2rem)] max-w-5xl gap-4 rounded-2xl bg-[#f8f7fb] p-4 text-[#302d4e] sm:px-8" aria-labelledby="urgent-pets">
			<h1 id="urgent-pets" className="text-2xl font-bold sm:text-3xl">Zwierzęta do pilnej adopcji</h1>
			{error ? <p role="alert">Nie udało się wczytać zwierząt do pilnej adopcji.</p>
				: !pets ? <p>Wczytywanie zwierząt…</p>
				: pets.length ? <PetList pets={pets} species={species ?? []} />
				: <p>Obecnie nie ma ogłoszeń oznaczonych jako pilne.</p>}
		</section>
	)
}

function PetForm({ shelterId, species, getToken, onSaved }: {
	shelterId?: number
	species: Species[]
	getToken: GetToken
	onSaved: (pet: Pet) => void
}) {
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const form = event.currentTarget
		const fields = new FormData(form)
		setError('')
		setPending(true)
		try {
			const pet = await request<Pet>('/pets', {
				method: 'POST',
				body: JSON.stringify({
					name: String(fields.get('name')).trim(),
					speciesId: Number(fields.get('species')),
					age: Number(fields.get('age')),
					status: fields.get('status'),
					reservation: 'Avaiable',
					shelterId: shelterId ?? null,
				}),
			}, getToken)
			form.reset()
			onSaved(pet)
		} catch (error) {
			setError(errorMessage(error))
		} finally {
			setPending(false)
		}
	}

	if (!species.length) return <p>Formularz dodawania będzie dostępny, gdy w katalogu pojawią się gatunki.</p>
	return (
		<form onSubmit={submit} className={`${card} grid gap-4`}>
			<h2 className="text-xl font-bold">Dodaj zwierzę</h2>
			<div className="grid gap-4 sm:grid-cols-2">
				<label className="grid gap-1.5">Imię<input className={fieldClass} name="name" maxLength={50} required /></label>
				<label className="grid gap-1.5">Gatunek
					<select className={fieldClass} name="species" required defaultValue="">
						<option value="" disabled>Wybierz gatunek</option>
						{species.map(item => <option key={item.speciesId} value={item.speciesId}>{item.speciesName}</option>)}
					</select>
				</label>
				<label className="grid gap-1.5">Wiek w latach<input className={fieldClass} name="age" type="number" min={1} max={100} required /></label>
				<label className="grid gap-1.5">Stan zdrowia
					<select className={fieldClass} name="status">
						{healthStatuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
					</select>
				</label>
			</div>
			{error && <p role="alert" className="text-red-700">{error}</p>}
			<button className={`${buttonClass} justify-self-start`} disabled={pending}>{pending ? 'Zapisywanie…' : 'Dodaj zwierzę'}</button>
		</form>
	)
}

function PetSection({ title, profile, shelterId, getToken }: {
	title: string
	profile?: Profile
	shelterId?: number
	getToken?: GetToken
}) {
	const pets = useCatalog<Pet[]>('/pets')
	const species = useCatalog<Species[]>('/species')
	const [error, setError] = useState('')
	const visiblePets = pets.items?.filter(pet => shelterId !== undefined
		? pet.shelterId === shelterId
		: !profile || (pet.userId === profile.userId && pet.shelterId === null))

	async function remove(id: number) {
		if (!getToken || !window.confirm('Usunąć to ogłoszenie?')) return
		setError('')
		try {
			await request<void>(`/pets/${id}`, { method: 'DELETE' }, getToken)
			pets.setItems(current => current?.filter(pet => pet.petId !== id))
		} catch (error) {
			setError(errorMessage(error))
		}
	}

	return (
		<section className="grid gap-4">
			<h2 className="text-xl font-bold">{title}</h2>
			{(pets.error || species.error || error) && <p role="alert" className="text-red-700">{pets.error || species.error || error}</p>}
			{visiblePets ? <PetList pets={visiblePets} species={species.items ?? []} onRemove={getToken ? remove : undefined} />
				: !pets.error && <p>Wczytywanie zwierząt…</p>}
			{getToken && species.items && pets.items && <PetForm shelterId={shelterId} species={species.items} getToken={getToken}
				onSaved={pet => pets.setItems(current => [...(current ?? []), pet])} />}
		</section>
	)
}

export function PetDirectory() {
	return <section className={panel}><h1 className="text-3xl font-bold">Do adopcji</h1><PetSection title="Zwierzęta" /></section>
}

export function ShelterPage({ profile, getToken }: { profile?: Profile; getToken: GetToken }) {
	const { id } = useParams()
	return <ShelterDetails key={id} id={id ?? ''} profile={profile} getToken={getToken} />
}

function LogoForm({ shelter, getToken, onSaved }: {
	shelter: Shelter
	getToken: GetToken
	onSaved: () => void
}) {
	const [file, setFile] = useState<File>()
	const [preview, setPreview] = useState('')
	const [pending, setPending] = useState(false)
	const [message, setMessage] = useState('')
	const [error, setError] = useState('')

	useEffect(() => {
		if (preview) return () => URL.revokeObjectURL(preview)
	}, [preview])

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!file) return
		setError('')
		setMessage('')
		setPending(true)
		const form = event.currentTarget
		try {
			await request<void>(`/shelter/${shelter.sheltersId}/logo`, {
				method: 'PUT', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream' },
			}, getToken)
			form.reset()
			setFile(undefined)
			setPreview('')
			setMessage('Logo zostało zapisane.')
			onSaved()
		} catch (error) {
			setError(errorMessage(error))
		} finally {
			setPending(false)
		}
	}

	return (
		<form onSubmit={submit} className="grid gap-4">
			<h3 className="text-lg font-bold">Logo schroniska</h3>
			<div className="flex flex-wrap items-start gap-4">
				{file && preview && <img src={preview} alt="Podgląd wybranego logo" className="size-24 rounded-2xl border border-[#e6e0f0] bg-white object-contain p-2" />}
				<label className="grid min-w-0 flex-1 gap-2 text-sm font-semibold">
					<span>Wybierz plik</span>
					<input type="file" accept="image/png,image/jpeg,image/webp" disabled={pending}
						className="block w-full min-w-0 rounded-xl border border-[#e0d9eb] bg-[#f9f7fc] p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#eae3f6] file:px-3 file:py-2 file:font-semibold file:text-[#423b78]"
						onChange={event => {
							const selected = event.target.files?.[0]
							setMessage('')
							setPreview('')
							if (selected && selected.size > 2 * 1024 * 1024) {
								setError('Logo może mieć maksymalnie 2 MB.')
								setFile(undefined)
								event.target.value = ''
								return
							}
							setError('')
							setFile(selected)
							setPreview(selected ? URL.createObjectURL(selected) : '')
						}} />
					<span className="font-normal text-[#655f7a]">PNG, JPG lub WebP, maksymalnie 2 MB</span>
				</label>
			</div>
			{error && <p role="alert" className="text-red-700">{error}</p>}
			{message && <p role="status" className="text-[#38624a]">{message}</p>}
			<button className={`${buttonClass} justify-self-start`} disabled={!file || pending}>{pending ? 'Przesyłanie…' : 'Zapisz logo'}</button>
		</form>
	)
}

function ShelterDetails({ id, profile, getToken }: { id: string; profile?: Profile; getToken: GetToken }) {
	const { items: shelter, setItems, error } = useCatalog<Shelter>(`/shelter/${id}`)
	const [editing, setEditing] = useState(false)
	const [logoVersion, setLogoVersion] = useState(0)
	const canManage = profile?.role === 'ShelterOwner' && shelter?.userId === profile.userId
	return (
		<section className={panel}>
			<Link to={canManage ? '/panel' : '/shelters'} className="justify-self-start text-sm font-semibold text-[#55448b] hover:underline">
				{canManage ? 'Mój panel' : 'Wszystkie schroniska'}
			</Link>
			{error ? <p role="alert">{error}</p> : !shelter ? <p>Wczytywanie schroniska…</p> : <>
				<header className="flex flex-wrap items-center gap-6 rounded-[24px] bg-[radial-gradient(ellipse_at_top_right,#7562a3,transparent_60%),linear-gradient(115deg,#312950,#4d407c)] px-6 py-8 text-white sm:gap-8 sm:px-10 sm:py-12">
					<ShelterLogo shelter={shelter} version={logoVersion} large />
					<div className="min-w-0 flex-1 basis-52">
						<h1 className="break-words text-3xl font-bold tracking-tight sm:text-[clamp(2rem,3.7vw,3rem)]">{shelter.shelterName}</h1>
						{shelter.address && <p className="mt-3 flex items-baseline gap-2 text-[#f1eaf9]">
							<i aria-hidden="true" className="fa-solid fa-location-dot text-[#eec987]" />
							<span>{shelter.address.street}, {shelter.address.postalCode} {shelter.address.city}</span>
						</p>}
					</div>
				</header>
				{canManage && <section className={`${card} grid gap-5`}>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<h2 className="text-xl font-bold">Zarządzanie stroną</h2>
						<button type="button" className={outlineButton} onClick={() => setEditing(!editing)} aria-expanded={editing}>
							{editing ? 'Zamknij edycję' : 'Edytuj dane i logo'}
						</button>
					</div>
					{editing && <>
						<ShelterForm shelter={shelter} getToken={getToken} onSaved={saved => {
							setItems(current => ({ ...saved, hasLogo: saved.hasLogo || Boolean(current?.hasLogo) }))
						}} />
						<div className="border-t border-[#e6e0f0] pt-5">
							<LogoForm shelter={shelter} getToken={getToken} onSaved={() => {
								setItems(current => current && { ...current, hasLogo: true })
								setLogoVersion(Date.now())
							}} />
						</div>
					</>}
				</section>}
				<ShelterNeeds key={profile?.userId} shelter={shelter} profile={profile} canManage={canManage} getToken={getToken} />
				<PetSection title="Zwierzęta schroniska" shelterId={shelter.sheltersId} getToken={canManage ? getToken : undefined} />
			</>}
		</section>
	)
}

function ShelterDashboard({ profile }: { profile: Profile }) {
	const { items, error } = useCatalog<Shelter[]>('/shelter')
	const ownedShelters = items?.filter(shelter => shelter.userId === profile.userId)
	return <section className="grid gap-4">
		<h2 className="text-xl font-bold">Moje schronisko</h2>
		{error ? <p role="alert">{error}</p> : !ownedShelters ? <p>Wczytywanie schroniska…</p>
			: ownedShelters.length ? <ShelterCards shelters={ownedShelters} manage />
				: <p className={card}>Do tego konta nie przypisano schroniska.</p>}
	</section>
}

export default function Dashboard({ profile, getToken }: { profile: Profile; getToken: GetToken }) {
	return (
		<section className={panel}>
			<header className="rounded-[24px] bg-[linear-gradient(115deg,#312950,#665798)] px-6 py-8 text-white sm:px-9">
				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{profile.role === 'ShelterOwner' ? 'Panel schroniska'
					: profile.role === 'PrivateOwner' ? 'Panel opiekuna prywatnego' : 'Panel adopcyjny'}</h1>
				<p className="mt-2 text-[#f1eaf9]">Witaj, {profile.name}!</p>
			</header>
			{profile.role !== 'SuperKasia' && <Reservations key={profile.userId} owner={profile.role !== 'User'} getToken={getToken} />}
			{profile.role === 'ShelterOwner' && <ShelterDashboard profile={profile} />}
			{profile.role === 'PrivateOwner' && <PetSection title="Moje ogłoszenia" profile={profile} getToken={getToken} />}
			<nav className="flex flex-wrap gap-3" aria-label="Katalog adopcyjny">
				<Link className={outlineButton} to="/shelters">Przeglądaj schroniska</Link>
				<Link className={outlineButton} to="/pets">Przeglądaj zwierzęta</Link>
			</nav>
		</section>
	)
}
