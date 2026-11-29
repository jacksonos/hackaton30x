import {Composition} from 'remotion';
import data from '../escenas.json';
import {Pitch} from './Pitch';

const total = data.escenas.reduce((a, e) => a + e.segundos, 0) * data.fps;

export const Root = () => (
  <Composition id="Pitch" component={Pitch} durationInFrames={total} fps={data.fps} width={data.ancho} height={data.alto} />
);
