// level-011 – Hochplateau. Geheimweg: Felswände erfordern Doppelsprung.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14. Herzaufrüstung.
MB.registerLevel({
  id: 'level-011', name: 'Hochplateau', biome: 'grassland_dry', music: 'dry',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Plateau mit Felssäulen
      {
        width: 70,
        solids: [
          [0,14,70,6],
          [4,5,3,9],[12,14,8,6],[20,5,3,9],[28,14,8,6],[36,5,3,9],
          [44,14,8,6],[52,5,3,9],[60,14,8,6]
        ],
        items: [
          ["coin",4,4,3],["coin",14,10,4],["coin",20,4,3],["coin",30,10,3],
          ["gem",36,4],["coin",36,4,3],["coin",46,10,3],["coin",52,4,3],["coin",62,10,3]
        ],
        enemies: [["walker",14,13],["walker",30,13],["walker",46,13]]
      },
      // Slot-1-B: Plateau mit Stufenfelsen
      {
        width: 70,
        solids: [
          [0,14,70,6],[6,10,5,1],[14,8,5,1],[22,10,5,1],[30,8,5,1],
          [38,10,5,1],[46,8,5,1],[54,10,5,1],[62,8,6,1]
        ],
        spikes: [[11,13,2],[19,13,2],[27,13,2],[34,13,3],[42,13,2],[50,13,2],[58,13,2]],
        items: [
          ["coin",2,13,3],["coin",7,9,4],["coin",15,7,4],["coin",23,9,4],
          ["gem",31,7],["coin",31,7,4],["coin",39,9,4],["coin",47,7,4],["coin",55,9,4],["coin",63,7,4]
        ],
        enemies: [["hopper",13,13],["hopper",21,13],["hopper",35,13],["hopper",43,13],["hopper",56,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Felsspalten-Sprünge
      {
        width: 72,
        solids: [
          [0,14,8,6],[12,14,8,6],[24,14,8,6],[36,14,8,6],[48,14,8,6],[60,14,10,6],
          [8,11,4,1],[20,9,4,1],[32,11,4,1],[44,9,4,1],[56,11,4,1]
        ],
        movers: [{x:10,y:12,w:3,dx:0,dy:-3,period:2.0},{x:38,y:11,w:3,dx:3,dy:0,period:3.0}],
        items: [
          ["coin",1,13,4],["coin",9,10,2],["coin",21,8,2],["coin",33,10,2],
          ["gem",35,10],["coin",45,8,2],["coin",57,10,2],["coin",61,13,5]
        ],
        enemies: [["hopper",14,13],["walker",26,13],["hopper",38,13],["walker",50,13]],
        checkpoints: [[60,13]]
      },
      // Slot-2-B: Kletter-Wanderung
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
      // Slot-3-A: Hochplateau-Finale mit Herzaufrüstung
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,10,5,1],[14,8,5,1],[22,10,5,1],[30,8,5,1],
          [38,10,5,1],[46,8,5,1],[54,10,6,1]
        ],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:42,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",7,9,4],["coin",15,7,4],["coin",23,9,4],
          ["gem",25,7],["coin",31,7,4],["heartup",39,9],["coin",47,7,4],["coin",55,9,4]
        ],
        enemies: [["walker",11,13],["hopper",20,13],["flyer",28,8,{range:4}],["walker",44,13],["hopper",56,13]]
      },
      // Slot-3-B: Felswüste mit Herzaufrüstung
      {
        width: 68,
        solids: [
          [0,14,68,6],[4,5,3,9],[12,14,8,6],[20,5,3,9],[28,14,8,6],
          [36,5,3,9],[44,14,8,6],[52,5,3,9],[60,14,8,6]
        ],
        items: [
          ["coin",4,4,3],["coin",14,10,4],["coin",20,4,3],["coin",30,10,3],
          ["gem",36,4],["coin",36,4,3],["heartup",46,10],["coin",52,4,3],["coin",62,10,3]
        ],
        enemies: [["walker",14,13],["walker",30,13],["hopper",48,13]]
      }
    ]
  ]
});
