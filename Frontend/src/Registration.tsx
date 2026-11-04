import { useState } from 'react'

type ShelterForm = {
	ShelterName: string
	Street: string
	City: string
	PostalCode: string
}

const initialForm: ShelterForm = {
	ShelterName: '',
	Street: '',
	City: '',
	PostalCode: '',
}

function Registration() {
	const [form, setForm] = useState(initialForm)

	const updateField = (field: keyof ShelterForm, value: string) => {
		setForm((currentForm) => ({ ...currentForm, [field]: value }))
	}

	return (
		<div className="mt-[18px] min-h-[calc(100svh-120px)] rounded-[28px] bg-[#e3e8fa] p-[clamp(24px,5vw,64px)] text-[#6671a8] shadow-[0_4px_12px_rgba(80,90,120,0.08)]">
			<div className="mx-auto w-full max-w-[760px]">
				<div className="mb-8">
					<p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#b18a2f]">Dla opiekunów zwierząt</p>
					<h1 className="mt-2 text-3xl font-bold text-[#4f5b96]">Rejestracja schroniska</h1>
					<p className="mt-3 max-w-[580px] text-[#6671a8]">Dodaj podstawowe informacje o schronisku.</p>
				</div>

				<form className="grid gap-5 rounded-[24px] bg-white/75 p-[clamp(20px,4vw,36px)] shadow-[0_10px_28px_rgba(80,90,120,0.12)]">
					<label className="grid gap-2 text-sm font-semibold text-[#4f5b96]">
						Nazwa schroniska
						<input
							value={form.ShelterName}
							onChange={(event) => updateField('ShelterName', event.target.value)}
							className="min-h-12 rounded-xl border border-[#c6cce3] bg-white px-4 font-normal outline-none transition focus:border-[#6671a8] focus:ring-2 focus:ring-[#6671a8]/20"
							placeholder="np. Schronisko Azyl"
							required
						/>
					</label>

					<div className="grid gap-5 md:grid-cols-2">
						<label className="grid gap-2 text-sm font-semibold text-[#4f5b96]">
							Ulica i numer
							<input
								value={form.Street}
								onChange={(event) => updateField('Street', event.target.value)}
								className="min-h-12 rounded-xl border border-[#c6cce3] bg-white px-4 font-normal outline-none transition focus:border-[#6671a8] focus:ring-2 focus:ring-[#6671a8]/20"
								placeholder="np. Leśna 5"
								required
							/>
						</label>
						<label className="grid gap-2 text-sm font-semibold text-[#4f5b96]">
							Miasto
							<input
								value={form.City}
								onChange={(event) => updateField('City', event.target.value)}
								className="min-h-12 rounded-xl border border-[#c6cce3] bg-white px-4 font-normal outline-none transition focus:border-[#6671a8] focus:ring-2 focus:ring-[#6671a8]/20"
								placeholder="np. Kraków"
								required
							/>
						</label>
					</div>

					<div>
						<label className="grid gap-2 text-sm font-semibold text-[#4f5b96]">
							Kod pocztowy
							<input
								value={form.PostalCode}
								onChange={(event) => updateField('PostalCode', event.target.value)}
								className="min-h-12 rounded-xl border border-[#c6cce3] bg-white px-4 font-normal outline-none transition focus:border-[#6671a8] focus:ring-2 focus:ring-[#6671a8]/20"
								placeholder="00-000"
								required
							/>
						</label>
					</div>

					<button type="button" className="mt-2 min-h-12 rounded-xl bg-[#6671a8] px-5 font-semibold text-white transition hover:bg-[#59649a]">
						Przejdź dalej
					</button>
				</form>
			</div>
		</div>
	)
}

export default Registration
