// level-008 – Schilfufer. Sumpfrand mit schwankenden Plattformen.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14.
MB.registerLevel({
  id: 'level-008', name: 'Schilfufer', biome: 'grassland_marsh', music: 'marsh',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Schilf-Steg über Moor
      {
        width: 70,
        solids: [
          [0,14,8,6],[62,14,8,6],
          [10,12,4,1],[17,10,4,1],[24,12,4,1],[31,10,5,1],
          [38,12,4,1],[46,10,4,1],[53,12,5,1]
        ],
        oneways: [[10,12,4,1],[17,10,4,1],[24,12,4,1],[31,10,5,1],[38,12,4,1],[46,10,4,1],[53,12,5,1]],
        movers: [{x:12,y:13,w:3,dx:3,dy:0,period:2.5},{x:34,y:12,w:3,dx:0,dy:-3,period:2.0}],
        spikes: [[20,13,2],[28,13,2]],
        items: [
          ["coin",2,13,5],["coin",11,11,2],["coin",18,9,2],["coin",25,11,2],
          ["coin",32,9,3],["gem",34,9],["coin",39,11,2],["coin",47,9,3],
          ["coin",54,11,3],["coin",63,13,5]
        ],
        enemies: [["flyer",14,10,{range:2}],["hopper",22,13],["flyer",35,10,{range:2}],["walker",49,13]],
        checkpoints: [[60,13]]
      },
      // Slot-1-B: Moorwiese mit Stacheln
      {
        width: 70,
        solids: [
          [0,14,70,6],[7,11,4,1],[15,9,5,1],[25,11,5,1],
          [35,8,5,1],[45,11,5,1],[55,9,5,1]
        ],
        spikes: [[11,13,3],[21,13,2],[30,13,3],[41,13,2],[51,13,3]],
        items: [
          ["coin",2,13,4],["coin",8,10,4],["coin",16,8,4],["coin",26,10,4],
          ["gem",36,7],["coin",36,7,4],["heart",38,7],["coin",46,10,4],["coin",56,8,4]
        ],
        enemies: [["walker",13,13],["flyer",22,8,{range:3}],["hopper",31,13],["walker",47,13],["flyer",57,9,{range:3}]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Schwebende Sumpfinseln
      {
        width: 74,
        solids: [
          [0,14,8,6],[66,14,8,6],
          [10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1],[57,10,6,1]
        ],
        oneways: [[10,10,6,1],[19,8,6,1],[29,11,6,1],[39,9,6,1],[49,11,6,1],[57,10,6,1]],
        movers: [{x:15,y:12,w:3,dx:4,dy:0,period:3.0},{x:44,y:12,w:3,dx:0,dy:-3,period:2.5}],
        items: [
          ["coin",1,13,5],["coin",11,9,4],["coin",20,7,4],["gem",22,7],
          ["coin",30,10,4],["coin",40,8,4],["heart",41,8],["coin",50,10,4],["coin",58,9,4],["coin",67,13,5]
        ],
        enemies: [["hopper",12,9],["flyer",21,8,{range:3}],["walker",32,10],["flyer",43,7,{range:4}],["hopper",51,9]],
        checkpoints: [[62,13]]
      },
      // Slot-2-B: Schilf-Labyrinth
      {
        width: 74,
        solids: [
          [0,14,74,6],[6,12,5,1],[14,10,5,1],[23,12,5,1],[32,9,5,1],
          [42,12,5,1],[51,10,5,1],[60,12,6,1]
        ],
        movers: [{x:9,y:13,w:3,dx:5,dy:0,period:4.0},{x:36,y:11,w:3,dx:0,dy:3,period:3.0}],
        spikes: [[18,13,2],[28,13,3],[38,13,2]],
        items: [
          ["coin",2,13,3],["coin",7,11,3],["coin",15,9,4],["coin",24,11,3],
          ["gem",33,8],["coin",33,8,4],["coin",43,11,3],["coin",52,9,4],["coin",61,11,5]
        ],
        enemies: [["hopper",11,13],["flyer",20,9,{range:3}],["walker",30,13],["hopper",44,13],["flyer",54,10,{range:3}]],
        checkpoints: [[62,13]]
      }
    ],
    // ============ SLOT 3 ============
    [
      // Slot-3-A: Moorrand-Sprint
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[14,10,5,1],[23,8,5,1],
          [33,10,5,1],[43,12,5,1],[52,10,6,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:38,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",6,11,3],["coin",15,9,4],["coin",24,7,4],
          ["gem",25,7],["coin",34,9,4],["coin",44,11,4],["coin",53,9,4]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",46,13],["flyer",56,10,{range:3}]]
      },
      // Slot-3-B: Sumpfgas-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [42,12,5,1],[52,10,6,1],[60,12,5,1]
        ],
        cracked: [[23,8,6,1]],
        spikes: [[10,13,2],[18,13,2],[29,13,3]],
        items: [
          ["coin",2,13,2],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",26,7],["coin",34,9,4],["heart",36,9],["coin",43,11,4],
          ["coin",53,9,4],["coin",61,11,4]
        ],
        enemies: [["walker",9,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:4}]]
      }
    ]
  ]
});
