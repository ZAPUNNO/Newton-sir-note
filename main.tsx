@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Space Grotesk", sans-serif;
  
  --color-brand-violet: #6C4DFF;
  --color-brand-black: #121212;
  --color-brand-dark: #0A0A0A;
  --color-brand-orange: #FFB86B;
  
  --color-glass-card: rgba(18, 18, 18, 0.7);
}

/* Custom scrollbar to keep it sleek and minimal */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #0A0A0A;
}

::-webkit-scrollbar-thumb {
  background: #2D2D2D;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #6C4DFF;
}

html, body {
  background-color: #121212;
  color: #ffffff;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  overflow-x: hidden;
}

/* Custom styles for Professional Polish theme */
.glass {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.violet-gradient {
  background: linear-gradient(135deg, #6C4DFF 0%, #4B31B5 100%);
}

.orange-accent {
  color: #FFB86B;
}

.sidebar-item {
  transition: all 0.2s;
}

.sidebar-item:hover {
  background: rgba(108, 77, 255, 0.1);
  color: #6C4DFF;
}

/* Custom styles for glassmorphism and backgrounds */
.glass-panel {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.glass-panel-hover {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.glass-panel-hover:hover {
  background: rgba(108, 77, 255, 0.05);
  border-color: rgba(108, 77, 255, 0.3);
  box-shadow: 0 10px 30px -10px rgba(108, 77, 255, 0.15);
}

/* Violet glow effects */
.glow-text {
  text-shadow: 0 0 15px rgba(108, 77, 255, 0.4);
}

.glow-btn {
  box-shadow: 0 4px 20px -2px rgba(108, 77, 255, 0.4);
}

.glow-btn:hover {
  box-shadow: 0 4px 25px 2px rgba(108, 77, 255, 0.6);
}
