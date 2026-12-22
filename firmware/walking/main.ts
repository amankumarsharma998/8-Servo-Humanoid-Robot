// Forward & Backward walk

PCA9685.chipAddress("0x40")

let direction = 0
const STEPS = 10
const STEP_DELAY = 6

let p1 = 120, p2 = 69, p3 = 100, p4 = 80, p5 = 140, p6 = 40, p7 = 60, p8 = 120

function smoothMove(t1: number, t2: number, t3: number, t4: number, t5: number, t6: number, t7: number, t8: number) {
    let s1 = p1, s2 = p2, s3 = p3, s4 = p4, s5 = p5, s6 = p6, s7 = p7, s8 = p8
    for (let i = 1; i <= STEPS; i++) {
        PCA9685.setServoPosition(1, s1 + (t1 - s1) * i / STEPS)
        PCA9685.setServoPosition(2, s2 + (t2 - s2) * i / STEPS)
        PCA9685.setServoPosition(3, s3 + (t3 - s3) * i / STEPS)
        PCA9685.setServoPosition(4, s4 + (t4 - s4) * i / STEPS)
        PCA9685.setServoPosition(5, s5 + (t5 - s5) * i / STEPS)
        PCA9685.setServoPosition(6, s6 + (t6 - s6) * i / STEPS)
        PCA9685.setServoPosition(7, s7 + (t7 - s7) * i / STEPS)
        PCA9685.setServoPosition(8, s8 + (t8 - s8) * i / STEPS)
        basic.pause(STEP_DELAY)
    }
    p1 = t1; p2 = t2; p3 = t3; p4 = t4; p5 = t5; p6 = t6; p7 = t7; p8 = t8
}

function stand() {
    smoothMove(111, 73, 100, 80, 152, 43, 70, 117)
}

function weightLeft() {
    smoothMove(112, 67, 103, 80, 140, 40, 94, 91)
}

function weightRight() {
    smoothMove(118, 77, 100, 77, 140, 77, 92, 93)
}

function liftRight() {
    smoothMove(117, 67, 39, 115, 170, 40, 87, 76)
}

function liftLeft() {
    smoothMove(121, 72, 100, 139, 140, 10, 102, 110)
}

function rightlegforward() {
    smoothMove(112, 67, 0, 115, 180, 40, 87, 76)
}

function rightlegneutral() {
    smoothMove(109, 67, 55, 115, 110, 40, 70, 97)
}

function leftlegforward() {
    smoothMove(121, 75, 100, 180, 140, 0, 102, 110)
}

function leftlegneutral() {
    smoothMove(121, 75, 100, 93, 150, 129, 83, 122)
}

function rightlegbackward() {
    smoothMove(112, 67, 180, 115, 180, 40, 87, 76)
}
function rightlegbackneutral() {
    smoothMove(109, 67, 145, 115, 110, 40, 70, 97)
}



function leftlegbackward() {
    smoothMove(121, 85, 100, 0, 140, 0, 102, 110)
}
function leftlegbackneutral() {
    smoothMove(121, 85, 75, 0, 140, 61, 84, 128)
}
stand()
basic.showString("OK")

input.onButtonPressed(Button.A, function () {
    direction = 1
    basic.showString("FW")
})

input.onButtonPressed(Button.B, function () {
    direction = 0
    stand()
    basic.showString("OK")
})

input.onButtonPressed(Button.AB, function () {
    direction = 2
    basic.showString("BW")
})

basic.forever(function () {
    if (direction == 1) {
        weightLeft()
        liftRight()
        basic.pause(150)
        rightlegforward()
        rightlegneutral()
        basic.pause(25)
        stand()
        basic.pause(50)
        weightRight()
        liftLeft()
        basic.pause(150)
        leftlegforward()
        leftlegneutral()
        basic.pause(25)
        stand()
        basic.pause(50)

    } else if (direction == 2) {
        weightLeft()
        liftRight()
        basic.pause(50)
        rightlegbackward()
        rightlegbackneutral()
        basic.pause(25)
        stand()
        basic.pause(50)
        weightRight()
        liftLeft()
        basic.pause(50)
        leftlegbackward()
        leftlegbackneutral()
        basic.pause(25)
        stand()
        basic.pause(50)
    }
})
