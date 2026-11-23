import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage, request } from './dashboardApi'
import type { GetToken, Reservation } from './dashboardApi'
import { outlineButton } from './formStyles'

const dateFormat = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium', timeStyle: 'short' })

export default function Reservations({ owner, getToken }: { owner: boolean; getToken: GetToken }) {
	const [items, setItems] = useState<Reservation[]>()
	const [error, setError] = useState('')
	const [pending, setPending] = useState<number>()
	const [revision, setRevision] = useState(0)

	useEffect(() => {
		const controller = new AbortController()
		let loading = false
		async function refresh() {
			if (loading) return
			loading = true
			try {
				const items = await request<Reservation[]>('/pets/reservations', { signal: controller.signal }, getToken)
				if (!controller.signal.aborted) {
					setItems(items)
					setError('')
				}
			} catch (error) {
				if (!controller.signal.aborted) setError(errorMessage(error))
			} finally {
				loading = false
			}
		}
		void refresh()
		const timer = window.setInterval(() => {
			if (document.visibilityState === 'visible') void refresh()
		}, 15_000)
		window.addEventListener('focus', refresh)
		return () => {
			controller.abort()
			window.clearInterval(timer)
			window.removeEventListener('focus', refresh)
		}
	}, [getToken, revision])

	async function release(petId: number) {
		if (!window.confirm(owner ? 'Zwolnić rezerwację tego zwierzęcia?' : 'Anulować rezerwację?')) return
		setPending(petId)
		setError('')
		try {
			await request<void>(`/pets/${petId}/reservation`, { method: 'DELETE' }, getToken)
			setItems(current => current?.filter(item => item.petId !== petId))
			setRevision(current => current + 1)
		} catch (error) {
			setError(errorMessage(error))
		} finally {
			setPending(undefined)
		}
	}

	return (
		<section className="grid gap-3 rounded-2xl border border-[#e9e5f1] bg-white p-5">
			<div className="flex flex-wrap items-center gap-3">
				<h2 className="text-xl font-bold">{owner ? 'Rezerwacje zwierząt' : 'Moje rezerwacje'}</h2>
				{items && items.length > 0 && <span className="rounded-full bg-[#eee8f9] px-2.5 py-0.5 text-sm font-semibold text-[#4e3d80]">{items.length}</span>}
			</div>
			{error && <p role="alert" className="text-red-700">{error}</p>}
			{items?.length === 0 && <p className="text-[#655f7a]">Brak aktywnych rezerwacji.</p>}
			{!items && !error && <p>Wczytywanie rezerwacji…</p>}
			{items && items.length > 0 && <ul className="grid divide-y divide-[#ece8f2]">
				{items.map(item => (
					<li key={item.petId} className="flex flex-wrap items-start justify-between gap-3 py-3">
						<div className="grid min-w-0 gap-1 break-words">
							<Link className="font-semibold text-[#55448b] hover:underline" to={`/pets/${item.petId}`}>{item.petName}</Link>
							<time className="text-sm text-[#655f7a]" dateTime={item.createdAt}>{dateFormat.format(new Date(item.createdAt))}</time>
							{owner && <>
								<p>{item.requesterName}</p>
								<p className="text-sm text-[#655f7a]">{item.requesterEmail} · {item.requesterPhone}</p>
							</>}
						</div>
						<button type="button" className={outlineButton} disabled={pending !== undefined} onClick={() => void release(item.petId)}>
							{pending === item.petId ? 'Zapisywanie…' : owner ? 'Zwolnij rezerwację' : 'Anuluj rezerwację'}
						</button>
					</li>
				))}
			</ul>}
		</section>
	)
}
