function Dashboard() {
  const stats = [
    {
      id: 1,
      title: 'Your Skills',
      value: 8,
      color: 'text-blue-400',
    },
    {
      id: 2,
      title: 'Matching Jobs',
      value: 12,
      color: 'text-green-400',
    },
    {
      id: 3,
      title: 'Best Match Score',
      value: '85%',
      color: 'text-purple-400',
    },
    {
      id: 4,
      title: 'Skill Gaps',
      value: 3,
      color: 'text-yellow-400',
    },
  ]

  return (
    <main className="flex-1 px-6 py-10">

      <div className="mx-auto max-w-7xl">

        <h1 className="text-3xl font-bold text-white">
          Welcome to your Dashboard
        </h1>

        <p className="mt-2 text-slate-400">
          Track your skills and discover career opportunities.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {stats.map((stat) => (
            <div
              key={stat.id}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <h2 className="text-sm text-slate-400">
                {stat.title}
              </h2>

              <p className={`mt-3 text-3xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}

        </div>

        <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-xl font-semibold">
            Recommended Jobs
          </h2>

          <p className="mt-3 text-slate-400">
            Your personalized job recommendations will appear here.
          </p>

        </section>

      </div>

    </main>
  )
}

export default Dashboard