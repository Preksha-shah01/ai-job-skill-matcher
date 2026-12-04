import { Link } from 'react-router'

function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">

      <h1 className="text-8xl font-extrabold text-blue-400">
        404
      </h1>

      <h2 className="mt-4 text-3xl font-bold text-white">
        Page Not Found
      </h2>

      <p className="mt-4 max-w-md text-slate-400">
        The page you are looking for doesn't exist
        or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-8 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
      >
        Back to Home
      </Link>

    </main>
  )
}

export default NotFound