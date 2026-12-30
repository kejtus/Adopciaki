import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiUrl, errorMessage, healthStatuses, request } from './dashboardApi'
import type { GetToken, PetDetails, Profile, Species } from './dashboardApi'
import { buttonClass, fieldClass, labelClass, outlineButton } from './formStyles'

const surface = 'grid gap-4 rounded-2xl border border-[#e9e5f1] bg-white p-5 sm:p-6'
const reservationLabels = {
	Avaiable: 'Do adopcji', Reserved: 'Zarezerwowane', Adopted: 'Adoptowane', Quarantine: 'Kwarantanna',
}

export default function PetProfile({ profile, getToken }: { profile?: Profile; getToken: GetToken }) {
	const { id } = useParams()
	return <PetProfilePage key={id} id={Number(id)} profile={profile} getToken={getToken} />
}

function PetProfilePage({ id, profile, getToken }: { id: number; profile?: Profile; getToken: GetToken }) {
	const [pet, setPet] = useState<PetDetails>()
	const [species, setSpecies] = useState<Species[]>([])
	const [editing, setEditing] = useState(false)
	const [selected, setSelected] = useState<number>()
	const [error, setError] = useState('')
	const [notice, setNotice] = useState('')
	const [reserving, setReserving] = useState(false)
	const canEdit = Boolean(profile && pet?.ownerId === profile.userId &&
		(pet.shelterId === null ? profile.role === 'PrivateOwner' : profile.role === 'ShelterOwner'))
	const photoId = selected && pet?.photoIds.includes(selected) ? selected : pet?.photoIds[0]

	useEffect(() => {
		if (!Number.isInteger(id) || id <= 0) return
		const controller = new AbortController()
		const options = { signal: controller.signal }
		Promise.all([request<PetDetails>(`/pets/${id}`, options), request<Species[]>('/species', options)])
			.then(([pet, species]) => {
				if (!controller.signal.aborted) {
					setPet(pet)
					setSpecies(species)
				}
			})
			.catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)) })
		return () => controller.abort()
	}, [id])

	async function reserve() {
		setReserving(true)
		setError('')
		try {
			await request<void>(`/pets/${id}/reservation`, { method: 'POST' }, getToken)
			setPet(current => current && { ...current, petReservation: 'Reserved' })
			setNotice('Rezerwacja zapisana. Właściciel zobaczy ją w swoim panelu.')
		} catch (error) {
			setError(errorMessage(error))
			try {
				setPet(await request<PetDetails>(`/pets/${id}`))
			} catch {
				// Keep the original reservation error visible.
			}
		} finally {
			setReserving(false)
		}
	}

	return (
		<section className="mt-5 grid gap-6 rounded-[28px] border border-[#e4e1ee] bg-[#f8f7fb] p-5 text-[#302d4e] sm:p-8">
			<Link className="justify-self-start font-semibold text-[#55448b] hover:underline" to={canEdit && pet?.shelterId ? `/shelters/${pet.shelterId}` : canEdit ? '/panel' : '/pets'}>
				{canEdit ? 'Wróć do zarządzania' : 'Wszystkie zwierzęta'}
			</Link>
			{error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
			{!pet ? (!Number.isInteger(id) || id <= 0 ? <p>Nieprawidłowy adres profilu.</p> : !error && <p>Wczytywanie profilu…</p>) : <>
				<div className="grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
					<div className="grid gap-3">
						<div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-[24px] bg-[#ede7f7] text-[#7765a5]">
							{photoId ? <img className="h-full min-h-0 w-full object-contain" alt={`${pet.name} – zdjęcie ${pet.photoIds.indexOf(photoId) + 1}`} src={photoUrl(id, photoId)} />
								: <i aria-hidden="true" className="fa-solid fa-paw text-5xl" />}
						</div>
						{pet.photoIds.length > 1 && <div className="flex flex-wrap gap-2" aria-label="Galeria zdjęć">
							{pet.photoIds.map((photo, index) => (
								<button key={photo} type="button" aria-label={`Pokaż zdjęcie ${index + 1}`} aria-pressed={photoId === photo}
									onClick={() => setSelected(photo)} className="size-16 overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-[#54488f]">
									<img className="h-full w-full object-cover" alt="" src={photoUrl(id, photo)} />
								</button>
							))}
						</div>}
					</div>
					<div className={surface}>
						<p className="justify-self-start rounded-full bg-[#eee8f9] px-3 py-1 text-sm font-semibold text-[#4e3d80]">{reservationLabels[pet.petReservation]}</p>
						<h1 className="break-words text-4xl font-bold tracking-tight">{pet.name}</h1>
						<dl className="grid grid-cols-2 gap-3 border-y border-[#ece8f2] py-4 text-sm">
							<div><dt className="text-[#655f7a]">Gatunek</dt><dd className="font-semibold">{species.find(item => item.speciesId === pet.speciesId)?.speciesName ?? '—'}</dd></div>
							<div><dt className="text-[#655f7a]">Wiek w latach</dt><dd className="font-semibold">{pet.age}</dd></div>
							<div><dt className="text-[#655f7a]">Stan zdrowia</dt><dd className="font-semibold">{healthStatuses.find(([status]) => status === pet.petStatus)?.[1] ?? '—'}</dd></div>
						</dl>
						{pet.shelterId && <Link className="justify-self-start font-semibold text-[#55448b] hover:underline" to={`/shelters/${pet.shelterId}`}>Strona schroniska</Link>}
						<h2 className="text-lg font-bold">O zwierzęciu</h2>
						<p className="whitespace-pre-wrap break-words text-[#55506b]">{pet.description || 'Opis nie został jeszcze dodany.'}</p>
						{canEdit && <button className={outlineButton} aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? 'Zamknij edycję' : 'Edytuj profil'}</button>}
						{pet.ownerId && pet.petReservation === 'Avaiable' && (profile?.role === 'User'
							? <div className="grid gap-2">
								<button className={buttonClass} disabled={reserving} onClick={() => void reserve()}>{reserving ? 'Rezerwowanie…' : 'Zarezerwuj zwierzę'}</button>
								<p className="text-sm text-[#655f7a]">Właściciel otrzyma Twoje imię i nazwisko oraz dane kontaktowe z profilu.</p>
							</div>
							: !profile && <Link className={outlineButton} to="/sign-in">Zaloguj się, aby zarezerwować</Link>)}
						{notice && <p role="status" className="text-[#38624a]">{notice} <Link className="underline" to="/panel">Moje rezerwacje</Link></p>}
					</div>
				</div>
				{canEdit && editing && <div className="grid gap-5">
					<PetEditForm pet={pet} species={species} getToken={getToken} onSave={patch => setPet(current => current && { ...current, ...patch })} />
					<PetPhotosForm pet={pet} getToken={getToken} onChange={photoIds => setPet(current => current && { ...current, photoIds })} />
				</div>}
			</>}
		</section>
	)
}

function PetEditForm({ pet, species, getToken, onSave }: {
	pet: PetDetails
	species: Species[]
	getToken: GetToken
	onSave: (patch: Pick<PetDetails, 'name' | 'speciesId' | 'age' | 'description' | 'petStatus' | 'isUrgent'>) => void
}) {
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const [saved, setSaved] = useState(false)

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const values = new FormData(event.currentTarget)
		const patch = {
			name: String(values.get('name')).trim(), speciesId: Number(values.get('speciesId')),
			age: Number(values.get('age')), description: String(values.get('description')).trim(),
			petStatus: values.get('status') as PetDetails['petStatus'],
			isUrgent: values.has('isUrgent'),
		}
		setError('')
		setSaved(false)
		setPending(true)
		try {
			await request<void>(`/pets/${pet.petId}/profile`, {
				method: 'PUT', body: JSON.stringify({ ...patch, status: patch.petStatus }),
			}, getToken)
			onSave(patch)
			setSaved(true)
		} catch (error) {
			setError(errorMessage(error))
		} finally {
			setPending(false)
		}
	}

	return (
		<form className={surface} onSubmit={submit} onChange={() => setSaved(false)}>
			<h2 className="text-xl font-bold">Dane zwierzęcia</h2>
			<div className="grid gap-4 sm:grid-cols-2">
				<label className={labelClass}>Imię<input className={fieldClass} name="name" defaultValue={pet.name} maxLength={50} required /></label>
				<label className={labelClass}>Gatunek<select className={fieldClass} name="speciesId" defaultValue={pet.speciesId} required>
					{species.map(item => <option key={item.speciesId} value={item.speciesId}>{item.speciesName}</option>)}
				</select></label>
				<label className={labelClass}>Wiek w latach<input className={fieldClass} name="age" type="number" defaultValue={pet.age} min={1} max={100} required /></label>
				<label className={labelClass}>Stan zdrowia<select className={fieldClass} name="status" defaultValue={pet.petStatus}>
					{healthStatuses.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
				</select></label>
			</div>
			<label className={labelClass}>Opis<textarea className={`${fieldClass} py-3`} name="description" defaultValue={pet.description ?? ''} rows={5} maxLength={2000}
				placeholder="Opisz charakter zwierzęcia, jego przyzwyczajenia i potrzeby." /></label>
			{error && <p role="alert" className="text-red-700">{error}</p>}
			<label className="flex items-center gap-2 text-sm font-semibold">
				<input type="checkbox" name="isUrgent" defaultChecked={pet.isUrgent} />
				Oznacz jako pilną adopcję
			</label>
			{saved && <p role="status" className="text-[#38624a]">Profil został zapisany.</p>}
			<button className={`${buttonClass} justify-self-start`} disabled={pending}>{pending ? 'Zapisywanie…' : 'Zapisz zmiany'}</button>
		</form>
	)
}

function photoUrl(petId: number, photoId: number) {
	return `${apiUrl}/pets/${petId}/photos/${photoId}`
}

function PetPhotosForm({ pet, getToken, onChange }: { pet: PetDetails; getToken: GetToken; onChange: (ids: number[]) => void }) {
	const [files, setFiles] = useState<File[]>([])
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const [notice, setNotice] = useState('')
	const remaining = 6 - pet.photoIds.length

	async function upload(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (!files.length) return
		const form = event.currentTarget
		const photoIds = [...pet.photoIds]
		setPending(true)
		setError('')
		setNotice('')
		try {
			for (const file of files) {
				const photo = await request<{ petPhotoId: number }>(`/pets/${pet.petId}/photos`, {
					method: 'POST', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream' },
				}, getToken)
				photoIds.push(photo.petPhotoId)
				onChange([...photoIds])
			}
		} catch (error) {
			setError(errorMessage(error))
		} finally {
			const count = photoIds.length - pet.photoIds.length
			if (count) setNotice(`Zapisano zdjęcia: ${count} z ${files.length}.`)
			form.reset()
			setFiles([])
			setPending(false)
		}
	}

	async function remove(photoId: number) {
		if (!window.confirm('Usunąć to zdjęcie z galerii?')) return
		setPending(true)
		setError('')
		setNotice('')
		try {
			await request<void>(`/pets/${pet.petId}/photos/${photoId}`, { method: 'DELETE' }, getToken)
			onChange(pet.photoIds.filter(id => id !== photoId))
			setNotice('Zdjęcie zostało usunięte.')
		} catch (error) {
			setError(errorMessage(error))
		} finally {
			setPending(false)
		}
	}

	return (
		<form className={surface} onSubmit={upload}>
			<h2 className="text-xl font-bold">Zdjęcia</h2>
			<p className="text-sm text-[#655f7a]">PNG, JPG lub WebP. Do 6 zdjęć, każde do 2 MB. Pierwsze zdjęcie jest główne.</p>
			{pet.photoIds.length > 0 && <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
				{pet.photoIds.map((photoId, index) => <li key={photoId} className="grid gap-2">
					<img className="aspect-square w-full rounded-xl object-cover" alt={`Zdjęcie ${index + 1}`} src={photoUrl(pet.petId, photoId)} />
					<button type="button" disabled={pending} onClick={() => void remove(photoId)} className="justify-self-start text-sm font-semibold text-red-700 hover:underline disabled:opacity-60">Usuń zdjęcie {index + 1}</button>
				</li>)}
			</ul>}
			{remaining > 0 && <label className={labelClass}>Dodaj zdjęcia
				<input className={`${fieldClass} py-2 file:mr-3 file:rounded-lg file:border-0 file:bg-[#eae3f6] file:px-3 file:py-1 file:text-[#423b78]`}
					type="file" accept="image/png,image/jpeg,image/webp" multiple disabled={pending} onChange={event => {
						const next = Array.from(event.target.files ?? [])
						setError('')
						setNotice('')
						if (next.length > remaining || next.some(file => file.size > 2 * 1024 * 1024)) {
							setError(`Możesz wybrać maksymalnie ${remaining} plików po 2 MB.`)
							event.target.value = ''
							setFiles([])
						} else setFiles(next)
					}} />
			</label>}
			{error && <p role="alert" className="text-red-700">{error}</p>}
			{notice && <p role="status" className="text-[#38624a]">{notice}</p>}
			{(remaining > 0 || pending) && <button className={`${buttonClass} justify-self-start`} disabled={!files.length || pending}>{pending ? 'Zapisywanie…' : 'Prześlij zdjęcia'}</button>}
		</form>
	)
}
