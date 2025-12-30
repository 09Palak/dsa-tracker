# Troubleshooting Import Issues

## Common Import Errors and Solutions

### Error: "Failed to import file. Please try again."

**Possible Causes:**

1. **CSV Column Names Don't Match**
   - Your CSV must have headers that match (case-insensitive):
     - `Question Name` or `Question` or `Name`
     - `Topic` or `Category`
     - `Difficulty` or `Level`
     - `Question Link` or `Link` or `URL`

2. **Empty CSV File**
   - Make sure your Google Sheet has data rows
   - Check that you exported the correct sheet/tab

3. **File Encoding Issues**
   - Google Sheets sometimes exports with BOM (Byte Order Mark)
   - Try re-exporting: File → Download → CSV (not Excel)

4. **No Question Names Found**
   - At least one row must have a value in the "Question Name" column
   - Check for empty rows or missing data

## How to Debug

1. **Check Browser Console** (F12 → Console tab)
   - Look for detailed error messages
   - Check Network tab to see the API response

2. **Check Server Logs**
   - Look at the terminal where the server is running
   - You should see logs like:
     - "Importing file: filename.csv"
     - "CSV Headers found: [...]"
     - "Parsed X rows, found Y valid questions"

3. **Verify CSV Format**
   - Open your CSV file in a text editor (Notepad++)
   - First line should be headers
   - Each row should have values separated by commas
   - Example format:
     ```
     Question Name,Topic,Difficulty,Question Link
     Two Sum,Arrays,Easy,https://leetcode.com/problems/two-sum/
     ```

## Step-by-Step Fix

1. **Export from Google Sheets:**
   - Open your Google Sheet
   - File → Download → Comma Separated Values (.csv)
   - **Important**: Don't use Excel format (.xlsx)

2. **Check CSV File:**
   - Open the downloaded CSV in Notepad or text editor
   - Verify first row has headers
   - Verify there are data rows below

3. **Try Import Again:**
   - Go to Import page
   - Select the CSV file
   - Click "Import Questions"
   - Check error message for specific issue

4. **If Still Failing:**
   - Check server terminal for detailed error logs
   - Verify column names match expected format
   - Try creating a simple test CSV with just 2-3 rows

## Example CSV Format

```csv
Question Name,Topic,Difficulty,Question Link
Two Sum,Arrays,Easy,https://leetcode.com/problems/two-sum/
Add Two Numbers,Linked List,Medium,https://leetcode.com/problems/add-two-numbers/
Longest Substring,Strings,Medium,https://leetcode.com/problems/longest-substring/
```

## Still Having Issues?

1. Check that the server is running (should see "Server running on http://localhost:5000")
2. Check browser console for JavaScript errors
3. Verify file size is not too large (try with a small CSV first)
4. Make sure you're selecting a .csv file, not .xlsx or other format


