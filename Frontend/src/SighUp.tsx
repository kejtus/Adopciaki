import { useClerk, useSignUp, useUser } from '@clerk/react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiUrl } from './dashboardApi'
import { AddressFields } from './Registration'
import { buttonClass, fieldClass, labelClass } from './formStyles'

const emptyAddress = { street: '', city: '', postalCode: '' }

type UserRole = 'User' | 'PrivateOwner' | 'ShelterOwner'

type RegistrationForm = {
	name: string
	email: string
	password: string
	userNumber: string
	role: UserRole
	address: typeof emptyAddress
	shelterAddress: typeof emptyAddress
	organizationName: string
	taxId: string
}

const initialForm: RegistrationForm = {
	name: '',
	email: '',
	password: '',
	userNumber: '',
	role: 'User',
	address: emptyAddress,
	shelterAddress: emptyAddress,
	organizationName: '',
	taxId: '',
}

function SighUp() {
	const navigate = useNavigate()
	const { signUp } = useSignUp()
	const clerk = useClerk()
	const { user } = useUser()
	const [form, setForm] = useState(initialForm)
	const [error, setError] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)
	const canSaveExistingAccount = Boolean(
		user?.primaryEmailAddress?.emailAddress.toLowerCase() === form.email.trim().toLowerCase(),
	)

	const updateField = <K extends keyof RegistrationForm>(field: K, value: RegistrationForm[K]) => {
		setForm((currentForm) => ({ ...currentForm, [field]: value }))
	}

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		setError('')
		setIsSubmitting(true)

		try {
			let session = canSaveExistingAccount ? clerk.session : null
			if (!session) {
				if (clerk.session) await clerk.signOut()

				const passwordResult = await signUp.password({
					emailAddress: form.email,
					password: form.password,
				})
				if (passwordResult.error) {
					setError(passwordResult.error.message)
					return
				}

				const sessionId = signUp.createdSessionId
				if (signUp.status !== 'complete' || !sessionId) {
					setError('Rejestracja nie została jeszcze zakończona. Sprawdź wymagania weryfikacji emaila w Clerk.')
					return
				}

				const finalizeResult = await signUp.finalize()
				if (finalizeResult.error) {
					setError(finalizeResult.error.message)
					return
				}
				session = clerk.session?.id === sessionId ? clerk.session : null
			}

			const token = await session?.getToken({ skipCache: true })
			if (!token) {
				setError('Nie udało się pobrać tokenu użytkownika.')
				return
			}

			const response = await fetch(`${apiUrl}/user`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					name: form.name,
					userEmail: form.email,
					userNumber: form.userNumber,
					address: {
						...form.address,
						latitude: 0,
						longitude: 0,
					},
					role: form.role,
					verificationStatus: form.role === 'User' ? 'NotRequired' : 'Pending',
					organizationName: form.role === 'ShelterOwner' ? form.organizationName.trim() : null,
					taxId: form.role === 'ShelterOwner' ? form.taxId.trim() : null,
					shelterAddress: form.role === 'ShelterOwner' ? form.shelterAddress : null,
				}),
			})

			if (response.status === 401) {
				throw new Error('API odrzuciło token sesji Clerk (401). Konto w Clerk jest już utworzone. Możesz ponowić zapis z tej sesji.')
			}

			if (!response.ok) {
				const message = await response.text()
				throw new Error(message || 'Nie udało się zapisać użytkownika w bazie.')
			}

			navigate('/', { replace: true })
		} catch (submitError) {
			setError(submitError instanceof Error ? submitError.message : 'Nie udało się utworzyć konta.')
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<div className="mt-5 overflow-hidden rounded-[28px] border border-[#e0deec] bg-[#f7f6fb] text-[#2e2c4d] shadow-sm">
			<header className="bg-[linear-gradient(115deg,#302953,#54488f_75%,#6c5c9d)] px-6 py-8 text-white sm:px-10 sm:py-11">
				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{canSaveExistingAccount ? 'Dokończ zakładanie konta' : 'Załóż konto w Adopciakach'}</h1>
			</header>
			<form onSubmit={handleSubmit} className="mx-auto grid w-full max-w-[960px] gap-5 p-4 sm:p-8">
				<fieldset className="rounded-2xl border border-[#e0deec] bg-white p-4 sm:p-5">
					<legend className="px-2 font-bold">Typ konta</legend>
					<div className="grid gap-3 md:grid-cols-3">
						{([
							['User', 'Szukam zwierzaka', 'fa-heart', 'Przeglądam zwierzęta i schroniska.'],
							['PrivateOwner', 'Opiekun prywatny', 'fa-paw', 'Dodaję własne ogłoszenia adopcyjne.'],
							['ShelterOwner', 'Właściciel schroniska', 'fa-house', 'Prowadzę stronę schroniska.'],
						] as const).map(([role, title, icon, description]) => (
							<label key={role} className="relative cursor-pointer">
								<input className="peer sr-only" type="radio" name="role" value={role} checked={form.role === role} onChange={() => updateField('role', role)} />
								<span className="grid h-full content-start gap-2 rounded-xl border border-[#e2e0ec] bg-white p-4 transition hover:bg-[#f8f6fd] peer-checked:border-[#665cb1] peer-checked:bg-[#f2eefb] peer-focus-visible:ring-2 peer-focus-visible:ring-[#665cb1]">
									<i aria-hidden="true" className={`fa-solid ${icon} text-[#66539e]`} />
									<strong>{title}</strong>
									<span className="text-sm leading-snug text-[#595572]">{description}</span>
								</span>
							</label>
						))}
					</div>
				</fieldset>

				<fieldset className="grid gap-4 rounded-2xl border border-[#e0deec] bg-white p-4 sm:p-5">
					<legend className="px-2 font-bold">Dane konta</legend>
					<div className="grid gap-4 sm:grid-cols-2">
						<label className={labelClass}>Imię i nazwisko
							<input className={fieldClass} value={form.name} onChange={event => updateField('name', event.target.value)} autoComplete="name" required />
						</label>
						<label className={labelClass}>Numer telefonu
							<input className={fieldClass} value={form.userNumber} onChange={event => updateField('userNumber', event.target.value)} type="tel" autoComplete="tel" required />
						</label>
						<label className={labelClass}>E-mail
							<input className={fieldClass} value={form.email} onChange={event => updateField('email', event.target.value)} type="email" autoComplete="email" required />
						</label>
						{!canSaveExistingAccount && <label className={labelClass}>Hasło
							<input className={fieldClass} value={form.password} onChange={event => updateField('password', event.target.value)} type="password" autoComplete="new-password" minLength={8} required />
						</label>}
					</div>
					<h2 className="mt-1 font-semibold">Adres właściciela konta</h2>
					<AddressFields address={form.address} onChange={address => updateField('address', address)} section="account" />
				</fieldset>

				{form.role === 'ShelterOwner' && (
					<fieldset className="grid gap-4 rounded-2xl border border-[#dad1ef] bg-[#f6f2fc] p-4 sm:p-5">
						<legend className="px-2 font-bold">Dane schroniska</legend>
						<div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
							<label className={labelClass}>Nazwa schroniska
								<input className={fieldClass} value={form.organizationName} onChange={event => updateField('organizationName', event.target.value)} maxLength={50} required />
							</label>
							<label className={labelClass}>NIP
								<input className={fieldClass} value={form.taxId} onChange={event => updateField('taxId', event.target.value)} inputMode="numeric" pattern="[0-9]{10}" maxLength={10} title="Wpisz 10 cyfr" required />
							</label>
						</div>
						<h2 className="mt-1 font-semibold">Publiczny adres schroniska</h2>
						<AddressFields address={form.shelterAddress} onChange={address => updateField('shelterAddress', address)} section="shelter" />
					</fieldset>
				)}

				{error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
				<button disabled={isSubmitting} className={`${buttonClass} min-h-12 justify-self-start px-6`}>
					{isSubmitting ? 'Zapisywanie…' : canSaveExistingAccount ? 'Zapisz profil' : 'Załóż konto'}
				</button>
			</form>
		</div>
	)
}

export default SighUp
