# LinkedIn Auto-Apply Bot - Chrome Extension

A Chrome extension that automates job applications on LinkedIn with customizable filters, tracking, and OCR capabilities.

## Features

- ✅ **Automated Job Applications**: Automatically applies to jobs on LinkedIn
- ✅ **Customizable Filters**: Set filters for job type, location, keywords, and experience level
- ✅ **Application Dashboard**: Track all applied jobs with statistics
- ✅ **Smart Application Handling**: Handles LinkedIn's Easy Apply forms
- ✅ **Rate Limiting**: Configurable delays between applications to avoid being flagged
- ✅ **Session Limits**: Set maximum applications per session

## Installation

1. **Download/Clone the extension** to your computer

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or go to Chrome menu → More tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the `extension` folder from this project

5. **Icon Setup (Optional)**
   - The extension expects icons in the `icons` folder
   - You can create simple PNG icons (16x16, 48x48, 128x128) or use placeholder icons
   - Alternatively, create a simple `icons` folder with placeholder files

## Usage

### Setting Up Filters

1. Click the extension icon in your Chrome toolbar
2. Click "Configure Filters" or go to the extension options page
3. Set your preferences:
   - **Keywords**: Job keywords to search for (comma-separated)
   - **Location**: Job location (e.g., "San Francisco, CA" or "Remote")
   - **Job Type**: Full-time, Part-time, Contract, etc.
   - **Experience Level**: Internship, Entry level, Mid-Senior, etc.
   - **Max Applications**: Limit applications per session
   - **Delay**: Time between applications (seconds)

4. Click "Save Filters"

### Starting Auto-Apply

1. Navigate to LinkedIn Jobs page: `https://www.linkedin.com/jobs`
2. Click the extension icon
3. Click "Start Auto-Apply"
4. The extension will automatically:
   - Find job listings
   - Click on each job
   - Click "Easy Apply" button
   - Submit applications (when form is fillable)
   - Track applied jobs

### Dashboard

1. Click the extension icon → "View Dashboard"
2. Or right-click extension icon → Options
3. Navigate to "Dashboard" tab
4. View:
   - Total applications
   - Applications today/this week
   - List of all applied jobs
   - Export data as JSON
   - Clear all data

## Technical Details

### Tech Stack
- **JavaScript**: Core language
- **Chrome Extension APIs**: For browser automation
- **Chrome Storage API**: For data persistence
- **Tesseract.js**: (Can be added for OCR functionality - see notes)

### Architecture

- **manifest.json**: Extension configuration (Manifest V3)
- **content.js**: Script that runs on LinkedIn pages, handles automation
- **background.js**: Service worker for background tasks
- **popup.html/js/css**: Extension popup interface
- **options.html/js/css**: Settings and dashboard page

### Important Notes

⚠️ **LinkedIn's Terms of Service**: Automating applications may violate LinkedIn's terms. Use responsibly and at your own risk.

⚠️ **Rate Limiting**: The extension includes delays between applications, but LinkedIn may still detect automation. Use reasonable limits.

⚠️ **Application Forms**: Some applications require manual input (like cover letters, questions). The extension will skip these or attempt to submit when possible.

### OCR Functionality

For OCR (extracting text from job postings), you can integrate Tesseract.js:

1. Add Tesseract.js via CDN in content.js or bundle it
2. Capture screenshots of job postings
3. Use Tesseract to extract text

Note: This feature is not included by default as it requires additional setup and increases extension size.

## Development

### File Structure
```
extension/
├── manifest.json
├── background.js
├── content.js
├── popup.html
├── popup.js
├── popup.css
├── options.html
├── options.js
├── options.css
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

### Testing

1. Load the extension in developer mode
2. Navigate to LinkedIn Jobs
3. Open browser console (F12) to see logs
4. Test filter configuration
5. Test auto-apply functionality
6. Check dashboard for tracked jobs

## License

This project is for educational purposes. Use responsibly and in accordance with LinkedIn's Terms of Service.

## Disclaimer

This extension is provided as-is. The authors are not responsible for any consequences of using this software, including but not limited to account suspension or violations of LinkedIn's Terms of Service.

