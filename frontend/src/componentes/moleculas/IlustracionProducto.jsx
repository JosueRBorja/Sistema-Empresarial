import { useId } from "react";
// Dibujos locales con colores de crayón y una textura de grano recortada al dibujo.
function Rueda({ x, y, size = 22 }) {
  return (
    <g>
      <path
        d={`M ${x - size} ${y} C ${x - size - 2} ${y - size - 1}, ${x + size + 2} ${y - size - 3}, ${x + size} ${y} C ${x + size + 2} ${y + size + 2}, ${x - size - 1} ${y + size}, ${x - size} ${y} Z`}
        fill="#fbf7ee"
      />
      <circle cx={x} cy={y} r={size * 0.53} fill="none" />
      <path
        d={`M ${x - 5} ${y - 2} l 9 3 M ${x} ${y - 6} l -1 12`}
        strokeWidth="1.1"
      />
    </g>
  );
}

function Carrito({ circular }) {
  return (
    <>
      <g transform="rotate(-3 180 145)">
        <path
          d="M58 156 L67 121 L114 108 L137 70 L217 74 L246 115 L292 129 L307 171 L291 189 L67 185 Z"
          fill={circular ? "#8bbb87" : "#f3c84f"}
        />
        <path
          d="M120 108 L143 80 L176 82 L173 111 Z M183 83 L210 85 L232 113 L184 111 Z"
          fill="#fbf7ee"
        />
        <path
          d="M177 79 L177 151 M109 116 L251 122 M69 150 L95 151 M270 148 L296 153 M87 166 L274 175 M195 136 L209 136"
          fill="none"
        />
        <path
          d="M135 68 L134 58 L174 59 L182 75 M215 75 L223 60 L239 65 L242 108"
          fill="none"
        />
        <path
          d="M60 158 L56 174 L73 181 M293 133 L306 137 L310 154"
          fill="none"
        />
        <path
          d="M105 113 C131 104 182 114 237 117 M78 127 L65 159 M78 131 L71 157"
          stroke="#716e65"
          strokeWidth="1"
          fill="none"
        />
        <Rueda x={111} y={185} size={25} />
        <Rueda x={264} y={191} size={25} />
        <path
          d="M96 216 L277 222 M112 226 L251 230"
          stroke="#8d8c8a"
          strokeWidth="1"
        />
      </g>
      <path
        d="M56 109 l-11 -6 M63 99 l-4 -12 M303 101 l13 -8"
        strokeWidth="1.3"
      />
    </>
  );
}

function Moto({ triciclo }) {
  return (
    <g transform="rotate(-4 180 150)">
      <Rueda x={98} y={193} size={33} />
      <Rueda x={268} y={191} size={34} />
      {triciclo && <Rueda x={72} y={202} size={22} />}
      <path
        d="M102 182 L145 129 L205 137 L236 174 L172 177 Z"
        fill={triciclo ? "#eb8d79" : "#78a6d3"}
      />
      <path
        d="M175 173 L214 123 L247 174 L264 185 M214 125 L233 80 L251 83 M229 85 L207 77 L190 79 M107 187 L150 165 L175 174 M97 153 L111 132 L143 129"
        fill="none"
      />
      <path d="M132 121 L163 119 L169 130 L128 133 Z" fill="#f3c84f" />
      <path d="M203 91 L225 93 L219 112 L200 109 Z" fill="#fbf7ee" />
      <path d="M157 142 L179 145 L184 158 L159 160 Z" fill="#b5cda0" />
      <path
        d="M147 137 L137 157 M151 139 L142 158 M155 140 L148 157 M83 234 L286 236 M109 243 L261 245"
        stroke="#8d8c8a"
        strokeWidth="1"
      />
      <path d="M259 116 l14 -8 M259 102 l10 -15" strokeWidth="1.3" />
    </g>
  );
}

function Cuna() {
  return (
    <g transform="rotate(3 180 150)">
      <path
        d="M115 104 C119 71 242 76 250 109 L242 168 C224 188 141 187 118 162 Z"
        fill="#b6a0d1"
      />
      <path
        d="M117 109 C144 94 223 97 247 113 M124 128 L240 132 M128 143 L238 147 M135 156 L230 160"
        fill="none"
      />
      <path
        d="M134 170 L112 226 M224 173 L249 224 M87 225 C133 248 235 248 276 222 M88 230 C138 257 238 249 277 227"
        fill="none"
      />
      <path d="M151 85 L157 40 C170 28 193 33 207 43" fill="none" />
      <path
        d="M170 39 L169 63 M195 40 L198 69 M219 47 L219 72"
        strokeWidth="1.1"
      />
      <path
        d="M163 63 L170 56 L178 64 L172 74 Z M191 72 L199 63 L206 72 L200 81 Z"
        fill="#f3c84f"
      />
      <path d="M212 75 L219 66 L226 75 L220 84 Z" fill="#eb8d79" />
      <path
        d="M152 116 C166 106 185 108 192 116 C182 127 165 126 152 116"
        fill="#fbf7ee"
      />
      <path d="M124 258 L260 258" stroke="#8d8c8a" strokeWidth="1" />
    </g>
  );
}

export default function IlustracionProducto({ producto }) {
  const tipo = producto.category;
  const textura = "crayon-" + useId().replace(/:/g, "");
  return (
    <svg
      className="product-illustration"
      viewBox="0 0 360 280"
      fill="none"
      stroke="#39352c"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <defs>
        <filter id={textura} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.7"
            numOctaves="3"
            seed="8"
            result="grano"
          />
          <feColorMatrix in="grano" type="saturate" values="0" />
          <feComposite
            in2="SourceGraphic"
            operator="in"
            result="granoRecortado"
          />
          <feBlend in="SourceGraphic" in2="granoRecortado" mode="soft-light" />
        </filter>
      </defs>
      <g
        className="crayon-doodles"
        stroke="#cf785f"
        strokeWidth="2.5"
        opacity=".8"
      >
        <path
          d="M43 73 l5 9 10 -3 -7 8 5 10 -10 -4 -8 7 2 -11 -8 -6 11 -1 Z"
          fill="none"
        />
        <path
          d="M288 51 q17 -8 29 2 M292 59 q13 -7 24 -1 M302 221 l13 -8 M306 229 l17 -4"
          fill="none"
        />
      </g>
      <g filter={`url(#${textura})`}>
        {tipo === "Confort" ? (
          <Cuna />
        ) : ["Motos", "Triciclos"].includes(tipo) ? (
          <Moto triciclo={tipo === "Triciclos"} />
        ) : (
          <Carrito circular={producto.condition === "REACONDICIONADO"} />
        )}
      </g>
    </svg>
  );
}
