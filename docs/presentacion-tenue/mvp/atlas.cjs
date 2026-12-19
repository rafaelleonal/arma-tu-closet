const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
async function buildAtlas(page, folder, full = false) {
  await page.goto(pathToFileURL(folder + '/composiciones.html').href);
  const data = await page.evaluate(async (full) => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
    const scenes = [...document.querySelectorAll('section')];
    const layers = {};
    const area = document.createElement('section');
    area.style.cssText =
      'width:2300px;height:6000px;position:relative;overflow:hidden;background:transparent';
    document.body.append(area);
    document.body.style.background = 'transparent';
    let x = 0,
      y = 0,
      line = 0;
    const add = (name, element) => {
      const copy = element.cloneNode(true);
      copy.style.color = getComputedStyle(element).color;
      copy.style.left = copy.style.top = '0px';
      copy.style.transform = 'none';
      copy.style.width = element.offsetWidth + 'px';
      if (element.tagName === 'IMG' || element.classList.contains('phone'))
        copy.style.width = '';
      area.append(copy);
      const w = copy.offsetWidth + 144,
        h = copy.offsetHeight + 144;
      if (x + w > 2300) {
        x = 0;
        y += line;
        line = 0;
      }
      copy.style.left = x + 72 + 'px';
      copy.style.top = y + 72 + 'px';
      layers[name] = {
        x,
        y,
        w,
        h,
        px: parseFloat(element.style.left),
        py: parseFloat(element.style.top),
        angle: parseFloat(
          element.style.transform.match(/rotate\(([-.\d]+)/)?.[1] || 0,
        ),
      };
      line = Math.max(line, h);
      x += w;
    };
    add('phone', scenes[5].querySelector('.phone'));
    for (const i of [0, 1, 5, 8, 9, 10, 11])
      add('text' + (i + 1), scenes[i].querySelector('.words'));
    for (const i of [8, 9, 2])
      scenes[i]
        .querySelectorAll(':scope > img')
        .forEach((img, n) => add('item' + (i + 1) + '_' + n, img));
    if (full) {
      add('closet', scenes[4].querySelector('.phone'));
      add('editor', scenes[7].querySelector('.phone'));
      add('host', scenes[3].querySelector('div:not(.words)'));
      for (const n of [4, 5, 7, 8]) {
        scenes[n - 1]
          .querySelectorAll('.words')
          .forEach((el, i) => add('type' + n + '_' + i, el));
      }
      scenes[4]
        .querySelectorAll(':scope > img')
        .forEach((el, i) => add('edge' + i, el));
    }
    scenes.forEach((s) => s.remove());
    area.style.height = y + line + 'px';
    return { layers, height: y + line };
  }, full);
  await page.setViewportSize({ width: 2300, height: data.height });
  await page.screenshot({ path: 'atlas.png', omitBackground: true });
  fs.writeFileSync('layers.json', JSON.stringify(data.layers));
  console.log('atlas', data.height, Object.keys(data.layers).length);
}
module.exports = { buildAtlas };
