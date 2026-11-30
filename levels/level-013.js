// level-013 – Felsenkammer. Geheimweg: brüchige Wände erfordern Rammstoß.
// Chunk-basiert: 3 Slots à 2 Varianten. Boden bei Reihe 14. Herzaufrüstung.
MB.registerLevel({
  id: 'level-013', name: 'Felsenkammer', biome: 'grassland_marsh', music: 'marsh',
  height: 20, start: { x: 2, y: 11 },
  goal: { x: 0, y: 13 },
  chunks: [
    // ============ SLOT 1 ============
    [
      // Slot-1-A: Felsengänge mit brüchigen Wänden
      {
        width: 72,
        solids: [
          [0,14,72,6],[7,11,5,1],[15,9,5,1],[24,11,5,1],
          [34,8,5,1],[44,11,5,1],[53,9,5,1],[62,11,6,1]
        ],
        cracked: [[24,11,5,1],[53,9,5,1]],
        movers: [{x:10,y:12,w:3,dx:5,dy:0,period:3.5},{x:38,y:10,w:3,dx:0,dy:3,period:3.0}],
        spikes: [[20,13,2],[29,13,2]],
        items: [
          ["coin",2,13,3],["coin",8,10,4],["coin",16,8,4],["coin",25,10,4],
          ["gem",35,7],["coin",35,7,4],["coin",45,10,4],["coin",54,8,4],["coin",63,10,4]
        ],
        enemies: [["walker",12,13],["hopper",22,13],["flyer",36,8,{range:4}],["walker",48,13],["flyer",57,9,{range:3}]],
        checkpoints: [[64,13]]
      },
      // Slot-1-B: Höhleneingang mit Trümmern
      {
        width: 72,
        solids: [
          [0,14,8,6],[64,14,8,6],
          [10,12,4,1],[18,10,4,1],[26,12,4,1],[34,9,5,1],
          [42,12,4,1],[50,10,5,1],[57,12,5,1]
        ],
        cracked: [[26,12,4,1],[50,10,5,1]],
        oneways: [[10,12,4,1],[18,10,4,1],[34,9,5,1],[42,12,4,1],[57,12,5,1]],
        items: [
          ["coin",2,13,5],["coin",11,11,2],["coin",19,9,2],["coin",27,11,2],
          ["coin",35,8,4],["gem",37,8],["coin",43,11,2],["coin",51,9,3],
          ["coin",58,11,3],["coin",65,13,5]
        ],
        enemies: [["flyer",13,10,{range:2}],["hopper",22,13],["flyer",35,10,{range:2}],["walker",52,13]],
        checkpoints: [[64,13]]
      }
    ],
    // ============ SLOT 2 ============
    [
      // Slot-2-A: Felskammer mit Stacheln
      {
        width: 74,
        solids: [
          [0,14,74,6],[5,12,5,1],[14,10,5,1],[23,12,5,1],[32,9,5,1],
          [42,12,5,1],[51,10,5,1],[61,12,7,1]
        ],
        cracked: [[14,10,5,1],[42,12,5,1]],
        spikes: [[10,13,2],[19,13,2],[28,13,3],[38,13,2]],
        items: [
          ["coin",2,13,2],["coin",6,11,4],["coin",15,9,4],["coin",24,11,3],
          ["gem",33,8],["coin",33,8,4],["coin",43,11,4],["coin",52,9,4],["coin",62,11,5]
        ],
        enemies: [["hopper",12,13],["flyer",20,9,{range:3}],["walker",30,13],["hopper",44,13],["flyer",54,10,{range:4}]],
        checkpoints: [[62,13]]
      },
      // Slot-2-B: Brüchige Brücken
      {
        width: 74,
        solids: [
          [0,14,8,6],[10,11,5,1],[19,9,5,1],[28,11,5,1],[37,8,5,1],
          [46,11,5,1],[56,9,5,1],[65,11,7,1],[68,14,6,6]
        ],
        cracked: [[10,11,5,1],[28,11,5,1],[56,9,5,1]],
        movers: [{x:14,y:12,w:3,dx:3,dy:0,period:2.5},{x:41,y:10,w:3,dx:0,dy:-3,period:2.0}],
        items: [
          ["coin",2,13,5],["coin",11,10,3],["coin",20,8,3],["coin",29,10,4],
          ["gem",38,7],["coin",38,7,4],["coin",47,10,3],["coin",57,8,4],["coin",66,10,4],["coin",69,13,5]
        ],
        enemies: [["walker",13,13],["hopper",22,13],["flyer",35,8,{range:3}],["walker",50,13],["hopper",60,13]],
        checkpoints: [[62,13]]
      }
    ],
    // ============ SLOT 3 (enthält heartup) ============
    [
      // Slot-3-A: Felsenkammer-Finale mit Herzaufrüstung
      {
        width: 68,
        solids: [
          [0,14,68,6],[5,12,4,1],[13,10,5,1],[22,8,5,1],
          [32,10,5,1],[42,12,5,1],[51,10,6,1],[60,12,5,1]
        ],
        cracked: [[22,8,5,1],[51,10,6,1]],
        movers: [{x:17,y:11,w:3,dx:0,dy:3,period:3.0},{x:36,y:10,w:3,dx:5,dy:0,period:4.0}],
        items: [
          ["coin",2,13,3],["coin",6,11,4],["coin",14,9,4],["coin",23,7,4],
          ["gem",25,7],["coin",33,9,4],["heartup",43,11],["coin",52,9,4],["coin",61,11,3]
        ],
        enemies: [["walker",9,13],["flyer",18,8,{range:4}],["hopper",28,13],["walker",46,13]]
      },
      // Slot-3-B: Grottenspalt-Finale
      {
        width: 68,
        solids: [
          [0,14,68,6],[6,12,5,1],[14,10,5,1],[23,8,6,1],[33,10,5,1],
          [43,12,5,1],[51,10,6,1],[61,12,5,1]
        ],
        cracked: [[23,8,6,1],[43,12,5,1]],
        spikes: [[10,13,2],[19,13,3],[29,13,2]],
        items: [
          ["coin",2,13,2],["coin",7,11,4],["coin",15,9,4],["coin",24,7,5],
          ["gem",27,7],["coin",34,9,4],["heartup",44,11],["coin",52,9,4],["coin",62,11,4]
        ],
        enemies: [["walker",9,13],["flyer",16,8,{range:3}],["hopper",25,13],["walker",39,13],["flyer",54,10,{range:3}]]
      }
    ]
  ]
});
