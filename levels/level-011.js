// level-011 – Hochplateau. Boden bei Reihe 14. Herzaufrüstung.
// Chunk-basiert: 3 Slots à 2 Varianten.
MB.registerLevel({
  id: 'level-011', name: 'Hochplateau', biome: 'grassland_dry', music: 'dry',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Plateau-Aufstieg (Bogen nach oben und zurück)
      {
        width: 70,
        solids: [
          [0,14,70,6],
          [5,12,5,1],[14,10,5,1],[23,8,5,1],[32,7,6,1],
          [42,9,5,1],[51,11,5,1],[61,13,7,1]
        ],
        movers: [{x:28,y:9,w:3,dx:3,dy:0,period:3.5}],
        spikes: [[10,13,2],[19,13,2]],
        items: [
          ["coin",2,13,3],["coin",6,11,4],["coin",15,9,4],["coin",24,7,4],
          ["gem",35,6],["heart",37,6],["coin",43,8,4],["coin",52,10,4],["coin",62,12,4]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:3}],["hopper",28,8],["walker",46,13]],
        checkpoints: [[62,13]]
      },
      // Slot-1-B: Plateaustufen (Reihen 11/9 abwechselnd, erreichbar vom Boden)
      {
        width: 70,
        solids: [
          [0,14,70,6],[5,11,5,1],[13,9,5,1],[22,11,5,1],[30,9,5,1],
          [38,11,5,1],[46,9,5,1],[55,11,5,1],[62,9,6,1]
        ],
        spikes: [[10,13,2],[18,13,2],[26,13,2],[34,13,2],[42,13,2],[50,13,2]],
        items: [
          ["coin",2,13,3],["coin",6,10,4],["coin",14,8,4],["coin",23,10,4],
          ["gem",31,8],["coin",31,8,4],["coin",39,10,4],["coin",47,8,4],["coin",56,10,4],["coin",63,8,4]
        ],
        enemies: [["hopper",12,13],["hopper",20,13],["flyer",28,8,{range:3}],["hopper",36,13],["hopper",44,13]],
        checkpoints: [[62,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Felsspalten-Sprünge (Bodensegmente mit Lücken, Einwege als Bonuspfad)
      {
        width: 72,
        solids: [
          [0,14,8,6],[12,14,8,6],[24,14,8,6],[36,14,8,6],[48,14,8,6],[60,14,10,6],
          [8,11,4,1],[20,11,4,1],[32,11,4,1],[44,11,4,1],[56,11,4,1]
        ],
        movers: [{x:10,y:12,w:3,dx:0,dy:-3,period:2.0},{x:38,y:11,w:3,dx:3,dy:0,period:3.0}],
        items: [
          ["coin",1,13,4],["coin",9,10,2],["coin",21,10,2],["coin",33,10,2],
          ["gem",35,10],["coin",45,10,2],["coin",57,10,2],["coin",61,13,5]
        ],
        enemies: [["hopper",14,13],["walker",26,13],["hopper",38,13],["walker",50,13]],
        checkpoints: [[60,13]]
      },
      // Slot-2-B: Kletter-Wanderung (Reihen 11→9→7 mit je 2-Tile-Abstand)
      {
        width: 72,
        solids: [
          [0,14,72,6],[5,11,4,1],[12,9,5,1],[21,7,5,1],[30,9,5,1],
          [39,11,5,1],[48,9,5,1],[57,7,6,1]
        ],
        movers: [{x:15,y:11,w:3,dx:0,dy:3,period:2.5},{x:44,y:11,w:3,dx:0,dy:3,period:2.5}],
        items: [
          ["coin",2,13,2],["coin",6,10,3],["coin",13,8,4],["coin",22,6,4],
          ["gem",24,6],["coin",31,8,4],["coin",40,10,4],["coin",49,8,4],["coin",58,6,4]
        ],
        enemies: [["walker",9,13],["hopper",18,13],["flyer",27,8,{range:4}],["walker",43,13],["hopper",53,13]],
        checkpoints: [[60,13]]
      }
    ],
    // ============ SLOT 3 (enthält heartup) ============
    [
      // Slot-3-A: Hochplateau-Finale (Reihen 11/9 abwechselnd, mit Herzaufrüstung)
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,11,5,1],[13,9,5,1],[21,11,5,1],[29,9,5,1],
          [37,11,5,1],[45,9,5,1],[54,11,6,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:42,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",6,10,4],["coin",14,8,4],["coin",22,10,4],
          ["gem",25,8],["coin",30,8,4],["heartup",38,10],["coin",46,8,4],["coin",55,10,4]
        ],
        enemies: [["walker",11,13],["hopper",20,13],["flyer",28,8,{range:4}],["walker",44,13],["hopper",56,13]]
      },
      // Slot-3-B: Felswüste (Bogen nach oben und zurück, mit Herzaufrüstung)
      {
        width: 68,
        solids: [
          [0,14,68,6],
          [4,12,5,1],[12,10,5,1],[21,8,5,1],[30,7,6,1],
          [40,9,5,1],[49,11,5,1],[58,13,8,1]
        ],
        spikes: [[9,13,2],[17,13,2]],
        items: [
          ["coin",2,13,3],["coin",5,11,4],["coin",13,9,4],["coin",22,7,4],
          ["gem",33,6],["heartup",35,6],["coin",41,8,4],["coin",50,10,4],["coin",59,12,4]
        ],
        enemies: [["walker",8,13],["flyer",16,8,{range:3}],["hopper",26,13],["walker",44,13]]
      }
    ]
  ]
});
