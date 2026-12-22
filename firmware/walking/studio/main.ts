// ══════════════════════════════════════════════════
//  Humanoid Studio — micro:bit firmware
//  Paste this into MakeCode (makecode.microbit.org)
//  Requires: PCA9685 extension
// ══════════════════════════════════════════════════
//
//  Protocol (serial commands from PC):
//    S,{ch},{angle}   → set servo channel to angle
//    STAND            → go to stand pose
//    RESET            → all channels to 90°
//    PING             → reply PONG
//
//  Example: S,1,120  sets channel 1 to 120°
// ══════════════════════════════════════════════════

// Standing pose angles — edit to match your robot
let STAND: number[] = [0, 120, 60, 90, 90, 90, 90, 60, 120, 90, 90, 90, 90, 90, 90, 90, 90]
// index:              0   1    2   3   4   5   6   7   8    9  10  11  12  13  14  15  16

PCA9685.chipAddress("0x40")
serial.setBaudRate(BaudRate.BaudRate115200)
serial.setRxBufferSize(64)

basic.showString("HS")
basic.pause(300)
basic.clearScreen()

// Send startup acknowledgement
serial.writeLine("READY:HumanoidStudio:v1")

// ── Apply stand pose ──
function doStand(): void {
    for (let i = 1; i <= 16; i++) {
        PCA9685.setServoPosition(i, STAND[i])
    }
    serial.writeLine("OK:STAND")
    basic.showIcon(IconNames.Yes)
    basic.pause(200)
    basic.clearScreen()
}

// ── Reset all to 90° ──
function doReset(): void {
    for (let i = 1; i <= 16; i++) {
        PCA9685.setServoPosition(i, 90)
    }
    serial.writeLine("OK:RESET")
}

// ── Parse and execute command ──
function handleCommand(cmd: string): void {
    cmd = cmd.trim()
    if (cmd.length === 0) return

    if (cmd === "PING") {
        serial.writeLine("PONG")
        return
    }

    if (cmd === "STAND") {
        doStand()
        return
    }

    if (cmd === "RESET") {
        doReset()
        return
    }

    // S,{ch},{angle} format
    if (cmd.charAt(0) === "S") {
        let parts = cmd.split(",")
        if (parts.length === 3) {
            let ch = parseInt(parts[1])
            let angle = parseInt(parts[2])

            // Validate
            if (ch < 1 || ch > 16) {
                serial.writeLine("ERR:CH_OUT_OF_RANGE:" + ch)
                return
            }
            if (angle < 0 || angle > 180) {
                serial.writeLine("ERR:ANGLE_OUT_OF_RANGE:" + angle)
                return
            }

            PCA9685.setServoPosition(ch, angle)
            serial.writeLine("OK:S," + ch + "," + angle)
        } else {
            serial.writeLine("ERR:BAD_FORMAT:" + cmd)
        }
        return
    }

    serial.writeLine("ERR:UNKNOWN:" + cmd)
}

// ── Main serial listener ──
serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let line = serial.readUntil(serial.delimiters(Delimiters.NewLine))
    handleCommand(line)
})

// ── Button A = Stand ──
input.onButtonPressed(Button.A, function () {
    doStand()
})

// ── Button B = Reset ──
input.onButtonPressed(Button.B, function () {
    doReset()
})

// ── Heartbeat — blink LED every 3s to show alive ──
basic.forever(function () {
    led.plot(2, 2)
    basic.pause(100)
    led.unplot(2, 2)
    basic.pause(2900)
})
