import type { views } from '../data/photos';

type View = (typeof views)[keyof typeof views]['drawing'];

function Tree({ x, y = 0 }: { x: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth=".8">
      <path d="M0 74l1-32 -4-15m4 30 -9-16 -9-7m8 7 -2-12m12 19 9-11 4-11M8 40l12-6M1 43l4-16 -1-8" />
      <path
        d="M-9 49Q-16 51-18 44Q-25 43-22 35Q-30 27-19 24Q-20 15-12 16Q-11 8-4 12Q4 4 9 13Q18 11 18 20Q27 23 22 30Q28 39 18 41Q17 50 9 47Q5 54-3 49"
        strokeDasharray="1 1.65"
      />
    </g>
  );
}

// Interpretive line drawings traced from the four selected views. No inferred measurements.
export default function Elevation({ view }: { view: View }) {
  return (
    <svg
      viewBox="0 0 300 88"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="miter"
    >
      <path d="M0 74H300M13 77h63m106 0h90" strokeWidth=".75" />
      {view === 'garden' && (
        <>
          <path d="M40 74V35h28V25h82V12h109v62M150 25v49M47 74V46h11v28M84 37h21v19H84zM121 37h18v19h-18zM162 74V34h50v40M222 74V34h15v40" />
          <path
            d="M40 37h28V27h82v-2m0-11h109M86 38v16h18m19-16v16h15m86 18V36h11M165 72V36h45v36m-42-34h39v31h-39zM191 38v31m3 0V38M162 72h50M38 31v51m222-76v76M145 12h119"
            strokeWidth=".65"
          />
          {Array.from({ length: 10 }, (_, i) => (
            <path key={i} d={`M${169 + i * 2.2} 39v29`} strokeWidth=".6" />
          ))}
          <path d="M170 68v-6h16v6m4 1v-5h10v5M14 74l-2-3 5 1 4-2 2 2 5-1 5 3m215 0 7-4 5 2 6-4 5 3 6-2 7 5" />
          <Tree x={33} />
        </>
      )}
      {view === 'street' && (
        <>
          <path d="M34 74V13h160v9h67v52M34 29h160V13M46 74V29h141v45M80 40h35v19H80zM97 40v19M131 74V39h18v35m-4-24v12M210 40h45v19h-45zM225 40v19m14-19v19" />
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M${168 + i * 3} 29v45M${46 + i * 3} 29v45`} />
          ))}
          <path
            d="M31 15h163v9h69M67 31h100v42H67zM82 42v15h31V42zM132 73V40h16v33m-31 4h53m-58 3h62"
            strokeWidth=".67"
          />
          <Tree x={273} />
        </>
      )}
      {view === 'living' && (
        <>
          <path d="M21 74V12h258v62M23 15h253M42 15v59m33-59v59M105 74V15h67v59M112 74V23h53v48m-53-37h53m-53 12h53m-53 13h53m25-44v59m42-59v59m-42-19h42v16h-42zM185 46h52v4h-52zM232 66h47M232 68h47M52 74V59h52v15M52 61h52" />
          <path
            d="M52 15v24l-5 5h10l-5-5m24-24v24l-5 5h10l-5-5m22-24v24l-5 5h10l-5-5M60 74V54h12v20m10 0V54h13v20m-35-9h12m10 0h13M119 60v10h12V60m3 0v10h12V60m3 0v10h12V60M118 33v-7h4v7m2 0v-8l4 8m5 0q-6-4 1-8h4q6 4 0 8m14 12v-8h3v8m2 0v-7h3v7M123 58l-2-6h8l-1 6m-3-7-3-4m3 4 3-4m65 21V57h36v11z"
            strokeWidth=".85"
          />
        </>
      )}
      {view === 'bath' && (
        <>
          <path d="M65 74V8h170v66M69 74V12h162v62M107 20h60v27h-60zM110 23h54v21h-54zM75 48h122v4H75zM83 58h95l-7 14H90zM82 60h96M195 12V74M131 58v-7h4v4M145 58v-6m-22 6v-6" />
          <path
            d="M84 12v24l-4 6h8l-4-6M209 74l-3-10h13l-2 10M212 64q-14-2-11-13q5 1 11 13q10-2 13-16q-10 5-13 16q-4-11 3-19q3 10-3 19M183 48v-9h-5v9M66 6h170M55 8h190"
            strokeWidth=".85"
          />
        </>
      )}
    </svg>
  );
}
