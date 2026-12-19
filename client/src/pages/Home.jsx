import { Link } from 'react-router'
import Landscape from '../components/Landscape'

const steps = [
  ['Start with your skills', 'Import a résumé or list the tools and skills you use.'],
  ['Compare roles', 'Add a job description’s requirements to see what matches and what’s missing.'],
  ['Keep a shortlist', 'Track each application from the day you save the role to the final decision.']
]

export default function Home() {
  return <main className="home">
    <section className="intro">
      <div>
        <h1>Where could your<br /><em>skills take you?</em></h1>
        <p>Compare jobs against the skills you already have, see what to learn next, and keep track of your applications.</p>
        <Link className="primary" to="/register">Build my profile <span aria-hidden="true">→</span></Link>
      </div>
      <Landscape />
    </section>
    <ol className="steps">
      {steps.map(([title, detail], index) => <li key={title}>
        <span>0{index + 1}</span><div><h2>{title}</h2><p>{detail}</p></div>
      </li>)}
    </ol>
  </main>
}
