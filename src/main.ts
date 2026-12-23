import Phaser from 'phaser';
import './style.css';

class VillageScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Container;
  private joystick!: Phaser.GameObjects.Graphics;
  private joystickActive = false;
  private joystickX = 0;
  private joystickY = 0;
  private moveX = 0;
  private moveY = 0;
  private speed = 150;

  constructor() {
    super('VillageScene');
  }

  create() {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor('#182b32');

    const tileW = 56;
    const tileH = 28;
    const originX = 450;
    const originY = 260;

    const ground = this.add.graphics();

    const point = (x: number, y: number) =>
      new Phaser.Math.Vector2(x, y);

    const drawTile = (
      x: number,
      y: number,
      color: number
    ) => {
      ground.fillStyle(color, 1);
      ground.fillPoints([
        point(x, y - tileH / 2),
        point(x + tileW / 2, y),
        point(x, y + tileH / 2),
        point(x - tileW / 2, y)
      ], true);

      ground.lineStyle(1, 0x263e35, 0.35);
      ground.strokePoints([
        point(x, y - tileH / 2),
        point(x + tileW / 2, y),
        point(x, y + tileH / 2),
        point(x - tileW / 2, y)
      ], true);
    };

    // Peta isometrik
    for (let row = 0; row < 11; row++) {
      for (let col = 0; col < 11; col++) {
        const x = originX + (col - row) * tileW / 2;
        const y = originY + (col + row) * tileH / 2;

        let color = (row + col) % 3 === 0
          ? 0x628e54
          : 0x56834e;

        if (
          row >= 4 && row <= 6 &&
          col >= 4 && col <= 6
        ) {
          color = 0xb49a6a;
        }

        drawTile(x, y, color);
      }
    }

    // Pepohonan
    const trees = [
      [1, 2], [2, 8], [8, 1],
      [9, 7], [0, 6], [7, 10]
    ];

    for (const [row, col] of trees) {
      const x = originX + (col - row) * tileW / 2;
      const y = originY + (col + row) * tileH / 2;

      const tree = this.add.graphics();

      tree.fillStyle(0x60452d);
      tree.fillRect(x - 4, y - 28, 8, 30);

      tree.fillStyle(0x24543c);
      tree.fillCircle(x, y - 38, 18);

      tree.fillStyle(0x39734b);
      tree.fillCircle(x - 7, y - 43, 11);
      tree.fillCircle(x + 8, y - 43, 12);
    }

    // Rumah
    const houseX = originX + 20;
    const houseY = originY - 45;

    const house = this.add.graphics();

    house.fillStyle(0x92704d);
    house.fillRect(houseX - 20, houseY - 15, 40, 30);

    house.fillStyle(0x713f35);
    house.fillPoints([
      point(houseX - 27, houseY - 15),
      point(houseX, houseY - 36),
      point(houseX + 27, houseY - 15)
    ], true);

    house.fillStyle(0x392c29);
    house.fillRect(houseX - 5, houseY - 4, 10, 19);

    // Karakter pemain
    this.player = this.add.container(
      originX,
      originY + 100
    );

    const shadow = this.add.ellipse(
      0, 5, 19, 9, 0x17251d, 0.45
    );

    const body = this.add.rectangle(
      0, -10, 13, 19, 0x315e9b
    );

    const head = this.add.circle(
      0, -25, 8, 0xe5b78b
    );

    const hair = this.add.rectangle(
      0, -32, 12, 5, 0x34251f
    );

    this.player.add([shadow, body, head, hair]);
    this.player.setDepth(this.player.y);

    // Kamera
    this.cameras.main.setBounds(0, 0, 900, 700);
    this.cameras.main.setZoom(1.15);
    this.cameras.main.startFollow(
      this.player, true, 0.08, 0.08
    );

    // Judul layar
    this.add.text(
      width / 2, 25, 'DESA LEMBAYUNG',
      {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f3d99b',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(1000);

    // Joystick virtual
    this.joystick = this.add.graphics();
    this.joystick.setScrollFactor(0);
    this.joystick.setDepth(1001);

    this.input.on('pointerdown', (
      pointer: Phaser.Input.Pointer
    ) => {
      if (
        pointer.x < this.scale.width * 0.55 &&
        pointer.y > this.scale.height * 0.45
      ) {
        this.joystickActive = true;
        this.joystickX = pointer.x;
        this.joystickY = pointer.y;
      }
    });

    this.input.on('pointerup', () => {
      this.joystickActive = false;
      this.moveX = 0;
      this.moveY = 0;
    });

    this.scale.on('resize', () => {
      this.drawJoystick();
    });

    this.drawJoystick();
  }

  private drawJoystick() {
    const width = this.scale.width;
    const height = this.scale.height;

    const x = 82;
    const y = height - 105;

    this.joystick.clear();

    this.joystick.fillStyle(0xffffff, 0.12);
    this.joystick.fillCircle(x, y, 53);

    this.joystick.lineStyle(3, 0xffffff, 0.5);
    this.joystick.strokeCircle(x, y, 53);

    this.joystick.fillStyle(0xffffff, 0.35);

    if (this.joystickActive) {
      this.joystick.fillCircle(
        x + this.moveX * 38,
        y + this.moveY * 38,
        21
      );
    } else {
      this.joystick.fillCircle(x, y, 21);
    }

    this.add.text(
      width - 70, height - 95, 'GERAK',
      {
        fontFamily: 'monospace',
        fontSize: '10px',
        color: '#ffffff'
      }
    ).setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1002);
  }

  update(
    _time: number,
    delta: number
  ) {
    const pointer = this.input.activePointer;

    if (this.joystickActive && pointer.isDown) {
      const dx = pointer.x - this.joystickX;
      const dy = pointer.y - this.joystickY;

      const distance = Math.sqrt(dx * dx + dy * dy);
      const maxDistance = 48;

      const factor = distance > maxDistance
        ? maxDistance / distance
        : 1;

      this.moveX = dx * factor / maxDistance;
      this.moveY = dy * factor / maxDistance;
    }

    // Konversi arah joystick ke koordinat dunia isometrik
    const worldX = this.moveX + this.moveY;
    const worldY = this.moveY - this.moveX;

    const length = Math.sqrt(
      worldX * worldX + worldY * worldY
    );

    if (length > 0.01) {
      this.player.x +=
        (worldX / length) * this.speed * delta / 1000;

      this.player.y +=
        (worldY / length) * this.speed * delta / 1000;
    }

    // Batas peta berbentuk berlian
    const centerX = 450;
    const centerY = 400;

    const distance =
      Math.abs((this.player.x - centerX) / 280) +
      Math.abs((this.player.y - centerY) / 140);

    if (distance > 0.94) {
      this.player.x -=
        (worldX / Math.max(length, 1)) *
        this.speed * delta / 1000;

      this.player.y -=
        (worldY / Math.max(length, 1)) *
        this.speed * delta / 1000;
    }

    this.player.setDepth(this.player.y);

    if (this.joystickActive) {
      this.drawJoystick();
    }
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#182b32',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [VillageScene]
});
