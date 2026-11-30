// Spielphysik, Spielergröße, Leben. Hier "Spielgefühl" anpassen.
MB.config.game = {
  tile: 32,
  fixedStep: 1 / 60,
  player: { w: 22, h: 30, hp: 3, invulnTime: 1.4 },
  physics: {
    gravity: 1800,          // px/s²
    maxFall: 900,
    jumpVel: -640,          // ~3,5 Tiles Sprunghöhe
    jumpCutMult: 2.4,       // Extra-Schwerkraft bei losgelassener Sprungtaste (variable Sprunghöhe)
    coyoteTime: 0.1,
    jumpBuffer: 0.12,
    runSpeed: 230,
    groundAccel: 2200,
    airAccel: 1500,
    groundFriction: 2600,
    airFriction: 500,
    stompBounce: -430,
    stompBounceHigh: -600,  // Sprungtaste gehalten
    doubleJumpVel: -560,    // Fähigkeit double_jump
    glideFall: 85,          // max. Fallgeschwindigkeit beim Gleiten (Fähigkeit glide)
    dashSpeed: 520, dashTime: 0.22   // Fähigkeit dash (Rammstoß)
  },
  fallMargin: 64,           // px unter dem Levelrand, ab denen der Spieler als abgestürzt gilt
  checkpointDelay: 60       // Mindestabstand zwischen Checkpoints in Sekunden (auch 1min nach Start)
};
