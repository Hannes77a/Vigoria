// Weiche Kamera mit Vorausschau, an Levelgrenzen geklemmt.
VG.Camera = (function () {
  var G = VG.config.graphics.camera, cam = { x: 0, y: 0 };
  function clampAxis(v, size, view) { return size <= view ? (size - view) / 2 : Math.max(0, Math.min(v, size - view)); }
  function target(p, lv, v) {
    return {
      x: clampAxis(p.x + p.w / 2 - v.w * (G.horizontalAnchor || 0.5) + p.facing * G.lookAhead, lv.pxW, v.w),
      y: clampAxis(p.y + p.h / 2 - v.h * G.verticalAnchor, lv.pxH, v.h)
    };
  }
  cam.snap = function (p, lv, v) { var t = target(p, lv, v); cam.x = t.x; cam.y = t.y; };
  cam.update = function (dt, p, lv, v) {
    var t = target(p, lv, v), k = 1 - Math.exp(-G.lerp * dt);
    cam.x = G.rigidX ? t.x : cam.x + (t.x - cam.x) * k;
    cam.y += (t.y - cam.y) * k;
  };
  return cam;
})();
