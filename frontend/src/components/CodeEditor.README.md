# CodeEditor Component

A fully-featured Monaco-based code editor component for the Campus Coder platform.

## Features

- **Monaco Editor Integration**: Professional code editing experience with syntax highlighting
- **Multi-Language Support**: JavaScript, Python, Java, and C++
- **Auto-Save**: Automatically saves code every 30 seconds
- **Manual Save**: Save button for immediate persistence
- **Code Execution**: Execute button with loading state
- **Draft Management**: Stores code in component state
- **Read-Only Mode**: Optional read-only mode for viewing submissions

## Usage

### Basic Example

```jsx
import CodeEditor from '@/components/CodeEditor';

function MyComponent() {
  const handleSave = async ({ code, language, assignmentId }) => {
    // Save code to backend
    await fetch('/api/code-drafts', {
      method: 'POST',
      body: JSON.stringify({ code, language, assignmentId })
    });
  };

  const handleExecute = async ({ code, language }) => {
    // Execute code via Judge0
    const response = await fetch('/api/execute', {
      method: 'POST',
      body: JSON.stringify({ code, language })
    });
    const result = await response.json();
    console.log(result);
  };

  return (
    <div className="h-screen">
      <CodeEditor
        initialCode="console.log('Hello World');"
        initialLanguage="javascript"
        onSave={handleSave}
        onExecute={handleExecute}
        assignmentId="assignment-123"
      />
    </div>
  );
}
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `initialCode` | string | `''` | Initial code to display in the editor |
| `initialLanguage` | string | `'javascript'` | Initial programming language |
| `onSave` | function | `undefined` | Callback function when code is saved (auto or manual) |
| `onExecute` | function | `undefined` | Callback function when execute button is clicked |
| `assignmentId` | string | `undefined` | Assignment identifier for saving drafts |
| `readOnly` | boolean | `false` | Whether the editor is read-only |

### Callback Signatures

#### onSave

```typescript
onSave({ 
  code: string, 
  language: string, 
  assignmentId: string 
}): Promise<void>
```

Called when:
- Auto-save timer triggers (every 30 seconds if there are unsaved changes)
- User clicks the "Save" button

#### onExecute

```typescript
onExecute({ 
  code: string, 
  language: string 
}): Promise<void>
```

Called when:
- User clicks the "Execute" button

## Supported Languages

- **JavaScript** (`javascript`)
- **Python** (`python`)
- **Java** (`java`)
- **C++** (`cpp`)

## Auto-Save Behavior

- Auto-save runs every 30 seconds
- Only saves if there are unsaved changes
- Tracks last saved timestamp
- Displays "Saved just now" / "Saved X min ago" indicator

## Styling

The component uses Tailwind CSS classes and is designed to fill its container. Ensure the parent element has a defined height:

```jsx
<div className="h-[600px]">
  <CodeEditor {...props} />
</div>
```

## Demo

A demo page is available at `/editor-demo` to test all features of the CodeEditor component.

## Requirements Satisfied

This component satisfies the following requirements from the Campus Coder specification:

- **2.1**: Monaco-based code editor in web interface
- **2.2**: Syntax highlighting for common programming languages
- **2.3**: Auto-save draft changes every 30 seconds
- **2.4**: Manual save functionality
