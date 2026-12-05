// Spielphysik, Spielergröße, Leben. Hier "Spielgefühl" anpassen.
VG.config.game = {
  tile: 32,
  fixedStep: 1 / 60,
  player: { w: 26, h: 36, hp: 3, invulnTime: 1.4 },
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
    dashSpeed: 520, dashTime: 0.22,  // Fähigkeit dash (Rammstoß)
    springVel: -980, springVelLow: -780,  // Feder-Tile: Sprungtaste gehalten = höher
    // --- Mechaniken (siehe LEVEL_BAUKASTEN.md) ---
    iceAccel: 420, iceFriction: 230,      // Eis: wenig Halt, langes Rutschen
    beltSpeed: 90,                        // Förderband: Schiebegeschwindigkeit
    climbSpeed: 105, climbSide: 85,       // Ranken/Leitern: hoch/runter, seitlich
    climbJumpVel: -560,                   // Absprung von Ranke/Leiter
    popVel: -470, popSpeed: 125,          // kleiner Hüpfer über die Kante am oberen Ende einer Ranke
    windAccel: 3400, windMaxUp: -250,     // Aufwind: Auftrieb und maximale Steiggeschwindigkeit
    // --- Wasser (Schwimmen): Sprungtaste halten = aufwaerts schwimmen, an der Oberflaeche springt die Figur aus dem Wasser ---
    waterGrav: 0.28, waterMaxFall: 130, waterSpeed: 0.72, waterSwimUp: -170, waterSwimAccel: 2200, waterBreach: -500, waterBreachCd: 0.5,
    // --- Wandsprung (nur an Moos-Felswaenden, Tile 15) ---
    wallSlide: 110, wallJumpVel: -580, wallKick: 235, wallLock: 0.2, wallCoyote: 0.1
  },
  mech: {
    crumbleDelay: 0.7,                    // Sekunden zwischen Betreten und Einsturz eines Bröckelblocks
    crumbleBack: 3.2,                     // Sekunden bis er wieder da ist
    ventCycle: 3.4, ventWarn: 0.7, ventOn: 1.2,  // Flammenrohr: Zyklus, Vorwarnung, Feuerphase (Sekunden)
    fireBall: 7,                          // Feuerbalken: Radius einer Feuerkugel (px), Abstand der Kugeln 22 px
    stalRange: 40, stalShake: 0.8, stalBack: 4.5, stalGrav: 1500,   // Stalaktit: Ausloeseweite (px), Wackelzeit, Rueckkehr, Fallbeschleunigung
    boulderDelay: 1.3, boulderR: 28       // Lawine: Rumpelzeit vor dem Start (s), Radius (px)
  },
  fallMargin: 64            // px unter dem Levelrand, ab denen der Spieler als abgestürzt gilt
};
