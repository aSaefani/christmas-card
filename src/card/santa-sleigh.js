window.ChristmasFlight = (() => {
  'use strict';
  const raw = String.raw;

  const deer = raw`
         \  |  /  \ | /
          \ |_/    \|/
           \|    __/|
            \   / _/
             \_/ /)_
              / (o  '---o
             /   \_____.'
  ,_        /    /
   \'-.___.'    /
    \          /
     \_.----._/
`
    .trimEnd()
    .split('\n')
    .slice(1);
  const strides = [
    ['    / /     / /', '   /_/     /_/', '  /_/     /_/'],
    ['     \\ \\    / /', '      \\_\\  /_/', '       \\_\\   \\_'],
    ['     / /    \\ \\ ', '    /_/      \\_\\', '   /_/        \\_\\ '],
    ['     | |    / /', '     |_|   /_/', '      \\_\\ /_/'],
  ];
  const santaHead = `⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣤⠤⠴⠶⠒⠒⠚⠛⠋⠙⠛⠶⣤⡀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⠴⠚⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⠷⣤⣀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⡴⠁⠀⠀⠀⣴⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠻⣆
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⠎⠀⠀⠀⢀⡴⠁⠀⠀⠀⠀⠀⠀⠀⠀⣀⣀⣀⣤⣀⣠⠤⢤⣄⣀⠀⠘⢷⡀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⣰⠋⠀⠀⢀⡴⠋⠀⠀⠀⠀⠀⣠⣴⣤⠤⠞⠛⠋⠵⠚⠁⠀⠀⠀⠙⠛⠙⠖⠺⢷⣤⣀
⠀⠀⠀⠀⠀⠀⠀⠀⣴⠃⠀⠀⢀⡾⠁⠀⠀⢀⣠⣴⠖⠛⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⢛⣄
⠀⠀⠀⠀⠀⠀⠀⣼⠃⠀⠀⢀⡾⠁⠀⢀⢴⡿⡃⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⣹⡀
⠀⠀⠀⠀⠀⠀⢠⡏⠀⠀⠀⣸⠇⠀⣰⠞⠙⠋⠁⠀⠀⠀⠀⠀⠀⢀⣤⣤⣄⣠⣴⠤⠶⢶⣆⣠⢤⡀⣄⠀⠀⠀⢿⣇
⠀⠀⠀⠀⠀⠀⣼⠀⠀⠀⠀⣿⢀⣾⡗⠀⠀⠀⠀⠀⠀⠀⢀⣴⠾⠟⠚⠛⠳⣄⠀⠀⠀⠀⡴⠛⠛⠻⢿⣦⣤⠀⢸⣟
⠀⠀⠀⠀⠀⠀⣿⠀⠀⠀⠀⢻⣶⠏⠀⠀⠀⠀⠀⢀⣄⣼⣿⣃⠤⠶⠲⠶⠶⠋⠀⠀⠀⠀⠓⠒⠚⠓⠮⣿⡟⢧⣴⡿
⠀⠀⠀⠀⠀⢰⡇⠀⠀⠀⠀⢸⢁⠀⠀⠀⠀⠀⢠⣼⠿⣿⠟⠁⡤⡶⠒⠦⣄⠀⠀⠀⠀⣰⣿⣿⣏⠓⢦⠘⡇⣾⠉
⠀⠀⠀⠀⠀⢸⡇⠀⠀⠀⠀⠸⢿⡀⡀⠀⠀⠀⣸⠋⢠⠏⠀⡞⣘⣿⣷⡄⠘⣆⠀⠀⠀⣿⣷⣾⣿⠃⠀⣷⣧⠻⣄⡀
⠀⠀⠀⠀⠀⠈⣷⠀⠀⠀⠀⠀⠚⣿⣇⠀⣸⣿⣏⠀⠸⣄⣸⣧⣝⣿⣫⣀⣠⠼⠀⠀⠀⢿⠓⠾⠶⠚⣹⠛⠛⠓⢾⠁
⠀⠀⠀⠀⠀⠀⢻⡇⠀⠀⠀⠀⠀⠀⣿⢿⡟⢳⣬⣓⣶⡿⣁⠼⠛⠦⡀⠀⠀⠀⡠⠶⠖⠚⠛⠳⡄⢠⠟⠒⣄⠀⠀⢱⢦⡀
⠀⠀⠀⠀⠀⠀⠈⢿⡀⠀⠀⠀⠀⢰⠒⠚⢁⣾⡴⠊⠀⡟⠁⠀⠰⡏⠓⠀⢀⡠⠷⠤⢤⣄⣤⠴⠛⠲⠤⠴⠛⠀⠀⢸⡇⠙⢦⡀
⠀⠀⠀⠀⠀⠀⠀⠘⣧⠀⠀⠀⠀⠘⢦⣀⡴⠋⠀⠀⣻⠇⠀⠀⠀⠙⠲⠖⠉⠀⠀⠀⠀⠀⠁⠀⠀⠀⠀⠀⠀⠀⠀⢸⣇⠀⠈⢳⡄
⠀⠀⠀⠀⠀⠀⠀⠀⢹⡇⠀⠀⠀⠀⢠⡟⠀⠀⠀⠀⠸⣆⠀⠀⠀⠀⠀⠀⠀⠀⠀⢀⢠⣄⣦⡀⢀⡀⠀⢀⣀⣀⠴⠋⠈⠀⠀⠀⢻⡄
⠀⠀⠀⠀⠀⠀⠀⠀⠀⣷⠀⠀⠀⢠⡟⠀⠀⠀⠀⠀⠀⠘⠦⣀⡀⠀⢀⣀⣠⠼⣿⡛⠛⠿⢿⣿⣿⡏⠙⠛⠉⠀⠀⠀⠀⠀⠀⠀⠀⢷
⠀⠀⠀⠀⠀⠀⠀⠀⢰⡿⠀⠀⠀⣾⠀⠀⠀⠀⠀⠀⠀⠀⢰⠋⠉⠉⠙⠉⠀⠀⢠⠙⠲⠤⠤⠽⠟⢠⡄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢸
⠀⠀⠀⠀⠀⠀⠀⠀⢸⡇⠀⠀⣸⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠣⣀⢶⣄⣠⣾⡼⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡈
⠀⠀⠀⠀⠀⠠⠰⣀⠟⢣⣤⣴⣿⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣯
⠀⠀⢐⡂⠉⠀⠀⠀⠀⠀⠀⠙⠿⣧⣴⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿
⠀⡔⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⣻⡇⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡏
⡄⠂⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠳⣿⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡀⡸
⢣⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⡦⡿⢳⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢰⡷⠁
⢸⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢰⡷⠃⠀⠑⢄⠀⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⠏
⠀⠙⠾⣢⣀⡀⠀⠀⠀⠀⠀⢀⣾⠟⠀⠀⠀⠀⠀⠑⢿⡳⣦⡀⠀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣠⠀⢀⣤⣾⡕⠁
⠀⠀⠀⠈⠉⠻⠤⠶⣤⣖⡶⠟⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⠦⣿⡢⣄⠀⠀⠀⠐⣆⠀⠀⠀⠀⠀⢦⣧⠀⢾⣿⠁⢹⡄
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠙⠲⢤⣄⣸⣦⡀⠀⠠⡀⠀⠉⠉⠉⠁⠀⣸⠇
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠙⠲⣤⣈⣓⣲⣤⡤⠴⠚⠁
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠠⣤⢴⣤⣌⣉⠉⠁`.split('\n');
  const santaBody = raw`
    .----..____..---.
   /:::::::::::::::::=(o)
  /::::::::::::::::.-'
  |::::::[==]:::::/
   \oOOoOOoOOoOOo/
       /____)___)
`
    .trimEnd()
    .split('\n')
    .slice(1);
  const sack = raw`
      \/
      XX
    .-''-.
   /::::::\
  /::::::::\
 |::::::::::|
  \::::::::/
   '------'
`
    .trimEnd()
    .split('\n')
    .slice(1);
  const sleigh = raw`
   __                         .--.
  /  \_______________________/  _)
  \## \========================/
   \## |  .--.   .--.   .--. /
    \##| ( ** ) ( ** ) ( ** )/
     '-+--------------------'
       \\                  //
    .===++================++====.
   (_____________________________)
`
    .trimEnd()
    .split('\n')
    .slice(1);

  const frosted = document.documentElement.dataset.theme === 'snow';
  const colors = frosted
    ? {
        gold: '#795020',
        green: '#235043',
        shade: '#203746',
        snow: '#374f62',
        red: '#79273f',
        blue: '#324e68',
        deer: '#623b2b',
        sled: '#703145',
      }
    : {
        gold: '#ffe0a1',
        green: '#68bb8e',
        shade: '#387e68',
        snow: '#eaf2ff',
        red: '#f57479',
        blue: '#8bbbf1',
        deer: '#e2b080',
        sled: '#ce515f',
      };

  let portrait;

  function santaPortrait() {
    if (portrait) return portrait;
    portrait = document.createElement('canvas');
    portrait.width = 450;
    portrait.height = 196;
    const ink = portrait.getContext('2d');
    ink.scale(2, 2);
    const dotBits = [
      [0, 1, 2, 6],
      [3, 4, 5, 7],
    ];
    santaHead.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        const bits = ch.codePointAt(0) - 0x2800;
        if (!bits) return;
        const redHat = y < 4 || (y < 20 && x < 24 && x < 17 + y * 0.25);
        ink.fillStyle = frosted
          ? redHat
            ? colors.red
            : colors.snow
          : redHat
            ? '#ff777b'
            : '#fff0d8';
        for (let col = 0; col < 2; col++) {
          for (let dot = 0; dot < 4; dot++) {
            if (!(bits & (1 << dotBits[col][dot]))) continue;
            ink.beginPath();
            ink.arc(
              x * 3.54 + 0.85 + col * 1.58,
              y * 3.05 + 0.43 + dot * 0.81,
              0.49,
              0,
              Math.PI * 2,
            );
            ink.fill();
          }
        }
      }),
    );
    return portrait;
  }

  function draw(ctx, t, x, y, scale) {
    function glyph(character, x, y, color, opacity = 1) {
      ctx.fillStyle = color;
      if (opacity !== 1) ctx.globalAlpha = opacity;
      ctx.fillText(character, x, y);
      if (opacity !== 1) ctx.globalAlpha = 1;
    }
    function sprite(rows, x, y, dx, dy, paint) {
      ctx.font = dx / 0.6 + 'px Consolas, monospace';
      // Batch adjacent characters of the same color without changing the grid.
      const advance = ctx.measureText('M').width;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dx / advance, 1);
      rows.forEach((row, j) => {
        let first = -1,
          color;
        for (let i = 0; i <= row.length; i++) {
          if (row[i] === ' ') continue;
          const next = i < row.length ? paint(row[i], j, i) : null;
          if (next === color) continue;
          if (first >= 0) glyph(row.slice(first, i).trimEnd(), first * advance, j * dy, color);
          first = i;
          color = next;
        }
      });
      ctx.restore();
    }
    function drawSanta(bob) {
      sprite(santaBody, 53, 48 + bob, 7.15, 6.5, (ch, j, i) => {
        if (j === 1 && i >= 21) return colors.snow;
        if (j === 3 && '[]='.includes(ch)) return colors.gold;
        if (j === 4) return colors.snow;
        if (j === 5) return '#a7b7ce';
        return i < 8 && !frosted ? '#c14c59' : colors.red;
      });

      ctx.drawImage(santaPortrait(), 13, -38 + bob, 225, 98);
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const bob = Math.sin((t - 180) / 260) * 3;
    const sway = Math.sin(t / 170);
    const lanternX = 237,
      lanternY = 103 + bob;
    const light = ctx.createRadialGradient(lanternX, lanternY, 0, lanternX, lanternY, 34);
    light.addColorStop(0, 'rgba(255,184,84,.32)');
    light.addColorStop(1, 'rgba(255,184,84,0)');
    ctx.fillStyle = light;
    ctx.fillRect(lanternX - 34, lanternY - 34, 68, 68);
    ctx.font = '11px Consolas, monospace';
    for (let i = 0; i < 13; i++) {
      const age = (i / 13 + t / 1800) % 1;
      glyph(
        age < 0.24 ? '+' : '.',
        33 - age * 100,
        137 + bob + age * 13 + Math.sin(i * 2.3 + t / 380) * 6,
        colors.gold,
        (1 - age) * 0.55,
      );
    }
    ctx.font = '14px Consolas, monospace';
    for (const [endX, endY, sag] of [
      [365, 80, 14],
      [535, 60, 28],
    ]) {
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        glyph(
          i % 3 === 1 ? '~' : '-',
          225 + (endX - 225) * u,
          (54 + bob) * (1 - u) +
            endY * u +
            Math.sin(Math.PI * u) * sag +
            Math.sin(t / 300 + i * 0.2) * 1.4,
          endX === 535 ? '#c39e72' : colors.gold,
        );
      }
    }
    sprite(sack, 6, 34 + bob, 7, 8, (ch, j) => (j < 2 ? colors.gold : '#ba9167'));
    ctx.font = '13px Consolas, monospace';
    for (let i = 0; i < 11; i++) {
      const flutter = Math.sin(t / 155 - i * 0.55) * i * 0.37;
      glyph(
        i === 10 ? '=' : i % 3 === 0 ? '~' : '-',
        83 - i * 6,
        53 + bob + flutter,
        i % 4 === 0 ? colors.gold : '#8dddba',
      );
    }
    drawSanta(bob);
    sprite(sleigh, 0, 87 + bob, 7.4, 7, (ch, j) =>
      j >= 7 || ch === '+' || ch === '=' || ch === '*'
        ? colors.gold
        : j === 0
          ? '#eab383'
          : colors.sled,
    );
    sprite([' | ', '/o\\', '[_]'], lanternX - 6 + sway * 1.6, lanternY - 7, 5.8, 6.5, (ch) =>
      ch === 'o' ? '#fff1b8' : '#e6a452',
    );
    drawDeer(247, 16, 115, false);
    drawDeer(417, -4, 0, true);

    function drawDeer(offsetX, offsetY, phase, lead) {
      const lift = Math.sin((t + phase) / 260) * 6;
      const stride = Math.floor((t + phase) / 155) % strides.length;
      ctx.save();
      ctx.translate(offsetX, offsetY);
      const noseColumn = deer[5].lastIndexOf('o');
      const noseX = 4 + noseColumn * 8,
        noseY = 41 + lift;
      const glow = ctx.createRadialGradient(noseX, noseY, 1, noseX, noseY, 21);
      const pulse = 0.56 + 0.2 * Math.sin((t + phase) / 490);
      glow.addColorStop(0, 'rgba(255,60,74,' + (lead ? pulse : pulse * 0.75) + ')');
      glow.addColorStop(1, 'rgba(255,60,74,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(noseX - 21, noseY - 21, 42, 42);
      sprite(deer, 0, -10 + lift, 8, 11, (ch, j, i) => {
        if (j === 5 && i === noseColumn) return '#ff616e';
        if (j === 5 && ch === 'o') return '#fff3dc';
        return j < 5 ? colors.gold : lead || frosted ? colors.deer : '#caa385';
      });
      ctx.font = '13px Consolas, monospace';
      glyph('@', noseX - 4, noseY + 4, '#ff616e');
      glyph("'-=-'", 103, 71 + lift, '#ff9699');
      glyph('o', 123 + sway * 2, 87 + lift, colors.gold);
      sprite(strides[stride], 0, 111 + lift, 8, 10, (ch, j) => (j === 2 ? '#ac8060' : colors.deer));
      ctx.restore();
    }
    ctx.restore();
  }

  return { draw, width: 640, height: 205 };
})();
