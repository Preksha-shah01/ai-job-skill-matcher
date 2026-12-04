import { Link } from 'react-router'

function Register() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 text-white">

      <h1 className="text-4xl font-bold">
        Create Your Account
      </h1>

      <p className="mt-4 text-center text-slate-300">
        Start your journey towards finding the right job.
      </p>

      <Link
        to="/login"
        className="mt-6 text-blue-400 hover:underline"
      >
        Already have an account? Login
      </Link>

    </main>
  )
}

export default Register