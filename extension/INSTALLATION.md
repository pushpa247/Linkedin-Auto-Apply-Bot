# Installation Guide

## Quick Start

1. **Download/Clone the extension** folder to your computer

2. **Open Chrome Extensions Page**
   - Type `chrome://extensions/` in the address bar
   - Or go to: Menu (⋮) → More tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner of the extensions page

4. **Load the Extension**
   - Click the "Load unpacked" button
   - Navigate to and select the `extension` folder
   - Click "Select Folder"

5. **Add Icons (Optional)**
   - The extension works without icons (Chrome will show a default icon)
   - To add custom icons:
     - Create or download icons (16x16, 48x48, 128x128 pixels)
     - Save them as:
       - `icons/icon16.png`
       - `icons/icon48.png`
       - `icons/icon128.png`
     - Add icon references back to `manifest.json` (see `icons/README.md`)
   - **Note**: Icons are optional - the extension loads fine without them

6. **Verify Installation**
   - You should see "LinkedIn Auto-Apply Bot" in your extensions list
   - The extension icon should appear in your Chrome toolbar

## First Time Setup

1. **Navigate to LinkedIn Jobs**
   - Go to https://www.linkedin.com/jobs
   - Make sure you're logged in to LinkedIn

2. **Configure Filters**
   - Click the extension icon
   - Click "Configure Filters"
   - Set up your job search preferences
   - Click "Save Filters"

3. **Start Using**
   - Click the extension icon
   - Click "Start Auto-Apply"
   - The extension will begin applying to jobs automatically

## Troubleshooting

### Extension not loading
- Make sure you selected the correct `extension` folder
- Check that all required files are present (manifest.json, background.js, content.js, etc.)
- Check the browser console for errors (chrome://extensions → Details → Inspect views: background page)

### Icons not showing
- The extension works without icons, but you'll see a default icon
- To add icons, create PNG files in the `icons/` folder with the exact names: icon16.png, icon48.png, icon128.png
- After adding icons, reload the extension

### Extension not working on LinkedIn
- Make sure you're on a LinkedIn Jobs page (https://www.linkedin.com/jobs/*)
- Refresh the page after loading the extension
- Check browser console (F12) for errors
- Make sure you're logged in to LinkedIn

### Permissions
- The extension requires permissions to:
  - Access storage (to save settings and applied jobs)
  - Access active tab (to interact with LinkedIn pages)
  - Access LinkedIn.com (to automate job applications)

## Updating the Extension

1. Make changes to the extension files
2. Go to `chrome://extensions/`
3. Find "LinkedIn Auto-Apply Bot"
4. Click the refresh icon (⟳) to reload the extension

## Uninstalling

1. Go to `chrome://extensions/`
2. Find "LinkedIn Auto-Apply Bot"
3. Click "Remove"
4. Confirm removal

Note: Uninstalling will remove all saved data (filters, applied jobs, etc.). Export your data first if you want to keep it.

