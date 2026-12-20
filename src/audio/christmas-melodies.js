window.christmasMelodies = (() => {
  const pitches = {
    B: 493.88,
    A: 440,
    a: 880,
    b: 987.77,
    c: 1046.5,
    d: 1174.66,
    C: 523.25,
    D: 587.33,
    E: 659.25,
    F: 698.46,
    G: 783.99,
  };
  const opening = [
    ['E', 1],
    ['E', 1],
    ['E', 2],
    ['E', 1],
    ['E', 1],
    ['E', 2],
    ['E', 1],
    ['G', 1],
    ['C', 1.5],
    ['D', 0.5],
    ['E', 4],
    ['F', 1],
    ['F', 1],
    ['F', 1.5],
    ['F', 0.5],
    ['F', 1],
    ['E', 1],
    ['E', 1],
    ['E', 0.5],
    ['E', 0.5],
  ];
  const jingle = [
    ...opening,
    ['E', 1],
    ['D', 1],
    ['D', 1],
    ['E', 1],
    ['D', 2],
    ['G', 2],
    ...opening,
    ['G', 1],
    ['G', 1],
    ['F', 1],
    ['D', 1],
    ['C', 4],
    [null, 2],
  ];
  const score = (line) =>
    line
      .split(' ')
      .map((token) => [token[0] === '-' ? null : token[0], Number(token.slice(1)) || 1]);
  const songs = [
    [jingle, 108],
    [
      score(
        'G1.5 a0.5 G E3 G1.5 a0.5 G E3 d2 d b3 c2 c G3 a2 a c1.5 b0.5 a G1.5 a0.5 G E3 a2 a c1.5 b0.5 a G1.5 a0.5 G E3 d2 d F1.5 D0.5 B C3 -2',
      ),
      76,
    ],
    [
      score(
        'c2 b1.5 a0.5 G3 F E2 D2 C3 G a2 a b c3 c b a G G1.5 F0.5 E c c b a G G1.5 F0.5 E E E E E0.5 F0.5 G2 F0.5 E0.5 D D D D0.5 E0.5 F2 E0.5 D0.5 C c2 a G1.5 F0.5 E F E2 D2 C4 -2',
      ),
      112,
    ],
    // We Wish You a Merry Christmas
    [
      score(
        'C F F0.5 G0.5 F0.5 E0.5 D D D G G0.5 a0.5 G0.5 F0.5 E C C a a0.5 b0.5 a0.5 G0.5 F D C C D G E F3 -2',
      ),
      112,
    ],
    // Deck the Halls
    [
      score(
        'G1.5 F0.5 E D C D E C D0.5 E0.5 F0.5 D0.5 E1.5 D0.5 C B C2 G1.5 F0.5 E D C D E C D0.5 E0.5 F0.5 D0.5 E1.5 D0.5 C B C2 D1.5 E0.5 F D E1.5 F0.5 G D E0.5 F0.5 G a0.5 b0.5 c b a G2 -2',
      ),
      116,
    ],
    // The First Noel
    [
      score(
        'E0.5 D0.5 C1.5 D0.5 E F G2 a b c2 b a2 G a b c2 b a G F E2 D C3 -2 E0.5 D0.5 C1.5 D0.5 E F G2 c b a G3 c b a G F E2 D C4 -2',
      ),
      84,
    ],
  ];
  return { pitches, songs };
})();
