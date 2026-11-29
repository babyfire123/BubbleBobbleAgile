import { PHYSICS } from "../core/constants.js";
import { Hero } from '../entities/Hero.js';

/**
 * Tiles (GIDs de Map1.json) que tienen colisión:
 *   1          -> bloque rosa de pared/plataforma (tileset "Miscellaneous - Level Tiles")
 *   3864, 3865 -> números "0" y "1" del techo (tileset "Stages - Stage 01")
 * El resto (3953 y 4021) es fondo negro: sin colisión.
 */
const STAGE1_COLLISION_TILES = [1, 3864, 3865];

export class Stage1 extends Phaser.Scene
{
    constructor()
    {
        super({key:'Stage1'});
    }

    preload()
    { //Carga assets en memoria
        this.load.setPath('assets/Maps');
        this.load.image('bb_misc_tiles','NES - Bubble Bobble - Miscellaneous - Level Tiles.png');
        this.load.image('bb_stage01_tiles','NES - Bubble Bobble - Stages - Stage 01.png');
        this.load.tilemapTiledJSON('map1','Map1.json');

        this.load.setPath('assets/sprites/spritesheets');
        this.load.spritesheet('hero','hero.png',
        {frameWidth:32,frameHeight:32});
    }

    create()
    { //Pinta assets en pantalla
        this.cameras.main.setBackgroundColor('#000');

        //Paso 1: Cargo el JSON
        // IMPORTANTE: Phaser no lee tilesets externos (.tsx). En Tiled hay que exportar con
        // los tilesets embebidos (Embed Tileset), si no el mapa sale vacío.
        this.map = this.make.tilemap({key:'map1'});

        //Paso 2: Cargo los tilesets
        // 1er argumento = nombre del tileset en Tiled, 2º = key del this.load.image(...)
        const ts_misc = this.map.addTilesetImage('NES - Bubble Bobble - Miscellaneous - Level Tiles','bb_misc_tiles');
        const ts_stage = this.map.addTilesetImage('NES - Bubble Bobble - Stages - Stage 01','bb_stage01_tiles');

        //Paso 3: Pinto la capa (usa tiles de los dos tilesets)
        // La llamamos this.walls para que Hero y BaseEnemy creen su collider automáticamente
        this.walls = this.map.createLayer('Tile Layer 1',[ts_misc, ts_stage]);

        //Paso 4: Defino con qué se colisiona: paredes + números. El fondo no colisiona.
        this.walls.setCollision(STAGE1_COLLISION_TILES);

        //El mundo físico mide lo mismo que el mapa (32x25 tiles de 8px = 256x200)
        this.physics.world.setBounds(0,0,this.map.widthInPixels,this.map.heightInPixels);

        if(PHYSICS.DEBUG)
        {
            this.drawCollisionDebug();
        }

        this.loadAnimations();

        //Hero de prueba para comprobar las colisiones.
        //Escala 0.5 -> 16x16 (2x2 tiles), como Bub en el Bubble Bobble original.
        //Aparece abajo a la izquierda, de pie sobre el suelo (fila 24 -> y = 24*8 = 192)
        this.hero = new Hero(this,40,192,'hero').setOrigin(0.5,1).setScale(0.5);

        //Cámara: el nivel cabe en una sola pantalla, así que no seguimos al hero.
        //Usamos el mayor zoom ENTERO que quepa (pixel art nítido) y centramos el mapa.
        const cam = this.cameras.main;
        const zoom = Math.max(1, Math.floor(Math.min(
            cam.width / this.map.widthInPixels,
            cam.height / this.map.heightInPixels)));
        cam.setZoom(zoom).centerOn(this.map.widthInPixels/2, this.map.heightInPixels/2);
    }

    drawCollisionDebug()
    { //Dibuja en verde los bordes de los tiles que colisionan (solo con PHYSICS.DEBUG = true)
        const debugGraphics = this.add.graphics().setDepth(10);
        this.walls.renderDebug(debugGraphics,
        {
            tileColor: null,            //tiles sin colisión: no se pintan
            collidingTileColor: null,   //tiles con colisión: sin relleno, para ver el arte
            faceColor: new Phaser.Display.Color(0,255,0,255) //caras que colisionan
        });
    }

    loadAnimations()
    { //Las animaciones son globales: solo las creamos si no existen ya (p.ej. desde Level1)
        if(!this.anims.exists('run_hero'))
        {
            this.anims.create(
            {
                key: 'run_hero',
                frames:this.anims.generateFrameNumbers('hero',
                {start:2, end: 5}),
                frameRate: 10,
                repeat: -1
            });
        }
    }
}
