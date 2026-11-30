// level-001 – Wiesenpfad. Einstieg, keine Fähigkeiten nötig.
// 3 Slots à 2 Varianten. Boden bei Reihe 13, Eingang/Ausgang immer offen auf Höhe 12-13.
MB.registerLevel({
  id: 'level-001', name: 'Wiesenpfad', biome: 'grassland', music: 'meadow',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Stufenwiese
      {
        width: 68,
        solids: [
          [0,  14, 68, 6],
          [9,  11, 4,  1],
          [17, 10, 4,  1],
          [26, 9,  4,  1],
          [38, 11, 5,  1],
          [48, 11, 7,  1],
          [58, 12, 6,  1],
          [22, 5,  6,  1],  // Himmels-Plattformen
          [32, 4,  5,  1],
          [42, 5,  6,  1]
        ],
        oneways: [[9,11,4,1],[38,11,5,1]],
        items: [
          ["coin",3,13,5],["coin",10,10,3],["coin",18,9,3],["coin",27,8,3],
          ["coin",23,4,4],["gem",34,3],["coin",39,10,4],["coin",49,10,4],
          ["coin",59,11,5],["heart",44,4]
        ],
        enemies: [["walker",15,13],["walker",44,10],["flyer",33,7,{range:4}]],
        checkpoints: [[60,13]]
      },
      // Slot-1-B: Hängebrücken
      {
        width: 68,
        solids: [
          [0,14,8,6],[60,14,8,6],
          [9,12,6,1],[19,10,6,1],[30,12,6,1],[41,10,7,1],[51,12,6,1]
        ],
        oneways: [[9,12,6,1],[19,10,6,1],[30,12,6,1],[41,10,7,1],[51,12,6,1]],
        items: [
          ["coin",1,13,6],["coin",10,11,5],["coin",20,9,5],["gem",25,9],
          ["coin",31,11,5],["coin",42,9,5],["heart",45,9],["coin",52,11,5],["coin",61,13,5]
        ],
        movers: [{x:12,y:13,w:4,dx:3,dy:0,period:2.5},{x:34,y:12,w:4,dx:0,dy:-2,period:2.0}],
        enemies: [["flyer",14,10,{range:3}],["hopper",22,13],["walker",35,13],["flyer",54,11,{range:3}]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Schluchtsprünge
      {
        width: 70,
        solids: [
          [0,14,10,6],[14,14,8,6],[26,14,7,6],[37,14,8,6],[49,14,9,6],[62,14,8,6],
          [10,11,4,1],[22,10,4,1],[33,11,4,1],[45,10,5,1]
        ],
        cracked: [[45,10,5,1]],
        oneways: [[10,11,4,1],[22,10,4,1],[33,11,4,1]],
        items: [
          ["coin",1,13,5],["coin",11,10,3],["coin",23,9,3],["gem",22,9],
          ["coin",34,10,3],["coin",46,9,4],["coin",50,13,7],["coin",63,13,5]
        ],
        enemies: [["hopper",16,13],["hopper",28,13],["walker",51,13],["flyer",40,10,{range:3}]],
        checkpoints: [[60,13]]
      },
      // Slot-2-B: Schwebende Inseln
      {
        width: 70,
        solids: [
          [0,14,8,6],[62,14,8,6],
          [10,10,6,1],[20,8,6,1],[30,11,6,1],[40,9,6,1],[50,11,6,1]
        ],
        oneways: [[10,10,6,1],[20,8,6,1],[30,11,6,1],[40,9,6,1],[50,11,6,1]],
        items: [
          ["coin",1,13,5],["coin",11,9,4],["coin",21,7,4],["gem",23,7],
          ["coin",31,10,4],["coin",41,8,4],["heart",42,8],["coin",51,10,4],["coin",63,13,5]
        ],
        movers: [{x:15,y:12,w:3,dx:4,dy:0,period:3.0},{x:35,y:13,w:3,dx:0,dy:-3,period:2.5}],
        enemies: [["hopper",12,9],["walker",32,10],["flyer",43,7,{range:4}]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 3 ============
    [
      // Slot-3-A: Hügel-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[12,10,4,1],[20,8,5,1],
          [30,11,6,1],[40,12,5,1],[49,10,6,1],[59,12,5,1],[56,10,3,1]
        ],
        oneways: [[5,12,4,1],[30,11,6,1]],
        items: [
          ["coin",1,13,4],["coin",6,11,3],["coin",13,9,3],
          ["gem",22,7],["coin",20,7,3],["coin",31,10,4],["heart",23,7],
          ["coin",41,11,5],["coin",50,9,4],["coin",60,11,4]
        ],
        enemies: [["walker",8,13],["walker",25,13],["hopper",36,13],["flyer",52,11,{range:5}]]
      },
      // Slot-3-B: Stachel-Gauntlet
      {
        width: 68,
        solids: [
          [0,14,68,6],[8,12,3,1],[15,10,3,1],[22,8,4,1],
          [29,10,3,1],[36,12,4,1],[44,9,5,1],[54,11,6,1]
        ],
        spikes: [[18,13,3],[33,13,2],[48,13,3]],
        items: [
          ["coin",2,13,5],["coin",9,11,2],["coin",16,9,2],
          ["gem",23,7],["coin",23,7,2],["coin",30,9,2],
          ["coin",37,11,3],["coin",45,8,3],["coin",55,10,4]
        ],
        enemies: [["walker",12,13],["hopper",32,13],["flyer",47,10,{range:3}]]
      }
    ]
  ]
});
