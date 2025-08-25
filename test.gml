/// @function player_move
/// @desc Handle player movement
/// @param {number} speed
function player_move(speed) {
    if (speed > 0) {
        // Move right
        x += speed;
    } else if (speed < 0) {
        // Move left
        x += speed;
    }
    
    // Keep player in bounds
    if (x < 0) x = 0;
    if (x > room_width) x = room_width;
}

// Test variables
var player_speed = 5;
var is_moving = true;

// Test loop
for (var i = 0; i < 10; i++) {
    player_move(player_speed);
}
