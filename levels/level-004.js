// level-004 – Hoppels Hügel. Ende der Nordroute: Begleiter Hoppel
// Chunk-basiert: 3 Slots à 2 Varianten. Waldpfad, Boden bei Reihe 14.
MB.registerLevel({
  id: 'level-004', name: 'Hoppels Hügel', biome: 'grassland_wood', music: 'wood',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Hügelpfad mit Baumästen
      {
        width: 72,
        solids: [
          [0,14,72,6],[6,12,4,1],[14,10,5,1],[23,12,4,1],
          [32,9,5,1],[42,12,4,1],[51,10,5,1],[61,12,6,1],
          [18,5,5,1],[28,4,5,1],[40,5,6,1],[52,4,5,1]
        ],
        oneways: [[6,12,4,1],[14,10,5,1],[42,12,4,1],[18,5,5,1],[28,4,5,1],[40,5,6,1],[52,4,5,1]],
        movers: [{x:28,y:12,w:3,dx:5,dy:0,period:4.0},{x:46,y:10,w:3,dx:0,dy:3,period:3.5}],
        spikes: [[20,13,2],[37,13,2]],
        items: [
          ["coin",2,13,4],["coin",7,11,3],["coin",15,9,3],["coin",24,11,3],
          ["coin",19,4,4],["gem",29,3],["coin",33,8,4],["coin",43,11,3],
          ["coin",52,9,4],["coin",62,11,4],["heart",35,8]
        ],
        enemies: [["walker",11,13],["hopper",21,13],["flyer",38,9,{range:4}],["walker",56,13]],
        checkpoints: [[64,13]]
      },
      // Slot-1-B: Waldlichtung mit Stacheln
      {
        width: 72,
        solids: [
          [0,14,72,6],[8,11,5,1],[17,9,5,1],[27,11,5,1],
          [37,8,5,1],[48,11,5,1],[57,9,6,1]
        ],
        spikes: [[13,13,3],[24,13,2],[33,13,3],[44,13,2]],
        items: [
          ["coin",2,13,5],["coin",9,10,4],["coin",18,8,4],["coin",28,10,4],
          ["coin",38,7,4],["gem",40,7],["coin",49,10,4],["coin",58,8,4]
        ],
        enemies: [["hopper",15,13],["flyer",22,8,{range:3}],["walker",30,13],["hopper",50,13],["flyer",61,9,{range:3}]],
        checkpoints: [[64,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Brücken über Schluchten
      {
        width: 76,
        solids: [
          [0,14,8,6],[68,14,8,6],
          [10,12,4,1],[17,10,4,1],[24,12,4,1],[32,9,5,1],
          [40,12,4,1],[48,10,4,1],[55,12,5,1],[61,10,6,1]
        ],
        oneways: [[10,12,4,1],[17,10,4,1],[24,12,4,1],[32,9,5,1],[40,12,4,1],[48,10,4,1],[55,12,5,1],[61,10,6,1]],
        movers: [{x:14,y:13,w:3,dx:3,dy:0,period:2.5},{x:36,y:12,w:3,dx:0,dy:-3,period:2.0}],
        items: [
          ["coin",1,13,5],["coin",11,11,2],["coin",18,9,2],["coin",25,11,2],
          ["coin",33,8,3],["gem",35,8],["coin",41,11,2],["coin",49,9,3],
          ["coin",56,11,3],["coin",62,9,4],["coin",69,13,5]
        ],
        enemies: [["flyer",13,10,{range:2}],["flyer",27,10,{range:2}],["hopper",43,11],["walker",57,13]],
        checkpoints: [[66,13]]
      },
      // Slot-2-B: Stufenaufstieg mit Flieger
      {
        width: 76,
        solids: [
          [0,14,76,6],[5,13,5,1],[12,12,5,1],[19,11,5,1],[26,10,5,1],
          [33,9,5,1],[40,10,5,1],[48,11,5,1],[56,12,6,1],[62,11,8,1]
        ],
        spikes: [[10,13,2],[22,13,2],[38,13,3]],
        items: [
          ["coin",1,13,3],["coin",6,12,4],["coin",13,11,4],["coin",20,10,4],
          ["coin",27,9,4],["gem",31,8],["coin",34,9,4],["coin",41,10,4],
          ["coin",49,11,4],["coin",57,11,5]
        ],
        enemies: [["walker",16,13],["flyer",24,9,{range:3}],["hopper",35,13],["walker",52,13],["flyer",60,10,{range:3}]],
        checkpoints: [[66,13]]
      }
    ],
    // ============ SLOT 3 (enthält c_hoppel) ============
    [
      // Slot-3-A: Hoppels Versteck
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[12,10,5,1],[22,8,5,1],
          [32,10,5,1],[42,12,5,1],[52,10,6,1],[60,12,5,1]
        ],
        oneways: [[5,12,4,1],[32,10,5,1]],
        items: [
          ["coin",2,13,3],["coin",6,11,3],["coin",13,9,4],["coin",23,7,4],
          ["gem",25,7],["coin",33,9,4],["heart",36,9],["coin",43,11,4],
          ["c_hoppel",54,9],["coin",61,11,4]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",46,13]]
      },
      // Slot-3-B: Waldrand-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [43,12,5,1],[51,10,6,1],[61,12,5,1]
        ],
        spikes: [[10,13,2],[19,13,2],[29,13,3]],
        items: [
          ["coin",2,13,3],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",26,7],["coin",34,9,4],["heart",37,9],["coin",44,11,4],
          ["c_hoppel",53,9],["coin",62,11,3]
        ],
        enemies: [["walker",9,13],["flyer",17,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",55,10,{range:3}]]
      }
    ]
  ]
});
