import { useState } from 'react';
import Stage from './Stage';

const BUGS = 8;
/** Brush the bugs away with the mouse or a finger. They come back a few seconds after the last one. */
export default function KidsGame() {
  const [left, setLeft] = useState(BUGS), [live, setLive] = useState(false);
  const say = left === BUGS ? 'Brush away the sugar bugs!' : left ? `${left} ${left === 1 ? 'bug' : 'bugs'} to go` : 'Sparkling clean!';
  return (
    <div className="game">
      <Stage scene="kids" alt="A smiling tooth with a toothbrush and colourful sugar bugs" onLive={setLive} onChange={setLeft} />
      <p className="score" role="status">{live ? say : '\u00a0'}</p>
    </div>
  );
}
