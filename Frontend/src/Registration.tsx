import { useState } from 'react'
import type { FormEvent } from 'react'
import { errorMessage, request } from './dashboardApi'
import type { Address, GetToken, Shelter } from './dashboardApi'
import { buttonClass, fieldClass, labelClass } from './formStyles'

type AddressFieldsValue = Pick<Address, 'street' | 'city' | 'postalCode'>

export function AddressFields<T extends AddressFieldsValue>({ address, onChange, section }: {
	address: T
	onChange: (address: T) => void
	section: string
}) {
	return (
		<div className="grid gap-4 sm:grid-cols-[2fr_1fr_2fr]">
			{([
				['street', 'Ulica i numer', 'street-address'],
				['postalCode', 'Kod pocztowy', 'postal-code'],
				['city', 'Miejscowość', 'address-level2'],
			] as const).map(([field, label, autocomplete]) => (
				<label key={field} className={labelClass}>{label}
					<input className={fieldClass} value={address[field]} onChange={event => onChange({ ...address, [field]: event.target.value })}
						autoComplete={`section-${section} ${autocomplete}`} required />
				</label>
			))}
		</div>
	)
}

export function ShelterForm({ shelter, getToken, onSaved }: {
	shelter: Shelter
	getToken: GetToken
	onSaved: (shelter: Shelter) => void
}) {
	const [name, setName] = useState(shelter.shelterName)
	const [address, setAddress] = useState(shelter.address)
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const [saved, setSaved] = useState(false)

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		setPending(true)
		setError('')
		setSaved(false)
		try {
			const updated = await request<Shelter>(`/shelter/${shelter.sheltersId}`, {
				method: 'PUT',
				body: JSON.stringify({ shelterName: name.trim(), address }),
			}, getToken)
			onSaved(updated)
			setSaved(true)
		} catch (error) {
			setError(errorMessage(error))
		} finally {
			setPending(false)
		}
	}

	return (
		<form onSubmit={submit} className="grid gap-4">
			<label className={labelClass}>Nazwa schroniska
				<input className={fieldClass} value={name} onChange={event => { setName(event.target.value); setSaved(false) }} maxLength={50} required />
			</label>
			<AddressFields address={address} onChange={address => { setAddress(address); setSaved(false) }} section="shelter" />
			{saved && <p role="status" className="text-[#38624a]">Dane schroniska zostały zapisane.</p>}
			{error && <p role="alert" className="text-red-700">{error}</p>}
			<button className={`${buttonClass} justify-self-start`} disabled={pending}>
				{pending ? 'Zapisywanie…' : 'Zapisz dane schroniska'}
			</button>
		</form>
	)
}
