#!/usr/bin/env node
// Textansicht eines Levels: node tools/map_level.js level-004 80 110   (Spalten von..bis)
const fs=require('fs'),path=require('path'),vm=require('vm');const ROOT=path.join(__dirname,'..');
const ctx={window:{},console,Math,Date,Uint8Array,Int16Array,Object,Array,JSON,Promise};ctx.window=ctx;vm.createContext(ctx);
const load=f=>vm.runInContext(fs.readFileSync(path.join(ROOT,f),'utf8'),ctx,{filename:f});
['core/namespace.js','config/game-settings.js'].forEach(load);
vm.runInContext('VG.Save={data:{upgrades:{maxHp:0},creatures:[],world:{levels:{},revealed:[],levelSeeds:{}}},save:function(){}};',ctx);
['core/collision.js','core/physics.js','core/player.js','data/items.js','data/enemies.js','core/enemy.js','core/mechanics.js','core/level-manager.js'].forEach(load);
const id=process.argv[2];load('levels/'+id+'.js');const VG=ctx.VG,lv=VG.LevelManager.build(id);
const a=+process.argv[3]||0,b=+process.argv[4]||Math.min(lv.width,a+80),w=lv.width;
const ch={0:' ',1:'#',2:'=',3:'%',4:'S',6:'#',7:'h',8:'V',9:'H',10:'i',11:'<',12:'>',13:'c',14:'G'};
for(let y=0;y<lv.height;y++){let s='';for(let x=a;x<b;x++){let c=ch[lv.grid[y*w+x]];
 lv.spikes.forEach(k=>{if(k.ty===y&&x>=k.tx&&x<k.tx+k.n)c='^'});
 lv.vents.forEach(k=>{if(y<k.ty&&y>=k.ty-k.h&&x===k.tx)c='f'});lv.plates.forEach(k=>{if(k.ty===y&&k.tx===x)c='_'});lv.pipes.forEach(k=>{if((x>=k.x&&x<k.x+2&&y===k.y)||(x>=k.x2&&x<k.x2+2&&y===k.y2))c='P'});lv.winds.forEach(k=>{if(c===' '&&x*32>=k.x&&x*32<k.x+k.w&&y*32>=k.y&&y*32<k.y+k.h)c='~'});
 lv.items.forEach(i=>{if(Math.floor(i.y/32)===y&&Math.floor(i.x/32)===x&&i.type!=='coin')c='*'});
 s+=c}console.log(String(y).padStart(2),s)}
console.log('   '+Array.from({length:b-a},(_,i)=>(a+i)%10===0?String((a+i)/10%10):' ').join(''));
