# WebLite

WebLite is a lightweight, beginner-friendly language
that combines webpage structure and styling into one
source file and compiles it into HTML and CSS.

## Example

```
page {
    background: #F0F4F8;

    heading "Hello WebLite" {
        color: blue;
        font-size: 32px;
    }
}
```

## Features

- Simple declarative syntax
- HTML and CSS generation
- Nested elements
- Syntax and semantic validation
- Command-line compiler
- Local browser preview
- Automatic rebuilding on source changes
- No runtime framework dependencies

## Getting Started

Requirements: Node.js and npm.

```sh
npm install
npm run build
npm link
```

## Usage

```sh
weblite build example.wl
weblite preview example.wl
```

The generated website is saved in the output folder.
For preview, open http://127.0.0.1:4173.

## Architecture

Source File → Lexer → Parser → AST → Validator
→ HTML/CSS Generator → Browser Preview

## Testing

```sh
npm test
```

## Current Status

Early alpha: v0.1.0-alpha.1.

WebLite currently supports a small set of HTML
elements and CSS properties. It is not intended to
replace HTML, CSS or JavaScript.

## Roadmap

- Improve diagnostics and syntax
- Expand styling support
- VS Code extension
- Online playground

## Author

Aman Maurya