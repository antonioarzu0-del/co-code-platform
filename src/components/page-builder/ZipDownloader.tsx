import { saveAs } from 'file-saver';
import JSZip from 'jszip';

interface CanvasElement {
  id: string;
  html: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type?: string;
  animation?: any;
}

interface ThemeConfig {
  colors: Record<string, string>;
  typography: any;
  spacing: any;
}

interface ZipDownloadOptions {
  elements: CanvasElement[];
  theme: ThemeConfig;
  projectName: string;
  includeDependencies?: boolean;
  includeAssets?: boolean;
}

export class ZipDownloader {
  static async downloadProject({
    elements,
    theme,
    projectName,
    includeDependencies = true,
    includeAssets = true
  }: ZipDownloadOptions) {
    // Create a complete project as a single HTML file with embedded assets
    const htmlContent = this.generateHTML(elements, theme, includeDependencies);
    const cssContent = this.generateCSS(theme, elements);
    const jsContent = this.generateJS(elements);
    const readmeContent = this.generateReadme(projectName, elements, theme);

    // Create a combined zip-like structure as a single HTML file with embedded assets
    const completeProject = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectName}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    ${this.hasCharts(elements) ? '<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>' : ''}
    ${this.hasAnimations(elements) ? '<link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet"><script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>' : ''}
    <style>
${cssContent}
    </style>
</head>
<body>
    <!-- Project: ${projectName} -->
    <!-- Generated with Visual Web Builder -->
    
${this.generateElementHTML(elements)}

    <script>
${jsContent}
    </script>
    
    ${this.hasAnimations(elements) ? '<script>AOS.init({ duration: 1000, once: true });</script>' : ''}
</body>
</html>

<!--
${readmeContent.replace(/\n/g, '\n')}
-->`;

    // Download the complete project as a single HTML file
    const blob = new Blob([completeProject], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, '-').toLowerCase()}-complete.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Also provide individual files
    this.downloadIndividualFiles(elements, theme, projectName);
  }

  private static generateHTML(elements: CanvasElement[], theme: ThemeConfig, includeDependencies: boolean): string {
    const elementHTML = this.generateElementHTML(elements);
    const hasCharts = this.hasCharts(elements);
    const hasAnimations = this.hasAnimations(elements);

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Project</title>
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Custom Styles -->
    <link rel="stylesheet" href="styles/main.css">
    
    ${hasAnimations ? `
    <!-- AOS (Animate On Scroll) -->
    ${includeDependencies 
      ? '<link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">'
      : '<link rel="stylesheet" href="libs/aos.css">'
    }` : ''}
    
    ${hasCharts ? `
    <!-- Chart.js -->
    ${includeDependencies 
      ? '<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>'
      : '<script src="libs/chart.min.js"></script>'
    }` : ''}
</head>
<body>
    <!-- Generated Content -->
    <div class="relative">
        ${elementHTML}
    </div>
    
    <!-- Scripts -->
    <script src="scripts/main.js"></script>
    
    ${hasAnimations ? `
    <!-- Initialize AOS -->
    ${includeDependencies 
      ? '<script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>'
      : '<script src="libs/aos.js"></script>'
    }
    <script>
        AOS.init({
            duration: 1000,
            once: true
        });
    </script>` : ''}
</body>
</html>`;
  }

  private static generateElementHTML(elements: CanvasElement[]): string {
    return elements
      .sort((a, b) => a.y - b.y)
      .map(element => {
        const style = `position: absolute; left: ${element.x}px; top: ${element.y}px; width: ${element.width}px; min-height: ${element.height}px;`;
        const animationAttrs = element.animation 
          ? `data-aos="${element.animation.type}" data-aos-duration="${element.animation.duration}" data-aos-delay="${element.animation.delay}"`
          : '';
        
        return `<div style="${style}" ${animationAttrs}>${element.html}</div>`;
      })
      .join('\n        ');
  }

  private static generateCSS(theme: ThemeConfig, elements: CanvasElement[]): string {
    return `:root {
  /* Theme Colors */
  --primary: ${theme.colors.primary};
  --secondary: ${theme.colors.secondary};
  --accent: ${theme.colors.accent};
  --background: ${theme.colors.background};
  --foreground: ${theme.colors.foreground};
  --muted: ${theme.colors.muted};
  --destructive: ${theme.colors.destructive};
  
  /* Typography */
  --font-family: '${theme.typography.fontFamily}', sans-serif;
  --font-size: ${theme.typography.fontSize}px;
  --line-height: ${theme.typography.lineHeight};
  
  /* Spacing */
  --spacing-unit: ${theme.spacing.baseUnit}px;
  --border-radius: ${theme.spacing.borderRadius}px;
}

body {
  font-family: var(--font-family);
  font-size: var(--font-size);
  line-height: var(--line-height);
  color: var(--foreground);
  background-color: var(--background);
  margin: 0;
  padding: 0;
}

/* Typography */
h1 { font-size: ${theme.typography.h1Size}px; font-weight: 600; }
h2 { font-size: ${theme.typography.h2Size}px; font-weight: 600; }
h3 { font-size: ${theme.typography.h3Size}px; font-weight: 600; }
h4 { font-size: ${theme.typography.h4Size}px; font-weight: 600; }
p { font-size: ${theme.typography.pSize}px; }

/* Responsive Design */
@media (max-width: 768px) {
  body {
    padding: 0 1rem;
  }
  
  [style*="position: absolute"] {
    position: relative !important;
    left: auto !important;
    top: auto !important;
    margin-bottom: 1rem;
  }
}

/* Custom Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideInLeft {
  from { transform: translateX(-100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

@keyframes slideInRight {
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

@keyframes slideInUp {
  from { transform: translateY(100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

@keyframes slideInDown {
  from { transform: translateY(-100%); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

@keyframes zoomIn {
  from { transform: scale(0.5); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

@keyframes rotateIn {
  from { transform: rotate(-180deg) scale(0.5); opacity: 0; }
  to { transform: rotate(0) scale(1); opacity: 1; }
}`;
  }

  private static generateJS(elements: CanvasElement[]): string {
    const hasCharts = this.hasCharts(elements);
    const hasInteractivity = this.hasInteractivity(elements);

    let jsCode = `// Generated JavaScript for project
document.addEventListener('DOMContentLoaded', function() {
    console.log('Project loaded successfully!');
    
    // Add smooth scrolling for anchor links
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
`;

    if (hasInteractivity) {
      jsCode += `
    // Form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Basic validation
            const inputs = form.querySelectorAll('input[required], textarea[required]');
            let isValid = true;
            
            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#ef4444';
                } else {
                    input.style.borderColor = '';
                }
            });
            
            if (isValid) {
                alert('Form submitted successfully!');
                form.reset();
            } else {
                alert('Please fill in all required fields.');
            }
        });
    });
`;
    }

    if (hasCharts) {
      jsCode += `
    // Initialize Charts
    setTimeout(() => {
        // Bar Chart
        const barChartCanvas = document.getElementById('barChart');
        if (barChartCanvas) {
            const ctx = barChartCanvas.getContext('2d');
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Sales',
                        data: [12, 19, 3, 5, 2, 3],
                        backgroundColor: [
                            '#3b82f6', '#10b981', '#f59e0b', 
                            '#ef4444', '#8b5cf6', '#06b6d4'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Monthly Sales Data'
                        }
                    }
                }
            });
        }
        
        // Line Chart
        const lineChartCanvas = document.getElementById('lineChart');
        if (lineChartCanvas) {
            const ctx = lineChartCanvas.getContext('2d');
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Revenue',
                        data: [100, 150, 120, 180, 160, 200],
                        borderColor: '#3b82f6',
                        tension: 0.1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        title: {
                            display: true,
                            text: 'Revenue Trend'
                        }
                    }
                }
            });
        }
    }, 100);
`;
    }

    jsCode += `
});`;

    return jsCode;
  }

  private static generateReadme(projectName: string, elements: CanvasElement[], theme: ThemeConfig): string {
    return `# ${projectName}

Generated using Visual Web Builder

## Project Structure

\`\`\`
├── index.html          # Main HTML file
├── styles/
│   └── main.css        # Custom styles and theme
├── scripts/
│   └── main.js         # Interactive functionality
├── libs/               # Dependencies (if offline mode)
│   ├── chart.min.js    # Chart.js library
│   ├── aos.css         # Animate On Scroll styles
│   └── aos.js          # Animate On Scroll script
├── assets/             # Images and media files
├── package.json        # Project metadata
└── README.md           # This file
\`\`\`

## Features

- **Elements**: ${elements.length} components
- **Animations**: ${this.hasAnimations(elements) ? 'Yes' : 'No'}
- **Charts**: ${this.hasCharts(elements) ? 'Yes' : 'No'}
- **Interactive Forms**: ${this.hasInteractivity(elements) ? 'Yes' : 'No'}
- **Responsive Design**: Yes
- **Theme**: Custom color palette and typography

## Getting Started

1. Extract the ZIP file
2. Open \`index.html\` in your web browser
3. For development, use a local server:
   \`\`\`bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   
   # Using PHP
   php -S localhost:8000
   \`\`\`

## Customization

### Theme Colors
Edit the CSS variables in \`styles/main.css\`:
\`\`\`css
:root {
  --primary: ${theme.colors.primary};
  --secondary: ${theme.colors.secondary};
  --background: ${theme.colors.background};
  /* ... */
}
\`\`\`

### Typography
Adjust font settings in the same file:
\`\`\`css
body {
  font-family: '${theme.typography.fontFamily}', sans-serif;
  font-size: ${theme.typography.fontSize}px;
}
\`\`\`

## Dependencies

${this.hasCharts(elements) ? '- [Chart.js](https://www.chartjs.org/) - For interactive charts' : ''}
${this.hasAnimations(elements) ? '- [AOS](https://michalsnik.github.io/aos/) - For scroll animations' : ''}
- [Tailwind CSS](https://tailwindcss.com/) - For utility styles

## Browser Support

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## License

This project was generated using Visual Web Builder. Feel free to modify and use as needed.
`;
  }

  private static generatePackageJSON(projectName: string): string {
    return JSON.stringify({
      name: projectName.replace(/\s+/g, '-').toLowerCase(),
      version: "1.0.0",
      description: "Generated web project",
      main: "index.html",
      scripts: {
        start: "python -m http.server 8000",
        serve: "npx serve .",
        build: "echo 'No build process needed for static site'"
      },
      keywords: ["web", "static", "html", "css", "javascript"],
      author: "Visual Web Builder",
      license: "MIT"
    }, null, 2);
  }

  private static generateAssetInstructions(elements: CanvasElement[]): string {
    const imageElements = elements.filter(el => el.type === 'image');
    const videoElements = elements.filter(el => el.type === 'video');

    return `# Asset Management

## Images

${imageElements.length > 0 ? `
The following images are used in your project:

${imageElements.map((el, i) => `${i + 1}. Element ID: ${el.id}
   - Current source: [Check HTML content]
   - Recommended: Save to assets/images/`).join('\n')}

### Image Optimization Tips:
- Use WebP format for better compression
- Optimize images with tools like TinyPNG
- Provide alt text for accessibility
- Use responsive images with srcset
` : 'No images found in the project.'}

## Videos

${videoElements.length > 0 ? `
The following videos are used:

${videoElements.map((el, i) => `${i + 1}. Element ID: ${el.id}
   - Recommended: Save to assets/videos/`).join('\n')}

### Video Optimization:
- Use MP4 format for best compatibility
- Compress videos for web delivery
- Provide multiple formats (MP4, WebM)
- Add poster images for video elements
` : 'No videos found in the project.'}

## External Resources

Some elements may link to external resources:
- YouTube embeds: No local files needed
- Google Maps: No local files needed
- External images: Consider downloading for offline use

## Folder Structure

Create these folders in your project:

\`\`\`
assets/
├── images/
├── videos/
├── fonts/
└── icons/
\`\`\`

## Asset Loading

Update file paths in index.html after adding local assets:

\`\`\`html
<!-- Before -->
<img src="https://example.com/image.jpg" alt="Description">

<!-- After -->
<img src="assets/images/image.jpg" alt="Description">
\`\`\`
`;
  }

  private static hasCharts(elements: CanvasElement[]): boolean {
    return elements.some(el => 
      el.html.includes('chart') || 
      el.html.includes('Chart.js') ||
      el.html.includes('canvas')
    );
  }

  private static hasAnimations(elements: CanvasElement[]): boolean {
    return elements.some(el => el.animation);
  }

  private static hasInteractivity(elements: CanvasElement[]): boolean {
    return elements.some(el => 
      el.html.includes('<form') || 
      el.html.includes('<button') ||
      el.html.includes('onclick')
    );
  }

  private static async fetchResource(url: string): Promise<string> {
    try {
      const response = await fetch(url);
      return await response.text();
    } catch (error) {
      console.warn(`Failed to fetch ${url}:`, error);
      return `/* Failed to load ${url} */`;
    }
  }

  private static downloadIndividualFiles(elements: CanvasElement[], theme: ThemeConfig, projectName: string) {
    const htmlContent = this.generateHTML(elements, theme, true);
    const cssContent = this.generateCSS(theme, elements);
    const jsContent = this.generateJS(elements);
    const readmeContent = this.generateReadme(projectName, elements, theme);

    // Download individual files
    const files = [
      { name: 'index.html', content: htmlContent },
      { name: 'styles/main.css', content: cssContent },
      { name: 'scripts/main.js', content: jsContent },
      { name: 'README.md', content: readmeContent },
      { name: 'package.json', content: this.generatePackageJSON(projectName) }
    ];

    files.forEach(file => {
      const blob = new Blob([file.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }
}