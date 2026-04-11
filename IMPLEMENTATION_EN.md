# Folder Game Challenge - Implementation Documentation

## 📋 Project Overview

**Folder Chase** is an interactive educational game that enables computer beginners to learn file system fundamentals and digital literacy through a fast-paced **sushi-dash style gameplay**.

**Development Period**: 90-Minute Challenge  
**Implementation Version**: Sushi Dash Style (Time Attack Format)

---

## 🎯 Project Objectives

- ✅ Enable beginners with no computer knowledge to understand file/folder systems
- ✅ Use gamification to boost learning engagement
- ✅ Provide foundational knowledge for confident digital creator growth
- ✅ Promote sustained engagement through a high-score system

---

## 🎮 Game Mechanics

### Game Flow

1. **Menu Screen**
   - Logo display
   - BEST SCORE & SESSION SCORE stats
   - Game start button

2. **Gameplay (60 seconds)**
   - Files flow from left to right in conveyor-belt style
   - Drag files and drop into correct folders (4 types)
   - Correct placement: Score + Combo increase
   - Incorrect placement: Feedback message + Combo reset

3. **Game Over Screen**
   - Final score
   - Best score achievement
   - Max combo reached
   - Replay button

### File Spawn Rate (Level-dependent)

- **Level 1**: 1 file every 3 seconds
- **Level 2**: 1 file every 2.5 seconds
- **Level 3**: 1 file every 2 seconds

### Drag & Drop Operation

- Drag flowing file cards from the stream
- Drop onto one of 4 folder zones
- Correct match = Score awarded
- Incorrect match = Feedback + Combo reset

### Scoring System

```javascript
// Score calculation logic
basePoints = 10 × level
comboBonus = floor(comboCount × 2.5)
finalScore = basePoints + comboBonus

Examples:
- Level 1, 1st correct: 10 points
- Level 1, 2nd correct (×1 combo): 10 + 2 = 12 points
- Level 1, 5th correct (×4 combo): 10 + 10 = 20 points
```

### Timer System

```
Start: 60 seconds
- Below 10 seconds: Screen flashes red (warning)
- At 0 seconds: Auto game-over
- Real-time display (1-second granularity)
```

---

## 📁 File Classification Rules

| Folder | File Type | Examples |
|--------|-----------|----------|
| **📄 Documents** | document | Resume.pdf, Article.docx |
| **🖼️ Images** | image | Photo.jpg, Chart.png |
| **🎬 Media** | video, audio | Video.mp4, Song.mp3 |
| **💻 Code** | code | Script.js, Style.css |

---

## 🛠️ Tech Stack

### Frameworks & Libraries
- **Next.js 15.2.3** - Full-stack framework
- **React 19** - UI components
- **TypeScript** - Type safety
- **Tailwind CSS & PostCSS** - Styling
- **Framer Motion** - Animation support

### Project-Specified Fonts
- **Teko** - Headings & titles
- **BakBakOne** - Main text
- **IBM Plex Mono** - Score display & code

### Additional Technologies
- **HTML5 Drag & Drop API** - Drag-and-drop functionality
- **LocalStorage** - Progress persistence
- **Next.js Image** - Optimized image display

---

## 💾 Data Persistence

### LocalStorage Schema

```javascript
// Save high score
localStorage.setItem('folderGameScore', String(totalScore));

// Retrieve on load
const saved = localStorage.getItem('folderGameScore');
const score = saved ? parseInt(saved, 10) : 0;
```

### Persisted Data
- ✅ High score (persists across sessions)
- ✅ Cumulative score from multiple plays
- ✅ Can be reset via button

---

## 🎨 UI/UX Design

### Color Scheme
```
Background: Gradient (purple-900 → #0f0518)
Accent: Purple & Pink gradient
Buttons: purple-600 → pink-600
```

### Responsive Design
- Mobile-optimized (`sm:`, `lg:` breakpoints)
- Touch device drag support
- Animation effects (button hover, logo bounce)

### Interactive Elements
- File cards: Scale on drag
- Folders: Visual feedback on drag-over
- Feedback messages: Auto-dismiss after 2 seconds
- Progress bar: Level progression visualization

---

## 📊 Project Structure

```
src/
├── app/
│   ├── layout.tsx           # Layout + 3 font configuration
│   ├── page.tsx             # Game component entry
│   ├── _components/
│   │   └── game.tsx         # Main game implementation
│   ├── api/
│   ├── styles/
│   │   └── globals.css      # Tailwind + font variables
│   └── server/
├── public/
│   ├── logo.png             # Project logo
│   └── favicon.ico
└── tsconfig.json
```

### game.tsx Component Structure

```typescript
// Interface definitions
interface FileItem {
  id: string;
  name: string;
  type: "document" | "image" | "video" | "audio" | "code";
  correctFolder: string;
}

interface Folder {
  id: string;
  name: string;
  icon: string;
  color: string;
  accepts: string[];
}

// Constant data
const FILE_TYPES: FileItem[] = [ ... ]  // 8 file types
const FOLDERS: Folder[] = [ ... ]       // 4 folder types

// FolderGame Component
export function FolderGame() {
  // State management
  // - Game state (menu/playing/gameover)
  // - Score, level, correct count
  // - Dragged file tracking
  // - Feedback messages
  // - Saved score
  
  // Event handlers
  // - handleDragStart/handleDragOver/handleDropOnFolder
  // - startGame/resetGame
  
  // JSX (renders 3 game states)
}
```

---

## ✨ Implemented Features

### Game Logic
- ✅ Time-attack game format (60 seconds)
- ✅ Conveyor-belt style file streaming
- ✅ Drag & drop detection
- ✅ File-folder correctness validation
- ✅ Combo counter (with combo bonuses)
- ✅ Score calculation (level multiplier × combo bonus)
- ✅ Progressive difficulty (file spawn rate increases by level)
- ✅ Auto game-over on timeout

### Animation & UI
- ✅ Framer Motion file streaming animation
- ✅ Visual feedback on drag-over
- ✅ Three game state screens (menu/playing/gameover)
- ✅ Real-time timer display (seconds)
- ✅ Red flash alert below 10 seconds
- ✅ Live score & combo display
- ✅ Feedback messages (success/failure distinct)
- ✅ Best Score vs Session Score display
- ✅ Logo integration with animation
- ✅ Responsive layout

### Persistence & Statistics
- ✅ High-score auto-save to LocalStorage
- ✅ Cumulative session score
- ✅ Best-score tracking
- ✅ "NEW BEST SCORE!" notification
- ✅ Score sync on game completion

---

## 🚀 Setup & Execution

### Installation

```bash
# Clone repository
git clone <repository-url>
cd FolderGameChallenge

# Install dependencies
npm install
```

### Start Development Server

```bash
npm run dev
```

Output example:
```
✓ Ready in 1045ms
- Local: http://localhost:3001
- Network: http://192.168.60.10:3001
```

### Open in Browser
```
http://localhost:3001
```

### Build & Production

```bash
# Build
npm run build

# Start production server
npm start
```

---

## 🧪 Test Scenarios

### Feature Testing

| Test Item | Steps | Expected Result |
|-----------|-------|-----------------|
| **Game Start** | Click "Start Game" on menu | Game screen appears, Level 1 shown |
| **Correct Drop** | Drag Resume.pdf to Documents | Score +10, Correct +1 |
| **Incorrect Drop** | Drag Photo.jpg to Documents | Error message displays |
| **Level Progression** | Complete 3 files correctly | Advances to Level 2 |
| **Game Completion** | Complete all 3 levels | Game-over screen appears |
| **Replay** | Click "Play Again" | Returns to menu |
| **Score Persistence** | Complete game → Reload page | High score displays |

### Browser Testing
- ✅ Works on Chrome, Firefox, Safari
- ✅ Mobile drag functionality (iOS/Android)
- ✅ LocalStorage functionality verified

---

## 📈 Performance

### Page Load
- **First load**: ~2.8 seconds
- **Cached**: ~68-140ms

### Build Optimization
- Next.js Turbopack for optimization
- Automatic image compression via next/image

---

## 🔍 Debug & Troubleshooting

### Drag Not Working
1. Check browser console (DevTools)
2. Verify LocalStorage: `localStorage.getItem('folderGameScore')`
3. Refresh browser

### Score Not Saving
1. Confirm LocalStorage enabled
2. Test in private/incognito window
3. Clear browser cache

---

## 📝 Code Quality

### TypeScript Type Safety
- ✅ Strict mode enabled
- ✅ FileItem, Folder interfaces defined
- ✅ GameState union type used

### CSS Architecture
- Tailwind CSS utility classes throughout
- Font variables centralized in CSS
- Gradient classes reusable

### Accessibility
- ✅ Semantic HTML structure
- ✅ Proper button/form labeling
- ✅ Adequate color contrast

---

## 🎓 Educational Features

### Embedded Learning Content

**File System Fundamentals:**
- Folder and file concepts
- File type recognition
- File organization importance

**Practical Skills:**
- Drag & drop operations
- File classification
- Digital organization

### Gamification Elements
- 🎯 Clear objectives (master all levels)
- 📊 Score & high-score system
- 🎖️ Progressive difficulty
- 🏁 Sense of achievement at completion

---

## 🔄 Future Enhancement Ideas (Reference)

- [ ] Expand file types & categories
- [ ] Multiplayer mode
- [ ] Global leaderboard system
- [ ] Mobile app version
- [ ] Voice guidance
- [ ] Enhanced accessibility features

---

## 📞 Support & Contact

- **Development Tools**: Next.js, TypeScript, Tailwind CSS
- **Hosting**: Vercel and compatible environments
- **Version**: v0.1.0

---

## 📄 License

Subject to project-specific licensing

---

**Last Updated**: April 11, 2026  
**Development Team**: Folder Game Challenge Team  
**Challenge**: Egg Academy 90-Minute Challenge
