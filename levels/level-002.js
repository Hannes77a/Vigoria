// level-002 – Blumenhang. Leicht anspruchsvoller, noch keine Fähigkeiten.
// 3 Slots à 2-3 Varianten. Boden bei Reihe 13.
MB.registerLevel({
  id: 'level-002', name: 'Blumenhang', biome: 'grassland', music: 'meadow',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Blühende Wiese mit Stacheln
      {
        width: 65,
        solids: [
          [0,14,65,6],[8,11,5,1],[17,10,4,1],[25,8,5,1],[35,11,4,1],[44,9,5,1],[53,11,7,1]
        ],
        oneways: [[8,11,5,1],[35,11,4,1]],
        spikes: [[14,13,2],[22,13,2]],
        items: [
          ["coin",2,13,5],["coin",9,10,4],["coin",18,9,3],["coin",26,7,4],
          ["gem",28,7],["coin",36,10,3],["coin",45,8,4],["heart",48,8],["coin",54,10,5]
        ],
        enemies: [["walker",12,13],["hopper",22,13],["flyer",38,9,{range:4}],["walker",50,13]],
        checkpoints: [[58,13]]
      },
      // Slot-1-B: Stufenaufstieg
      {
        width: 65,
        solids: [
          [0,14,65,6],[5,13,5,1],[12,12,5,1],[19,11,5,1],[26,10,5,1],
          [33,9,5,1],[40,10,5,1],[47,11,5,1],[54,12,7,1]
        ],
        spikes: [[9,13,2],[22,13,2],[36,13,3]],
        items: [
          ["coin",1,13,3],["coin",6,12,4],["coin",13,11,4],["coin",20,10,4],
          ["coin",27,9,4],["gem",31,8],["coin",34,9,4],["coin",41,10,4],
          ["coin",48,11,4],["coin",55,11,5]
        ],
        enemies: [["walker",15,13],["hopper",24,13],["walker",38,13],["flyer",52,11,{range:3}]],
        checkpoints: [[58,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Münzen-Plattformen
      {
        width: 70,
        solids: [
          [0,14,70,6],[6,10,5,1],[15,8,5,1],[25,11,5,1],
          [35,9,6,1],[45,12,5,1],[54,10,7,1]
        ],
        oneways: [[6,10,5,1],[15,8,5,1],[25,11,5,1]],
        items: [
          ["coin",1,13,4],["coin",7,9,4],["coin",16,7,4],["gem",18,7],
          ["coin",26,10,4],["coin",36,8,5],["heart",40,8],
          ["coin",46,11,4],["coin",55,9,5]
        ],
        enemies: [
          ["walker",11,13],["flyer",21,8,{range:3}],["hopper",30,13],
          ["walker",48,13],["flyer",58,11,{range:2}]
        ],
        checkpoints: [[63,13]]
      },
      // Slot-2-B: Sprungparcours
      {
        width: 70,
        solids: [
          [0,14,8,6],[65,14,5,6],
          [10,12,4,1],[17,10,3,1],[23,12,3,1],[29,9,4,1],
          [36,12,3,1],[42,10,4,1],[49,12,3,1],[55,10,5,1]
        ],
        oneways: [[10,12,4,1],[17,10,3,1],[23,12,3,1],[29,9,4,1],[36,12,3,1],[42,10,4,1],[49,12,3,1],[55,10,5,1]],
        items: [
          ["coin",1,13,5],["coin",11,11,2],["coin",18,9,2],["coin",24,11,2],
          ["coin",30,8,3],["gem",32,8],["coin",37,11,2],["coin",43,9,3],
          ["coin",50,11,2],["coin",56,9,4],["coin",66,13,4]
        ],
        movers: [{x:14,y:13,w:3,dx:4,dy:0,period:2.0},{x:39,y:12,w:3,dx:0,dy:-3,period:2.5}],
        enemies: [["flyer",13,10,{range:2}],["flyer",26,10,{range:2}],["hopper",45,11],["flyer",58,9,{range:3}]],
        checkpoints: [[63,13]]
      }
    ],
    // ============ SLOT 3 ============
    [
      // Slot-3-A: Langer Schlusssprint
      {
        width: 65,
        solids: [
          [0,14,65,6],[7,11,4,1],[14,9,5,1],[24,11,4,1],
          [32,8,5,1],[42,11,5,1],[50,9,5,1],[58,11,5,1]
        ],
        oneways: [[7,11,4,1],[24,11,4,1]],
        spikes: [[11,13,2],[28,13,3]],
        items: [
          ["coin",2,13,4],["coin",8,10,3],["coin",15,8,4],["gem",17,8],
          ["coin",25,10,3],["coin",33,7,4],["heart",36,7],
          ["coin",43,10,4],["coin",51,8,4],["coin",59,10,4]
        ],
        enemies: [
          ["walker",10,13],["hopper",21,13],["walker",29,13],
          ["flyer",44,10,{range:4}],["hopper",54,13]
        ]
      },
      // Slot-3-B: Flugbälle-Finale
      {
        width: 65,
        solids: [
          [0,14,65,6],[5,12,5,1],[13,10,5,1],[21,12,5,1],[29,10,5,1],
          [37,8,6,1],[47,10,5,1],[56,12,6,1]
        ],
        items: [
          ["coin",2,13,2],["coin",6,11,4],["coin",14,9,4],["coin",22,11,4],
          ["coin",30,9,4],["gem",38,7],["coin",38,7,4],["heart",42,7],
          ["coin",48,9,4],["coin",57,11,5]
        ],
        enemies: [
          ["walker",8,13],["flyer",18,10,{range:3}],["hopper",25,13],
          ["walker",40,13],["flyer",52,11,{range:4}]
        ]
      }
    ]
  ]
});
