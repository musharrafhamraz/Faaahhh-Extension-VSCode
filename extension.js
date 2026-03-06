const vscode = require('vscode');
const path = require('path');
const { exec } = require('child_process');

let lastErrorTime = 0;
const debounceMs = 1000;

function activate(context) {
    console.log('Terminal Error Sound extension is now active');

    // Command to manually trigger the sound
    const playCommand = vscode.commands.registerCommand('terminalErrorSound.play', () => {
        console.log('Play command triggered!');
        vscode.window.showInformationMessage('Command received, attempting to play sound...');
        playErrorSound(context);
    });

    // Monitor terminal shell integration for command execution
    vscode.window.onDidEndTerminalShellExecution(e => {
        console.log('Terminal command ended:', e.exitCode);
        if (e.exitCode && e.exitCode !== 0) {
            const config = vscode.workspace.getConfiguration('terminalErrorSound');
            if (config.get('enabled', true)) {
                const now = Date.now();
                if (now - lastErrorTime > debounceMs) {
                    lastErrorTime = now;
                    console.log('Terminal command failed, playing sound...');
                    playErrorSound(context);
                }
            }
        }
    });

    // Monitor task execution for errors
    const taskEndListener = vscode.tasks.onDidEndTaskProcess(e => {
        console.log(`Task ended with exit code: ${e.exitCode}`);
        if (e.exitCode !== 0) {
            const config = vscode.workspace.getConfiguration('terminalErrorSound');
            if (config.get('enabled', true)) {
                const now = Date.now();
                if (now - lastErrorTime > debounceMs) {
                    lastErrorTime = now;
                    console.log('Task failed, playing sound...');
                    playErrorSound(context);
                }
            }
        }
    });

    // Monitor diagnostics for errors (when files have compile errors)
    const diagnosticListener = vscode.languages.onDidChangeDiagnostics(e => {
        const config = vscode.workspace.getConfiguration('terminalErrorSound');
        if (!config.get('enabled', true) || !config.get('playOnDiagnosticError', false)) return;

        for (const uri of e.uris) {
            const diagnostics = vscode.languages.getDiagnostics(uri);
            const hasError = diagnostics.some(d => d.severity === vscode.DiagnosticSeverity.Error);
            
            if (hasError) {
                const now = Date.now();
                if (now - lastErrorTime > debounceMs) {
                    lastErrorTime = now;
                    console.log('Diagnostic error detected, playing sound...');
                    playErrorSound(context);
                    break;
                }
            }
        }
    });

    context.subscriptions.push(playCommand, taskEndListener, diagnosticListener);
    
    vscode.window.showInformationMessage('Terminal Error Sound is active! Run tasks to hear errors, or use command "Play Error Sound" to test.');
}

function playErrorSound(context) {
    const soundPath = path.join(context.extensionPath, 'faaah.mp3');
    const fs = require('fs');
    
    // Check if file exists
    if (!fs.existsSync(soundPath)) {
        console.error('Sound file not found at:', soundPath);
        vscode.window.showErrorMessage(`Sound file not found: ${soundPath}`);
        return;
    }
    
    console.log('Playing sound from:', soundPath);
    vscode.window.showInformationMessage('🔊 Playing error sound...');
    
    const platform = process.platform;

    if (platform === 'win32') {
        const escapedPath = soundPath.replace(/\\/g, '\\\\').replace(/'/g, "''");
        const command = `powershell -Command "Add-Type -AssemblyName presentationCore; $player = New-Object System.Windows.Media.MediaPlayer; $player.Open('${escapedPath}'); $player.Play(); Start-Sleep 3"`;
        
        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.error('Error playing sound:', error.message);
                if (stderr) console.error('stderr:', stderr);
                vscode.window.showErrorMessage(`Failed to play sound: ${error.message}`);
            } else {
                console.log('✓ Sound played successfully');
            }
        });
    } else if (platform === 'darwin') {
        exec(`afplay "${soundPath}"`, (error) => {
            if (error) {
                console.error('Error:', error.message);
                vscode.window.showErrorMessage(`Failed to play sound: ${error.message}`);
            } else {
                console.log('✓ Sound played successfully');
            }
        });
    } else {
        exec(`paplay "${soundPath}" || ffplay -nodisp -autoexit -loglevel quiet "${soundPath}" 2>/dev/null`, (error) => {
            if (error) {
                console.error('Error:', error.message);
                vscode.window.showErrorMessage(`Failed to play sound: ${error.message}`);
            } else {
                console.log('✓ Sound played successfully');
            }
        });
    }
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};
