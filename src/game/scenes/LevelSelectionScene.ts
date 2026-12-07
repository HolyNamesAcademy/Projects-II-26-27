import Phaser from 'phaser';

export class LevelSelectionScene extends Phaser.Scene {
  oneText!: Phaser.GameObjects.Text
  twoText!: Phaser.GameObjects.Text
  threeText!: Phaser.GameObjects.Text
  playOne!: Phaser.GameObjects.Text
  playTwo!: Phaser.GameObjects.Text
  playThree!: Phaser.GameObjects.Text
  unlockTwo!: Phaser.GameObjects.Text
  unlockThree!: Phaser.GameObjects.Text

  playText!: [number, number, string, Phaser.Types.GameObjects.Text.TextStyle]
  unlockText!: [number, number, string, Phaser.Types.GameObjects.Text.TextStyle]

  //this part can be used when/if this is connected to the map
  gameScenes = ['MazeScene', ]; //list of scenes that should be called
  levelData = [ [10, 20, 30], ]; //list of data to pass to the scene constructor to specify level
  index!: number; // the index of gameScenes and levelData to use, determined in init method

  level!: number //the level to start at (0,1,2,3)
  

  constructor() {
    super('LevelSelectionScene');
  }


  init (data) {
    for (let i = 0; i < this.gameScenes.length; i++) {
      if (this.gameScenes[i] = data.sceneName) {
        this.index = i;
      }
    }

    //also want a data for current level (0, 1, 2, 3) (0 is no games played, 3 is all completed)
    this.level = data.level;
  }


  preload(): void {
    this.playText = [ this.scale.width / 7,  this.scale.height / 2,
      'Play',
      { fontFamily: 'Segoe UI, sans-serif',
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#0e8c32',
        padding: { x: 15, y: 8 } }  ];

    this.unlockText = [ this.scale.width / 7, this.scale.height / 2,
      'Complete lower\nlevels to unlock',
      { fontFamily: 'Segoe UI, sans-serif',
        fontSize: '20px',
        color: '#aaaaaa' }  ];
  }


  create(): void {
    //1200 * 720

    this.oneText = this.add.text( this.scale.width / 7, this.scale.height / 3, 
      'Level 1',
      { fontFamily: 'Segoe UI, sans-serif',
        fontSize: '36px',
        color: '#0b1220',
        backgroundColor: '#3d8bfd',
        padding: { x: 22, y: 12 }},
    );
    this.oneText.setOrigin(0,0);

    this.twoText = this.add.text( (3 * this.scale.width / 7), this.scale.height / 3, 
      'Level 2',
      { fontFamily: 'Segoe UI, sans-serif',
        fontSize: '36px',
        color: '#0b1220',
        backgroundColor: '#3d8bfd',
        padding: { x: 22, y: 12 }},
    );

    this.threeText = this.add.text( (5 * this.scale.width) / 7, this.scale.height / 3, 
      'Level 3',
      { fontFamily: 'Segoe UI, sans-serif',
        fontSize: '36px',
        color: '#0b1220',
        backgroundColor: '#3d8bfd',
        padding: { x: 22, y: 12 }},
    );

    console.log(this.level);
    if (this.level == 0) { this.startLevelOne() }
    else if (this.level == 1) { this.startLevelTwo() }
    else if (this.level == 2) { this.startLevelThree() }
    else if (this.level == 3) { this.allLevelsStarted() }

  }

  private async startLevelOne() {

    this.twoText.setBackgroundColor('#aaaaaa');
    this.unlockTwo = this.add.text(this.unlockText[0] * 3, this.unlockText[1], this.unlockText[2], this.unlockText[3]);
    this.threeText.setBackgroundColor('#aaaaaa');
    this.unlockThree = this.add.text(this.unlockText[0] * 5, this.unlockText[1], this.unlockText[2], this.unlockText[3]);

    this.playOne = this.add.text(this.playText[0], this.playText[1], this.playText[2], this.playText[3]);
    this.playOne.setInteractive();

    this.playOne.on('pointerover', () => this.playOne.setStyle({ color: '#000000', backgroundColor: '#ffffff'}) );
    this.playOne.on('pointerout', () => this.playOne.setStyle({ color: '#ffffff', backgroundColor: '#0e8c32' }) );


    //clicking the button starts the scene with 10 rows in the maze
    this.playOne.on('pointerdown', () => this.scene.start('MazeScene', {toScene: 10, level: 0} ));
            //replace with this.scene.start(gameScenes[index], {toScene: levelData[index][0]})

  }

  private async startLevelTwo() {
    
    this.startLevelOne()
    this.playOne.setText('Replay');

    this.twoText.setBackgroundColor('#3d8bfd');
    this.unlockTwo.destroy();

    this.playTwo = this.add.text(this.playText[0] * 3, this.playText[1], this.playText[2], this.playText[3]);
    this.playTwo.setInteractive();

    this.playTwo.on('pointerover', () => this.playTwo.setStyle({ color: '#000000', backgroundColor: '#ffffff'}) );
    this.playTwo.on('pointerout', () => this.playTwo.setStyle({ color: '#ffffff', backgroundColor: '#0e8c32' }) );


    //clicking the button starts the scene with 15 rows in the maze
    this.playTwo.on('pointerdown', () => this.scene.start('MazeScene', {toScene: 15, level: 1} ));
            //replace with this.scene.start(gameScenes[index], {toScene: levelData[index][1]})
  }

  private async startLevelThree() {

    this.startLevelTwo();
    this.playTwo.setText('Replay');

    this.threeText.setBackgroundColor('#3d8bfd');
    this.unlockThree.destroy();

    this.playThree = this.add.text(this.playText[0] * 5, this.playText[1], this.playText[2], this.playText[3]);
    this.playThree.setInteractive();

    this.playThree.on('pointerover', () => this.playThree.setStyle({ color: '#000000', backgroundColor: '#ffffff'}) );
    this.playThree.on('pointerout', () => this.playThree.setStyle({ color: '#ffffff', backgroundColor: '#0e8c32' }) );

    //clicking the button starts the scene with 20 rows in the maze
    this.playThree.on('pointerdown', () => this.scene.start('MazeScene', {toScene: 20, level: 2} ));
            //replace with this.scene.start(gameScenes[index], {toScene: levelData[index][2]})
  }

  private async allLevelsStarted() {

    this.startLevelThree();
    this.playThree.setText('Replay');

  }
  

}
