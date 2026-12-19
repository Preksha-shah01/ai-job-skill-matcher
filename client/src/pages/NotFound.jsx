import { Link } from 'react-router'

function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">

      <h1 className="text-8xl font-extrabold accent">
        404
      </h1>

      <h2 className="mt-4 text-3xl font-bold ">
        Page Not Found
      </h2>

      <p className="mt-4 max-w-md muted">
        The page you are looking for doesn't exist
        or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-8 primary"
      >
        Back to Home
      </Link>

    </main>
  )
}

export default NotFound