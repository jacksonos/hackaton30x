import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, getStaticFiles,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Inter';
import data from '../escenas.json';

const {fontFamily} = loadFont('normal', {weights: ['400', '600', '800'], subsets: ['latin', 'latin-ext']});

const C = {bg: '#161616', card: '#262626', border: '#3a3a3a', mint: '#2ef5b4', muted: '#a3a3a3', amber: '#fcd34d', red: '#ef4444'};
type Escena = (typeof data.escenas)[number];
type Evento = {nombre: string; video: 'rosa' | 'entidad'; t: number};
type Marcas = {rosa?: Record<string, number>; entidad?: Record<string, number>; eventos?: Evento[]};
type Duraciones = Record<string, number>;

const has = (p: string) => getStaticFiles().some((f) => f.name === p);

/* ---------- helpers ---------- */
const useIn = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 200}});
  return {o: s, y: (1 - s) * 30, s};
};
const Reveal: React.FC<{d?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({d = 0, style, children}) => {
  const {o, y} = useIn(d);
  return <div style={{opacity: o, transform: `translateY(${y}px)`, ...style}}>{children}</div>;
};
const Wordmark: React.FC<{size?: number}> = ({size = 40}) => (
  <span style={{fontWeight: 800, fontSize: size, letterSpacing: -1, color: '#fff'}}>belo<span style={{color: C.mint}}>.</span></span>
);

/* ---------- subtitles ---------- */
const chunks = (voz: string) => {
  const parts = voz.match(/[^.,;:]+[.,;:]?/g)?.map((s) => s.trim()).filter(Boolean) ?? [voz];
  const out: string[] = [];
  for (const p of parts) {
    if (out.length && (out[out.length - 1] + ' ' + p).length < 70) out[out.length - 1] += ' ' + p;
    else out.push(p);
  }
  return out;
};
const Subtitles: React.FC<{voz: string; dur: number}> = ({voz, dur}) => {
  const frame = useCurrentFrame();
  const cs = chunks(voz);
  const total = cs.reduce((a, c) => a + c.length, 0);
  let acc = 0;
  let cur = cs[cs.length - 1];
  let start = 0, end = dur;
  for (const c of cs) {
    const s = (acc / total) * dur;
    acc += c.length;
    const e = (acc / total) * dur;
    if (frame < e) { cur = c; start = s; end = e; break; }
  }
  const o = Math.min(interpolate(frame, [start, start + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
    interpolate(frame, [end - 5, end], [1, 0.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) + (cur === cs[cs.length - 1] ? 1 : 0));
  return (
    <div style={{position: 'absolute', bottom: 48, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, o)}}>
      <div style={{maxWidth: 1400, background: 'rgba(10,10,10,0.78)', color: '#fff', fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '14px 32px', borderRadius: 24, textAlign: 'center'}}>
        {cur}
      </div>
    </div>
  );
};

/* ---------- mockups ---------- */
const Placeholder: React.FC<{label: string}> = ({label}) => (
  <AbsoluteFill style={{background: C.card, alignItems: 'center', justifyContent: 'center', color: C.muted, fontSize: 28, fontWeight: 600}}>
    clip pendiente · {label}
  </AbsoluteFill>
);
const Clip: React.FC<{file: string; from: number; label: string}> = ({file, from, label}) => {
  const {fps} = useVideoConfig();
  if (!has(`clips/${file}`)) return <Placeholder label={label} />;
  return <OffthreadVideo src={staticFile(`clips/${file}`)} trimBefore={Math.round(from * fps)} muted style={{width: '100%', height: '100%', objectFit: 'contain', background: '#000'}} />;
};
const Phone: React.FC<{from: number; h: number}> = ({from, h}) => {
  const w = Math.round(h * 390 / 844);
  return (
    <div style={{width: w + 28, height: h + 28, borderRadius: 64, background: '#0b0b0b', border: `3px solid ${C.border}`, padding: 14, position: 'relative', boxShadow: '0 30px 80px rgba(0,0,0,.6)'}}>
      <div style={{width: w, height: h, borderRadius: 50, overflow: 'hidden', position: 'relative', background: '#000'}}>
        <Clip file="rosa.webm" from={from} label="rosa" />
      </div>
      <div style={{position: 'absolute', top: 24, left: '50%', transform: 'translateX(-50%)', width: 110, height: 28, borderRadius: 16, background: '#0b0b0b'}} />
    </div>
  );
};
const Browser: React.FC<{from: number; w: number; h: number}> = ({from, w, h}) => (
  <div style={{width: w, height: h, borderRadius: 18, overflow: 'hidden', background: C.card, border: `2px solid ${C.border}`, boxShadow: '0 30px 80px rgba(0,0,0,.6)', display: 'flex', flexDirection: 'column'}}>
    <div style={{height: 48, background: '#1f1f1f', display: 'flex', alignItems: 'center', padding: '0 16px', gap: 8, borderBottom: `1px solid ${C.border}`}}>
      {['#ef4444', '#fcd34d', '#2ef5b4'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.8}} />)}
      <div style={{marginLeft: 16, color: C.muted, fontSize: 20, fontWeight: 600}}>Entidad financiera · verificador</div>
    </div>
    <div style={{flex: 1, position: 'relative'}}><Clip file="entidad.webm" from={from} label="entidad" /></div>
  </div>
);

/* ---------- title scenes ---------- */
const Center: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 28}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap, paddingBottom: 90}}>{children}</AbsoluteFill>
);
const Card: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <div style={{background: C.card, border: `1px solid ${C.border}`, borderRadius: 28, ...style}}>{children}</div>
);

const Problema = () => {
  const frame = useCurrentFrame();
  const line = interpolate(frame, [20, 110], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const {s} = useIn(250);
  const count = (to: number, a: number) => Math.round(interpolate(frame, [a, a + 60], [0, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <Center gap={44}>
      <Reveal><div style={{display: 'flex', alignItems: 'center', gap: 36, fontSize: 64, fontWeight: 800}}>
        <span>Lima 🇵🇪</span>
        <div style={{position: 'relative', width: 420, height: 6, background: C.border, borderRadius: 3}}>
          <div style={{position: 'absolute', inset: 0, width: `${line * 100}%`, background: C.mint, borderRadius: 3}} />
          <div style={{position: 'absolute', top: -9, left: `calc(${line * 100}% - 12px)`, width: 24, height: 24, borderRadius: 12, background: C.mint, boxShadow: `0 0 24px ${C.mint}`}} />
        </div>
        <span>Caracas 🇻🇪</span>
      </div></Reveal>
      <div style={{display: 'flex', gap: 28}}>
        {[[count(14, 120), 'meses'], [count(28, 140), 'envíos'], [count(100, 160) + '%', 'puntuales']].map(([n, l], i) => (
          <Reveal key={i} d={110 + i * 15}><Card style={{padding: '24px 44px', textAlign: 'center', minWidth: 240}}>
            <div style={{fontSize: 84, fontWeight: 800, color: C.mint}}>{n}</div>
            <div style={{fontSize: 30, color: C.muted}}>{l}</div>
          </Card></Reveal>
        ))}
      </div>
      <div style={{opacity: s, transform: `rotate(-4deg) scale(${2 - s})`, border: `6px solid ${C.red}`, color: C.red, fontSize: 56, fontWeight: 800, textTransform: 'uppercase', padding: '8px 36px', borderRadius: 14, letterSpacing: 2}}>
        Sin historial bancario
      </div>
    </Center>
  );
};

const Idea = () => (
  <Center>
    <Reveal><Wordmark size={56} /></Reveal>
    <Reveal d={8}><div style={{fontSize: 128, fontWeight: 800, letterSpacing: -3}}>Historial <span style={{color: C.mint}}>sin fronteras</span></div></Reveal>
    <Reveal d={30}><div style={{fontSize: 44, color: C.muted, maxWidth: 1300, textAlign: 'center', lineHeight: 1.3}}>Tus envíos, convertidos en una constancia verificable que tú controlas.</div></Reveal>
  </Center>
);

const PorQue = () => {
  const pts = ['No es un score: belo certifica hechos, la entidad decide', 'La IA explica y protege; nunca firma ni mueve dinero', 'belo ya tiene los datos: solo suma firma y verificación'];
  const flow = ['Rosa elige', 'belo firma (Ed25519)', 'la entidad verifica'];
  return (
    <Center gap={50}>
      <div style={{display: 'flex', gap: 28}}>
        {pts.map((p, i) => (
          <Reveal key={i} d={10 + i * 60}><Card style={{width: 520, height: 290, padding: 36, display: 'flex', flexDirection: 'column', gap: 16}}>
            <div style={{color: C.mint, fontSize: 44, fontWeight: 800}}>0{i + 1}</div>
            <div style={{fontSize: 36, fontWeight: 600, lineHeight: 1.25}}>{p}</div>
          </Card></Reveal>
        ))}
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        {flow.map((f, i) => (
          <React.Fragment key={f}>
            <Reveal d={330 + i * 25}><div style={{padding: '16px 32px', borderRadius: 40, border: `2px solid ${C.mint}`, color: C.mint, fontSize: 32, fontWeight: 600}}>{f}</div></Reveal>
            {i < 2 && <Reveal d={340 + i * 25}><span style={{fontSize: 40, color: C.muted}}>→</span></Reveal>}
          </React.Fragment>
        ))}
      </div>
    </Center>
  );
};

const Cierre = () => (
  <Center>
    <Reveal><Wordmark size={56} /></Reveal>
    <Reveal d={6}><div style={{fontSize: 128, fontWeight: 800, letterSpacing: -3}}>Historial <span style={{color: C.mint}}>sin fronteras</span></div></Reveal>
    <Reveal d={30}><div style={{fontSize: 52, color: C.mint, fontWeight: 600}}>Tu historia financiera viaja contigo.</div></Reveal>
    {data.equipo && <Reveal d={50}><div style={{fontSize: 36, fontWeight: 600}}>{data.equipo}</div></Reveal>}
    <Reveal d={60}><div style={{fontSize: 30, color: C.muted}}>Hackatón belo · Plata sin fronteras</div></Reveal>
    {has(data.musica.archivo) && <Reveal d={70}><div style={{fontSize: 20, color: C.muted, opacity: 0.7}}>{data.musica.credito}</div></Reveal>}
  </Center>
);

const TITULOS: Record<string, React.FC> = {problema: Problema, idea: Idea, 'por-que': PorQue, cierre: Cierre};

/* ---------- demo scenes ---------- */
const PASOS: Record<string, [string, string]> = {
  entrada: ['1 · Su historial', 'Catorce meses de envíos, a la vista.'],
  seleccion: ['2 · Elige qué compartir', 'Ella decide; la IA avisa qué se podría deducir.'],
  emision: ['3 · belo firma', 'Solo lo que ella eligió.'],
  verificacion: ['4 · La entidad verifica', 'Firma comprobada en el navegador.'],
  revocacion: ['5 · Revoca cuando quiere', 'Un toque y deja de ser válida.'],
};
const Demo: React.FC<{id: string; marcas: Marcas}> = ({id, marcas}) => {
  const both = id === 'verificacion' || id === 'revocacion';
  const [eyebrow, sub] = PASOS[id];
  const rosa = marcas.rosa?.[id] ?? 0;
  const ent = marcas.entidad?.[id] ?? 0;
  const caption = (
    <Reveal style={both ? {position: 'absolute', top: 105, left: 0, right: 0, textAlign: 'center'} : {width: 560}}>
      <div style={{color: C.mint, fontSize: both ? 36 : 44, fontWeight: 800}}>{eyebrow}</div>
      {!both && <div style={{color: C.muted, fontSize: 34, marginTop: 12, lineHeight: 1.3}}>{sub}</div>}
    </Reveal>
  );
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 90, paddingBottom: 90, paddingTop: both ? 90 : 0}}>
      {caption}
      <Reveal d={4}><Phone from={rosa} h={both ? 600 : 720} /></Reveal>
      {both && <Reveal d={14}><Browser from={ent} w={960} h={600} /></Reveal>}
    </AbsoluteFill>
  );
};

/* ---------- banda sonora ---------- */
// Efecto y volumen por evento grabado (ver grabador/grabar.mjs) y por momento de las escenas de título.
const SFX: Record<string, [string, number]> = {
  tap: ['click', 0.35], toggle: ['toggle', 0.45], emitida: ['emitir', 0.5], verificada: ['exito', 0.5],
  aviso: ['aviso', 0.75], revocada: ['error', 0.45],
};
const MUSICA_ALTA = 0.22; // en las pausas de la voz
const MUSICA_BAJA = 0.06; // mientras habla la voz
const RAMPA = 0.4; // segundos para subir o bajar la música

const BandaSonora: React.FC<{marcas: Marcas; dur: Duraciones}> = ({marcas, dur}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const total = durationInFrames / fps;
  const inicios: Record<string, number> = {};
  let acc = 0;
  for (const e of data.escenas) { inicios[e.id] = acc; acc += e.segundos; }
  const voz = data.escenas.filter((e) => dur[e.id]).map((e) => [inicios[e.id], inicios[e.id] + dur[e.id]]);

  // Segundo del video grabado → segundo del pitch (solo si cae dentro de una escena demo que lo muestra).
  const aPitch = (video: 'rosa' | 'entidad', t: number) => {
    for (const e of data.escenas) {
      const m = marcas[video]?.[e.id];
      if (e.tipo === 'demo' && m !== undefined && t >= m && t < m + e.segundos) return inicios[e.id] + (t - m);
    }
    return null;
  };

  const sonidos: {archivo: string; vol: number; t: number}[] = [];
  data.escenas.slice(1).forEach((e) => sonidos.push({archivo: 'whoosh', vol: 0.22, t: inicios[e.id] - 0.2}));
  sonidos.push({archivo: 'sello', vol: 0.6, t: inicios.problema + 255 / fps});
  const evs = marcas.eventos ?? [];
  for (const ev of evs) {
    const t = aPitch(ev.video, ev.t);
    if (t !== null && SFX[ev.nombre]) sonidos.push({archivo: SFX[ev.nombre][0], vol: SFX[ev.nombre][1], t});
  }
  const ini = evs.find((e) => e.nombre === 'tecleo_inicio');
  const fin = evs.find((e) => e.nombre === 'tecleo_fin');
  if (ini && fin) {
    for (let k = 0, x = ini.t; x < fin.t; k++, x += 0.07 + ((k * 37) % 5) * 0.006) { // tecleo con leve irregularidad
      const t = aPitch('rosa', x);
      if (t !== null) sonidos.push({archivo: 'tecla', vol: 0.18, t});
    }
  }

  const volumenMusica = (f: number) => {
    const t = f / fps;
    const distancia = Math.min(...voz.map(([a, b]) => (t < a ? a - t : t > b ? t - b : 0)), Infinity);
    const base = MUSICA_BAJA + (MUSICA_ALTA - MUSICA_BAJA) * Math.min(1, distancia / RAMPA);
    const entrada = Math.min(1, t / 1.5);
    const salida = Math.min(1, (total - t) / 3);
    return base * entrada * Math.max(0, salida);
  };

  return (
    <>
      {has(data.musica.archivo) && <Audio src={staticFile(data.musica.archivo)} volume={volumenMusica} />}
      {sonidos.filter((x) => x.t >= 0 && has(`sfx/${x.archivo}.wav`)).map((x, i) => (
        <Sequence key={i} from={Math.round(x.t * fps)} durationInFrames={fps * 2} layout="none">
          <Audio src={staticFile(`sfx/${x.archivo}.wav`)} volume={x.vol} />
        </Sequence>
      ))}
    </>
  );
};

/* ---------- root ---------- */
export const Pitch: React.FC = () => {
  const [marcas, setMarcas] = useState<Marcas | null>(null);
  const [dur, setDur] = useState<Duraciones>({});
  const [h] = useState(() => delayRender('marcas'));
  useEffect(() => {
    const json = (p: string) => (has(p) ? fetch(staticFile(p)).then((r) => r.json()).catch(() => ({})) : Promise.resolve({}));
    Promise.all([json('clips/marcas.json'), json('voz/duraciones.json')])
      .then(([m, d]) => { setMarcas(m); setDur(d); continueRender(h); });
  }, [h]);
  if (!marcas) return null;

  let from = 0;
  return (
    <AbsoluteFill style={{background: C.bg, color: '#fff', fontFamily}}>
      <div style={{position: 'absolute', top: 40, left: 60}}><Wordmark /></div>
      {data.escenas.map((e: Escena) => {
        const dur = e.segundos * data.fps;
        const f = from;
        from += dur;
        const T = TITULOS[e.id];
        return (
          <Sequence key={e.id} from={f} durationInFrames={dur} name={e.id}>
            {e.tipo === 'demo' ? <Demo id={e.id} marcas={marcas} /> : T ? <T /> : null}
            <Subtitles voz={e.voz} dur={dur} />
            {has(`voz/${e.id}.mp3`) && <Audio src={staticFile(`voz/${e.id}.mp3`)} />}
          </Sequence>
        );
      })}
      <BandaSonora marcas={marcas} dur={dur} />
      <div style={{position: 'absolute', top: 40, right: 60, background: C.amber, color: '#1a1a1a', fontSize: 22, fontWeight: 600, padding: '8px 20px', borderRadius: 999}}>
        Datos simulados · demo
      </div>
    </AbsoluteFill>
  );
};
