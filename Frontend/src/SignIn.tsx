import { SignIn as ClerkSignIn } from '@clerk/react'

function SignInPage() {
    return (
        <div className="flex w-full justify-center px-4 py-12">
            <ClerkSignIn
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
    )
}

export default SignInPage