const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let vehicle = {
    x: 0,
    y: 0,
    angle: 0,
    speed: 0,
    maxSpeed: 3,
    accel: 0.1,
    friction: 0.96,
    width: 30,
    height: 60
};

let joystick = {
    active: false,
    startX: 0,
    startY: 0,
    moveX: 0,
    moveY: 0,
    maxDistance: 50
};

const world = {
    season: 'WINTER',
    color: '#d1d5db', // Light grey/blue for winter
    grit: [],
    gridSize: 100
};

function init() {
    resize();
    window.addEventListener('resize', resize);
    
    // Initialize world grit (random debris/rust spots)
    for(let i=0; i<100; i++) {
        world.grit.push({
            x: Math.random() * 5000 - 2500,
            y: Math.random() * 5000 - 2500,
            size: Math.random() * 5 + 2,
            color: Math.random() > 0.5 ? '#4a4a4a' : '#7a5c4a'
        });
    }

    setupJoystick();
    requestAnimationFrame(gameLoop);
}

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

function setupJoystick() {
    const knob = document.getElementById('joystick-knob');
    const base = document.getElementById('joystick-base');

    const handleStart = (e) => {
        joystick.active = true;
        const touch = e.touches ? e.touches[0] : e;
        joystick.startX = touch.clientX;
        joystick.startY = touch.clientY;
    };

    const handleMove = (e) => {
        if (!joystick.active) return;
        const touch = e.touches ? e.touches[0] : e;
        let dx = touch.clientX - joystick.startX;
        let dy = touch.clientY - joystick.startY;
        
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist > joystick.maxDistance) {
            dx *= joystick.maxDistance / dist;
            dy *= joystick.maxDistance / dist;
        }

        joystick.moveX = dx / joystick.maxDistance;
        joystick.moveY = dy / joystick.maxDistance;

        knob.style.transform = `translate(${dx}px, ${dy}px)`;
    };

    const handleEnd = () => {
        joystick.active = false;
        joystick.moveX = 0;
        joystick.moveY = 0;
        knob.style.transform = `translate(0, 0)`;
    };

    window.addEventListener('touchstart', handleStart);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);
    // Mouse support for testing
    window.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
}

function update() {
    if (joystick.active) {
        // In a top-down game, joystick Y usually controls speed, X controls rotation
        vehicle.speed += -joystick.moveY * vehicle.accel;
        vehicle.angle += joystick.moveX * 0.05;
    }

    vehicle.speed *= vehicle.friction;
    if (vehicle.speed > vehicle.maxSpeed) vehicle.speed = vehicle.maxSpeed;
    if (vehicle.speed < -vehicle.maxSpeed) vehicle.speed = -vehicle.maxSpeed;

    vehicle.x += Math.cos(vehicle.angle) * vehicle.speed;
    vehicle.y += Math.sin(vehicle.angle) * vehicle.speed;
}

function draw() {
    ctx.clearRect(0, 0, width, height);
    
    // Camera transform
    ctx.save();
    ctx.translate(width/2 - vehicle.x, height/2 - vehicle.y);

    // Draw world ground
    ctx.fillStyle = world.color;
    ctx.fillRect(vehicle.x - width, vehicle.y - height, width*2, height*2);

    // Draw grit/debris
    world.grit.forEach(g => {
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.size, 0, Math.PI*2);
        ctx.fill();
    });

    // Draw Vehicle
    ctx.save();
    ctx.translate(vehicle.x, vehicle.y);
    ctx.rotate(vehicle.angle);
    
    // Vehicle body (UAZ-style rugged box)
    ctx.fillStyle = '#4b5320'; // Olive drab
    ctx.fillRect(-vehicle.height/2, -vehicle.width/2, vehicle.height, vehicle.width);
    
    // Windshield
    ctx.fillStyle = '#add8e6';
    ctx.fillRect(vehicle.height/4, -vehicle.width/2 + 5, 10, vehicle.width - 10);
    
    // Wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(-vehicle.height/2 + 5, -vehicle.width/2 - 5, 15, 10); // TL
    ctx.fillRect(-vehicle.height/2 + 5, vehicle.width/2 - 5, 15, 10); // TR
    ctx.fillRect(vehicle.height/2 - 20, -vehicle.width/2 - 5, 15, 10); // BL
    ctx.fillRect(vehicle.height/2 - 20, vehicle.width/2 - 5, 15, 10); // BL
    
    ctx.restore();
    ctx.restore();

    // Lighting Vignette (Atmospheric effect)
    const gradient = ctx.createRadialGradient(width/2, height/2, 5, width/2, height/2, width*0.8);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, 'rgba(0,0,0,0.7)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

init();
