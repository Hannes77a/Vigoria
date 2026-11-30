// level-006 – Staubweg. Trockener Steppe-Pfad mit Schwebebrücken.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14.
MB.registerLevel({
  id: 'level-006', name: 'Staubweg', biome: 'grassland_dry', music: 'dry',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Steppe mit Plattformzügen
      {
        width: 70,
        solids: [
          [0,14,70,6],[6,11,4,1],[14,9,5,1],[24,11,4,1],
          [33,8,6,1],[43,11,5,1],[52,9,5,1],[61,11,6,1]
        ],
        movers: [{x:9,y:12,w:3,dx:5,dy:0,period:3.5},{x:38,y:10,w:3,dx:0,dy:3,period:3.0}],
        spikes: [[20,13,3],[29,13,2]],
        items: [
          ["coin",2,13,3],["coin",7,10,3],["coin",15,8,4],["coin",25,10,3],
          ["gem",34,7],["coin",34,7,5],["coin",44,10,4],["coin",53,8,4],["coin",62,10,4]
        ],
        enemies: [["walker",11,13],["hopper",22,13],["flyer",35,8,{range:4}],["walker",48,13],["flyer",60,9,{range:3}]],
        checkpoints: [[62,13]]
      },
      // Slot-1-B: Schwebende Steine
      {
        width: 70,
        solids: [
          [0,14,8,6],[62,14,8,6],
          [10,12,5,1],[18,10,5,1],[26,12,5,1],[34,9,5,1],
          [43,12,4,1],[51,10,5,1],[57,12,6,1]
        ],
        oneways: [[10,12,5,1],[18,10,5,1],[26,12,5,1],[34,9,5,1],[43,12,4,1],[51,10,5,1],[57,12,6,1]],
        items: [
          ["coin",1,13,5],["coin",11,11,3],["coin",19,9,3],["coin",27,11,3],
          ["gem",35,8],["coin",35,8,4],["coin",44,11,2],["coin",52,9,3],["coin",58,11,4],["coin",63,13,5]
        ],
        enemies: [["flyer",12,10,{range:2}],["hopper",20,13],["walker",28,13],["flyer",43,11,{range:3}],["hopper",53,13]],
        checkpoints: [[62,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Hitzewellen-Sprünge
      {
        width: 74,
        solids: [
          [0,14,74,6],[5,12,4,1],[12,10,5,1],[22,8,5,1],
          [32,11,5,1],[42,9,5,1],[52,12,5,1],[62,10,5,1]
        ],
        cracked: [[22,8,5,1]],
        spikes: [[17,13,2],[27,13,3],[37,13,2],[48,13,2]],
        items: [
          ["coin",2,13,2],["coin",6,11,3],["coin",13,9,4],["coin",23,7,4],
          ["gem",25,7],["coin",33,10,4],["heart",35,10],["coin",43,8,4],
          ["coin",53,11,4],["coin",63,9,4]
        ],
        enemies: [["hopper",8,13],["flyer",18,8,{range:3}],["walker",25,13],["hopper",39,13],["flyer",54,11,{range:3}]],
        checkpoints: [[64,13]]
      },
      // Slot-2-B: Windige Plateaus
      {
        width: 74,
        solids: [
          [0,14,74,6],[6,10,5,1],[15,8,6,1],[25,11,5,1],
          [35,9,6,1],[45,12,5,1],[54,10,5,1],[63,12,7,1]
        ],
        movers: [{x:20,y:11,w:3,dx:4,dy:0,period:3.0},{x:49,y:12,w:3,dx:0,dy:3,period:2.5}],
        items: [
          ["coin",2,13,3],["coin",7,9,4],["coin",16,7,5],["gem",18,7],
          ["coin",26,10,4],["coin",36,8,5],["heart",39,8],["coin",46,11,3],
          ["coin",55,9,4],["coin",64,11,5]
        ],
        enemies: [["walker",10,13],["flyer",22,8,{range:4}],["hopper",31,13],["walker",48,13],["flyer",57,9,{range:3}]],
        checkpoints: [[64,13]]
      }
    ],
    // ============ SLOT 3 ============
    [
      // Slot-3-A: Dusty Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,5,1],[14,10,5,1],[23,8,5,1],
          [33,10,5,1],[43,12,5,1],[52,10,5,1],[61,12,5,1]
        ],
        spikes: [[10,13,2],[18,13,2],[28,13,3]],
        items: [
          ["coin",2,13,2],["coin",6,11,4],["coin",15,9,4],["coin",24,7,4],
          ["gem",26,7],["coin",34,9,4],["heart",36,9],["coin",44,11,4],
          ["coin",53,9,4],["coin",62,11,4]
        ],
        enemies: [["walker",8,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:4}]]
      },
      // Slot-3-B: Staubsturm-Sprint
      {
        width: 68,
        solids: [
          [0,14,68,6],[7,11,4,1],[15,9,5,1],[24,11,5,1],
          [34,8,6,1],[44,11,5,1],[53,9,5,1],[62,11,5,1]
        ],
        movers: [{x:11,y:12,w:3,dx:0,dy:3,period:2.8},{x:39,y:10,w:3,dx:5,dy:0,period:3.5}],
        items: [
          ["coin",2,13,4],["coin",8,10,3],["coin",16,8,4],["coin",25,10,4],
          ["gem",35,7],["coin",35,7,5],["coin",45,10,4],["coin",54,8,4],["coin",63,10,4]
        ],
        enemies: [["walker",11,13],["hopper",20,13],["flyer",36,8,{range:4}],["walker",47,13],["hopper",56,13]]
      }
    ]
  ]
});
