import Phaser from 'phaser';
import { generateMaze, Maze } from '../../../services/minigames/maze';

// Simple screen that loads a row from Supabase to confirm setup works.
export class MazeScene extends Phaser.Scene {
  mazeSize!: number; //the size of maze to generate
  level!: number //to pass on to the levelSelectionScene
  mazeData!: Maze; //the generated maze
  unitWidth!: number; //the width of one hedge
  height!: number; //the height of the area the maze generates in
  keys!: Phaser.Types.Input.Keyboard.CursorKeys | undefined; //the keyboard to control movement
  mazeGuy!: Phaser.Physics.Arcade.Sprite; //the guy that moves around the maze
  wallGroup!: Phaser.Physics.Arcade.StaticGroup; //the group of all the maze hedge images
  mazeLayer!: Phaser.GameObjects.Layer; //the layer the wallGroup belongs to
  startTime!: number; //the start time when the game launches, to calculate currentTime
  currentTime = 0; //the current time, calculated in the update method, to calculate displayTime
  displayTime!: Phaser.GameObjects.Text; //the display object for the timer
  start!: Phaser.GameObjects.Rectangle; //the rectangle at the entrance of the maze, for initating the timer
  end!: Phaser.GameObjects.Rectangle; // the rectangle at the end of the maze, for stopping the timer
  border!: Phaser.GameObjects.Rectangle;
  go = false; //if the timer should be going or not

//rearranged some stuff to make the maze size generated when the scene is called by passing data to this.scene.start
  constructor() {
    super({key: 'MazeScene'});
  }

  init(data) {//aaah i don't know what's happening
    console.log('Data:' + data.toScene);
    this.mazeSize = data.toScene;

    this.level = data.level;
  }


  preload() {
    generateMaze(this.mazeSize)
      .then((maze: Maze) => {
        console.log('Maze generated: ', maze);
        this.mazeData = maze;
        this.height = 600;
        if (this.height > this.scale.height) {
          this.height = this.scale.height;
        }
        this.unitWidth = this.calculateUnitWidth(this.mazeData);
      })
      .catch((error) => {
        console.error('Error generating maze: ', error);
      });

    //the hedges
    this.load.image('hedge', 'public/assets/hedge.png');

    //the sprite
    this.load.spritesheet('mazeGuy', 'public/assets/mazeGuy.png', {
      frameWidth: 120,
      frameHeight: 120,
    });
  }

  create(): void {
    //creating the maze background
    this.add
      .rectangle(
        0,
        0,
        this.scale.width,
        this.scale.height,
        0x111111,
        1, //887788 red 0 green 0 blue 0
      )
      .setOrigin(0, 0); //the actual background (replace later)

    this.wallGroup = this.physics.add.staticGroup(); //for collision detection
    this.mazeLayer = this.add.layer(); //for keeping the maze behind mazeGuy
    this.mazeLayer.setDepth(2);
    const entrance = this.renderMaze(this.mazeData);

    //creating the mazeGuy
    this.mazeGuy = this.physics.add
      .sprite(entrance[0], entrance[1] + this.unitWidth * 3.5, 'mazeGuy') //35 = size / 2
      .setOrigin(0, 2)
      .setScale((this.unitWidth / 120) * 2.5);
    this.mazeGuy.setSize(50, 50);
    this.mazeGuy.setDepth(1);

    //the animations for mazeGuy (called in update method)
    this.anims.create({
      key: 'frontWalk',
      frames: this.anims.generateFrameNumbers('mazeGuy', { frames: [0, 1, 2, 3, 4, 5] }),
      frameRate: 4,
      repeat: -1,
    });
    this.anims.create({
      key: 'backWalk',
      frames: this.anims.generateFrameNumbers('mazeGuy', { frames: [6, 7, 8, 9, 10, 11] }),
      frameRate: 4,
      repeat: -1,
    });
    this.anims.create({
      key: 'rightWalk',
      frames: this.anims.generateFrameNumbers('mazeGuy', { frames: [12, 13, 14, 15, 16, 17] }),
      frameRate: 4,
      repeat: -1,
    });
    this.anims.create({
      key: 'leftWalk',
      frames: this.anims.generateFrameNumbers('mazeGuy', { frames: [18, 19, 20, 21, 22, 23] }),
      frameRate: 4,
      repeat: -1,
    });
    //keeping mazeGuy on the screen
    this.mazeGuy.setCollideWorldBounds(true);

    //making the walls and mazeGuy collide
    this.physics.add.collider(this.mazeGuy, this.wallGroup);

    //setting the timer
    this.startTime = this.time.now;
    this.displayTime = this.add
      .text((this.scale.width - this.height) / 4, this.scale.height / 2, '00:00', {
        font: '48px Arial',
      })
      .setOrigin(0.5, 0.5);
    this.displayTime.setDepth(3);

    //the start the end rectangles
    this.start = this.add
      .rectangle(
        (this.scale.width - this.height) / 2 - this.unitWidth,
        (this.scale.height - this.height) / 2,
        this.unitWidth,
        this.unitWidth * 2,
        0x00ff00,
        1,
      )
      .setOrigin(0, 0)
      .setDepth(1);

    this.end = this.add
      .rectangle(
        (this.scale.width - this.height) / 2 + this.height,
        (this.scale.height - this.height) / 2 + this.height - this.unitWidth * 2,
        this.unitWidth,
        this.unitWidth * 2,
        0xff0000,
        1,
      )
      .setOrigin(0, 0)
      .setDepth(1);

    this.physics.world.enable(this.start);
    this.physics.world.enable(this.end);

    //setting up the keyboard for the update method
    this.keys = this.input.keyboard?.createCursorKeys();
  }

  update(time: number, delta: number) {
    //setting velocity
    const move = (this.unitWidth * 600 * delta) / 1000;

    //updating movement
    if (this.keys?.right.isDown) {
      this.mazeGuy.setVelocityX(move);
      this.mazeGuy.setVelocityY(0);
      this.mazeGuy.anims.play('rightWalk', true);
    } else if (this.keys?.left.isDown) {
      this.mazeGuy.setVelocityX(-move);
      this.mazeGuy.setVelocityY(0);
      this.mazeGuy.anims.play('leftWalk', true);
    } else if (this.keys?.down.isDown) {
      this.mazeGuy.setVelocityY(move);
      this.mazeGuy.setVelocityX(0);
      this.mazeGuy.anims.play('frontWalk', true);
    } else if (this.keys?.up.isDown) {
      this.mazeGuy.setVelocityY(-move);
      this.mazeGuy.setVelocityX(0);
      this.mazeGuy.anims.play('frontWalk', true);
    } else {
      this.mazeGuy.setVelocityX(0);
      this.mazeGuy.setVelocityY(0);
      this.mazeGuy.anims.pause();
    }

    if (this.mazeGuy.x == 0 || this.mazeGuy.x + this.mazeGuy.width == this.scale.width) {
      this.mazeGuy.setVelocity(0);
    }
    if (this.mazeGuy.y == 0 || this.mazeGuy.y + this.mazeGuy.height == this.scale.height) {
      this.mazeGuy.setVelocity(0);
    }

    //controlling the timer
    this.physics.overlap(this.mazeGuy, this.start, () => {
      this.go = true;
    });
    this.physics.overlap(this.mazeGuy, this.end, () => {
      this.go = false;
    });

    if (this.go) {
      this.updateTimer();
    }

    if (!this.go) {
      this.scene.start('LevelSelectionScene', {level: this.level + 1});
    }
  }

  renderMaze(maze: Maze): number[] {
    const cellsPerSide = maze.size;
    const unitWidth = this.unitWidth;
    const unitsPerSide = cellsPerSide * 2 + (cellsPerSide + 1);
    const walls = maze.walls;

    //printing hedges according to the walls given - two hedges to border each cell, excluding corners
    let Xloc: number;
    let Yloc: number;
    let col: number; //maxColumns = (columns * 2) + (columns - 1);
    let row: number; //maxRows = (rows * 2) + (row - 1);

    let hedgesPrinted = 0;
    //walls[i][0] < walls[i][1] for all i
    for (let i = 0; i < walls.length; i++) {
      if (walls[i][0] + 1 == walls[i][1]) {
        //if the wall is |
        col = walls[i][0] % cellsPerSide;
        row = Math.floor(walls[i][0] / cellsPerSide); //the current row

        Xloc = (2 + 3 * col) * unitWidth;

        //this.addHedge(Xloc, Yloc); //an extra one in front, to make all the corners the same
        for (let j = 0; j < 2; j++) {
          //for adding multiple hedges
          Yloc = (3 * row + j) * unitWidth;

          this.addHedge(Xloc, Yloc);
          hedgesPrinted++;
        }
      } else {
        //if the wall is __
        row = Math.floor(walls[i][0] / cellsPerSide);
        col = walls[i][0] % cellsPerSide;
        Yloc = (2 + 3 * row) * unitWidth;

        for (let j = 0; j < 2; j++) {
          //adding two hedges in a row
          Xloc = (3 * col + j) * unitWidth;

          this.addHedge(Xloc, Yloc);
        }
      }
    }
    console.log('Hedges: ' + hedgesPrinted);

    //filling in the corners - all corners should be filled in
    for (let r = 1; r < cellsPerSide; r++) {
      for (let c = 1; c < cellsPerSide; c++) {
        const corner = [3 * c - 1, 3 * r - 1];

        this.addHedge(corner[0] * unitWidth, corner[1] * unitWidth);
      }
    }

    //filling in the maze border - delete after background is in
    let x: number;
    let y: number;
    let enterX = 0;
    let enterY = 0;
    for (let i = 0; i < unitsPerSide; i++) {
      for (let j = 0; j < unitsPerSide; j++) {
        if (j == 0 || j == unitsPerSide - 1) {
          //top or bottom
          x = 0 - unitWidth + i * unitWidth;
          y = 0 - unitWidth + j * unitWidth;
          this.addHedge(x, y);
        } else if (
          // opening at entrance
          i == 0 &&
          (j == 1 || j == 2)
        ) {
          enterX = 0 - unitWidth + i * unitWidth + (this.scale.width - this.height) / 2;
          enterY = 0 - unitWidth + j * unitWidth + (this.scale.height - this.height) / 2;
        } else if (
          //opening at exit
          i == unitsPerSide - 1 &&
          (j == unitsPerSide - 2 || j == unitsPerSide - 3)
        ) {
          x = 0 - unitWidth + i * unitWidth;
          y = 0 - unitWidth + j * unitWidth;
        } else if (i == 0 || i == unitsPerSide - 1) {
          //right and left
          x = 0 - unitWidth + i * unitWidth;
          y = 0 - unitWidth + j * unitWidth;
          this.addHedge(x, y);
        }
      }
    }
    return [enterX, enterY];
  }

  //helper methods

  calculateUnitWidth(maze: Maze): number {
    const unit = this.height / maze.unitsPerSide;
    return unit;
  }

  addHedge(x: number, y: number): number[] {
    const xShift = (this.scale.width - this.height) / 2; //pixels shifted to the right in the x direction to center the maze
    const yShift = (this.scale.height - this.height) / 2; //pixels shifted down in the y direction to center the maze

    //change 1200 to match new hedge image dimensions
    //this.add.image(x + xShift, y + yShift, 'hedge').setOrigin(0,0).setScale(this.unitWidth / 1200); //1200 is the width and height of the hedge
    const wall = this.wallGroup
      .create(x + xShift, y + yShift, 'hedge')
      .setOrigin(0, 0)
      .setScale(this.unitWidth / 1200)
      .refreshBody();
    this.mazeLayer.add(wall);
    return [xShift, yShift];
  }

  updateTimer() {
    let tenths = Math.floor((this.time.now - this.startTime) / 100);
    let seconds = Math.floor(tenths / 10);
    tenths = tenths - seconds * 10;
    const minutes = Math.floor(seconds / 60);
    seconds = seconds - minutes * 60;
    this.displayTime.setText(
      `${minutes.toString().padStart(2, '0')}:` +
        `${seconds.toString().padStart(2, '0')}.` +
        `${tenths.toString()}`,
    );
  }
}
