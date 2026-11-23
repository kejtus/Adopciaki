import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage, request } from './dashboardApi'
import type { GetToken, Profile, Shelter } from './dashboardApi'
import { buttonClass, fieldClass, labelClass, outlineButton } from './formStyles'

const categories = {
	Food: 'Karma',
	Bedding: 'Legowiska i koce',
	Hygiene: 'Środki higieniczne',
	Accessories: 'Akcesoria i zabawki',
	Other: 'Inne',
}

type Need = {
	shelterNeedId: number
	category: keyof typeof categories
	description: string
	pledged: boolean
	pledgedByMe: boolean
}

export default function ShelterNeeds({ shelter, profile, canManage, getToken }: {
	shelter: Shelter
	profile?: Profile
	canManage: boolean
	getToken: GetToken
}) {
	const path = `/shelter/${shelter.sheltersId}/needs`
	const authenticated = Boolean(profile)
	const [needs, setNeeds] = useState<Need[]>()
	const [loading, setLoading] = useState(true)
	const [busy, setBusy] = useState(false)
	const [revision, setRevision] = useState(0)
	const [loadError, setLoadError] = useState('')
	const [actionError, setActionError] = useState('')
	const [notice, setNotice] = useState('')

	useEffect(() => {
		let active = true
		request<Need[]>(path, undefined, authenticated ? getToken : undefined)
			.then(items => { if (active) setNeeds(items) })
			.catch(error => { if (active) setLoadError(errorMessage(error)) })
			.finally(() => { if (active) setLoading(false) })
		return () => { active = false }
	}, [path, authenticated, getToken, revision])

	function refresh() {
		setLoading(true)
		setLoadError('')
		setRevision(previous => previous + 1)
	}

	async function changeNeed(suffix: string, options: RequestInit, message: string, onSuccess?: () => void) {
		setBusy(true)
		setActionError('')
		setNotice('')
		try {
			await request<void>(path + suffix, options, getToken)
			onSuccess?.()
			setNotice(message)
		} catch (error) {
			setActionError(errorMessage(error))
		} finally {
			refresh()
			setBusy(false)
		}
	}

	function addNeed(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const form = event.currentTarget
		const data = new FormData(form)
		void changeNeed('', {
			method: 'POST',
			body: JSON.stringify({ category: data.get('category'), description: data.get('description') }),
		}, 'Dodano potrzebę.', () => form.reset())
	}

	return (
		<section className="grid gap-4 rounded-2xl border border-[#dedbeb] bg-white p-5 sm:p-6">
			<h2 className="text-xl font-bold">Potrzeby schroniska</h2>
			{canManage && (
				<form className="grid gap-3" onSubmit={addNeed}>
					<div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
						<label className={labelClass}>Kategoria
							<select name="category" className={fieldClass} defaultValue="Food">
								{Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
							</select>
						</label>
						<label className={labelClass}>Co jest potrzebne?
							<input name="description" className={fieldClass} required maxLength={300} placeholder="Np. 2 worki karmy dla szczeniąt po 10 kg" />
						</label>
					</div>
					<button className={`${buttonClass} justify-self-start`} disabled={busy || loading}>Dodaj potrzebę</button>
				</form>
			)}
			{notice && <p role="status">{notice}</p>}
			{actionError && <p role="alert">{actionError}</p>}
			{loadError ? (
				<div className="grid justify-items-start gap-2">
					<p role="alert">{loadError}</p>
					<button className={outlineButton} onClick={refresh}>Odśwież listę</button>
				</div>
			) : !needs ? <p>Wczytywanie potrzeb…</p> : needs.length === 0 ? <p>Brak zgłoszonych potrzeb.</p> : (
				<ul className="grid gap-3" aria-busy={loading}>
					{needs.map(need => (
						<li key={need.shelterNeedId} className="grid gap-3 rounded-xl border border-[#dedbeb] p-4">
							<div>
								<h3 className="font-semibold">{categories[need.category]}</h3>
								<p className="break-words">{need.description}</p>
								<p className="mt-1 text-sm text-[#655f7a]">
									{need.pledged ? (authenticated && need.pledgedByMe ? 'Twoja deklaracja pomocy' : 'Pomoc zadeklarowana') : 'Oczekuje na pomoc'}
								</p>
							</div>
							{canManage ? (
								<button className={`${outlineButton} justify-self-start`} disabled={busy || loading} onClick={() => {
									if (window.confirm('Usunąć tę potrzebę z listy?')) {
										void changeNeed(`/${need.shelterNeedId}`, { method: 'DELETE' }, 'Usunięto potrzebę.')
									}
								}}>Usuń potrzebę</button>
							) : authenticated ? (
								need.pledgedByMe ? (
									<div className="grid justify-items-start gap-2">
										<p className="text-sm">Adres wysyłki: {shelter.address.street}, {shelter.address.postalCode} {shelter.address.city}</p>
										<button className={outlineButton} disabled={busy || loading} onClick={() =>
											void changeNeed(`/${need.shelterNeedId}/pledge`, { method: 'DELETE' }, 'Wycofano deklarację.')
										}>Wycofaj deklarację</button>
									</div>
								) : !need.pledged && (
									<button className={`${buttonClass} justify-self-start`} disabled={busy || loading} onClick={() =>
										void changeNeed(`/${need.shelterNeedId}/pledge`, { method: 'PUT' }, 'Zapisano deklarację pomocy.')
									}>Kupię i dostarczę</button>
								)
							) : !need.pledged && (
								<Link className="justify-self-start font-semibold text-[#55448b] hover:underline" to="/sign-in">Zaloguj się, aby pomóc</Link>
							)}
						</li>
					))}
				</ul>
			)}
		</section>
	)
}
