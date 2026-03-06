# Terminal Error Sound

Plays the famous "faaah" sound when errors occur in your terminal.

## Features

- Plays a sound effect when a VS Code task fails or a diagnostic error occurs (configurable)
- Configurable on/off setting

## Setup

1. Add your `faaah.mp3` sound file to the extension root directory (already present in this repo)
2. Install the extension or press **F5** in VS Code to launch a development host
3. The extension activates on startup and also when you run the command below

To test manually, open the command palette (`Ctrl+Shift+P`) and execute **Play Error Sound** (`terminalErrorSound.play`).

Once activated the sound will also play whenever a VS Code task exits with a non‑zero code or (if enabled) when a diagnostic error appears in an open file.

## Configuration

- `terminalErrorSound.enabled`: Enable or disable the error sound (default: true)

## Installation

Run `npm install` then package with `vsce package` to create a .vsix file you can install.
