const { exec } = require('child_process');
const path = require('path');

const soundPath = path.join(__dirname, 'faaah.mp3');
console.log('Testing sound from:', soundPath);

// Test 1: Simple PowerShell MediaPlayer
const cmd1 = `powershell -Command "Add-Type -AssemblyName presentationCore; $player = New-Object System.Windows.Media.MediaPlayer; $player.Open('${soundPath}'); $player.Play(); Start-Sleep 3"`;

console.log('\nTest 1: MediaPlayer...');
exec(cmd1, (error, stdout, stderr) => {
    if (error) {
        console.error('Failed:', error.message);
    } else {
        console.log('Success!');
    }
});
