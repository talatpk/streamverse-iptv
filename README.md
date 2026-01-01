# 📺 StreamVerse - Premium IPTV Streaming Player

![StreamVerse Banner](https://img.shields.io/badge/StreamVerse-IPTV%20Player-6366f1?style=for-the-badge&logo=tv&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Channels](https://img.shields.io/badge/Channels-8600+-purple?style=for-the-badge)
![Countries](https://img.shields.io/badge/Countries-250+-blue?style=for-the-badge)

A beautiful, modern, and fully-functional IPTV streaming web application that lets you watch live TV channels from around the world. Built with pure HTML, CSS, and JavaScript with a stunning dark cyberpunk design.

## 🌟 Features

### 📺 Channel Browsing
- **8,600+ live channels** from around the world
- **250+ countries** with flag icons
- Browse channels by **Country**, **Category**, or **Language**
- **Grid and List view** options
- **Sort by** name, country, or category

### 🔍 Search & Filter
- **Real-time search** across all channels
- **Sidebar filtering** with channel counts per filter
- Quick filter search within sidebar
- Clear search with one click

### ❤️ Favorites System
- Add/remove channels to favorites with one click
- **Persistent favorites** saved in localStorage
- Dedicated **Favorites tab** for quick access
- Favorites counter in header

### 🎬 Video Player
- **HLS.js integration** for M3U8/HLS streams
- Beautiful **glassmorphism modal** design
- **Quality indicator badges** (SD, 720p, 1080p, etc.)
- Loading spinner and error states
- **Retry functionality** for failed streams
- Share and favorite buttons in player
- Keyboard controls (Space for play/pause, Escape to close)

### 🎨 Premium Design
- **Dark cyberpunk theme** with vibrant purple/pink gradients
- **Glassmorphism** effects throughout the UI
- **Animated gradient orbs** in background
- **Smooth micro-animations** and hover effects
- **Fully responsive** - works on desktop, tablet, and mobile
- **Custom scrollbars** matching the theme
- Beautiful **toast notifications**

### ⌨️ Keyboard Shortcuts
| Key | Action |
|-----|--------|
| `/` | Focus search bar |
| `Escape` | Close video player |
| `Space` | Play/Pause video (when player is open) |

## 🚀 Quick Start

### Option 1: Open Directly
Simply open `index.html` in your web browser!

### Option 2: Local Server (Recommended)
Using Node.js serve:
```bash
# Navigate to the project folder
cd streamverse-iptv

# Install serve globally (if not installed)
npm install -g serve

# Start the server
serve -l 3000

# Or use npx without installing
npx serve -l 3000
```

Then open http://localhost:3000 in your browser.

### Option 3: Python HTTP Server
```bash
# Python 3
python -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

### Option 4: VS Code Live Server
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## 📁 Project Structure

```
streamverse-iptv/
├── index.html      # Main HTML structure
├── styles.css      # Complete styling with animations
├── app.js          # JavaScript application logic
├── package.json    # Node.js package info
└── README.md       # This file
```

## 🛠️ Technologies Used

- **HTML5** - Semantic structure
- **CSS3** - Modern styling with:
  - CSS Variables (Custom Properties)
  - Flexbox & Grid layouts
  - Glassmorphism effects
  - Keyframe animations
  - Media queries for responsiveness
- **JavaScript (ES6+)** - Application logic with:
  - Fetch API for data loading
  - LocalStorage for favorites persistence
  - Event handling and DOM manipulation
- **[HLS.js](https://github.com/video-dev/hls.js/)** - HTTP Live Streaming playback
- **[Font Awesome 6](https://fontawesome.com/)** - Icons
- **[Google Fonts](https://fonts.google.com/)** - Inter & Outfit fonts
- **[IPTV-org API](https://github.com/iptv-org/api)** - Channel data source

## 📡 Data Source

This application uses the open-source [IPTV-org](https://github.com/iptv-org/iptv) project's API:

| Endpoint | Description |
|----------|-------------|
| `/channels.json` | Channel metadata |
| `/streams.json` | Stream URLs |
| `/countries.json` | Country list with flags |
| `/categories.json` | Genre categories |
| `/languages.json` | Language list |
| `/logos.json` | Channel logos |

## 📸 Screenshots

### Main Interface
- Dark theme with glassmorphism design
- Country sidebar with channel counts
- Channel grid with logos and metadata

### Video Player
- Modal player with channel info
- Quality badge indicator
- Favorite and share buttons

### Categories View
- Browse by Sports, News, Movies, Music, etc.
- Icon indicators for each category

### Favorites
- Dedicated favorites section
- Persistent across sessions

## ⚠️ Important Notes

### Stream Playback
- Some streams may not play due to **CORS restrictions** in browsers
- Streams are provided by third parties and may go offline
- Stream quality depends on the source

### Legal Disclaimer
This application is for **educational purposes only**. The channel data and streams are sourced from [IPTV-org](https://github.com/iptv-org/iptv), which contains user-submitted links to publicly available streams. No video files are stored in this repository.

If any content infringes on your rights as a copyright holder, please contact the [IPTV-org project](https://github.com/iptv-org/iptv/issues) directly.

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Credits

- [IPTV-org](https://github.com/iptv-org/iptv) - For the channel database and API
- [HLS.js](https://github.com/video-dev/hls.js/) - For HLS stream playback
- [Font Awesome](https://fontawesome.com/) - For icons
- [Google Fonts](https://fonts.google.com/) - For typography

---

<p align="center">
  Made with ❤️ by StreamVerse
</p>

<p align="center">
  <a href="#-streamverse---premium-iptv-streaming-player">Back to Top ⬆️</a>
</p>
