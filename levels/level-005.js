// level-005 – Trockenwiese. Heißer Staubpfad, mehr Hindernisse.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14.
MB.registerLevel({
  id: 'level-005', name: 'Trockenwiese', biome: 'grassland_dry', music: 'dry',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Staubiger Hügelpfad
      {
        width: 68,
        solids: [
          [0,14,68,6],[7,12,4,1],[15,10,5,1],[24,12,5,1],
          [33,9,5,1],[43,12,5,1],[52,10,5,1],[60,12,6,1]
        ],
        spikes: [[11,13,3],[20,13,2],[29,13,2],[39,13,3]],
        items: [
          ["coin",2,13,4],["coin",8,11,3],["coin",16,9,4],["coin",25,11,4],
          ["gem",35,8],["coin",34,8,4],["coin",44,11,3],["coin",53,9,4],
          ["coin",61,11,4]
        ],
        enemies: [["walker",13,13],["hopper",22,13],["flyer",36,9,{range:4}],["walker",55,13]],
        checkpoints: [[60,13]]
      },
      // Slot-1-B: Trockenwiesen-Sprung
      {
        width: 68,
        solids: [
          [0,14,8,6],[60,14,8,6],
          [10,12,4,1],[18,10,5,1],[26,12,4,1],[34,9,5,1],
          [42,12,4,1],[50,10,5,1]
        ],
        oneways: [[10,12,4,1],[18,10,5,1],[26,12,4,1],[34,9,5,1],[42,12,4,1],[50,10,5,1]],
        movers: [{x:12,y:13,w:3,dx:3,dy:0,period:2.5},{x:38,y:12,w:3,dx:0,dy:-3,period:2.0}],
        items: [
          ["coin",2,13,5],["coin",11,11,2],["coin",19,9,3],["coin",27,11,2],
          ["coin",35,8,4],["gem",37,8],["coin",43,11,2],["coin",51,9,3],["coin",61,13,5]
        ],
        enemies: [["flyer",14,10,{range:2}],["hopper",22,13],["walker",36,13],["flyer",52,10,{range:3}]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Schwebende Wüsteninseln
      {
        width: 72,
        solids: [
          [0,14,8,6],[64,14,8,6],
          [10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1]
        ],
        oneways: [[10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1]],
        movers: [{x:14,y:12,w:3,dx:4,dy:0,period:3.0},{x:35,y:12,w:3,dx:0,dy:-3,period:2.5}],
        items: [
          ["coin",1,13,5],["coin",11,9,4],["coin",20,7,4],["gem",22,7],
          ["coin",30,10,4],["coin",40,8,4],["heart",42,8],["coin",50,10,4],["coin",65,13,5]
        ],
        enemies: [["hopper",12,9],["flyer",21,8,{range:3}],["walker",32,10],["flyer",43,7,{range:4}]],
        checkpoints: [[60,13]]
      },
      // Slot-2-B: Stachelgauntlet
      {
        width: 72,
        solids: [
          [0,14,72,6],[8,12,4,1],[16,10,5,1],[26,8,5,1],
          [36,10,4,1],[45,12,5,1],[54,10,5,1],[63,12,5,1]
        ],
        spikes: [[13,13,2],[21,13,3],[31,13,2],[41,13,3],[49,13,3]],
        items: [
          ["coin",2,13,5],["coin",9,11,3],["coin",17,9,4],["coin",27,7,4],
          ["gem",28,7],["coin",37,9,3],["heart",39,9],["coin",46,11,4],
          ["coin",55,9,4],["coin",64,11,4]
        ],
        enemies: [["hopper",15,13],["flyer",23,8,{range:3}],["walker",32,13],["hopper",48,13],["flyer",57,9,{range:3}]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 3 ============
    [
      // Slot-3-A: Hitzeboden mit Beweglichen Felsen
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[14,10,5,1],[23,8,5,1],
          [33,10,5,1],[43,12,5,1],[52,10,6,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:38,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",6,11,3],["coin",15,9,4],["coin",24,7,4],
          ["gem",26,7],["coin",34,9,4],["coin",44,11,4],["coin",53,9,4]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",46,13],["flyer",56,10,{range:3}]]
      },
      // Slot-3-B: Trockener Sprint
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [42,12,5,1],[52,10,6,1],[60,12,5,1]
        ],
        spikes: [[10,13,2],[19,13,3],[29,13,2]],
        cracked: [[23,8,6,1]],
        items: [
          ["coin",2,13,2],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",26,7],["coin",34,9,4],["coin",43,11,4],["coin",53,9,4],["coin",61,11,4]
        ],
        enemies: [["walker",9,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",55,10,{range:4}]]
      }
    ]
  ]
});
