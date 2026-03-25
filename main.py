import cv2
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from PIL import Image
import numpy as np
import time
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import chess

# --- USER CONFIGURATION ---
CHESSCOM_USERNAME = "Rish0010"
CHESSCOM_PASSWORD = "Rishav@010"
# --------------------------

def setup_browser():
    """Sets up and returns a Chrome WebDriver."""
    options = webdriver.ChromeOptions()
    # options.add_argument("--headless")  # Run Chrome in headless mode (no UI)
    options.add_argument("--start-maximized")
    service = Service(ChromeDriverManager().install())
    driver = webdriver.Chrome(service=service, options=options)
    return driver

def login_to_chesscom(driver, username, password):
    """Logs into Chess.com using the provided credentials."""
    print("Navigating to Chess.com login page...")
    driver.get("https://www.chess.com/login")
    
    try:
        # Wait for the username field to be visible and clickable
        username_field = WebDriverWait(driver, 20).until(
            EC.visibility_of_element_located((By.ID, "username"))
        )
        password_field = WebDriverWait(driver, 20).until(
            EC.visibility_of_element_located((By.ID, "password"))
        )
        login_button = WebDriverWait(driver, 20).until(
            EC.element_to_be_clickable((By.ID, "login"))
        )

        username_field.send_keys(username)
        password_field.send_keys(password)
        login_button.click()

        print("Attempted to log in. Waiting for page to load...")
        # Wait for some element that appears after successful login, e.g., the home page title or user icon
        WebDriverWait(driver, 15).until(
            EC.url_contains("chess.com/home") or EC.url_contains("chess.com/") # Adjust based on actual post-login URL
        )
        print("Login successful!")

    except Exception as e:
        print(f"Error during login: {e}")
        print("Please check your username/password or element IDs in the script.")
        # Optionally, take a screenshot here to debug login issues
        driver.save_screenshot("login_error_screenshot.png")
        raise # Re-raise the exception to stop execution if login fails

def capture_screenshot(driver, filename="screenshot.png", element=None):
    """Captures a screenshot of the current page or a specific element and saves it."""
    if element:
        element.screenshot(filename)
        print(f"Element screenshot saved as {filename}")
    else:
        driver.save_screenshot(filename)
        print(f"Full page screenshot saved as {filename}")
    return filename

def analyze_board(image_path):
    """Analyzes the chess board from the screenshot using OpenCV.
    This is a placeholder function. Actual implementation will go here.
    """
    img = cv2.imread(image_path)
    if img is None:
        print("Error: Could not load image.")
        return

    # Convert to grayscale for simpler processing
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Apply Gaussian blur to reduce noise and help with edge detection
    blurred = cv2.GaussianBlur(gray, (5, 5), 0)

    # Canny Edge Detection
    edges = cv2.Canny(blurred, 50, 150) # You might need to adjust these thresholds
    # cv2.imshow("Edges", edges)
    # cv2.waitKey(0)

    # Use Hough Line Transform to detect lines
    lines = cv2.HoughLinesP(edges, 1, np.pi / 180, threshold=100, minLineLength=100, maxLineGap=10)

    if lines is not None:
        horizontal_lines = []
        vertical_lines = []

        for line in lines:
            x1, y1, x2, y2 = line[0]
            # Calculate angle of the line
            angle = np.degrees(np.arctan2(y2 - y1, x2 - x1))

            # Filter for horizontal and vertical lines (adjust tolerance if needed)
            if abs(angle) < 10 or abs(angle - 180) < 10:  # Horizontal lines
                horizontal_lines.append((y1 + y2) / 2) # Store average Y coordinate
            elif abs(angle - 90) < 10 or abs(angle + 90) < 10:  # Vertical lines
                vertical_lines.append((x1 + x2) / 2) # Store average X coordinate

        # Find the outermost horizontal and vertical lines to define the chessboard
        if horizontal_lines and vertical_lines:
            min_y = min(horizontal_lines)
            max_y = max(horizontal_lines)
            min_x = min(vertical_lines)
            max_x = max(vertical_lines)

            # Expand the bounding box slightly if needed
            # You might need to refine these values based on actual screenshots
            padding = 5
            board_x = int(min_x) - padding
            board_y = int(min_y) - padding
            board_w = int(max_x - min_x) + 2 * padding
            board_h = int(max_y - min_y) + 2 * padding

            cv2.rectangle(img, (board_x, board_y), (board_x + board_w, board_y + board_h), (0, 255, 0), 2)
            print(f"Chessboard detected at: x={board_x}, y={board_y}, width={board_w}, height={board_h}")

            # Draw grid lines for visualization
            square_width = board_w / 8
            square_height = board_h / 8

            for i in range(1, 8):
                cv2.line(img, (board_x + int(i * square_width), board_y), (board_x + int(i * square_width), board_y + board_h), (255, 0, 0), 1)
                cv2.line(img, (board_x, board_y + int(i * square_height)), (board_x + board_w, board_y + int(i * square_height)), (255, 0, 0), 1)

            cv2.imwrite("detected_lines.png", img)
            print("Image with detected lines saved as detected_lines.png")
            # cv2.imshow("Detected Chessboard", img)
            # cv2.waitKey(0)
            # cv2.destroyAllWindows()

        else:
            print("No sufficient horizontal and vertical lines found to define chessboard.")

    else:
        print("No lines detected.")

    print("Image loaded and ready for analysis.")
    # Here you would add physical board parsing logic.
    # For now, demonstrating python-chess integration with Scholar's Mate
    print("\n[AI] Initializing chess board for move generation and validation...")
    board = chess.Board()

    # Play Scholar's Mate
    moves = ['e4', 'e5', 'Qh5', 'Nc6', 'Bc4', 'Nf6', 'Qxf7#']
    print("[AI] Playing Scholar's Mate:", moves)
    for move in moves:
        try:
            # Move generation and validation using python-chess
            parsed_move = board.parse_san(move)
            if parsed_move in board.legal_moves:
                board.push(parsed_move)
                print(f"[AI] Played: {move}. Current FEN: {board.fen()}")
            else:
                print(f"[AI] Invalid move: {move}")
        except ValueError:
            print(f"[AI] Error parsing move: {move}")

    print("\n[AI] Board evaluation details:")
    print(f"Is Checkmate? {board.is_checkmate()}")
    print(f"Is Game Over? {board.is_game_over()}")

def main():
    driver = None
    try:
        driver = setup_browser()
        
        # Login to Chess.com
        login_to_chesscom(driver, CHESSCOM_USERNAME, CHESSCOM_PASSWORD)
        
        # After successful login, navigate to the home page or a specific game page if needed
        driver.get("https://www.chess.com/home") # Or the direct game URL
        time.sleep(5)  # Give time for the page to load after login

        chessboard_element = None
        try:
            # Try to find the chessboard element. Common class names are 'board', 'chessboard', or 'chess-board'
            # Using CSS selector to be more flexible, matching class names containing 'board'
            chessboard_element = driver.find_element(By.CSS_SELECTOR, 'div[class*="board"]')
            print("Chessboard element found using CSS selector 'div[class*=\"board\"]'")
        except Exception as e:
            print(f"Could not find chessboard element using common CSS selectors: {e}")
            print("Attempting to find by ID 'board'")
            try:
                chessboard_element = driver.find_element(By.ID, 'board')
                print("Chessboard element found using ID 'board'")
            except Exception as e_id:
                print(f"Could not find chessboard element by ID 'board': {e_id}")
                print("Proceeding with full page screenshot. You may need to manually inspect the element and provide a specific selector.")

        if chessboard_element:
            screenshot_path = capture_screenshot(driver, filename="chessboard_element.png", element=chessboard_element)
        else:
            screenshot_path = capture_screenshot(driver) # Fallback to full page screenshot

        analyze_board(screenshot_path)

        print("\nNext steps:")
        print("1. Implement board detection and piece recognition in analyze_board().")
        print("2. Integrate a chess engine (like Stockfish) to get best moves.")
        print("3. Develop logic to automate moves on the chess.com website.")

    except Exception as e:
        print(f"An error occurred: {e}")
    finally:
        if driver:
            driver.quit()

if __name__ == "__main__":
    main() 