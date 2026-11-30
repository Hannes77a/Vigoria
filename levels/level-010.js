// level-010 – Brockis Grotte. Ende der Südroute: Begleiter Brocki
// Chunk-basiert: 3 Slots à 2 Varianten. Höhlenrand, Boden bei Reihe 14.
MB.registerLevel({
  id: 'level-010', name: 'Brockis Grotte', biome: 'grassland_marsh', music: 'marsh',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Grottenbrücken
      {
        width: 72,
        solids: [
          [0,14,8,6],[64,14,8,6],
          [10,12,4,1],[17,10,4,1],[24,12,4,1],[31,10,5,1],
          [40,12,4,1],[48,10,4,1],[56,12,5,1]
        ],
        oneways: [[10,12,4,1],[17,10,4,1],[24,12,4,1],[31,10,5,1],[40,12,4,1],[48,10,4,1],[56,12,5,1]],
        movers: [{x:12,y:13,w:3,dx:3,dy:0,period:2.5},{x:35,y:12,w:3,dx:0,dy:-3,period:2.0}],
        spikes: [[20,13,2],[28,13,2]],
        items: [
          ["coin",2,13,5],["coin",11,11,2],["coin",18,9,2],["coin",25,11,2],
          ["coin",32,9,3],["gem",34,9],["coin",41,11,2],["coin",49,9,3],
          ["coin",57,11,3],["coin",65,13,5]
        ],
        enemies: [["flyer",14,10,{range:2}],["hopper",22,13],["flyer",35,10,{range:2}],["walker",50,13]],
        checkpoints: [[62,13]]
      },
      // Slot-1-B: Grottenspalt-Pfad
      {
        width: 72,
        solids: [
          [0,14,72,6],[7,11,5,1],[15,9,5,1],[25,11,5,1],
          [35,8,5,1],[45,11,5,1],[55,9,5,1],[65,11,5,1]
        ],
        spikes: [[11,13,3],[21,13,2],[30,13,3],[41,13,2],[51,13,3]],
        items: [
          ["coin",2,13,4],["coin",8,10,4],["coin",16,8,4],["coin",26,10,4],
          ["gem",36,7],["coin",36,7,4],["heart",38,7],["coin",46,10,4],
          ["coin",56,8,4],["coin",66,10,3]
        ],
        enemies: [["walker",13,13],["flyer",22,8,{range:3}],["hopper",31,13],["walker",47,13],["flyer",57,9,{range:3}]],
        checkpoints: [[62,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Felsinsel-Kette
      {
        width: 74,
        solids: [
          [0,14,8,6],[66,14,8,6],
          [10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1],[57,10,6,1]
        ],
        oneways: [[10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1],[57,10,6,1]],
        movers: [{x:14,y:12,w:3,dx:4,dy:0,period:3.0},{x:43,y:12,w:3,dx:0,dy:-3,period:2.5}],
        items: [
          ["coin",1,13,5],["coin",11,9,4],["coin",20,7,4],["gem",22,7],
          ["coin",30,10,4],["coin",40,8,4],["heart",42,8],["coin",50,10,4],
          ["coin",58,9,4],["coin",67,13,5]
        ],
        enemies: [["hopper",12,9],["flyer",21,8,{range:3}],["walker",32,10],["flyer",43,7,{range:4}],["hopper",51,9]],
        checkpoints: [[62,13]]
      },
      // Slot-2-B: Höhlengang mit Hindernissen
      {
        width: 74,
        solids: [
          [0,14,74,6],[5,12,5,1],[14,10,5,1],[23,12,5,1],[32,9,5,1],
          [42,12,5,1],[51,10,5,1],[61,12,8,1]
        ],
        cracked: [[32,9,5,1]],
        spikes: [[10,13,2],[19,13,2],[28,13,3],[38,13,2]],
        items: [
          ["coin",2,13,2],["coin",6,11,4],["coin",15,9,4],["coin",24,11,3],
          ["gem",33,8],["coin",33,8,4],["coin",43,11,4],["coin",52,9,4],["coin",62,11,5]
        ],
        enemies: [["hopper",12,13],["flyer",20,9,{range:3}],["walker",30,13],["hopper",44,13],["flyer",54,10,{range:4}]],
        checkpoints: [[62,13]]
      }
    ],
    // ============ SLOT 3 (enthält c_brocki) ============
    [
      // Slot-3-A: Brockis Versteck
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[13,10,5,1],[22,8,5,1],
          [32,10,5,1],[42,12,5,1],[51,10,6,1],[60,12,5,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:36,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",6,11,4],["coin",14,9,4],["coin",23,7,4],
          ["gem",25,7],["heart",27,7],["coin",33,9,4],["coin",43,11,4],
          ["c_brocki",53,9],["coin",61,11,3]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",46,13]]
      },
      // Slot-3-B: Grottenrand-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [43,12,5,1],[51,10,6,1],[61,12,5,1]
        ],
        spikes: [[10,13,2],[19,13,3],[29,13,2]],
        items: [
          ["coin",2,13,2],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",27,7],["coin",34,9,4],["heart",36,9],["coin",44,11,4],
          ["c_brocki",52,9],["coin",62,11,4]
        ],
        enemies: [["walker",9,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:3}]]
      }
    ]
  ]
});
