// level-014 – Pilzhain. Geheimes Bonuslevel: Üppige Münzen, sanfte Herausforderung.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14. Herzaufrüstung.
MB.registerLevel({
  id: 'level-014', name: 'Pilzhain', biome: 'grassland_wood', music: 'wood',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Pilzfelder mit Münzregen
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,11,5,1],[14,9,5,1],[23,11,5,1],
          [32,8,6,1],[42,11,5,1],[51,9,5,1],[60,11,6,1],
          [18,5,5,1],[29,4,5,1],[40,5,6,1]
        ],
        oneways: [[6,11,5,1],[14,9,5,1],[18,5,5,1],[29,4,5,1],[40,5,6,1]],
        items: [
          ["coin",2,13,4],["coin",7,10,4],["coin",15,8,4],["coin",24,10,4],
          ["coin",19,4,4],["gem",30,3],["coin",33,7,5],["coin",43,10,4],
          ["coin",52,8,4],["coin",61,10,4],["heart",31,3]
        ],
        enemies: [["walker",11,13],["hopper",21,13],["flyer",35,8,{range:3}],["walker",48,13]],
        checkpoints: [[60,13]]
      },
      // Slot-1-B: Pilzwald-Hain
      {
        width: 68,
        solids: [
          [0,14,68,6],[7,11,4,1],[15,9,4,1],[23,11,5,1],
          [32,9,5,1],[41,11,5,1],[50,9,5,1],[59,11,7,1]
        ],
        movers: [{x:10,y:12,w:3,dx:4,dy:0,period:3.0},{x:36,y:10,w:3,dx:0,dy:3,period:2.5}],
        items: [
          ["coin",2,13,4],["coin",8,10,3],["coin",16,8,3],["coin",24,10,4],
          ["gem",33,8],["coin",33,8,4],["coin",42,10,4],["coin",51,8,4],["coin",60,10,4]
        ],
        enemies: [["hopper",12,13],["flyer",18,9,{range:3}],["walker",28,13],["hopper",44,13],["flyer",54,10,{range:3}]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Pilzspringen (viele Plattformen)
      {
        width: 72,
        solids: [
          [0,14,8,6],[64,14,8,6],
          [9,12,4,1],[16,10,5,1],[23,12,4,1],[30,10,5,1],
          [37,12,4,1],[44,10,5,1],[51,12,4,1],[57,10,6,1]
        ],
        oneways: [[9,12,4,1],[16,10,5,1],[23,12,4,1],[30,10,5,1],[37,12,4,1],[44,10,5,1],[51,12,4,1],[57,10,6,1]],
        items: [
          ["coin",1,13,5],["coin",10,11,2],["coin",17,9,3],["coin",24,11,2],
          ["coin",31,9,4],["gem",33,9],["coin",38,11,2],["coin",45,9,3],
          ["coin",52,11,2],["coin",58,9,4],["coin",65,13,5]
        ],
        enemies: [["hopper",11,11],["hopper",18,11],["hopper",25,11],["hopper",39,11],["hopper",46,11]],
        checkpoints: [[60,13]]
      },
      // Slot-2-B: Pilzhöhle mit Münzpfad
      {
        width: 72,
        solids: [
          [0,14,72,6],[6,11,4,1],[13,9,5,1],[22,11,5,1],
          [31,8,6,1],[41,11,5,1],[50,9,5,1],[59,11,7,1]
        ],
        items: [
          ["coin",2,13,4],["coin",7,10,4],["coin",14,8,4],["coin",23,10,4],
          ["gem",32,7],["coin",32,7,5],["coin",42,10,4],["coin",51,8,4],["coin",60,10,4]
        ],
        enemies: [["walker",10,13],["hopper",19,13],["flyer",33,8,{range:3}],["walker",45,13],["hopper",56,13]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 3 (enthält heartup, viele Münzen) ============
    [
      // Slot-3-A: Pilzhain-Bonuszone
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,11,5,1],[12,9,5,1],[21,11,5,1],[29,9,5,1],
          [37,11,5,1],[45,9,5,1],[53,11,5,1],[61,9,5,1]
        ],
        oneways: [[5,11,5,1],[12,9,5,1],[21,11,5,1],[29,9,5,1],[37,11,5,1],[45,9,5,1],[53,11,5,1],[61,9,5,1]],
        items: [
          ["coin",2,13,2],["coin",6,10,4],["coin",13,8,4],["coin",22,10,4],
          ["coin",30,8,4],["gem",32,8],["coin",38,10,4],["coin",46,8,4],
          ["heartup",54,10],["coin",62,8,4]
        ],
        enemies: [["hopper",9,10],["hopper",17,8],["hopper",26,10],["hopper",34,8],["hopper",42,10],["hopper",50,8]]
      },
      // Slot-3-B: Pilzwald-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [43,12,5,1],[52,10,6,1],[60,12,5,1]
        ],
        items: [
          ["coin",2,13,3],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",26,7],["coin",34,9,4],["heartup",44,11],["coin",53,9,4],["coin",61,11,4]
        ],
        enemies: [["walker",10,13],["flyer",18,8,{range:3}],["hopper",26,13],["walker",38,13],["flyer",55,10,{range:3}]]
      }
    ]
  ]
});
