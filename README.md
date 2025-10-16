# CampusCash Student Finance Tracker

**CampusCash** is a responsive, accessible finance tracker built entirely with vanilla HTML, CSS, and JavaScript. It was created to help students, particularly those in Rwanda, understand their daily spending habits, manage budgets in Rwandan Francs (RWF), and visualize how small expenses add up over time. The app keeps everything stored locally and provides quick conversions to USD and EUR for context.

## Live Demo

**GitHub Pages:** [Your-GitHub-Pages-Link-Here]
**Repository:** [[https://github.com/bintwaza/frontend-web-dev-summative-belyse-intwaza](https://github.com/bintwaza/frontend-web-dev-summative-belyse-intwaza)]

## Overview

CampusCash was designed with simplicity and reliability in mind. The goal was to build something useful for everyday financial awareness, especially for students who may not always have access to complex apps or online tools. It offers a clean interface, accessible controls, and saves all data in the browser using localStorage so that nothing is lost between sessions.

## Key Features

### Transactions and Records

* Add, edit, and delete transactions effortlessly.
* Edit directly inside the table for quick adjustments.
* Auto-save all changes to localStorage.
* Track when each record was created and last updated.

### Dashboard and Statistics

* View total transactions and spending at a glance.
* Identify the top spending category.
* See a rolling seven-day trend that updates automatically with every change.
* Set a budget cap and receive live updates when approaching or exceeding it.

### Regex-Powered Search

* Search dynamically using real regular expressions.
* Toggle case sensitivity for flexible results.
* Highlight all matching text in the table.
* Includes an advanced back-reference pattern to catch duplicate words.
* Built with a safe regex compiler to prevent search errors.

### Multi-Currency Conversion

* Base currency: RWF (Rwandan Franc).
* Instant conversion to USD and EUR based on custom exchange rates.
* Conversions displayed in-line for clarity.

### Data Management

* Data is saved automatically in localStorage.
* Supports JSON import and export with full structure validation.
* Prevents corrupted or invalid data from loading.
* Option to clear all data and start over.

### Sorting and Filtering

* Sort transactions by date, description, amount, or category.
* Switch between ascending and descending order.
* Sorting and search work together seamlessly.

### Responsive and Accessible

* Mobile-first layout with responsive breakpoints at 360px, 768px, and 1024px.
* Table display for desktops, compact card layout for mobile.
* Fully navigable using a keyboard.
* Accessible color contrast, focus outlines, and skip-to-content link.
* ARIA live regions for real-time status updates.

## Regex Catalog (Summary)

| Pattern                           | Purpose                                        | Example                                    |           |                         |                              |                  |
| --------------------------------- | ---------------------------------------------- | ------------------------------------------ | --------- | ----------------------- | ---------------------------- | ---------------- |
| `/^\S(?:.*\S)?$/`                 | Valid description (no leading/trailing spaces) | "Lunch at campus café"                     |           |                         |                              |                  |
| `/^(0                             | [1-9]\d*)(.\d{1,2})?$/`                        | Valid amount with up to two decimal places | "1250.50" |                         |                              |                  |
| `/^\d{4}-(0[1-9]                  | 1[0-2])-(0[1-9]                                | [12]\d                                     | 3[01])$/` | Valid date (YYYY-MM-DD) | "2025-10-16"                 |                  |
| `/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/` | Valid category name                            | "Student Affairs"                          |           |                         |                              |                  |
| `/\b(\w+)\s+\1\b/i`               | Detects consecutive duplicate words            | "very very important"                      |           |                         |                              |                  |
| `/\.\d{2}\b/`                     | Detects amounts with two decimal digits        | "2500.75"                                  |           |                         |                              |                  |
| `/(coffee                         | tea                                            | juice                                      | soda      | ikawa)/i`               | Finds beverage-related terms | "Morning coffee" |

## The Last 7 Days

The seven-day chart updates in real time, showing the current day and the six days before it. It refreshes automatically whenever:

* A transaction is added, edited, or deleted
* Data is imported
* The page is reloaded

Older transactions drop off automatically, so the chart always reflects the most recent week. For example, if today is October 16, it will show data from October 10 to October 16, and tomorrow it will shift to October 11 to 17.

## Accessibility Highlights

* Built with semantic HTML5 structure (`header`, `nav`, `main`, `section`, `footer`).
* All form fields have proper labels.
* Live announcements use `aria-live="polite"` and `aria-live="assertive"` for real-time feedback.
* The layout is fully operable with a keyboard only.
* Text and background colors meet WCAG AA contrast standards.
* A skip-to-content link appears when using the Tab key to navigate.

## Project Structure

```
campuscash/
├── index.html
├── styles/
│   └── main.css
├── scripts/
│   ├── app.js         # Main controller
│   ├── storage.js     # localStorage handling
│   ├── state.js       # App state management
│   ├── validators.js  # Regex & validation
│   ├── search.js      # Filtering & highlighting
│   └── ui.js          # Rendering & inline editing
├── seed.json          # Sample data (Rwanda-based)
├── tests.html         # Regex test suite
└── README.md
```

## Testing

Open `tests.html` in any browser to automatically run all regex validation tests. The suite includes 67 test cases covering:

* Description, amount, date, and category validations
* Advanced duplicate word detection
* Patterns for cents and beverage-related keywords

Additional manual testing confirmed that CRUD operations, sorting, search, JSON import/export, keyboard navigation, and responsive layouts work across major browsers.

## Technology Stack

* HTML5 for semantic layout and structure
* CSS3 with Flexbox and responsive design
* Vanilla JavaScript (ES6) for logic and interactivity
* localStorage API for data persistence
* Regular Expressions for validation and search
* ARIA for accessibility enhancements

## Local Context and Design

CampusCash was tailored for students in Rwanda. It uses RWF as the base currency and includes familiar local terms like “Ikawa” (coffee) and “Moto” (transport). The interface focuses on clarity and minimalism, ensuring that both new and experienced users can navigate easily. The design choices such as contrast, spacing, and typography were made to make financial data approachable and readable.

## Learning and Development

Building CampusCash deepened my understanding of accessible front-end development. I learned how to safely implement regex validation and handle user input without external libraries. Writing a modular JavaScript structure improved maintainability and debugging. Developing a responsive layout from scratch also reinforced the importance of accessibility and usability for all screen sizes.

## Author

**Belyse Intwaza**
GitHub: [@bintwaza](https://github.com/bintwaza)
Email: [b.intwaza@alustudent.com](mailto:b.intwaza@alustudent.com)
Location: Kigali, Rwanda
