import Phaser from 'phaser';

// Simple screen that loads a row from Supabase to confirm setup works.
export class MapScene extends Phaser.Scene {

  constructor() {
    super('MapScene');
  }

  create(): void {
    this.add
      .tileSprite(0,0,this.scale.width*4,this.scale.height*4,'water')
      .setOrigin(0)
      .setScale(1/4)
      // Create cursor keys object
        
      var boat = this.add.sprite(100,150,'boat').play('boatleft').setScale(2.5);
     const island1 = this.add.sprite(250,400,'island').setScale(3).play('island_play').setInteractive();
     


     island1.on('pointerout',() => {
      console.log('pointerout');
      island1.play('island_play');
      island1.setScale(2)
    });
    island1.on('pointerover', () => {
      console.log('pointerover');
      island1.play('island_pause');
      island1.setScale(2.2)
    })

    island1.on('pointerdown',()=>{
      this.scene.start('DemoScene');
    })

    

  }

  
  }
