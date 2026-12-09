import qrcode from 'qrcode-generator';

export function createQrSvg(href: string) {
  const code = qrcode(0, 'M');
  code.addData(href);
  code.make();
  const cellSize = 8;
  return code.createSvgTag(cellSize, 4 * cellSize);
}
