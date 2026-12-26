// Draw a reproducible print with progressively finer detail along each ridge.
function print() {
  let seed = 67
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function ridge(points, grain) {
    function segment(x, y, end, height) {
      if (end - x < 3) return 'L' + end + ' ' + Math.round(height)
      const mid = (x + end) / 2
      const level = (y + height) / 2 + (random() - .5) * grain * Math.sqrt(end - x)
      return segment(x, y, mid, level) + segment(mid, level, end, height)
    }
    return 'M0 ' + points[0][1] + points.slice(1).map(([x,y],i) =>
      segment(...points[i],x,y)).join('') + 'V500H0Z'
  }
  const back = ridge([[0,217],[135,155],[230,211],[324,106],[375,157],[435,127],[560,229]],3)
  const middle = ridge([[0,175],[96,215],[180,188],[325,260],[450,209],[560,243]],2)
  const near = ridge([[0,244],[190,300],[348,270],[480,215],[560,188]],1.7)
  const trees = Array.from({length:125},(_,i) => {
    const x = Math.round(random()*560)
    const y = 408 - Math.abs(x-250)*.36 + random()*45
    const scale = (.13 + random()**3*.82) * (.4+Math.abs(x-250)/240)
    return <use key={i} href="#fir" transform={'translate('+x+' '+y+') scale('+scale+')'} />
  })
  return {back,middle,near,trees}
}
const scene = print()

export default function Landscape() {
  return <svg viewBox="0 0 560 460" aria-hidden="true" className="landscape">
    <defs>
      <clipPath id="arch"><path d="M0 460V260a280 260 0 0 1 560 0v200Z" /></clipPath>
      <pattern id="hatch" width="5" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 6 5 0" stroke="#fff6db" strokeWidth="1.3" />
      </pattern>
      <filter id="paper"><feTurbulence baseFrequency=".64" numOctaves="3" stitchTiles="stitch" /></filter>
      <path id="fir" fill="#183f3c" d="M0 -122 -7 -94 -3 -96 -12 -74 -7 -76 -19 -53 -10 -56 -23 -29 -12 -34 -29 -6 -3 -13 -2 0H2L3 -13 24 -5 13 -31 21 -28 9 -58 17 -53 6 -77 12 -73 4 -96 7 -93Z" />
    </defs>
    <g clipPath="url(#arch)">
      <rect width="560" height="460" fill="#f2e6cb" />
      <circle cx="215" cy="135" r="75" fill="#db623a"/>
      <path d="M15 127h170l-120 5M174 155h180l-94 5M330 85h170l-110 4" fill="#fff7e2"/>
      <path d={scene.back} fill="#c18a68" />
      <path d="m324 106-93 106 58-40-13 25 33-41 8 13 13-44 23 29Z" fill="#f7ead0"/>
      <path d={scene.back} fill="url(#hatch)" opacity=".55"/>
      <path d={scene.middle} fill="#839788"/>
      <path d={scene.near} fill="#456b62"/>
      <path d="M0 250Q194 294 324 314L0 407Z" fill="#2e544d"/>
      <path d="M194 303Q395 305 281 322T345 352Q432 371 223 410L118 405Q467 357 267 343T279 311Z" fill="#f6dfb0"/>
      {scene.trees}
      <path d="M0 284Q122 344 259 393Q424 344 560 290V460H0Z" fill="#183f3c"/>
      <path d="M0 376Q104 355 252 403T560 377V460H0Z" fill="#102f30"/>
      <path d="M320 363Q168 393 274 412T203 460H360Q400 432 291 410T320 363" fill="#e9b574"/>
      <g fill="none" stroke="#193632" strokeWidth="2"><path d="M303 61q10 0 14 7 2-8 13-11M349 44q7 0 10 5 2-6 9-7M360 72q7 0 10 5 2-6 9-7"/></g>
      <rect width="560" height="460" filter="url(#paper)" opacity=".18" />
    </g>
  </svg>
}
