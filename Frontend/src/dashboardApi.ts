export const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:5243'

export type Profile = { userId: number; name: string; role: 'User' | 'PrivateOwner' | 'ShelterOwner' | 'SuperKasia' }
export type Address = { street: string; city: string; postalCode: string; latitude: number; longitude: number }
export type Shelter = { sheltersId: number; shelterName: string; userId: number | null; address: Address; hasLogo: boolean }
export type Pet = { petId: number; name: string; age: number; speciesId: number; userId: number | null; shelterId: number | null; coverPhotoId?: number | null }
export type Species = { speciesId: number; speciesName: string }
export type GetToken = () => Promise<string | null>

export async function request<T>(path: string, options?: RequestInit, getToken?: GetToken): Promise<T> {
	const headers = new Headers(options?.headers)
	if (typeof options?.body === 'string' && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
	if (getToken) {
		const token = await getToken()
		if (!token) throw new Error('Zaloguj się ponownie.')
		headers.set('Authorization', `Bearer ${token}`)
	}

	const response = await fetch(`${apiUrl}${path}`, { ...options, headers })
	if (!response.ok) {
		const message = (response.headers.get('content-type') ?? '').includes('text/plain')
			? await response.text()
			: ''
		throw new Error(message || `Nie udało się wykonać operacji (${response.status}).`)
	}
	if (response.status === 204) return undefined as T
	return response.json()
}

export function errorMessage(error: unknown) {
	return error instanceof Error ? error.message : 'Wystąpił błąd.'
}

export const healthStatuses = [
	['Healthy', 'Zdrowe'], ['Under_treatment', 'W trakcie leczenia'],
	['Special_needs', 'Szczególne potrzeby'], ['Recovering', 'W trakcie rekonwalescencji'],
] as const

export type PetDetails = Pet & {
	isUrgent: boolean
	description: string | null
	ownerId: number | null
	photoIds: number[]
	petStatus: typeof healthStatuses[number][0]
	petReservation: 'Avaiable' | 'Reserved' | 'Adopted' | 'Quarantine'
}

export type Reservation = {
	petId: number
	petName: string
	createdAt: string
	requesterName: string
	requesterEmail: string
	requesterPhone: string
}
