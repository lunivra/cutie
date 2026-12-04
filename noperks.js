/* «Без перков» — пиксельные значки. Каждый значок — сетка символов: «.» пусто, X — основной цвет (currentColor),
   o — второй цвет (--pix2), w — третий (--pix3). Рисуются в SVG прямоугольниками, поэтому чёткие в любом размере.
   В разметке: <i data-pix="bolt"></i>; из кода: PIX.svg('bolt'). */
(() => {
  const MAPS = {
    // заведённый генератор
    bolt: [
      '....XXXX',
      '...XXXX.',
      '..XXXX..',
      '.XXXXXXX',
      'XXXXXXX.',
      '...XXX..',
      '..XXX...',
      '.XXX....',
      '.XX.....',
      'X.......'],
    // побег
    run: [
      '.....XX....',
      '.....XX....',
      '...XXXX....',
      '..X.XXXXX..',
      '.X..XX...X.',
      '....XX.....',
      '...XXXX....',
      '..XX..XX...',
      '.XX....XX..',
      'XX......X..',
      'X.......XX.'],
    // крюк
    hook: [
      '.XXXX.....',
      '.X..X.....',
      '.XXXX.....',
      '..XX......',
      '..XX......',
      '..XX......',
      '..XX....X.',
      '..XX....XX',
      '..XX...XXX',
      '..XXX.XXX.',
      '...XXXXX..',
      '....XXX...'],
    // маньяк
    skull: [
      '..XXXXXX..',
      '.XXXXXXXX.',
      'XXXXXXXXXX',
      'XXooXXooXX',
      'XXooXXooXX',
      'XXXXooXXXX',
      '.XXXXXXXX.',
      '..X.XX.X..',
      '..X.XX.X..'],
    // выживший
    dude: [
      '..XX..',
      '..XX..',
      '.XXXX.',
      'X.XX.X',
      'X.XX.X',
      '..XX..',
      '.X..X.',
      '.X..X.'],
    // приз
    coin: [
      '..XXXX..',
      '.XooooX.',
      'XooXXooX',
      'XoXooooX',
      'XoXooooX',
      'XooXXooX',
      '.XooooX.',
      '..XXXX..'],
    // «нельзя»
    no: [
      'XX....XX',
      'XXX..XXX',
      '.XXXXXX.',
      '..XXXX..',
      '..XXXX..',
      '.XXXXXX.',
      'XXX..XXX',
      'XX....XX'],
    // стрелка «дальше»
    next: [
      'X....',
      'XX...',
      'XXX..',
      'XXXX.',
      'XXXXX',
      'XXXX.',
      'XXX..',
      'XX...',
      'X....'],
    // кубок за место
    cup: [
      'XXXXXXXXXX',
      'XoXXXXXXoX',
      'XoXXXXXXoX',
      '.XXXXXXXX.',
      '..XXXXXX..',
      '...XXXX...',
      '....XX....',
      '....XX....',
      '..XXXXXX..',
      '..XXXXXX..'],
    heart: [
      '.XX.XX.',
      'XXXXXXX',
      'XXXXXXX',
      'XXXXXXX',
      '.XXXXX.',
      '..XXX..',
      '...X...'],
    // маньяк турнира — гуль: повязка на глазу, второй глаз (w) и маска с зубами
    ghoul: [
      '....XXXXXX....',
      '..XXXXXXXXXX..',
      '.XXXXXXXXXXXX.',
      '.XXXXXXXXXXXX.',
      'XXXooooXXXXXXX',
      'XXooooooXXwwXX',
      'XXooooooXXwwXX',
      'XXXooooXXXXXXX',
      'XooooooooooooX',
      'XoXoXoXoXoXooX',
      'XooXoXoXoXoXoX',
      'XooooooooooooX',
      '.XooooooooooX.',
      '..XXXXXXXXXX..'],
    // карта — пески: солнце (o), сухой куст и барханы
    dunes: [
      '...........oooo.',
      '..........oooooo',
      '..........oooooo',
      '...........oooo.',
      '....X...........',
      '..X.X.X....XX...',
      '..XXXXX..XXXXXX.',
      '....X..XXXXXXXXX',
      '.XXXXXXXXXXXXXXX',
      'XXXXXXXXXXXXXXXX'],
    star: [
      '...X...',
      '...X...',
      '.XXXXX.',
      'XXXXXXX',
      '.XXXXX.',
      '.XX.XX.',
      'XX...XX']
  };

  // слот перка — ромб, как в игре: контур в два пикселя
  (() => {
    const n = 15, c = 7, rows = [];
    for (let y = 0; y < n; y++) {
      let r = '';
      for (let x = 0; x < n; x++) {
        const d = Math.abs(x - c) + Math.abs(y - c);
        r += d === 7 || d === 6 ? 'X' : (d < 6 ? 'o' : '.');
      }
      rows.push(r);
    }
    MAPS.slot = rows;
  })();
  // слот предмета и аддона — квадрат со срезанными углами
  (() => {
    const n = 13, rows = [];
    for (let y = 0; y < n; y++) {
      let r = '';
      for (let x = 0; x < n; x++) {
        const corner = (x === 0 || x === n - 1) && (y === 0 || y === n - 1);
        const edge = x < 2 || y < 2 || x > n - 3 || y > n - 3;
        const inner = (x === 1 || x === n - 2) && (y === 1 || y === n - 2);
        r += corner ? '.' : (edge && !inner ? 'X' : 'o');
      }
      rows.push(r);
    }
    MAPS.box = rows;
  })();

  const INK = { X: 'currentColor', o: 'var(--pix2, transparent)', w: 'var(--pix3, #fff)' };

  function svg(name, cls) {
    const map = MAPS[name];
    if (!map) return '';
    const h = map.length, w = Math.max(...map.map(r => r.length));
    let out = '';
    map.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const ch = row[x];
        let run = 1;
        while (x + run < row.length && row[x + run] === ch) run++;
        if (INK[ch]) out += `<rect x="${x}" y="${y}" width="${run}" height="1.02" fill="${INK[ch]}"/>`;
        x += run;
      }
    });
    return `<svg class="pix pix-${name}${cls ? ' ' + cls : ''}" viewBox="0 0 ${w} ${h}" style="aspect-ratio:${w}/${h}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${out}</svg>`;
  }

  function mount(root) {
    (root || document).querySelectorAll('i[data-pix]').forEach(el => {
      const t = document.createElement('template');
      t.innerHTML = svg(el.dataset.pix, el.className);
      const node = t.content.firstChild;
      if (!node) return;
      if (el.getAttribute('style')) node.setAttribute('style', node.getAttribute('style') + ';' + el.getAttribute('style'));
      el.replaceWith(node);
    });
  }

  window.PIX = { svg, mount, MAPS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mount());
  else mount();
})();
