export function fitMap(viewWidth, viewHeight, width, height) {
  const scale = Math.min(viewWidth / width, viewHeight / height);
  return { scale, x: (viewWidth - width * scale) / 2, y: (viewHeight - height * scale) / 2 };
}

export function zoomAt(view, nextScale, x, y) {
  const ratio = nextScale / view.scale;
  return { scale: nextScale, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio };
}
