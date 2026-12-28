// Each scene inherits the colour of its timeline marker.
const navy = "#19394a";
const skin = "#b96549";
const light = "#d3e6e9";

function Person({ patient = false, hair = false }: { patient?: boolean; hair?: boolean }) {
  return (
    <g>
      <path fill={navy} d="M-23 101h45l-5 87H5l-6-63-9 63h-13z" />
      <path fill={skin} d="M-22 186h11v9h-11zM6 186h10v9H6z" />
      <path fill={navy} d="M-22 193h11v7h-25q0-5 14-7M5 193h12l9 7H5z" />
      {hair && <path fill={navy} d="M-18 11q-9 31 5 46h37L18 15z" />}
      <path fill={skin} d="M-8 28h14v24H-8z" />
      <path fill={skin} d="M-17 11h32v13C15 47-19 46-17 23l-4-2z" />
      <path fill={navy} d="M-18 21Q-27 7-14 3C-2-8 25 1 16 25l-5-6Q6 9 3 10q-9 8-21 5z" />
      <circle cx="12" cy="22" r="3.6" fill={skin} />
      <circle cx="-11" cy="21" r="1.35" fill={navy} />
      <circle cx="0" cy="21" r="1.35" fill={navy} />
      <path d="M-10 30q4 4 8-1" fill="none" stroke="white" strokeWidth="1.5" />
      <path fill="currentColor" d="M-9 43l8 7 8-7 17 6 6 66h-56l2-66z" />
      {!patient && <>
        <path d="M-8 42l8 45 8-45 16 6 6 81H-1v-20l-5 20h-26l8-81z" fill="#e4f2f4" stroke="#b8d8dd" />
        <path d="M-12 49q-8 4-7 17t11 0M10 49q10 8 5 25" fill="none" stroke={navy} strokeWidth="2" />
        <circle fill={navy} cx="15" cy="76" r="4" />
        <path fill="currentColor" d="M6 83h13v10H6z" />
      </>}
      <path d="M23 56l9 31 2 25" stroke={patient ? "currentColor" : light} fill="none" strokeWidth="15" strokeLinecap="round" />
      <path d="M34 116v7m-90-47-8-7" stroke={skin} strokeWidth="9" strokeLinecap="round" />
      <path d="M-22 55l-10 32-22-10" fill="none" stroke={patient ? "currentColor" : light} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function DocumentSheet({ discharge = false }: { discharge: boolean }) {
  return (
    <g>
      <rect x="47" y="36" width="121" height="153" rx="10" fill="currentColor" opacity=".24" />
      <rect x="55" y="29" width="121" height="153" rx="9" fill="white" stroke="currentColor" strokeWidth="3" />
      <rect x="90" y="20" width="51" height="19" rx="6" fill="currentColor" />
      <path d="M115 55v25m-12-12h24" stroke="currentColor" strokeWidth="9" />
      {[97, 120, 143].map(y => <g key={y} transform={"translate(73 " + y + ")"}>
        <path d="M0 4l5 5 8-10" stroke="currentColor" strokeWidth="3" fill="none" />
        <path d="M22 4h59" stroke={light} strokeWidth="5" />
      </g>)}
      {discharge ? <g>
        <circle cx="146" cy="175" r="31" fill="currentColor" />
        <path d="M130 174l11 11 22-24" stroke="white" strokeWidth="6" fill="none" />
      </g> : <g transform="rotate(-12 108 179)">
        <rect x="77" y="154" width="71" height="46" rx="4" fill="currentColor" />
        <path d="M78 157l35 24 34-24" fill="none" stroke="white" strokeWidth="3" />
      </g>}
    </g>
  );
}

function Call({ followUp }: { followUp: boolean }) {
  return (
    <g>
      <rect x="42" y="21" width="117" height="193" rx="16" fill={navy} />
      <rect x="48" y="27" width="105" height="180" rx="12" fill="#d6f3f6" />
      <rect x="79" y="24" width="43" height="9" rx="4" fill={navy} />
      {followUp ? <>
        <path d="M99 127C61 105 51 67 82 66q12 0 17 11 8-15 24-10c21 10 14 39-24 60" fill="currentColor" />
        <path d="M64 96h21l7-12 9 23 9-15 5 4h22" fill="none" stroke="white" strokeWidth="3" />
      </> : <>
        <circle cx="99" cy="78" r="20" fill={skin} />
        <path d="M78 80q-7-27 20-26 26 1 21 26l-14-13q-8 8-27 6" fill={navy} />
        <path d="M65 129q2-26 34-26t34 26" fill="currentColor" />
      </>}
      <path d="M73 147h52m-43 10h34" stroke={navy} strokeWidth="3" opacity=".5" />
      <circle cx="100" cy="182" r="13" fill="currentColor" />
      <path d="M94 178q3 9 12 9" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" />
      <path d="M135 50h67v33h-37l-16 12V83h-14z" fill="currentColor" />
      {[153,168,183].map(x => <circle key={x} cx={x} cy="67" r="3" fill="white" />)}
    </g>
  );
}

function Travel() {
  return <>
    <path fill="currentColor" d="M39 77l29 2 24-15-40-27 12-5 56 19 38-18q23-5 19 5c-7 12-94 51-104 52l-24-1z" />
    <path d="M30 113Q76 86 113 99T180 71" stroke="#627d88" strokeDasharray="4 5" fill="none" />
    <path d="M129 161v-42h24v42" stroke={navy} strokeWidth="4" fill="none" />
    <rect x="108" y="142" width="65" height="77" rx="11" fill="currentColor" />
    <path d="M122 154v53m12-53v53m13-53v53m12-53v53" stroke="white" opacity=".65" strokeWidth="3" />
    <circle cx="119" cy="221" r="5" fill={navy} /><circle cx="163" cy="221" r="5" fill={navy} />
  </>;
}

function Clinic() {
  return <>
    <rect x="42" y="39" width="114" height="74" rx="7" fill={navy} />
    <path d="M51 80h26l8-14 10 30 10-44 9 28h30" stroke="#78e0d5" strokeWidth="4" fill="none" />
    <path d="M98 113v25m-28 0h56M30 202h148" stroke={light} strokeWidth="9" />
    <rect x="27" y="143" width="153" height="55" rx="10" fill="currentColor" />
    <path d="M103 155v31m-15-16h31" stroke="white" strokeWidth="10" />
    <path d="M39 202v18m124-18v18" stroke={navy} strokeWidth="7" />
  </>;
}

export default function JourneyArt({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 330 245" fill="none" aria-hidden="true">
      <ellipse cx="165" cy="226" rx="151" ry="8" fill="#eff3f4" />
      <path d="M23 176V70Q20 15 92 29c69 15 83-36 152-5q61 17 57 95v80H65q-42 0-42-23" fill="currentColor" opacity=".055" />
      <path d="M272 210v-96q29 31 0 67-31-20-22-51 14 2 22 29 4-48 31-53-1 36-31 52 22-24 42-11-5 22-42 29" fill={light} />
      <path d="M255 186h39l-8 36h-24z" fill="#a3c4cc" />
      <path d="M25 212h282" stroke="#e7eef0" strokeWidth="3" />
      {(step === 0 || step === 4) && <DocumentSheet discharge={step === 4} />}
      {(step === 1 || step === 5) && <Call followUp={step === 5} />}
      {step === 2 && <Travel />}
      {step === 3 && <Clinic />}
      <g transform={step === 2 ? "translate(206 26)" : "translate(229 26)"}>
        <Person patient={step === 1 || step === 2} hair={step % 2 === 0 || step === 5} />
      </g>
    </svg>
  );
}
