8-Servo Humanoid Robot
[Walking firmware](firmware/walking/main.ts) · [Humanoid Studio](studio/index.html) · [Serial firmware](firmware/studio-control/main.ts) · [Project photos](images/)

I built this lower-body humanoid prototype during my technical internship at Tobotics. A BBC micro:bit controls eight servos through a PCA9685 driver. Two buttons select forward or backward motion and request a return to standing.

The challenge was getting the robot to shift its weight before lifting a foot. I built Humanoid Studio to adjust each joint over USB, save poses and export the angles to MakeCode. The walking firmware then plays those poses in sequence without a computer connected.
Robot prototype	Humanoid Studio
	
Try a pose without the robot
1. Download [index.html](studio/index.html) and open the saved file in a desktop browser. Leave the serial port disconnected.
2. Select NewStand, then WeightLeft. Watch the ankle targets on channels 7 and 8 change as the robot prepares to lift its right foot.
3. Select LiftRight and click Export MakeCode to inspect the eight servo commands for that pose.
The export contains one static pose. The walking program adds the timing, transitions and order of movement.
How a step works
Each pose stores eight target angles. The first half of a forward cycle moves through five poses, then the firmware repeats the sequence on the opposite side.
Phase	Firmware function	Purpose
1. Shift weight	weightLeft()	Transfer weight toward the supporting leg
2. Lift	liftRight()	Raise the right foot
3. Swing	rightlegforward()	Move the right leg forward
4. Return	rightlegneutral()	Bring the leg toward its neutral position
5. Stand	stand()	Return to the calibrated stance before switching sides
For backward motion, the firmware uses different swing and return poses. It also shortens the pause after each lift from 150 ms to 50 ms.
From one pose to the next
smoothMove() divides a transition into 10 equal increments. At each increment it writes all eight channel targets, then requests a 6 ms pause. The starting values are the last commanded angles. The controller has no joint-position feedback.

For example, the right ankle moves from a target of 70° in stand() to 94° in weightLeft(). Halfway through the transition, the commanded angle is 82°. Actual servo motion depends on load and speed.
Hardware and calibration
The micro:bit sends commands over I²C to the PCA9685 at 0x40. The driver generates PWM signals for four servos on each leg. Studio exposes 16 channels, of which the robot uses the first eight.
Joint	Right channel	Right standing target	Left channel	Left standing target
Hip roll	1	111°	2	73°
Hip pitch	3	100°	4	80°
Knee	5	152°	6	43°
Ankle	7	70°	8	117°
These are the walking firmware's logical channel numbers and targets for the original assembly. Check your driver's output numbering, servo orientation and mechanical limits before applying them.
Calibration note
The walking routine uses 13 distinct poses. All 13 have matching Studio presets when NewStand is used for the standing pose. Studio's Stand quick action also matches the table for channels 1–8. The Stand entry in the pose library and the serial firmware's STAND command each use different values. Check which one you are invoking before moving the robot.

Run on hardware
The same micro:bit runs one firmware at a time. Use Studio control to tune poses, then flash the walking program to run the gait.
Firmware	Button A	Button B	A + B
[Studio control](firmware/studio-control/main.ts)	Apply firmware stance	Reset all 16 channels to 90°	Unassigned
[Walking](firmware/walking/main.ts)	Forward	Request stop and stand	Backward
1. Prepare the controller
- Use a BBC micro:bit, PCA9685 board, eight positional servos, mechanical frame, USB data cable and a suitable external servo supply. Connect the controller and servo supply grounds together.
- Create a project in Microsoft MakeCode for micro:bit. Add a PCA9685 extension that exposes PCA9685.chipAddress() and PCA9685.setServoPosition(). The original extension version is not recorded.
- Switch to the JavaScript editor, paste the selected main.ts and download the program to the micro:bit. Keep a separate MakeCode project for each firmware.
2. Check the serial link and tune a pose
Flash the Studio-control firmware. Open Humanoid Studio in a Web Serial–compatible browser, select 115200 baud, click Connect and choose the micro:bit port. Send PING from the manual command field and look for PONG in the serial log.

With the robot supported, check one joint at a time. Connected sliders send commands immediately. Save a named pose in the browser, then use Export MakeCode to retrieve the eight targets. To change a walking pose, transfer those targets into its smoothMove() call in channel order.
<details>
<summary>Serial protocol and example replies</summary>
Commands end with a newline. The controller accepts logical channels 1–16 and integer targets in degrees. An acknowledgement confirms command handling, not physical joint position.
Command	Reply	Action
PING	PONG	Check the connection without moving a servo
S,1,120	OK:S,1,120	Request 120° on channel 1
STAND	OK:STAND	Apply the serial firmware's stored stance
RESET	OK:RESET	Request 90° on all 16 channels
S,17,90	ERR:CH_OUT_OF_RANGE:17	Reject a channel outside the valid range
</details>3. Run the walking sequence
Check the pose limits first. Some original targets reach 0° or 180°. Support the frame before flashing the walking firmware because it calls stand() on startup. After the display shows OK, use A for forward motion or A + B for backward motion.

Button B is a stop request, not an emergency stop. The current loop checks direction at the beginning of each cycle, so remaining poses can still run after B is pressed.
What I tested and what remains
On the prototype, I checked individual servo response, repeated the standing pose and tested coordinated leg movements. The gait runs open-loop. It cannot detect a slip or correct its balance from sensor feedback.

My next changes would be to share one calibrated stance across both programs, enforce per-joint travel limits and let the controller interrupt a gait between interpolation steps.
Aman Kumar Sharma · B.Tech, Electronics and Communication Engineering
