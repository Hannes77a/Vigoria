// level-009 – Moorpfad. Tiefer Sumpf mit Nebel und schwankenden Stegen.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14.
MB.registerLevel({
  id: 'level-009', name: 'Moorpfad', biome: 'grassland_marsh', music: 'marsh',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Neblige Sumpfbrücken
      {
        width: 72,
        solids: [
          [0,14,8,6],[64,14,8,6],
          [10,12,4,1],[17,10,4,1],[24,12,5,1],[32,10,5,1],
          [40,12,4,1],[48,10,4,1],[55,12,5,1]
        ],
        oneways: [[10,12,4,1],[17,10,4,1],[24,12,5,1],[32,10,5,1],[40,12,4,1],[48,10,4,1],[55,12,5,1]],
        movers: [{x:12,y:13,w:3,dx:3,dy:0,period:2.5},{x:36,y:12,w:3,dx:0,dy:-3,period:2.0}],
        items: [
          ["coin",2,13,5],["coin",11,11,2],["coin",18,9,2],["coin",25,11,3],
          ["coin",33,9,4],["gem",35,9],["coin",41,11,2],["coin",49,9,3],
          ["coin",56,11,3],["coin",65,13,5]
        ],
        enemies: [["flyer",14,10,{range:2}],["hopper",22,13],["flyer",36,10,{range:2}],["walker",50,13]],
        checkpoints: [[62,13]]
      },
      // Slot-1-B: Moorstein-Pfad
      {
        width: 72,
        solids: [
          [0,14,72,6],[7,11,5,1],[16,9,5,1],[26,11,5,1],
          [36,8,5,1],[46,11,5,1],[56,9,5,1],[65,11,5,1]
        ],
        spikes: [[12,13,3],[22,13,2],[31,13,3],[42,13,2],[52,13,3]],
        items: [
          ["coin",2,13,4],["coin",8,10,4],["coin",17,8,4],["coin",27,10,4],
          ["gem",37,7],["coin",37,7,4],["heart",39,7],["coin",47,10,4],["coin",57,8,4],["coin",66,10,3]
        ],
        enemies: [["walker",14,13],["flyer",23,8,{range:3}],["hopper",32,13],["walker",48,13],["flyer",58,9,{range:3}]],
        checkpoints: [[62,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Moor-Inselkette
      {
        width: 76,
        solids: [
          [0,14,8,6],[68,14,8,6],
          [10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1],[58,10,6,1]
        ],
        oneways: [[10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1],[58,10,6,1]],
        movers: [{x:14,y:12,w:3,dx:4,dy:0,period:3.0},{x:43,y:12,w:3,dx:0,dy:-3,period:2.5}],
        items: [
          ["coin",1,13,5],["coin",11,9,4],["coin",20,7,4],["gem",22,7],
          ["coin",30,10,4],["coin",40,8,4],["heart",41,8],["coin",50,10,4],
          ["coin",59,9,4],["coin",69,13,5]
        ],
        enemies: [["hopper",12,9],["flyer",21,8,{range:3}],["walker",32,10],["flyer",43,7,{range:4}],["hopper",51,9]],
        checkpoints: [[64,13]]
      },
      // Slot-2-B: Stacheliger Sumpfrand
      {
        width: 76,
        solids: [
          [0,14,76,6],[5,12,5,1],[14,10,5,1],[24,12,5,1],[34,9,5,1],
          [44,12,5,1],[54,10,5,1],[64,12,8,1]
        ],
        cracked: [[34,9,5,1]],
        spikes: [[10,13,2],[19,13,3],[29,13,2],[40,13,3]],
        items: [
          ["coin",2,13,2],["coin",6,11,4],["coin",15,9,4],["coin",25,11,3],
          ["gem",35,8],["coin",35,8,4],["coin",45,11,4],["coin",55,9,4],["coin",65,11,5]
        ],
        enemies: [["hopper",12,13],["flyer",20,9,{range:3}],["walker",31,13],["hopper",46,13],["flyer",57,10,{range:4}]],
        checkpoints: [[64,13]]
      }
    ],
    // ============ SLOT 3 ============
    [
      // Slot-3-A: Tiefer Moor-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[14,10,5,1],[23,8,5,1],
          [33,10,5,1],[43,12,5,1],[52,10,6,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:37,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",6,11,3],["coin",15,9,4],["coin",24,7,4],
          ["gem",26,7],["coin",34,9,4],["coin",44,11,4],["coin",53,9,4]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",46,13],["flyer",56,10,{range:3}]]
      },
      // Slot-3-B: Moorgas-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [42,12,5,1],[52,10,6,1],[60,12,5,1]
        ],
        spikes: [[10,13,2],[19,13,2],[29,13,3]],
        items: [
          ["coin",2,13,2],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",27,7],["coin",34,9,4],["heart",36,9],["coin",43,11,4],
          ["coin",53,9,4],["coin",61,11,4]
        ],
        enemies: [["walker",9,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:4}]]
      }
    ]
  ]
});
