// level-003 – Birkenpfad. Waldrand-Biom, keine Fähigkeiten.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 13.
MB.registerLevel({
  id: 'level-003', name: 'Birkenpfad', biome: 'grassland_wood', music: 'wood',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Waldweg mit beweglichen Plattformen
      {
        width: 72,
        solids: [
          [0,14,72,6],[8,11,5,1],[16,9,4,1],[24,11,5,1],
          [34,8,5,1],[44,11,4,1],[53,9,5,1],[62,11,6,1],
          // Himmels-Äste
          [18,5,5,1],[30,4,6,1],[44,5,5,1]
        ],
        oneways: [[8,11,5,1],[16,9,4,1],[34,8,5,1],[18,5,5,1],[30,4,6,1],[44,5,5,1]],
        movers: [
          {x:28,y:11,w:3,dx:6,dy:0,period:4.0},
          {x:48,y:9,w:3,dx:0,dy:3,period:3.2}
        ],
        spikes: [[20,13,2],[38,13,3]],
        items: [
          ["coin",2,13,5],["coin",9,10,4],["coin",17,8,3],["coin",25,10,3],
          ["coin",19,4,4],["gem",31,3],["coin",35,7,4],["coin",45,10,3],
          ["coin",54,8,4],["coin",63,10,4],["heart",32,3]
        ],
        enemies: [["walker",12,13],["hopper",22,13],["flyer",40,8,{range:4}],["walker",57,13]],
        checkpoints: [[65,13]]
      },
      // Slot-1-B: Birken-Lichtung
      {
        width: 72,
        solids: [
          [0,14,72,6],[6,12,4,1],[14,10,5,1],[22,12,4,1],[30,9,5,1],
          [40,12,4,1],[48,10,5,1],[57,12,5,1],[64,11,5,1]
        ],
        cracked: [[30,9,5,1]],
        items: [
          ["coin",2,13,3],["coin",7,11,3],["coin",15,9,4],["coin",23,11,3],
          ["gem",32,8],["coin",31,8,4],["coin",41,11,3],["coin",49,9,4],
          ["coin",58,11,4],["coin",65,10,3]
        ],
        enemies: [["walker",10,13],["flyer",18,9,{range:3}],["hopper",26,13],["walker",44,13],["flyer",60,11,{range:3}]],
        checkpoints: [[65,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Fluss-Überquerung
      {
        width: 76,
        solids: [
          [0,14,12,6],[16,14,10,6],[30,14,10,6],[44,14,10,6],[58,14,10,6],[72,14,4,6],
          [11,12,6,1],[25,11,5,1],[39,12,6,1],[53,10,6,1],[67,12,6,1]
        ],
        oneways: [[11,12,6,1],[25,11,5,1],[39,12,6,1],[53,10,6,1],[67,12,6,1]],
        movers: [{x:14,y:13,w:3,dx:0,dy:0,period:3.5},{x:42,y:12,w:3,dx:3,dy:0,period:3.0}],
        items: [
          ["coin",2,13,6],["coin",12,11,4],["coin",26,10,4],["gem",28,10],
          ["coin",40,11,4],["heart",42,11],["coin",54,9,4],["coin",68,11,4],["coin",73,13,2]
        ],
        enemies: [["hopper",18,13],["flyer",32,10,{range:3}],["hopper",46,13],["walker",62,13]],
        checkpoints: [[68,13]]
      },
      // Slot-2-B: Waldlichtung mit Stacheln (Reihen 11/9 abwechselnd, alle Sprünge erreichbar)
      {
        width: 76,
        solids: [
          [0,14,76,6],[7,11,5,1],[15,9,5,1],[23,11,5,1],[31,9,5,1],
          [40,11,5,1],[49,9,5,1],[58,11,8,1]
        ],
        spikes: [[13,13,2],[21,13,2],[35,13,2],[46,13,2]],
        items: [
          ["coin",2,13,4],["coin",8,10,4],["coin",16,8,4],["coin",24,10,4],
          ["gem",33,8],["coin",32,8,4],["heart",35,8],["coin",42,10,4],
          ["coin",50,8,4],["coin",61,10,4]
        ],
        enemies: [["flyer",10,9,{range:3}],["walker",18,13],["flyer",28,7,{range:4}],["hopper",45,13],["flyer",55,8,{range:3}]],
        checkpoints: [[68,13]]
      }
    ],
    // ============ SLOT 3 ============
    [
      // Slot-3-A: Dichter Wald
      {
        width: 72,
        solids: [
          [0,14,72,6],[6,12,4,1],[13,10,5,1],[22,8,5,1],[31,10,4,1],
          [38,12,4,1],[45,9,5,1],[54,11,5,1],[62,12,6,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:35,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",7,11,3],["coin",14,9,4],["coin",23,7,4],
          ["gem",25,7],["coin",32,9,3],["coin",39,11,3],["coin",46,8,4],
          ["coin",55,10,4],["coin",63,11,4]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",43,13],["flyer",57,11,{range:3}]]
      },
      // Slot-3-B: Waldrand-Finale
      {
        width: 72,
        solids: [
          [0,14,72,6],[5,12,5,1],[13,10,5,1],[22,8,6,1],[33,10,5,1],
          [42,12,5,1],[50,10,6,1],[60,12,6,1]
        ],
        spikes: [[10,13,2],[19,13,2],[29,13,3]],
        items: [
          ["coin",2,13,2],["coin",6,11,4],["coin",14,9,4],["coin",23,7,5],
          ["gem",26,7],["coin",34,9,4],["heart",36,9],["coin",43,11,4],
          ["coin",51,9,4],["coin",61,11,4]
        ],
        enemies: [["walker",8,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:4}]]
      }
    ]
  ]
});
