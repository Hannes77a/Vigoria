// Achsenweise Bewegung + Tile-Kollision für jeden Körper {x,y,w,h,vx,vy}.
MB.Physics = (function () {
  var T = MB.config.game.tile, Col = MB.Collision;
  function moveBody(b, dt, lv) {
    var hit = { left: false, right: false, up: false, down: false };
    var tx, ty, i, dx = b.vx * dt, dy;
    if (dx !== 0) {
      b.x += dx;
      var top = Math.floor(b.y / T), bot = Math.floor((b.y + b.h - 0.01) / T);
      if (dx > 0) {
        tx = Math.floor((b.x + b.w) / T);
        for (ty = top; ty <= bot; ty++) if (Col.solidAt(lv, tx, ty)) { b.x = tx * T - b.w; b.vx = 0; hit.right = true; break; }
      } else {
        tx = Math.floor(b.x / T);
        for (ty = top; ty <= bot; ty++) if (Col.solidAt(lv, tx, ty)) { b.x = (tx + 1) * T; b.vx = 0; hit.left = true; break; }
      }
    }
    dy = b.vy * dt;
    var prevBottom = b.y + b.h;
    b.y += dy;
    var l = Math.floor(b.x / T), r = Math.floor((b.x + b.w - 0.01) / T);
    if (dy >= 0) {
      ty = Math.floor((b.y + b.h) / T);
      for (i = l; i <= r; i++) {
        if (Col.solidAt(lv, i, ty) || (Col.onewayAt(lv, i, ty) && prevBottom <= ty * T + 0.01)) {
          b.y = ty * T - b.h; b.vy = 0; hit.down = true; break;
        }
      }
    } else {
      ty = Math.floor(b.y / T);
      for (i = l; i <= r; i++) if (Col.solidAt(lv, i, ty)) { b.y = (ty + 1) * T; b.vy = 0; hit.up = true; break; }
    }
    return hit;
  }
  return { moveBody: moveBody };
})();
