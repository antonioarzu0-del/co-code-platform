import { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Code, Eye, Download, Save, Upload } from 'lucide-react';
import { Textarea } from '../ui/textarea';

interface CodeEditorProps {
  htmlCode: string;
  onCodeChange: (code: string) => void;
  isVisible: boolean;
}

export function CodeEditor({ htmlCode, onCodeChange, isVisible }: CodeEditorProps) {
  const [activeTab, setActiveTab] = useState('html');
  const [localHtmlCode, setLocalHtmlCode] = useState(htmlCode);
  const [cssCode, setCssCode] = useState(`/* Custom CSS */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4rem 0;
  text-align: center;
}

.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  padding: 1.5rem;
  margin: 1rem 0;
}`);

  const [jsCode, setJsCode] = useState(`// Custom JavaScript
document.addEventListener('DOMContentLoaded', function() {
  // Add smooth scrolling to anchor links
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

  // Simple form validation
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const inputs = form.querySelectorAll('input[required]');
      let isValid = true;
      
      inputs.forEach(input => {
        if (!input.value.trim()) {
          isValid = false;
          input.classList.add('error');
        } else {
          input.classList.remove('error');
        }
      });
      
      if (!isValid) {
        e.preventDefault();
        alert('Please fill in all required fields.');
      }
    });
  });
});`);

  useEffect(() => {
    setLocalHtmlCode(htmlCode);
  }, [htmlCode]);

  const handleHtmlChange = (value: string) => {
    setLocalHtmlCode(value);
    onCodeChange(value);
  };

  const generateCompleteHTML = () => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Page</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
${cssCode}
    </style>
</head>
<body>
${localHtmlCode}
    <script>
${jsCode}
    </script>
</body>
</html>`;
  };

  const downloadHTML = () => {
    const completeHTML = generateCompleteHTML();
    const blob = new Blob([completeHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'page.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const uploadImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // In a real implementation, you would upload to a server
        // For now, we'll create a local URL
        const url = URL.createObjectURL(file);
        const imgTag = `<img src="${url}" alt="${file.name}" class="w-full h-auto rounded" />`;
        alert(`Image uploaded! Use this HTML: ${imgTag}`);
      }
    };
    input.click();
  };

  const saveToServer = () => {
    // Example PHP script call - in real implementation this would be an actual API call
    const phpScript = `<?php
// save-page.php
if ($_POST['html']) {
    $filename = 'saved-page-' . date('Y-m-d-H-i-s') . '.html';
    file_put_contents($filename, $_POST['html']);
    echo json_encode(['success' => true, 'filename' => $filename]);
} else {
    echo json_encode(['success' => false, 'error' => 'No HTML content provided']);
}
?>`;
    
    console.log('Example PHP script for saving:', phpScript);
    alert('Page would be saved to server using PHP script (see console for example code)');
  };

  if (!isVisible) return null;

  return (
    <div className="h-80 bg-card border-t flex flex-col">
      <div className="flex items-center justify-between p-2 border-b">
        <h3 className="font-medium">Code Editor</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={uploadImage}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Image
          </Button>
          <Button size="sm" variant="outline" onClick={saveToServer}>
            <Save className="h-4 w-4 mr-2" />
            Save to Server
          </Button>
          <Button size="sm" variant="outline" onClick={downloadHTML}>
            <Download className="h-4 w-4 mr-2" />
            Download HTML
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="html">HTML</TabsTrigger>
          <TabsTrigger value="css">CSS</TabsTrigger>
          <TabsTrigger value="js">JavaScript</TabsTrigger>
        </TabsList>

        <TabsContent value="html" className="flex-1 p-0">
          <Textarea
            value={localHtmlCode}
            onChange={(e) => handleHtmlChange(e.target.value)}
            className="w-full h-full resize-none border-0 rounded-none font-mono text-sm"
            placeholder="HTML content will appear here..."
          />
        </TabsContent>

        <TabsContent value="css" className="flex-1 p-0">
          <Textarea
            value={cssCode}
            onChange={(e) => setCssCode(e.target.value)}
            className="w-full h-full resize-none border-0 rounded-none font-mono text-sm"
            placeholder="Add your custom CSS here..."
          />
        </TabsContent>

        <TabsContent value="js" className="flex-1 p-0">
          <Textarea
            value={jsCode}
            onChange={(e) => setJsCode(e.target.value)}
            className="w-full h-full resize-none border-0 rounded-none font-mono text-sm"
            placeholder="Add your custom JavaScript here..."
          />
        </TabsContent>
      </Tabs>

      {/* Example PHP Scripts Info */}
      <div className="p-2 bg-muted text-xs text-muted-foreground">
        <details>
          <summary className="cursor-pointer">View example PHP scripts</summary>
          <div className="mt-2 space-y-2">
            <div>
              <strong>Image Upload (upload-image.php):</strong>
              <pre className="mt-1 text-xs bg-background p-2 rounded overflow-x-auto">
{`<?php
if ($_FILES['image']) {
    $uploadDir = 'uploads/';
    $fileName = time() . '_' . $_FILES['image']['name'];
    $uploadPath = $uploadDir . $fileName;
    
    if (move_uploaded_file($_FILES['image']['tmp_name'], $uploadPath)) {
        echo json_encode(['success' => true, 'url' => $uploadPath]);
    }
}
?>`}
              </pre>
            </div>
            <div>
              <strong>Save Page (save-page.php):</strong>
              <pre className="mt-1 text-xs bg-background p-2 rounded overflow-x-auto">
{`<?php
$html = $_POST['html'];
$filename = 'pages/' . date('Y-m-d-H-i-s') . '.html';
file_put_contents($filename, $html);
echo json_encode(['success' => true, 'file' => $filename]);
?>`}
              </pre>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}