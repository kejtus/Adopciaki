import { SignUp } from '@clerk/react'

function SighUp() {
	return (
		<div className="flex w-full justify-center px-4 py-12">
			<SignUp
				routing="path"
				path="/sign-up"
				appearance={{
					elements: {
						rootBox: 'w-full max-w-[600px]',
						card: 'w-full',
					},
				}}
			/>
		</div>
	)
}

export default SighUp
