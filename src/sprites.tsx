import { useRef, useEffect } from "react";
const textures = import.meta.glob("./classic/**/*.{bmp,jpg}", {
  query: "?url",
  import: "default",
  eager: true,
}) as Record<string, string>;
export const art = (name: string) =>
  textures["./classic/" + name + (name.includes(".") ? "" : ".bmp")] ?? vector(name);
function vector(name:string){
 const symbols:Record<string,string>={'BtnMenu.jpg':'☰','StatsOn.jpg':'▥','reforma.jpg':'⚒',LogoTop:'⚽',BtnOptions:'⚙',BtnSearch:'⌕',BtnMail:'✉',BtnBack:'←',BtnSCase:'$'}
 const symbol=symbols[name.replace(/Over$/,'')]
 const flag=name==='br.jpg'
 const w=flag?22:symbol?33:125,h=flag?15:33
 const body=flag?'<rect width="22" height="15" fill="#197541"/><path fill="gold" d="M1 7.5L11 1L21 7.5L11 14Z"/><circle cx="11" cy="7.5" r="4" fill="#162d80"/>':`<rect width="100%" height="100%" rx="4" fill="${name.endsWith('Over')?'#426441':'#12251d'}"/><text x="50%" y="24" text-anchor="middle" fill="#ccf79f" font-size="22">${symbol??''}</text>`
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)
}
const cache = new Map<string, Promise<HTMLImageElement>>();
function texture(n: string) {
  if (!cache.has(n))
    cache.set(
      n,
      new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = art(n);
      }),
    );
  return cache.get(n)!;
}
type Layer = [string, number, number, Record<string, string>?];
function Sprite({
  layers,
  w,
  h,
  size,
}: {
  layers: Layer[];
  w: number;
  h: number;
  size?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    Promise.all(layers.map((l) => texture(l[0])))
      .then((images) => {
        if (!active || !ref.current) return;
        const ctx = ref.current.getContext("2d")!;
        ctx.clearRect(0, 0, w, h);
        const canvas = document.createElement("canvas");
        const c = canvas.getContext("2d", { willReadFrequently: true })!;
        images.forEach((im, j) => {
          const [n, x, y, palette] = layers[j];
          if (!palette) {
            ctx.drawImage(im, x, y);
            return;
          }
          canvas.width = im.width;
          canvas.height = im.height;
          c.drawImage(im, 0, 0);
          const layer = c.getImageData(0, 0, im.width, im.height),
            p = layer.data;
          const key = p[0] * 65536 + p[1] * 256 + p[2];
          for (let i = 0; i < p.length; i += 4) {
            const rgb = p[i] * 65536 + p[i + 1] * 256 + p[i + 2];
            if (rgb === key) {
              p[i + 3] = 0;
              continue;
            }
            let hex = palette[rgb];
            if (
              n === "uniform/uniforme" &&
              rgb === 65280 &&
              i / (4 * im.width) > 115
            )
              hex = palette.socks;
            if (hex) {
              const color = parseInt(hex.slice(1), 16);
              p[i] = color >> 16;
              p[i + 1] = (color >> 8) & 255;
              p[i + 2] = color & 255;
            }
          }
          c.putImageData(layer, 0, 0);
          ctx.drawImage(canvas, x, y);
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [JSON.stringify(layers)]);
  return (
    <canvas
      width={w}
      height={h}
      style={{ width: size || w, verticalAlign: "middle" }}
      ref={ref}
    />
  );
}
export function Icon({ name }: { name: string }) {
  if(!textures["./classic/"+name+".bmp"])return <img alt="" width={name.startsWith("Logo")?64:33} src={art(name)}/>
  return (
    <Sprite
      w={name.startsWith("Logo") ? 64 : name.startsWith("BtnBack") ? 52 : 33}
      h={name.startsWith("Logo") ? 64 : 33}
      layers={[[name, 0, 0, {}]]}
    />
  );
}
export const defaultKit = ["#0080ff", "#f9f9f9", "#000000", "#0080ff"];
export function Kit({
  type = 21,
  colors = defaultKit,
}: {
  type?: number;
  colors?: string[];
}) {
  if(!textures["./classic/uniform/uniforme.bmp"])return <svg viewBox="0 0 88 165" width="88" height="165">
    <path fill={colors[0]} stroke="#888" d="M30 6Q44 21 58 6L85 22 74 44 68 39V80H20V39L14 44 3 22Z"/>
    <svg x="21" y="16" width="46" height="63" overflow="hidden">
      <g transform={`rotate(${(type%5)*45} 23 32)`} stroke={colors[1]} strokeWidth={3+Math.floor(type/5)*2}>
        {[-2,-1,0,1,2].map(i=><path key={i} d={`M${23+i*17} -12v90`}/>)}
      </g>
    </svg>
    <path fill={colors[2]} stroke="#888" d="M20 82H68L74 117H48L44 100 40 117H14Z"/>
    <path stroke={colors[3]} strokeWidth="16" d="M27 121v38M61 121v38"/>
  </svg>
  return (
    <Sprite
      w={88}
      h={165}
      layers={[
        [
          "uniform/uniforme",
          0,
          0,
          { 16711935: colors[0], 65280: colors[2], socks: colors[3] },
        ],
        ["uniform/c" + type, 0, 0, { 16711935: colors[1] }],
      ]}
    />
  );
}
export function Face({ id, size = 150 }: { id: number; size?: number }) {
  const skin = ["#ba875e", "#875337", "#d7ab80", "#edc5a5", "#6b422e"][id % 5],
    hair = ["#25180d", "#62422e", "#191819", "#9c5739", "#c4955d"][id % 5];
  if(!textures["./classic/PlayerBackground.bmp"])return <svg width={size} height={size} viewBox="0 0 100 100">
    <path fill="#506b8a" d="M5 100Q50 50 95 100Z"/><ellipse cx="50" cy="46" rx={24+id%5} ry="34" fill={skin}/>
    <path fill={hair} d={`M21 42Q18 2 50 6T79 42L68 ${16+id%15}Q43 33 30 24Z`}/>
    <path stroke="#281711" strokeWidth="3" d="M35 43h7m16 0h7M42 65q8 4 16 0"/>
  </svg>
  const layers: Layer[] = [
    ["PlayerBackground", 0, 0],
    [
      "faces/ModeloCorpo" + (1 + (id % 3)),
      0,
      0,
      { 16776960: skin, 16711935: "#111111" },
    ],
    ["faces/ModeloOlho" + (1 + (id % 3)), 51, 53, { 16711935: "#684322" }],
    ["faces/ModeloOlho" + (1 + (id % 3)), 84, 53, { 16711935: "#684322" }],
    ["faces/ModeloNariz" + (1 + (id % 6)), 67, 60, {}],
    ["faces/ModeloBoca" + (1 + (id % 6)), 60, 81, { 16711935: "#924f45" }],
    ["faces/ModeloSobrancelha" + (1 + (id % 4)), 52, 46, {}],
  ];
  if (id % 4 === 0)
    layers.push([
      "faces/ModeloBarba" + (2 + (id % 6)),
      40,
      65,
      { 12632256: hair },
    ]);
  if (id % 11)
    layers.push([
      "faces/ModeloCabelo" + (1 + (id % 15)),
      0,
      0,
      { 12632256: hair },
    ]);
  return <Sprite w={150} h={150} layers={layers} size={size} />;
}
import type { Crest } from "./game";
export const original: Crest = {
  shape: 0,
  mark: 0,
  primary: "#0974bf",
  secondary: "#042369",
  ink: "#ffffff",
  year: "2012",
  label: "",
};
export function Badge({
  name,
  crest: b = original,
}: {
  name: string;
  crest?: Crest;
}) {
  if (b.image)
    return (
      <img
        alt="Escudo personalizado"
        style={{ objectFit: "contain", width: 200, height: 250 }}
        src={b.image}
      />
    );
  return (
    <svg width="200" height="250" viewBox="0 0 200 250">
      <defs>
        <linearGradient id="silver">
          <stop stopColor="#aaa" />
          <stop offset=".3" stopColor="white" />
          <stop offset=".6" stopColor="#aaa" />
          <stop offset=".85" stopColor="white" />
          <stop offset="1" stopColor="#888" />
        </linearGradient>
        <radialGradient id="blue">
          <stop stopColor={b.primary} />
          <stop offset="1" stopColor={b.secondary} />
        </radialGradient>
      </defs>
      <path
        d={
          [
            "M6 12H194V129Q194 185 161 201L100 242 39 201Q6 183 6 129Z",
            "M6 12H194V146A94 94 0 0 1 6 146Z",
            "M100 7L194 30V164L100 242L6 164V30Z",
          ][b.shape]
        }
        stroke="url(#silver)"
        strokeWidth="12"
        fill="url(#blue)"
      />
      <g fill={b.ink} textAnchor="middle" fontFamily="monospace">
        <text
          x="100"
          y="54"
          fontSize="27"
          textLength="150"
          lengthAdjust="spacingAndGlyphs"
        >
          {(b.label || name).toUpperCase()}
        </text>
        {b.mark === 0 ? (
          <path d="M100 68 113 106H154L121 130 134 170 100 145 66 170 79 130 46 106H87Z" />
        ) : b.mark === 1 ? (
          <path d="M84 72h32v34h35v30h-35v36H84v-36H49v-30h35Z" />
        ) : b.mark === 2 ? (
          <path d="M100 66L151 121 100 176 49 121Z" />
        ) : (
          <text x="100" y="148" fontSize="68">
            {name
              .split(/ +/)
              .map((x) => x[0])
              .join("")
              .slice(0, 3)
              .toUpperCase()}
          </text>
        )}
        <text x="100" y="199" fontSize="21">
          {b.year && "– " + b.year + " –"}
        </text>
      </g>
    </svg>
  );
}
