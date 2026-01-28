# Vistar App - Functional Walkthrough

## How to Verify Functionality
Since the internal preview tool is experiencing technical issues, follow these steps to see your project live:

1.  **Ensure Server is Running**: I have just restarted the server (`npm run dev`).
2.  **Open in Your Browser**: Go to **[http://localhost:5173](http://localhost:5173)** in Chrome, Edge, or Safari on your computer.

## Feature Walkthrough (What you will see)

### 1. The Dashboard (Home)
*   **What to do**: When the app loads, you will see a "Hi, Student!" banner.
*   **Functionality**:
    *   **Quotes**: The orange card shows a different quote each day.
    *   **Toolbox**: Click the icons (YouTube, ChatGPT) to open those websites in a new tab.
    *   **Focus Button**: Click "Start Focus" to jump to the timer.

### 2. Vision (Chat Tab)
*   **What to do**: Click the **Vision** icon in the bottom bar (or "Vision" on the sidebar).
*   **Demo Mode**: 
    *   Type "Help me with math" or upload an image (simulated). 
    *   Since you don't have an API Key yet, Vistar will reply with a **demo response**, showing you how it *would* look.
    *   Type "Generate image of a cat" -> It will show a placeholder image to demonstrate the UI layout.

### 3. Course Explorer (Explore Tab)
*   **What to do**: Click **"Find Courses"** on the dashboard.
*   **Functionality**:
    *   **Browser**: You verify the search bar. Typing "Python" will show mock results like "Complete Python Bootcamp".
    *   **Advisor**: Click the "Course Advisor" tab at the top. It opens a chat window where you can ask for advice.

### 4. Practice Arena (Practice Tab)
*   **What to do**: Click the **Practice** icon.
*   **Functionality**:
    *   **Skill Lab**: Click "Skill Lab". It simulates a coding challenge scenario.
    *   **Quiz**: Click "Quick Exam Quiz". It will generate a sample React question. Click an option to see the "Correct/Incorrect" feedback instantly.

### 5. Settings
*   **What to do**: Click the **Settings** (gear icon) in the sidebar or top right on mobile.
*   **Functionality**: You can change your Name and Field of Study. Clicking "Save" updates the dashboard greeting immediately.
