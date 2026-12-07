import Phaser from 'phaser';

// Starts the demo scene right away.
export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }
  preload():void{
    
   this.load.image('water', 'assets/Sprites/water.jpg');
   this.load.spritesheet('island','assets/Sprites/Island1Sprite.png', {
     frameWidth: 100,
     frameHeight: 150,
   });
   this.load.spritesheet('boat','assets/Sprites/boat-animation.png', { 
    frameWidth: 100,
    frameHeight: 150,
   });
   
  }
  create(): void {
    
    this.scene.start('MapScene');
    
    this.anims.create({
      key: 'island_play',
      frames: this.anims.generateFrameNumbers('island', {frames: [1,2]}),
      frameRate: 1,
      repeat: -1,
    });
    this.anims.create({
      key: 'island_pause',
      frames: this.anims.generateFrameNumbers('island', {frames: [0]}),
      frameRate: 1,
      repeat: -1,
    });
    
  this.anims.create({
    key: 'boatleft',
    frames: this.anims.generateFrameNumbers('boat',{frames:[1,0]}),
    frameRate: 1,
    repeat: -1,
  });

  this.anims.create({
    key: 'boatback',
    frames: this.anims.generateFrameNumbers('boat',{frames:[3,2]}),
    frameRate: 1,
    repeat: -1,
  });

  this.anims.create({
    key: 'boatright',
    frames: this.anims.generateFrameNumbers('boat',{frames:[5,4]}),
    frameRate: 1,
    repeat: -1,
  });

  this.anims.create({
    key: 'boatfront',
    frames: this.anims.generateFrameNumbers('boat',{frames:[7,6]}),
    frameRate: 1,
    repeat: -1,
  });
  }
}
