import pyautogui
import time

# --- Configuration ---
WIGGLE_AMOUNT = 5      # Pixels to move (bumped up slightly so OS registers it)
IDLE_THRESHOLD = 60    # Seconds to wait before wiggling
CHECK_INTERVAL = 5     # How often to check the mouse position (seconds)

print(f"Mouse mover started. Will wiggle if idle for {IDLE_THRESHOLD} seconds.")
print("Press Ctrl+C or slam mouse to any corner to quit.")

# PyAutoGUI fail-safe is enabled by default, but let's be explicit
pyautogui.FAILSAFE = True 

try:
    last_pos = pyautogui.position()
    idle_time = 0

    while True:
        time.sleep(CHECK_INTERVAL)
        current_pos = pyautogui.position()

        # If the mouse hasn't moved since our last check
        if current_pos == last_pos:
            idle_time += CHECK_INTERVAL
            
            # If we've been idle long enough, wiggle the mouse
            if idle_time >= IDLE_THRESHOLD:
                print(f"[{time.strftime('%H:%M:%S')}] Wiggling mouse to keep awake...")
                
                # Move, pause slightly, move back (so Windows registers two distinct events)
                pyautogui.moveRel(WIGGLE_AMOUNT, 0)
                time.sleep(0.5)
                pyautogui.moveRel(-WIGGLE_AMOUNT, 0)
                
                # Pressing 'shift' is a foolproof way to keep Windows awake
                pyautogui.press('shift')
                
                # Reset idle time and update last known position
                idle_time = 0
                last_pos = pyautogui.position()
        else:
            # User moved the mouse, reset the idle timer
            idle_time = 0
            last_pos = current_pos

except KeyboardInterrupt:
    print("\nMouse mover stopped by user (Ctrl+C).")
except pyautogui.FailSafeException:
    print("\nMouse mover stopped by fail-safe (mouse in corner).")
